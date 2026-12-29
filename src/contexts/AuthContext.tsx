import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '../lib/firebase';
import { BOOTSTRAP_ADMIN_EMAIL, FIELD_LIMITS, type UserProfile, type UserRole } from '../lib/types';
import { sanitizeText } from '../lib/validation';

interface RegisterInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole;
  isAdmin: boolean;
  authReady: boolean;
  loadingProfile: boolean;
  signInEmail: (email: string, password: string) => Promise<UserProfile>;
  registerEmail: (input: RegisterInput) => Promise<UserProfile>;
  signInGoogle: () => Promise<UserProfile>;
  sendResetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function resolveIsAdmin(fbUser: User): Promise<boolean> {
  const emailMatch =
    Boolean(fbUser.emailVerified) &&
    (fbUser.email || '').toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
  if (emailMatch) {
    // Ensure admin registry doc exists for the verified bootstrap admin
    try {
      const adminRef = doc(db, 'admins', fbUser.uid);
      const snap = await getDoc(adminRef);
      if (!snap.exists()) {
        await setDoc(adminRef, {
          uid: fbUser.uid,
          email: (fbUser.email || '').toLowerCase(),
          grantedBy: 'bootstrap',
          createdAt: serverTimestamp(),
        });
      }
    } catch {
      // Rules may still recognize verified bootstrap email even if write fails
    }
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

async function ensureUserProfile(
  fbUser: User,
  overrides?: { fullName?: string; phone?: string }
): Promise<UserProfile> {
  const isAdmin = await resolveIsAdmin(fbUser);
  const resolvedRole: UserRole = isAdmin ? 'admin' : 'member';
  const userRef = doc(db, 'users', fbUser.uid);

  try {
    const existing = await getDoc(userRef);
    if (existing.exists()) {
      const data = existing.data() as Omit<UserProfile, 'uid'>;
      return {
        uid: fbUser.uid,
        ...data,
        role: isAdmin ? 'admin' : data.role === 'admin' ? 'member' : 'member',
      };
    }

    const fullName = sanitizeText(
      overrides?.fullName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Club Member',
      FIELD_LIMITS.fullNameMax
    );
    const phone = sanitizeText(overrides?.phone || '', FIELD_LIMITS.phoneMax);
    const email = sanitizeText(fbUser.email || '', FIELD_LIMITS.emailMax).toLowerCase();

    const payload = {
      uid: fbUser.uid,
      fullName,
      email,
      phone,
      role: 'member' as UserRole, // Never self-assign admin in users doc
      photoUrl: sanitizeText(fbUser.photoURL || '', FIELD_LIMITS.urlMax),
      memberId: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, payload);
    return {
      ...payload,
      role: resolvedRole,
    };
  } catch (err) {
    console.warn('Profile sync warning:', err);
    return {
      uid: fbUser.uid,
      fullName: overrides?.fullName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Member',
      email: fbUser.email || '',
      phone: overrides?.phone || '',
      role: resolvedRole,
      photoUrl: fbUser.photoURL || '',
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    void testConnection();
    void setPersistence(auth, browserLocalPersistence).catch(() => {});

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        setLoadingProfile(true);
        const resolved = await ensureUserProfile(fbUser);
        setProfile(resolved);
        setLoadingProfile(false);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoadingProfile(true);
    const resolved = await ensureUserProfile(auth.currentUser);
    setProfile(resolved);
    setLoadingProfile(false);
  }, []);

  const signInEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const resolved = await ensureUserProfile(cred.user);
    setProfile(resolved);
    return resolved;
  }, []);

  const registerEmail = useCallback(async (input: RegisterInput) => {
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
    await updateProfile(cred.user, { displayName: sanitizeText(input.fullName, FIELD_LIMITS.fullNameMax) });
    const resolved = await ensureUserProfile(cred.user, {
      fullName: input.fullName,
      phone: input.phone,
    });
    setProfile(resolved);
    return resolved;
  }, []);

  const signInGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const resolved = await ensureUserProfile(cred.user);
    setProfile(resolved);
    return resolved;
  }, []);

  const sendResetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setUser(null);
  }, []);

  const role: UserRole = profile?.role === 'admin' ? 'admin' : 'member';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isAdmin: role === 'admin',
        authReady,
        loadingProfile,
        signInEmail,
        registerEmail,
        signInGoogle,
        sendResetPassword,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
