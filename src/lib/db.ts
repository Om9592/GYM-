import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { addDays, format } from 'date-fns';
import { db, handleFirestoreError, OperationType } from './firebase';
import { DEFAULT_GYM_SETTINGS, STARTER_PLANS, STARTER_TRAINERS } from './defaults';
import type {
  AttendanceRecord,
  AttendanceStatus,
  GymSettings,
  InquiryRecord,
  MemberRecord,
  MembershipPlan,
  NotificationRecord,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  TrainerRecord,
  UserProfile,
} from './types';
import { FIELD_LIMITS } from './types';
import {
  calculateExpiryDate,
  currentTimeLabel,
  generateMembershipCode,
  generateReceiptNumber,
  getDueBucket,
  todayISO,
} from './utils';
import { isValidSafeUrl, sanitizeText, validateBenefits } from './validation';

// ── Public Catalog Reads ────────────────────────────────────────────────────

export async function fetchPublicPlans(): Promise<MembershipPlan[]> {
  try {
    const q = query(collection(db, 'membershipPlans'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MembershipPlan, 'id'>) }));
  } catch (error) {
    console.warn('Could not load plans from Firestore:', error);
    return [];
  }
}

export async function fetchPublicTrainers(): Promise<TrainerRecord[]> {
  try {
    const q = query(collection(db, 'trainers'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrainerRecord, 'id'>) }));
  } catch (error) {
    console.warn('Could not load trainers from Firestore:', error);
    return [];
  }
}

export async function fetchGymSettings(): Promise<GymSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'gymSettings', 'club'));
    if (!snap.exists()) return null;
    return snap.data() as GymSettings;
  } catch (error) {
    console.warn('Could not load gym settings:', error);
    return null;
  }
}

// ── Admin Collections ───────────────────────────────────────────────────────

