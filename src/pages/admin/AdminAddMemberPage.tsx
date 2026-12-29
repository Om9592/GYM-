import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useToast } from '../../contexts/ToastContext';
import { createMemberWithPayment } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { Gender, PaymentMethod, PaymentStatus } from '../../lib/types';
import { calculateExpiryDate, formatCurrency, formatDateShort, todayISO } from '../../lib/utils';
import { isValidEmail } from '../../lib/validation';

export function AdminAddMemberPage() {
  const { plans, settings, reloadAll } = useAdminData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const activePlans = useMemo(() => plans.filter((p) => p.status === 'active'), [plans]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [joiningDate, setJoiningDate] = useState(todayISO());
  const [startDate, setStartDate] = useState(todayISO());
  const [planId, setPlanId] = useState(activePlans[0]?.id || '');
  const [photoUrl, setPhotoUrl] = useState('');
  const [ownerUid, setOwnerUid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('paid');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const selectedPlan = useMemo(
    () => activePlans.find((p) => p.id === planId) || activePlans[0] || null,
    [activePlans, planId]
  );

  const computedExpiry = useMemo(
    () => (selectedPlan ? calculateExpiryDate(startDate, selectedPlan.durationDays) : ''),
    [selectedPlan, startDate]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) {
      showToast('Create an active membership plan before adding members.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showToast('Enter a valid member email address.', 'error');
      return;
    }

    setBusy(true);
    try {
      const res = await createMemberWithPayment({
        fullName,
        phone,
        email,
        gender,
        dateOfBirth,
        address,
        emergencyContact,
        joiningDate,
        startDate,
        plan: selectedPlan,
        photoUrl,
        ownerUid,
        paymentMethod,
        paymentStatus,
        notes,
      });
      showToast(`Member added. Receipt ${res.receiptNumber} generated.`);
      await reloadAll();
      navigate('/admin/members');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link to="/admin/members" className="inline-flex items-center gap-2 text-xs text-[#929A91] hover:text-white mb-3">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to members
        </Link>
        <h1 className="font-display text-4xl font-bold tracking-tight">Enroll New Member</h1>
        <p className="text-sm text-[#929A91] mt-1">
          Expiry date, next payment due date, receipt record, and welcome notice are calculated and saved atomically.
        </p>
      </div>

      {activePlans.length === 0 ? (
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-8 text-center">
          <p className="text-sm text-[#929A91] mb-4">You need at least one active membership plan to enroll a member.</p>
          <Link to="/admin/plans" className="px-5 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold">
            Create Membership Plan
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl bg-[#111512] border border-white/[0.09] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold">Personal Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Full name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Phone number *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Email address *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Date of birth</label>
                <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Joining date *</label>
                <input type="date" required value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#929A91] mb-1.5">Address</label>
                <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Emergency contact</label>
                <input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} placeholder="Name + phone" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div>
                <label className="block text-xs text-[#929A91] mb-1.5">Profile photo URL (optional)</label>
                <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#929A91] mb-1.5">Linked Firebase User UID (optional — grants Member Portal access)</label>
                <input value={ownerUid} onChange={(e) => setOwnerUid(e.target.value)} placeholder="Paste member's Auth UID to link portal" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-xs font-mono-data text-white focus:border-[#C6FF3D] outline-none" />
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] space-y-4">
              <h2 className="font-display text-2xl font-bold">Membership & Fee</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#929A91] mb-1.5">Membership plan *</label>
                  <select
                    value={selectedPlan?.id || ''}
                    onChange={(e) => setPlanId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
                  >
                    {activePlans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.durationLabel} — {formatCurrency(p.price, settings.currency)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#929A91] mb-1.5">Membership start date *</label>
                  <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-[#929A91] mb-1.5">Payment method</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#929A91] mb-1.5">Payment status</label>
                  <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
                    <option value="paid">Paid in full</option>
                    <option value="pending">Pending balance</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#929A91] mb-1.5">Notes</label>
                  <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Training goals, injury history, or locker preference" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none resize-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Live Fee Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-[#111512] border border-[#C6FF3D]/35 p-6 sticky top-24">
              <p className="text-xs font-medium text-[#C6FF3D] mb-4">Calculated Summary</p>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-[#929A91]">Plan</span>
                  <span className="font-medium text-right">{selectedPlan?.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#929A91]">Duration</span>
                  <span className="tabular-nums">{selectedPlan?.durationDays} days</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#929A91]">Start Date</span>
                  <span className="tabular-nums">{formatDateShort(startDate)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#929A91]">Auto Expiry Date</span>
                  <span className="tabular-nums text-white font-medium">{formatDateShort(computedExpiry)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#929A91]">Next Due Date</span>
                  <span className="tabular-nums">{formatDateShort(computedExpiry)}</span>
                </div>
              </div>

              <div className="pt-5 mt-5 border-t border-white/[0.09] flex items-baseline justify-between">
                <span className="text-xs text-[#929A91]">Fee Amount</span>
                <span className="font-display text-4xl font-bold text-[#C6FF3D] tabular-nums">
                  {formatCurrency(selectedPlan?.price || 0, settings.currency)}
                </span>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-6 w-full py-3 rounded-xl bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#D4FF66] transition-colors disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                {busy ? 'Enrolling...' : 'Enroll & Generate Receipt'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
