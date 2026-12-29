import React, { useMemo, useState } from 'react';
import { BellRing, CheckCircle2, CreditCard, Info } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { ReceiptModal } from '../../components/ui/ReceiptModal';
import { useToast } from '../../contexts/ToastContext';
import { markPaymentPaid, queueFeeReminderNotifications, recordPayment } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { MemberRecord, PaymentMethod, PaymentRecord } from '../../lib/types';
import { formatCurrency, formatDateShort, getDaysRemaining, getDueBucket, todayISO } from '../../lib/utils';
import { Modal } from '../../components/ui/MotionPrimitives';

type FeeTab = 'overdue' | 'due_soon' | 'pending' | 'paid';

export function AdminFeesPage() {
  const { members, payments, plans, settings, reloadAll, reloadSlice } = useAdminData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<FeeTab>('overdue');
  const [renewMember, setRenewMember] = useState<MemberRecord | null>(null);
  const [renewPlanId, setRenewPlanId] = useState('');
  const [renewMethod, setRenewMethod] = useState<PaymentMethod>('upi');
  const [renewNotes, setRenewNotes] = useState('');
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const buckets = useMemo(() => {
    const overdue: MemberRecord[] = [];
    const dueSoon: MemberRecord[] = [];
    members.forEach((m) => {
      if (m.status === 'inactive') return;
      const b = getDueBucket(m.nextDueDate || m.expiryDate, settings.reminderDaysBefore);
      if (b === 'overdue') overdue.push(m);
      else if (b === 'due_today' || b === 'due_soon') dueSoon.push(m);
    });
    const pendingPayments = payments.filter((p) => p.status === 'pending' || p.status === 'overdue');
    const paidPayments = payments.filter((p) => p.status === 'paid');
    return { overdue, dueSoon, pendingPayments, paidPayments };
  }, [members, payments, settings.reminderDaysBefore]);

  const openRenew = (m: MemberRecord) => {
    setRenewMember(m);
    setRenewPlanId(m.planId || plans[0]?.id || '');
    setRenewMethod('upi');
    setRenewNotes('Membership renewal');
  };

  const handleRecordRenewal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewMember) return;
    const plan = plans.find((p) => p.id === renewPlanId) || plans[0];
    if (!plan) {
      showToast('No membership plan selected.', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await recordPayment({
        member: renewMember,
        plan,
        amount: plan.price,
        method: renewMethod,
        status: 'paid',
        dueDate: renewMember.nextDueDate || renewMember.expiryDate || todayISO(),
        paidDate: todayISO(),
        notes: renewNotes,
        extendMembership: true,
      });
      showToast(`Recorded ${renewMethod.toUpperCase()} payment · Receipt ${res.receiptNumber}`);
      setRenewMember(null);
      await reloadAll();
      setReceipt({
        id: res.paymentId,
        memberId: renewMember.id,
        memberName: renewMember.fullName,
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        method: renewMethod,
        status: 'paid',
        dueDate: renewMember.nextDueDate || renewMember.expiryDate,
        paidDate: todayISO(),
        receiptNumber: res.receiptNumber,
        notes: renewNotes,
      });
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSettlePending = async (p: PaymentRecord, method: PaymentMethod) => {
    setBusy(true);
    try {
      await markPaymentPaid(p, method);
      showToast(`Marked ${p.receiptNumber} as paid (${method.toUpperCase()}).`);
      await reloadSlice('payments');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleQueueReminders = async () => {
    setBusy(true);
    try {
      const count = await queueFeeReminderNotifications(members, settings.reminderDaysBefore);
      if (count === 0) {
        showToast('No overdue or upcoming fee reminders due right now.', 'info');
      } else {
        showToast(
          `Queued ${count} reminder record(s) in Notifications. Configure an email provider in Cloud Functions for automated email delivery.`,
          'info'
        );
      }
      await reloadSlice('notifications');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === renewPlanId) || plans[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Fee Management</h1>
          <p className="text-sm text-[#929A91] mt-1">
            Track overdue balances, upcoming due dates ({settings.reminderDaysBefore}-day window), renewals, and receipts.
          </p>
        </div>
        <button
          onClick={() => void handleQueueReminders()}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#151B16] border border-[#C6FF3D]/35 text-[#C6FF3D] text-xs font-semibold hover:bg-[#1B231C] transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          <BellRing className="w-4 h-4" />
          Queue Due Reminders
        </button>
      </div>

      {/* Honest Provider Status Note */}
      <div className="rounded-xl bg-[#111512] border border-white/[0.09] px-5 py-3.5 flex items-start gap-3 text-xs text-[#929A91]">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Email reminder provider status:{' '}
          <span className="text-white font-medium">
            {settings.emailProvider === 'not_configured' ? 'Not configured (in-app queue only)' : settings.emailProvider.toUpperCase()}
          </span>
          . Clicking &ldquo;Queue Due Reminders&rdquo; creates verified in-app reminder records in Firestore; outbound emails run once you deploy <span className="font-mono-data text-white">/functions/index.ts</span> with your provider API key.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-5">
          <p className="text-xs text-[#929A91]">Overdue Members</p>
          <p className="font-display text-4xl font-bold text-rose-400 tabular-nums mt-1">{buckets.overdue.length}</p>
        </div>
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-5">
          <p className="text-xs text-[#929A91]">Due Today / ≤{settings.reminderDaysBefore}d</p>
          <p className="font-display text-4xl font-bold text-amber-300 tabular-nums mt-1">{buckets.dueSoon.length}</p>
        </div>
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-5">
          <p className="text-xs text-[#929A91]">Pending Invoices</p>
          <p className="font-display text-4xl font-bold tabular-nums mt-1">{buckets.pendingPayments.length}</p>
        </div>
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-5">
          <p className="text-xs text-[#929A91]">Paid Receipts</p>
          <p className="font-display text-4xl font-bold text-[#C6FF3D] tabular-nums mt-1">{buckets.paidPayments.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#111512] border border-white/[0.09] w-fit">
        {[
          { id: 'overdue' as const, label: `Overdue (${buckets.overdue.length})` },
          { id: 'due_soon' as const, label: `Due Soon (${buckets.dueSoon.length})` },
          { id: 'pending' as const, label: `Pending Fees (${buckets.pendingPayments.length})` },
          { id: 'paid' as const, label: `Paid (${buckets.paidPayments.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id ? 'bg-[#C6FF3D] text-[#090B0A]' : 'text-[#929A91] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden">
        {(tab === 'overdue' || tab === 'due_soon') && (
          <div className="divide-y divide-white/[0.06]">
            {(tab === 'overdue' ? buckets.overdue : buckets.dueSoon).length === 0 ? (
              <div className="p-12 text-center text-sm text-[#929A91]">
                No members in this fee bucket.
              </div>
            ) : (
              (tab === 'overdue' ? buckets.overdue : buckets.dueSoon).map((m) => {
                const days = getDaysRemaining(m.nextDueDate || m.expiryDate);
                return (
                  <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]">
                    <div>
                      <p className="font-semibold text-white">{m.fullName}</p>
                      <p className="text-xs text-[#929A91] mt-0.5 tabular-nums">
                        {m.membershipCode} · {m.planName} · Due {formatDateShort(m.nextDueDate || m.expiryDate)} ·{' '}
                        <span className={days < 0 ? 'text-rose-400' : 'text-amber-300'}>
                          {days < 0 ? `${Math.abs(days)} days overdue` : days === 0 ? 'Due today' : `Due in ${days} day(s)`}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono-data text-sm text-white tabular-nums">
                        {formatCurrency(m.planPrice, settings.currency)}
                      </span>
                      <button
                        onClick={() => openRenew(m)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66] transition-colors whitespace-nowrap"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        Collect Fee
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'pending' && (
          <div className="divide-y divide-white/[0.06]">
            {buckets.pendingPayments.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#929A91]">All invoices are settled.</div>
            ) : (
              buckets.pendingPayments.map((p) => (
                <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white">{p.memberName}</p>
                    <p className="text-xs text-[#929A91] mt-0.5">
                      <span className="font-mono-data">{p.receiptNumber}</span> · {p.planName} · Due {formatDateShort(p.dueDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="font-mono-data text-sm mr-2 tabular-nums">
                      {formatCurrency(p.amount, settings.currency)}
                    </span>
                    <button
                      disabled={busy}
                      onClick={() => void handleSettlePending(p, 'cash')}
                      className="px-3 py-1.5 rounded-lg border border-white/[0.12] text-xs text-white hover:bg-white/[0.06]"
                    >
                      Mark Cash Paid
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => void handleSettlePending(p, 'upi')}
                      className="px-3 py-1.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66]"
                    >
                      Mark UPI Paid
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'paid' && (
          <div className="divide-y divide-white/[0.06]">
            {buckets.paidPayments.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#929A91]">No paid receipts recorded yet.</div>
            ) : (
              buckets.paidPayments.map((p) => (
                <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white">{p.memberName}</p>
                    <p className="text-xs text-[#929A91] mt-0.5">
                      <span className="font-mono-data">{p.receiptNumber}</span> · {p.method.toUpperCase()} · Paid {formatDateShort(p.paidDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono-data text-sm text-[#C6FF3D] tabular-nums">
                      {formatCurrency(p.amount, settings.currency)}
                    </span>
                    <button
                      onClick={() => setReceipt(p)}
                      className="px-3 py-1.5 rounded-lg border border-white/[0.12] text-xs text-white hover:bg-white/[0.06]"
                    >
                      View Receipt
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Collect Payment / Renewal Modal */}
      <Modal
        open={Boolean(renewMember)}
        onClose={() => setRenewMember(null)}
        title="Record Renewal Payment"
        subtitle={renewMember ? `${renewMember.fullName} · ${renewMember.membershipCode}` : undefined}
      >
        <form onSubmit={handleRecordRenewal} className="space-y-4">
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Renewal Plan</label>
            <select
              value={renewPlanId}
              onChange={(e) => setRenewPlanId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatCurrency(p.price, settings.currency)} ({p.durationDays} days)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {(['upi', 'cash', 'card'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setRenewMethod(m)}
                  className={`py-2.5 rounded-xl text-xs font-semibold uppercase border transition-colors ${
                    renewMethod === m
                      ? 'bg-[#C6FF3D] text-[#090B0A] border-[#C6FF3D]'
                      : 'bg-[#090B0A] text-[#929A91] border-white/[0.1] hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Notes</label>
            <input
              value={renewNotes}
              onChange={(e) => setRenewNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
            />
          </div>
          <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
            <span className="text-xs text-[#929A91]">Amount Due</span>
            <span className="font-display text-3xl font-bold text-[#C6FF3D] tabular-nums">
              {formatCurrency(selectedPlan?.price || 0, settings.currency)}
            </span>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setRenewMember(null)} className="px-4 py-2 rounded-lg border border-white/[0.12] text-sm text-white">Cancel</button>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] disabled:opacity-60">
              <CheckCircle2 className="w-4 h-4" />
              {busy ? 'Recording...' : 'Confirm & Issue Receipt'}
            </button>
          </div>
        </form>
      </Modal>

      <ReceiptModal payment={receipt} settings={settings} onClose={() => setReceipt(null)} />
    </div>
  );
}
