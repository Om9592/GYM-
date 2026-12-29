import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  CalendarCheck,
  Check,
  Copy,
  CreditCard,
  LogOut,
  Printer,
  User,
} from 'lucide-react';
import { ReceiptModal } from '../../components/ui/ReceiptModal';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  fetchAttendanceForOwner,
  fetchGymSettings,
  fetchMemberByOwnerUid,
  fetchNotificationsForOwner,
  fetchPaymentsForOwner,
  markNotificationRead,
  updateOwnMemberProfile,
  updateUserProfileSelf,
} from '../../lib/db';
import { DEFAULT_GYM_SETTINGS } from '../../lib/defaults';
import { extractFriendlyError } from '../../lib/firebase';
import type {
  AttendanceRecord,
  GymSettings,
  MemberRecord,
  NotificationRecord,
  PaymentRecord,
} from '../../lib/types';
import {
  formatCurrency,
  formatDateShort,
  getDaysRemaining,
  getMemberProgressPercent,
} from '../../lib/utils';
import { EASE_PREMIUM, SkeletonRows } from '../../components/ui/MotionPrimitives';

type MemberTab = 'overview' | 'payments' | 'attendance' | 'notifications' | 'profile';

export function MemberDashboardPage() {
  const { user, profile, isAdmin, logout, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<MemberTab>('overview');
  const [member, setMember] = useState<MemberRecord | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [settings, setSettings] = useState<GymSettings>(DEFAULT_GYM_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    emergencyContact: '',
    dateOfBirth: '',
  });

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [m, pay, att, notif, s] = await Promise.all([
        fetchMemberByOwnerUid(user.uid),
        fetchPaymentsForOwner(user.uid),
        fetchAttendanceForOwner(user.uid),
        fetchNotificationsForOwner(user.uid),
        fetchGymSettings(),
      ]);
      setMember(m);
      setPayments(pay);
      setAttendance(att);
      setNotifications(notif);
      if (s) setSettings(s);
      setForm({
        fullName: profile?.fullName || m?.fullName || user.displayName || '',
        phone: m?.phone || profile?.phone || '',
        address: m?.address || '',
        emergencyContact: m?.emergencyContact || '',
        dateOfBirth: m?.dateOfBirth || '',
      });
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [user, profile?.fullName, profile?.phone, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCopyUid = () => {
    if (!user) return;
    void navigator.clipboard?.writeText(user.uid);
    showToast('Copied your Member Auth UID.');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await updateUserProfileSelf(user.uid, {
        fullName: form.fullName,
        phone: form.phone,
      });
      if (member) {
        await updateOwnMemberProfile(member.id, {
          phone: form.phone,
          address: form.address,
          emergencyContact: form.emergencyContact,
          dateOfBirth: form.dateOfBirth,
        });
      }
      await refreshProfile();
      await loadData();
      showToast('Profile saved.');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const daysRemaining = member ? getDaysRemaining(member.expiryDate) : 0;
  const progressPct = member ? getMemberProgressPercent(member) : 0;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#090B0A] text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 bg-[#090B0A]/90 backdrop-blur-xl border-b border-white/[0.08] no-print">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.04em] uppercase whitespace-nowrap">
            IRONHOUSE
          </Link>
          <div className="flex items-center gap-3 shrink-0">
            {isAdmin && (
              <Link
                to="/admin"
                className="px-3.5 py-2 rounded-lg border border-white/[0.14] text-xs font-medium text-white hover:bg-white/[0.06] whitespace-nowrap"
              >
                Admin Console
              </Link>
            )}
            <button
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/[0.12] text-xs text-[#929A91] hover:text-white hover:bg-white/[0.06]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 space-y-8">
        <div>
          <p className="text-xs text-[#C6FF3D] font-medium">Member Portal</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-1">
            Welcome, {profile?.fullName || user?.displayName || 'Member'}
          </h1>
          <p className="text-sm text-[#929A91] mt-1">{user?.email}</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#111512] border border-white/[0.09] w-fit no-print">
          {[
            { id: 'overview' as const, label: 'Overview', icon: User },
            { id: 'payments' as const, label: 'Payments', icon: CreditCard },
            { id: 'attendance' as const, label: 'Attendance', icon: CalendarCheck },
            { id: 'notifications' as const, label: unreadNotifs > 0 ? `Notices (${unreadNotifs})` : 'Notices', icon: Bell },
            { id: 'profile' as const, label: 'Edit Profile', icon: User },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  tab === t.id ? 'bg-[#C6FF3D] text-[#090B0A]' : 'text-[#929A91] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <SkeletonRows rows={5} />
        ) : (
          <>
            {tab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Digital Membership Card */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE_PREMIUM }}
                  className="lg:col-span-6 rounded-3xl p-7 sm:p-9 bg-gradient-to-br from-[#171E18] via-[#111512] to-[#0B0D0C] border border-[#C6FF3D]/30 relative overflow-hidden flex flex-col justify-between min-h-[260px]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#C6FF3D]/12 blur-[70px]"
                  />
                  <div className="relative flex items-start justify-between gap-4">
                    <div>
                      <p className="font-display text-2xl font-bold tracking-[0.06em] uppercase">
                        {settings.gymName || 'IRONHOUSE'}
                      </p>
                      <p className="text-xs text-[#929A91] mt-0.5">Digital Membership Card</p>
                    </div>
                    <span
                      className={`text-xs font-semibold capitalize ${
                        member?.status === 'active'
                          ? 'text-[#C6FF3D]'
                          : member?.status === 'expired'
                          ? 'text-rose-400'
                          : 'text-[#929A91]'
                      }`}
                    >
                      {member ? member.status : 'Pending Link'}
                    </span>
                  </div>

                  <div className="relative mt-10">
                    <p className="text-xs text-[#929A91]">Member Name</p>
                    <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-0.5">
                      {member?.fullName || profile?.fullName || 'Club Member'}
                    </p>
                  </div>

                  <div className="relative mt-8 pt-5 border-t border-white/[0.1] grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-[#929A91]">Member ID</p>
                      <p className="font-mono-data text-white mt-1 truncate">{member?.membershipCode || 'Unlinked'}</p>
                    </div>
                    <div>
                      <p className="text-[#929A91]">Plan</p>
                      <p className="text-white font-medium mt-1 truncate">{member?.planName || 'None'}</p>
                    </div>
                    <div>
                      <p className="text-[#929A91]">Valid Thru</p>
                      <p className="tabular-nums text-white mt-1">{member ? formatDateShort(member.expiryDate) : '—'}</p>
                    </div>
                  </div>
                </motion.div>

                {/* Status & Animated Progress */}
                <div className="lg:col-span-6 rounded-2xl bg-[#111512] border border-white/[0.09] p-7 flex flex-col justify-between">
                  {member ? (
                    <>
                      <div>
                        <p className="text-xs text-[#929A91]">Membership Cycle</p>
                        <div className="flex items-baseline justify-between gap-4 mt-2">
                          <h2 className="font-display text-4xl font-bold tabular-nums text-[#C6FF3D]">
                            {daysRemaining < 0
                              ? `${Math.abs(daysRemaining)} days overdue`
                              : `${daysRemaining} days left`}
                          </h2>
                          <span className="font-mono-data text-xs text-[#929A91] tabular-nums">{progressPct}% elapsed</span>
                        </div>

                        <div className="mt-5 h-2.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: progressPct / 100 }}
                            transition={{ duration: 0.9, ease: EASE_PREMIUM }}
                            style={{ transformOrigin: '0% 50%' }}
                            className={`h-full rounded-full ${
                              daysRemaining < 0 ? 'bg-rose-400' : daysRemaining <= 3 ? 'bg-amber-300' : 'bg-[#C6FF3D]'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-6 mt-6 border-t border-white/[0.08] text-sm">
                        <div>
                          <p className="text-xs text-[#929A91]">Start Date</p>
                          <p className="mt-1 tabular-nums">{formatDateShort(member.startDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#929A91]">Expiry Date</p>
                          <p className="mt-1 tabular-nums">{formatDateShort(member.expiryDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#929A91]">Next Fee Due</p>
                          <p className="mt-1 tabular-nums">{formatDateShort(member.nextDueDate || member.expiryDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#929A91]">Check-ins Logged</p>
                          <p className="mt-1 tabular-nums">{attendance.filter((a) => a.status === 'present').length} sessions</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col justify-center h-full">
                      <h2 className="font-display text-3xl font-bold">Connect your club roster</h2>
                      <p className="text-sm text-[#929A91] leading-relaxed mt-2">
                        Your account is active, but an admin has not yet linked it to a gym membership record. Share your Auth UID below at the front desk to sync your membership card, fee receipts, and attendance history.
                      </p>
                      <div className="mt-5 flex items-center gap-2 p-3 rounded-xl bg-[#090B0A] border border-white/[0.1]">
                        <span className="font-mono-data text-xs text-white flex-1 truncate">{user?.uid}</span>
                        <button
                          onClick={handleCopyUid}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'payments' && (
              <div className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden">
                {payments.length === 0 ? (
                  <div className="p-12 text-center text-sm text-[#929A91]">No payment records linked to your account yet.</div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {payments.map((p) => (
                      <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="font-mono-data text-xs text-white">{p.receiptNumber}</p>
                          <p className="text-sm font-medium mt-0.5">{p.planName}</p>
                          <p className="text-xs text-[#929A91] tabular-nums">
                            {p.method.toUpperCase()} · {formatDateShort(p.paidDate || p.dueDate)} ·{' '}
                            <span className={p.status === 'paid' ? 'text-[#C6FF3D]' : p.status === 'overdue' ? 'text-rose-400' : 'text-amber-300'}>
                              {p.status}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="font-mono-data text-sm tabular-nums">{formatCurrency(p.amount, settings.currency)}</span>
                          <button
                            onClick={() => setReceipt(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.12] text-xs hover:bg-white/[0.06]"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Receipt
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'attendance' && (
              <div className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden">
                {attendance.length === 0 ? (
                  <div className="p-12 text-center text-sm text-[#929A91]">No attendance records logged yet.</div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {attendance.map((a) => (
                      <div key={a.id} className="px-6 py-4 flex items-center justify-between text-sm">
                        <span className="tabular-nums">{formatDateShort(a.date)}</span>
                        <span className="text-xs text-[#929A91] tabular-nums">{a.checkInTime}</span>
                        <span className={a.status === 'present' ? 'text-xs text-[#C6FF3D] font-medium' : 'text-xs text-rose-400 font-medium'}>
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'notifications' && (
              <div className="rounded-2xl bg-[#111512] border border-white/[0.09] divide-y divide-white/[0.06]">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center text-sm text-[#929A91]">You have no new notices.</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-5 flex items-start justify-between gap-4 ${n.read ? 'opacity-65' : ''}`}>
                      <div>
                        <p className="text-sm font-semibold text-white">{n.title}</p>
                        <p className="text-xs text-[#CFD6CE] mt-1 leading-relaxed">{n.message}</p>
                      </div>
                      {!n.read && (
                        <button
                          onClick={() => void handleMarkRead(n.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/[0.12] text-xs shrink-0 hover:bg-white/[0.06]"
                        >
                          <Check className="w-3.5 h-3.5" /> Read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="max-w-xl rounded-2xl bg-[#111512] border border-white/[0.09] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-3xl font-bold">Edit Profile</h2>
                <div>
                  <label className="block text-xs text-[#929A91] mb-1.5">Full Name</label>
                  <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-[#929A91] mb-1.5">Phone Number</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
                </div>
                {member && (
                  <>
                    <div>
                      <label className="block text-xs text-[#929A91] mb-1.5">Date of Birth</label>
                      <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs text-[#929A91] mb-1.5">Address</label>
                      <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs text-[#929A91] mb-1.5">Emergency Contact</label>
                      <input value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
                    </div>
                  </>
                )}
                <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            )}
          </>
        )}
      </main>

      <ReceiptModal payment={receipt} settings={settings} onClose={() => setReceipt(null)} />
    </div>
  );
}
