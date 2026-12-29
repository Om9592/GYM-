import React from 'react';
import { Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CurrencyCode, GymSettings, PaymentRecord } from '../../lib/types';
import { formatCurrency, formatDateShort } from '../../lib/utils';

export function ReceiptModal({
  payment,
  settings,
  onClose,
}: {
  payment: PaymentRecord | null;
  settings?: GymSettings;
  onClose: () => void;
}) {
  const currency: CurrencyCode = settings?.currency || 'INR';

  return (
    <AnimatePresence>
      {payment && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm no-print"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg rounded-2xl bg-[#111512] border border-white/[0.12] p-6 sm:p-8 shadow-2xl print-receipt"
          >
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-white/[0.09]">
              <div>
                <p className="font-display text-2xl font-bold tracking-[0.04em] uppercase">
                  {settings?.gymName || 'IRONHOUSE'}
                </p>
                <p className="text-xs text-[#929A91] mt-1">
                  {settings?.address || '14 Indiranagar 100 Feet Road'} · {settings?.city || 'Bengaluru'}
                </p>
                <p className="text-xs text-[#929A91]">{settings?.email || 'concierge@ironhouseclub.com'}</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 -mr-2 rounded-lg text-[#929A91] hover:text-white hover:bg-white/[0.06] no-print"
                aria-label="Close receipt"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#929A91]">
                <span>Receipt Number</span>
                <span className="font-mono-data text-white">{payment.receiptNumber}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#929A91]">Member</span>
                <span className="font-medium">{payment.memberName}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#929A91]">Membership Plan</span>
                <span className="font-medium">{payment.planName}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#929A91]">Payment Method</span>
                <span className="uppercase font-mono-data text-xs">{payment.method}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#929A91]">Due Date</span>
                <span className="tabular-nums">{formatDateShort(payment.dueDate)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#929A91]">Paid Date</span>
                <span className="tabular-nums">{payment.paidDate ? formatDateShort(payment.paidDate) : 'Pending'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#929A91]">Status</span>
                <span
                  className={`font-medium capitalize ${
                    payment.status === 'paid'
                      ? 'text-[#C6FF3D]'
                      : payment.status === 'overdue'
                      ? 'text-rose-400'
                      : 'text-amber-300'
                  }`}
                >
                  {payment.status}
                </span>
              </div>

              <div className="pt-5 mt-2 border-t border-white/[0.09] flex items-baseline justify-between">
                <span className="text-sm text-[#929A91]">Total Amount</span>
                <span className="font-display text-4xl font-bold tabular-nums tracking-tight">
                  {formatCurrency(payment.amount, currency)}
                </span>
              </div>

              {payment.notes && (
                <p className="text-xs text-[#929A91] pt-2 leading-relaxed">{payment.notes}</p>
              )}
            </div>

            <div className="pt-4 border-t border-white/[0.09] flex items-center justify-between gap-3 no-print">
              <p className="text-xs text-[#929A91]">Electronic payment receipt</p>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
