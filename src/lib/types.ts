export type UserRole = 'admin' | 'member';

export type MemberStatus = 'active' | 'expired' | 'inactive';
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type PaymentMethod = 'cash' | 'upi' | 'card';
export type PaymentStatus = 'paid' | 'pending' | 'overdue';
export type AttendanceStatus = 'present' | 'absent';
export type NotificationType = 'due_soon' | 'due_today' | 'overdue' | 'payment' | 'welcome' | 'general';
export type DeliveryStatus = 'queued' | 'sent' | 'manual_only';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';
export type EmailProvider = 'not_configured' | 'resend' | 'sendgrid' | 'smtp';

export const BOOTSTRAP_ADMIN_EMAIL = 'omgupta9592@gmail.com';

export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  fullNameMax: 100,
  emailMax: 160,
  phoneMax: 30,
  addressMax: 300,
  emergencyContactMax: 120,
  notesMax: 500,
  planNameMax: 80,
  descriptionMax: 500,
  benefitsMaxCount: 12,
  benefitItemMax: 120,
  messageMax: 1000,
  notifTitleMax: 120,
  notifMessageMax: 600,
  urlMax: 500,
} as const;

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  photoUrl?: string;
  memberId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MembershipPlan {
  id: string;
  name: string;
  targetAudience?: string;
  durationDays: number;
  durationLabel: string;
  price: number;
  description: string;
  benefits: string[];
  featured?: boolean;
  status: 'active' | 'inactive';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MemberRecord {
  id: string;
  membershipCode: string;
  ownerUid?: string;
  fullName: string;
  phone: string;
  email: string;
  gender?: Gender;
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
  joiningDate: string;
  planId: string;
  planName: string;
  planPrice: number;
  startDate: string;
  expiryDate: string;
  nextDueDate: string;
  status: MemberStatus;
  photoUrl?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  memberId: string;
  memberName: string;
  ownerUid?: string;
  planId: string;
  planName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  dueDate: string;
  paidDate?: string;
  receiptNumber: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  ownerUid?: string;
  date: string;
  checkInTime: string;
  status: AttendanceStatus;
  markedBy: string;
  createdAt?: unknown;
}

export interface NotificationRecord {
  id: string;
  memberId?: string;
  ownerUid?: string;
  recipientName?: string;
  recipientEmail?: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  deliveryStatus: DeliveryStatus;
  scheduledFor?: string;
  createdAt?: unknown;
}

export interface TrainerRecord {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experience: string;
  credentials?: string;
  bio: string;
  photoUrl?: string;
  status: 'active' | 'inactive';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GymSettings {
  gymName: string;
  tagline?: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  openingHours?: string;
  currency: CurrencyCode;
  taxRate?: number;
  reminderDaysBefore: number;
  emailProvider: EmailProvider;
  updatedAt?: unknown;
}

export interface InquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  interest?: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt?: unknown;
}
