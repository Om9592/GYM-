import React, { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { ReceiptModal } from '../../components/ui/ReceiptModal';
import type { PaymentRecord, PaymentStatus } from '../../lib/types';
import { exportToCSV, formatCurrency, formatDateShort } from '../../lib/utils';

export function AdminPaymentsPage() {
  const { payments, settings } = useAdminData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.memberName.toLowerCase().includes(q) ||
        p.receiptNumber.toLowerCase().includes(q) ||
        p.planName.toLowerCase().includes(q) ||
        p.method.toLowerCase().includes(q)
      );
    });
  }, [payments, search, statusFilter]);

  const totalCollected = useMemo(
    () => filtered.filter((p) => p.status === 'paid').reduce((s, p) => s + (p.amount || 0), 0),
    [filtered]
  );

  const handleExport = () => {
    exportToCSV(
      'ironhouse-payments',
      ['Receipt', 'Member', 'Plan', 'Amount', 'Method', 'Status', 'Due Date', 'Paid Date'],
      filtered.map((p) => [
        p.receiptNumber,
        p.memberName,
        p.planName,
        p.amount,
        p.method.toUpperCase(),
        p.status,
        p.dueDate,
        p.paidDate || '',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Payments Ledger</h1>
          <p className="text-sm text-[#929A91] mt-1 tabular-nums">
            {filtered.length} records · Collected {formatCurrency(totalCollected, settings.currency)}
          </p>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/[0.14] text-xs font-medium text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search receipt, member, plan, method..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111512] border border-white/[0.09] self-start">
          {(['all', 'paid', 'pending', 'overdue'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                statusFilter === s ? 'bg-[#C6FF3D] text-[#090B0A]' : 'text-[#929A91] hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#929A91]">No payment records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-[#929A91]">
                  <th className="py-3.5 px-5">Receipt</th>
                  <th className="py-3.5 px-4">Member</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5 font-mono-data text-xs whitespace-nowrap">{p.receiptNumber}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-white">{p.memberName}</p>
                      <p className="text-xs text-[#929A91]">{p.planName}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono-data text-xs uppercase text-[#CFD6CE]">{p.method}</td>
                    <td className="py-3.5 px-4 text-xs text-[#929A91] tabular-nums whitespace-nowrap">
                      {formatDateShort(p.paidDate || p.dueDate)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-medium capitalize ${
                          p.status === 'paid'
                            ? 'text-[#C6FF3D]'
                            : p.status === 'overdue'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-data tabular-nums whitespace-nowrap">
                      {formatCurrency(p.amount, settings.currency)}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => setReceipt(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.1] text-xs text-white hover:bg-white/[0.06]"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ReceiptModal payment={receipt} settings={settings} onClose={() => setReceipt(null)} />
    </div>
  );
}
