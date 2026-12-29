import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { extractFriendlyError, FIREBASE_PROJECT_ID } from '../../lib/firebase';
import { GYM_IMAGES } from '../../lib/utils';
import { ImageWithFallback } from '../../components/ui/MotionPrimitives';

export function RegisterPage() {
  const { registerEmail, signInGoogle } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsEmailProvider, setNeedsEmailProvider] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNeedsEmailProvider(false);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const profile = await registerEmail({ fullName, email, phone, password });
      showToast('Account created. Welcome to Ironhouse.');
      navigate(profile.role === 'admin' ? '/admin' : '/member', { replace: true });
    } catch (err) {
      setErrorMsg(extractFriendlyError(err));
      if (String(err).includes('auth/operation-not-allowed')) {
        setNeedsEmailProvider(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const profile = await signInGoogle();
      showToast(`Signed in as ${profile.fullName}.`);
      navigate(profile.role === 'admin' ? '/admin' : '/member', { replace: true });
    } catch (err) {
      setErrorMsg(extractFriendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="hidden lg:block lg:col-span-5 relative overflow-hidden">
        <ImageWithFallback
          src={GYM_IMAGES.strengthFloor}
          alt="Ironhouse Olympic strength floor"
          className="w-full h-full object-cover"
          fallbackTitle="Ironhouse Strength Floor"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B0A] via-[#090B0A]/45 to-[#090B0A]/25" />
        <div className="absolute bottom-14 left-12 right-12">
          <p className="font-display text-5xl font-bold leading-[0.98] tracking-tight text-balance">
            Your training record, membership card, and receipts in one place.
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center px-6 py-12 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">Create member account</h1>
          <p className="text-sm text-[#929A91] mt-2">
            Register to access your Ironhouse portal and connect your club membership.
          </p>

          <button
            type="button"
            onClick={() => void handleGoogle()}
            disabled={busy}
            className="mt-7 w-full py-3 px-4 rounded-xl bg-white text-[#090B0A] text-sm font-semibold flex items-center justify-center gap-3 hover:bg-neutral-200 transition-colors disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
            </svg>
            Register with Google
          </button>

          <div className="my-6 flex items-center gap-4 text-xs text-[#929A91]">
            <div className="flex-1 h-px bg-white/[0.09]" />
            <span>or register with email</span>
            <div className="flex-1 h-px bg-white/[0.09]" />
          </div>

          {errorMsg && (
            <div className="mb-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200 leading-relaxed">
              <p>{errorMsg}</p>
              {needsEmailProvider && (
                <p className="mt-2 text-[#929A91]">
                  Project <span className="font-mono-data text-white">{FIREBASE_PROJECT_ID}</span>: Enable Email/Password in Firebase Console → Authentication → Sign-in method.
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#929A91] mb-1.5">Full name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-medium text-[#929A91] mb-1.5">Phone number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-medium text-[#929A91] mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-pw" className="block text-xs font-medium text-[#929A91] mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-pw"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-pw2" className="block text-xs font-medium text-[#929A91] mb-1.5">Confirm password</label>
                <input
                  id="reg-pw2"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 px-4 rounded-xl bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#D4FF66] transition-colors disabled:opacity-60 mt-2"
            >
              {busy ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-sm text-[#929A91] text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-medium hover:text-[#C6FF3D] transition-colors">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