export async function fetchAllMembers(maxRows = 150): Promise<MemberRecord[]> {
  try {
    const q = query(collection(db, 'members'), orderBy('joiningDate', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'members');
  }
}

export async function fetchAllPayments(maxRows = 200): Promise<PaymentRecord[]> {
  try {
    const q = query(collection(db, 'payments'), orderBy('dueDate', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'payments');
  }
}

export async function fetchAllAttendance(maxRows = 250): Promise<AttendanceRecord[]> {
  try {
    const q = query(collection(db, 'attendance'), orderBy('date', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendance');
  }
}

export async function fetchAllNotifications(maxRows = 120): Promise<NotificationRecord[]> {
  try {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function fetchAllInquiries(maxRows = 60): Promise<InquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

// ── Member Self-Scoped Reads (ownerUid enforced by rules) ───────────────────

export async function fetchMemberByOwnerUid(uid: string): Promise<MemberRecord | null> {
  try {
    const q = query(collection(db, 'members'), where('ownerUid', '==', uid), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'members');
  }
}

export async function fetchPaymentsForOwner(uid: string): Promise<PaymentRecord[]> {
  try {
    const q = query(collection(db, 'payments'), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
      .sort((a, b) => (b.dueDate || '').localeCompare(a.dueDate || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'payments');
  }
}

export async function fetchAttendanceForOwner(uid: string): Promise<AttendanceRecord[]> {
  try {
    const q = query(collection(db, 'attendance'), where('ownerUid', '==', uid), limit(80));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendance');
  }
}

export async function fetchNotificationsForOwner(uid: string): Promise<NotificationRecord[]> {
  try {
    const q = query(collection(db, 'notifications'), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

// ── Membership Plans CRUD ───────────────────────────────────────────────────

export async function saveMembershipPlan(
  input: Omit<MembershipPlan, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const payload = {
    name: sanitizeText(input.name, FIELD_LIMITS.planNameMax),
    targetAudience: sanitizeText(input.targetAudience || '', 100),
    durationDays: Math.max(1, Math.round(Number(input.durationDays) || 30)),
    durationLabel: sanitizeText(input.durationLabel, 40),
    price: Math.max(0, Number(input.price) || 0),
    description: sanitizeText(input.description, FIELD_LIMITS.descriptionMax),
    benefits: validateBenefits(input.benefits),
    featured: Boolean(input.featured),
    status: input.status,
    updatedAt: serverTimestamp(),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'membershipPlans', existingId), payload);
      return existingId;
    }
    const ref = await addDoc(collection(db, 'membershipPlans'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'membershipPlans');
  }
}

export async function deleteMembershipPlan(planId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'membershipPlans', planId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `membershipPlans/${planId}`);
  }
}

// ── Trainers CRUD ───────────────────────────────────────────────────────────

export async function saveTrainer(
  input: Omit<TrainerRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const payload = {
    name: sanitizeText(input.name, FIELD_LIMITS.fullNameMax),
    role: sanitizeText(input.role, 100),
    specialty: sanitizeText(input.specialty, 120),
    experience: sanitizeText(input.experience, 60),
    credentials: sanitizeText(input.credentials || '', 160),
    bio: sanitizeText(input.bio, 600),
    photoUrl: isValidSafeUrl(input.photoUrl || '') ? sanitizeText(input.photoUrl || '', FIELD_LIMITS.urlMax) : '',
    status: input.status,
    updatedAt: serverTimestamp(),
  };
  try {
    if (existingId) {
      await updateDoc(doc(db, 'trainers', existingId), payload);
      return existingId;
    }
    const ref = await addDoc(collection(db, 'trainers'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, 'trainers');
  }
}

export async function deleteTrainer(trainerId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'trainers', trainerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `trainers/${trainerId}`);
  }
}

// ── Members + Initial Payment + Welcome Notice (Atomic Batch) ───────────────

export interface CreateMemberInput {
  fullName: string;
  phone: string;
  email: string;
  gender?: MemberRecord['gender'];
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
  joiningDate: string;
  startDate: string;
  plan: MembershipPlan;
  photoUrl?: string;
  notes?: string;
  ownerUid?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
}

export async function createMemberWithPayment(input: CreateMemberInput): Promise<{ memberId: string; paymentId: string; receiptNumber: string }> {
  const memberRef = doc(collection(db, 'members'));
  const paymentRef = doc(collection(db, 'payments'));
  const notifRef = doc(collection(db, 'notifications'));
  const membershipCode = generateMembershipCode();
  const receiptNumber = generateReceiptNumber();
  const expiryDate = calculateExpiryDate(input.startDate, input.plan.durationDays);
  const memberStatus: MemberRecord['status'] =
    expiryDate < todayISO() ? 'expired' : 'active';

  const ownerUid = input.ownerUid ? sanitizeText(input.ownerUid, 128) : '';

  const batch = writeBatch(db);
  batch.set(memberRef, {
    membershipCode,
    ownerUid,
    fullName: sanitizeText(input.fullName, FIELD_LIMITS.fullNameMax),
    phone: sanitizeText(input.phone, FIELD_LIMITS.phoneMax),
    email: sanitizeText(input.email, FIELD_LIMITS.emailMax).toLowerCase(),
    gender: input.gender || 'prefer_not_to_say',
    dateOfBirth: sanitizeText(input.dateOfBirth || '', 20),
    address: sanitizeText(input.address || '', FIELD_LIMITS.addressMax),
    emergencyContact: sanitizeText(input.emergencyContact || '', FIELD_LIMITS.emergencyContactMax),
    joiningDate: input.joiningDate,
    planId: input.plan.id,
    planName: sanitizeText(input.plan.name, FIELD_LIMITS.planNameMax),
    planPrice: Number(input.plan.price) || 0,
    startDate: input.startDate,
    expiryDate,
    nextDueDate: expiryDate,
    status: memberStatus,
    photoUrl: isValidSafeUrl(input.photoUrl || '') ? sanitizeText(input.photoUrl || '', FIELD_LIMITS.urlMax) : '',
    notes: sanitizeText(input.notes || '', FIELD_LIMITS.notesMax),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(paymentRef, {
    memberId: memberRef.id,
    memberName: sanitizeText(input.fullName, FIELD_LIMITS.fullNameMax),
    ownerUid,
    planId: input.plan.id,
    planName: sanitizeText(input.plan.name, FIELD_LIMITS.planNameMax),
    amount: Number(input.plan.price) || 0,
    method: input.paymentMethod,
    status: input.paymentStatus,
    dueDate: input.paymentStatus === 'paid' ? input.startDate : expiryDate,
    paidDate: input.paymentStatus === 'paid' ? todayISO() : '',
    receiptNumber,
    notes: input.paymentStatus === 'paid' ? 'Initial enrollment payment' : 'Pending enrollment balance',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(notifRef, {
    memberId: memberRef.id,
    ownerUid,
    recipientName: sanitizeText(input.fullName, FIELD_LIMITS.fullNameMax),
    recipientEmail: sanitizeText(input.email, FIELD_LIMITS.emailMax).toLowerCase(),
    type: 'welcome',
    title: `Welcome to Ironhouse, ${sanitizeText(input.fullName.split(' ')[0] || input.fullName, 40)}`,
    message: `Membership ${membershipCode} on ${input.plan.name} is active through ${expiryDate}.`,
    read: false,
    deliveryStatus: 'manual_only',
    scheduledFor: todayISO(),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { memberId: memberRef.id, paymentId: paymentRef.id, receiptNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'members/payments');
  }
}

export async function updateMember(memberId: string, patch: Partial<MemberRecord>): Promise<void> {
  try {
    const cleanPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.fullName !== undefined) cleanPatch.fullName = sanitizeText(patch.fullName, FIELD_LIMITS.fullNameMax);
    if (patch.phone !== undefined) cleanPatch.phone = sanitizeText(patch.phone, FIELD_LIMITS.phoneMax);
    if (patch.email !== undefined) cleanPatch.email = sanitizeText(patch.email, FIELD_LIMITS.emailMax).toLowerCase();
    if (patch.gender !== undefined) cleanPatch.gender = patch.gender;
    if (patch.dateOfBirth !== undefined) cleanPatch.dateOfBirth = sanitizeText(patch.dateOfBirth, 20);
    if (patch.address !== undefined) cleanPatch.address = sanitizeText(patch.address, FIELD_LIMITS.addressMax);
    if (patch.emergencyContact !== undefined) cleanPatch.emergencyContact = sanitizeText(patch.emergencyContact, FIELD_LIMITS.emergencyContactMax);
    if (patch.planId !== undefined) cleanPatch.planId = patch.planId;
    if (patch.planName !== undefined) cleanPatch.planName = sanitizeText(patch.planName, FIELD_LIMITS.planNameMax);
    if (patch.planPrice !== undefined) cleanPatch.planPrice = Number(patch.planPrice) || 0;
    if (patch.startDate !== undefined) cleanPatch.startDate = patch.startDate;
    if (patch.expiryDate !== undefined) cleanPatch.expiryDate = patch.expiryDate;
    if (patch.nextDueDate !== undefined) cleanPatch.nextDueDate = patch.nextDueDate;
    if (patch.status !== undefined) cleanPatch.status = patch.status;
    if (patch.photoUrl !== undefined) {
      cleanPatch.photoUrl = isValidSafeUrl(patch.photoUrl) ? sanitizeText(patch.photoUrl, FIELD_LIMITS.urlMax) : '';
    }
    if (patch.notes !== undefined) cleanPatch.notes = sanitizeText(patch.notes, FIELD_LIMITS.notesMax);
    await updateDoc(doc(db, 'members', memberId), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `members/${memberId}`);
  }
}

export async function deleteMember(memberId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'members', memberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `members/${memberId}`);
  }
}

// ── Self-Service Member Profile Edit ────────────────────────────────────────

export async function updateOwnMemberProfile(
  memberId: string,
  patch: { phone: string; address: string; emergencyContact: string; dateOfBirth: string }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'members', memberId), {
      phone: sanitizeText(patch.phone, FIELD_LIMITS.phoneMax),
      address: sanitizeText(patch.address, FIELD_LIMITS.addressMax),
      emergencyContact: sanitizeText(patch.emergencyContact, FIELD_LIMITS.emergencyContactMax),
      dateOfBirth: sanitizeText(patch.dateOfBirth, 20),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `members/${memberId}`);
  }
}

export async function updateUserProfileSelf(
  uid: string,
  patch: Pick<UserProfile, 'fullName' | 'phone'>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: sanitizeText(patch.fullName, FIELD_LIMITS.fullNameMax),
      phone: sanitizeText(patch.phone || '', FIELD_LIMITS.phoneMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// ── Payments & Renewals ─────────────────────────────────────────────────────

export async function recordPayment(input: {
  member: MemberRecord;
  plan?: MembershipPlan;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  dueDate: string;
  paidDate?: string;
  notes?: string;
  extendMembership?: boolean;
}): Promise<{ paymentId: string; receiptNumber: string }> {
  const receiptNumber = generateReceiptNumber();
  const paymentRef = doc(collection(db, 'payments'));
  const batch = writeBatch(db);

  batch.set(paymentRef, {
    memberId: input.member.id,
    memberName: input.member.fullName,
    ownerUid: input.member.ownerUid || '',
    planId: input.plan?.id || input.member.planId,
    planName: input.plan?.name || input.member.planName,
    amount: Math.max(0, Number(input.amount) || 0),
    method: input.method,
    status: input.status,
    dueDate: input.dueDate,
    paidDate: input.status === 'paid' ? input.paidDate || todayISO() : '',
    receiptNumber,
    notes: sanitizeText(input.notes || '', 400),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  if (input.extendMembership && input.status === 'paid' && input.plan) {
    const startFrom =
      input.member.expiryDate && input.member.expiryDate >= todayISO()
        ? input.member.expiryDate
        : todayISO();
    const newExpiry = calculateExpiryDate(startFrom, input.plan.durationDays);
    batch.update(doc(db, 'members', input.member.id), {
      planId: input.plan.id,
      planName: input.plan.name,
      planPrice: input.plan.price,
      startDate: startFrom,
      expiryDate: newExpiry,
      nextDueDate: newExpiry,
      status: 'active',
      updatedAt: serverTimestamp(),
    });
  }

  if (input.status === 'paid') {
    const notifRef = doc(collection(db, 'notifications'));
    batch.set(notifRef, {
      memberId: input.member.id,
      ownerUid: input.member.ownerUid || '',
      recipientName: input.member.fullName,
      recipientEmail: input.member.email,
      type: 'payment',
      title: `Payment received — ${receiptNumber}`,
      message: `Recorded ${input.method.toUpperCase()} payment of ${input.amount} for ${input.plan?.name || input.member.planName}.`,
      read: false,
      deliveryStatus: 'manual_only',
      scheduledFor: todayISO(),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return { paymentId: paymentRef.id, receiptNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'payments');
  }
}

export async function markPaymentPaid(
  payment: PaymentRecord,
  method: PaymentMethod
): Promise<void> {
  try {
    await updateDoc(doc(db, 'payments', payment.id), {
      status: 'paid',
      method,
      paidDate: todayISO(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${payment.id}`);
  }
}

// ── Attendance ──────────────────────────────────────────────────────────────

export async function markMemberAttendance(
  member: MemberRecord,
  date: string,
  status: AttendanceStatus,
  markedByUid: string
): Promise<string> {
  const attendanceId = `${member.id}_${date}`;
  try {
    await setDoc(doc(db, 'attendance', attendanceId), {
      memberId: member.id,
      memberName: member.fullName,
      ownerUid: member.ownerUid || '',
      date,
      checkInTime: status === 'present' ? currentTimeLabel() : '—',
      status,
      markedBy: markedByUid,
      createdAt: serverTimestamp(),
    });
    return attendanceId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `attendance/${attendanceId}`);
  }
}

// ── Notifications & Fee Reminders ───────────────────────────────────────────

export async function queueFeeReminderNotifications(
  members: MemberRecord[],
  reminderDaysBefore: number
): Promise<number> {
  const batch = writeBatch(db);
  let count = 0;
  const today = todayISO();

  for (const m of members) {
    if (m.status === 'inactive') continue;
    const bucket = getDueBucket(m.nextDueDate || m.expiryDate, reminderDaysBefore);
    if (bucket === 'upcoming') continue;

    const notifId = `rem_${m.id}_${bucket}_${today}`;
    const title =
      bucket === 'overdue'
        ? `Fee overdue — ${m.fullName}`
        : bucket === 'due_today'
        ? `Fee due today — ${m.fullName}`
        : `Fee due in ≤${reminderDaysBefore} days — ${m.fullName}`;
    const message =
      bucket === 'overdue'
        ? `Membership ${m.membershipCode} (${m.planName}) passed its due date (${m.nextDueDate || m.expiryDate}). Record renewal payment to reinstate access.`
        : bucket === 'due_today'
        ? `Membership ${m.membershipCode} (${m.planName}) renewal is due today (${m.nextDueDate || m.expiryDate}).`
        : `Friendly reminder: Membership ${m.membershipCode} (${m.planName}) is due on ${m.nextDueDate || m.expiryDate}.`;

    batch.set(doc(db, 'notifications', notifId), {
      memberId: m.id,
      ownerUid: m.ownerUid || '',
      recipientName: m.fullName,
      recipientEmail: m.email,
      type: bucket,
      title: sanitizeText(title, FIELD_LIMITS.notifTitleMax),
      message: sanitizeText(message, FIELD_LIMITS.notifMessageMax),
      read: false,
      deliveryStatus: 'queued',
      scheduledFor: today,
      createdAt: serverTimestamp(),
    });
    count += 1;
    if (count >= 25) break; // keep batch compact and quota-friendly
  }

  if (count === 0) return 0;

  try {
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'notifications');
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notifId), {
      read: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

export async function deleteNotification(notifId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notifications', notifId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `notifications/${notifId}`);
  }
}

// ── Settings & Inquiries ────────────────────────────────────────────────────

export async function saveGymSettings(settings: Omit<GymSettings, 'updatedAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'gymSettings', 'club'), {
      gymName: sanitizeText(settings.gymName, 80),
      tagline: sanitizeText(settings.tagline || '', 160),
      email: sanitizeText(settings.email, FIELD_LIMITS.emailMax),
      phone: sanitizeText(settings.phone, FIELD_LIMITS.phoneMax),
      address: sanitizeText(settings.address, 240),
      city: sanitizeText(settings.city || '', 100),
      openingHours: sanitizeText(settings.openingHours || '', 120),
      currency: settings.currency,
      taxRate: Math.max(0, Math.min(50, Number(settings.taxRate) || 0)),
      reminderDaysBefore: Math.max(1, Math.min(14, Math.round(Number(settings.reminderDaysBefore) || 2))),
      emailProvider: settings.emailProvider,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'gymSettings/club');
  }
}

export async function submitContactInquiry(input: {
  fullName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'inquiries'), {
      fullName: sanitizeText(input.fullName, FIELD_LIMITS.fullNameMax),
      email: sanitizeText(input.email, FIELD_LIMITS.emailMax).toLowerCase(),
      phone: sanitizeText(input.phone, FIELD_LIMITS.phoneMax),
      interest: sanitizeText(input.interest, 80),
      message: sanitizeText(input.message, FIELD_LIMITS.messageMax),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'inquiries');
  }
}

export async function updateInquiryStatus(id: string, status: InquiryRecord['status']): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

// ── Explicit One-Click Starter Club Data Seeder (Admin Action Only) ─────────

export async function seedStarterClubData(adminUid: string): Promise<{ plans: number; trainers: number; members: number }> {
  const batch = writeBatch(db);
  const now = new Date();
  const iso = (offsetDays: number) => format(addDays(now, offsetDays), 'yyyy-MM-dd');

  // 1. Settings
  batch.set(doc(db, 'gymSettings', 'club'), {
    ...DEFAULT_GYM_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  // 2. Plans (4 docs)
  const planIds = STARTER_PLANS.map((plan, idx) => {
    const id = `plan_${idx + 1}`;
    batch.set(doc(db, 'membershipPlans', id), {
      ...plan,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, ...plan };
  });

  // 3. Trainers (4 docs)
  STARTER_TRAINERS.forEach((trainer, idx) => {
    batch.set(doc(db, 'trainers', `trainer_${idx + 1}`), {
      ...trainer,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  // 4. Sample Demo Members (compact: 5 docs so total batch <= 20 docs)
  const demoMembers = [
    {
      id: 'demo_m1',
      code: 'IH-26-1041',
      name: 'Rohan Mehta',
      phone: '+91 98450 22190',
      email: 'rohan.mehta@example.com',
      gender: 'male' as const,
      plan: planIds[1],
      startOffset: -88,
      expiryOffset: 2, // Due in 2 days!
      status: 'active' as const,
      payStatus: 'paid' as const,
      method: 'upi' as const,
    },
    {
      id: 'demo_m2',
      code: 'IH-26-1042',
      name: 'Priya Kulkarni',
      phone: '+91 98451 67342',
      email: 'priya.k@example.com',
      gender: 'female' as const,
      plan: planIds[3],
      startOffset: -120,
      expiryOffset: 245,
      status: 'active' as const,
      payStatus: 'paid' as const,
      method: 'card' as const,
    },
    {
      id: 'demo_m3',
      code: 'IH-26-1043',
      name: 'Vikram Singh',
      phone: '+91 99002 18443',
      email: 'vikram.s@example.com',
      gender: 'male' as const,
      plan: planIds[0],
      startOffset: -36,
      expiryOffset: -6, // Overdue!
      status: 'expired' as const,
      payStatus: 'overdue' as const,
      method: 'cash' as const,
    },
    {
      id: 'demo_m4',
      code: 'IH-26-1044',
      name: 'Ananya Sharma',
      phone: '+91 98860 55412',
      email: 'ananya.sharma@example.com',
      gender: 'female' as const,
      plan: planIds[2],
      startOffset: -180,
      expiryOffset: 0, // Due today!
      status: 'active' as const,
      payStatus: 'pending' as const,
      method: 'upi' as const,
    },
    {
      id: 'demo_m5',
      code: 'IH-26-1045',
      name: 'Kabir Joshi',
      phone: '+91 97401 30988',
      email: 'kabir.joshi@example.com',
      gender: 'male' as const,
      plan: planIds[1],
      startOffset: -14,
      expiryOffset: 76,
      status: 'active' as const,
      payStatus: 'paid' as const,
      method: 'cash' as const,
    },
  ];

  demoMembers.forEach((m, i) => {
    batch.set(doc(db, 'members', m.id), {
      membershipCode: m.code,
      ownerUid: '',
      fullName: m.name,
      phone: m.phone,
      email: m.email,
      gender: m.gender,
      dateOfBirth: '1993-05-14',
      address: 'Bengaluru, India',
      emergencyContact: 'Family Contact +91 98000 00000',
      joiningDate: iso(m.startOffset),
      planId: m.plan.id,
      planName: m.plan.name,
      planPrice: m.plan.price,
      startDate: iso(m.startOffset),
      expiryDate: iso(m.expiryOffset),
      nextDueDate: iso(m.expiryOffset),
      status: m.status,
      photoUrl: '',
      notes: 'Starter sample member record',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'payments', `demo_p${i + 1}`), {
      memberId: m.id,
      memberName: m.name,
      ownerUid: '',
      planId: m.plan.id,
      planName: m.plan.name,
      amount: m.plan.price,
      method: m.method,
      status: m.payStatus,
      dueDate: iso(m.expiryOffset > 0 && m.payStatus === 'paid' ? m.startOffset : m.expiryOffset),
      paidDate: m.payStatus === 'paid' ? iso(m.startOffset) : '',
      receiptNumber: `RCP-SEED-0${i + 1}`,
      notes: 'Starter sample payment record',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (m.status === 'active') {
      batch.set(doc(db, 'attendance', `${m.id}_${todayISO()}`), {
        memberId: m.id,
        memberName: m.name,
        ownerUid: '',
        date: todayISO(),
        checkInTime: `0${6 + (i % 3)}:2${i} AM`,
        status: 'present',
        markedBy: adminUid,
        createdAt: serverTimestamp(),
      });
    }
  });

  try {
    await batch.commit();
    return { plans: planIds.length, trainers: STARTER_TRAINERS.length, members: demoMembers.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedStarterClubData');
  }
}
