import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { exportToCSV, formatCurrency, todayISO } from '../../lib/utils';

export function AdminReportsPage() {
  const { members, payments, settings } = useAdminData();
  const currentMonth = todayISO().slice(0, 7);
  const currentYear = todayISO().slice(0, 4);

  const summary = useMemo(() => {
    const monthlyRevenue = payments
      .filter((p) => p.status === 'paid' && (p.paidDate || p.dueDate).startsWith(currentMonth))
      .reduce((s, p) => s + (p.amount || 0), 0);
    const yearlyRevenue = payments
      .filter((p) => p.status === 'paid' && (p.paidDate || p.dueDate).startsWith(currentYear))
      .reduce((s, p) => s + (p.amount || 0), 0);
    const pendingTotal = payments
      .filter((p) => p.status !== 'paid')
      .reduce((s, p) => s + (p.amount || 0), 0);
    const activeCount = members.filter((m) => m.status === 'active').length;
    const expiredCount = members.filter((m) => m.status === 'expired').length;
    return { monthlyRevenue, yearlyRevenue, pendingTotal, activeCount, expiredCount };
  }, [members, payments, currentMonth, currentYear]);

  const salesByPlan = useMemo(() => {
    const map = new Map<string, { plan: string; revenue: number; count: number }>();
    payments
      .filter((p) => p.status === 'paid')
      .forEach((p) => {
        const cur = map.get(p.planName) || { plan: p.planName, revenue: 0, count: 0 };
        cur.revenue += p.amount || 0;
        cur.count += 1;
        map.set(p.planName, cur);
      });
    return Array.from(map.values());
  }, [payments]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-sm text-[#929A91] mt-1">
          Financial totals, membership sales breakdown, and downloadable CSV exports.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <p className="text-xs text-[#929A91]">Monthly Revenue ({currentMonth})</p>
          <p className="font-display text-4xl font-bold text-[#C6FF3D] tabular-nums mt-2">
            {formatCurrency(summary.monthlyRevenue, settings.currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <p className="text-xs text-[#929A91]">Yearly Revenue ({currentYear})</p>
          <p className="font-display text-4xl font-bold tabular-nums mt-2">
            {formatCurrency(summary.yearlyRevenue, settings.currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <p className="text-xs text-[#929A91]">Active vs Expired</p>
          <p className="font-display text-4xl font-bold tabular-nums mt-2">
            <span className="text-[#C6FF3D]">{summary.activeCount}</span>
            <span className="text-white/25 mx-2">/</span>
            <span className="text-rose-400">{summary.expiredCount}</span>
          </p>
        </div>
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <p className="text-xs text-[#929A91]">Pending / Overdue Fees</p>
          <p className="font-display text-4xl font-bold text-rose-400 tabular-nums mt-2">
            {formatCurrency(summary.pendingTotal, settings.currency)}
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
        <h2 className="font-display text-2xl font-bold mb-1">Revenue by Membership Plan</h2>
        <p className="text-xs text-[#929A91] mb-6">Sum of paid receipts grouped by plan tier</p>
        {salesByPlan.length === 0 ? (
          <p className="text-sm text-[#929A91] py-12 text-center">Record payments to view plan revenue analytics.</p>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByPlan}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="plan" stroke="#929A91" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#929A91" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111512',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                  formatter={(v: unknown) => formatCurrency(Number(v) || 0, settings.currency)}
                />
                <Bar dataKey="revenue" fill="#C6FF3D" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
        <h2 className="font-display text-2xl font-bold mb-4">Downloadable CSV Reports</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() =>
              exportToCSV(
                'ironhouse-members-roster',
                ['Code', 'Full Name', 'Email', 'Phone', 'Plan', 'Price', 'Joined', 'Expiry', 'Status'],
                members.map((m) => [m.membershipCode, m.fullName, m.email, m.phone, m.planName, m.planPrice, m.joiningDate, m.expiryDate, m.status])
              )
            }
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#090B0A] border border-white/[0.09] hover:border-[#C6FF3D]/40 transition-colors text-left"
          >
            <div>
              <p className="text-sm font-medium text-white">Full Member Roster</p>
              <p className="text-xs text-[#929A91] tabular-nums">{members.length} rows</p>
            </div>
            <Download className="w-4 h-4 text-[#C6FF3D] shrink-0" />
          </button>

          <button
            onClick={() =>
              exportToCSV(
                'ironhouse-revenue-ledger',
                ['Receipt', 'Member', 'Plan', 'Method', 'Amount', 'Status', 'Paid Date'],
                payments.filter((p) => p.status === 'paid').map((p) => [p.receiptNumber, p.memberName, p.planName, p.method, p.amount, p.status, p.paidDate])
              )
            }
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#090B0A] border border-white/[0.09] hover:border-[#C6FF3D]/40 transition-colors text-left"
          >
            <div>
              <p className="text-sm font-medium text-white">Paid Revenue Ledger</p>
              <p className="text-xs text-[#929A91] tabular-nums">{payments.filter((p) => p.status === 'paid').length} rows</p>
            </div>
            <Download className="w-4 h-4 text-[#C6FF3D] shrink-0" />
          </button>

          <button
            onClick={() =>
              exportToCSV(
                'ironhouse-pending-fees',
                ['Receipt', 'Member', 'Plan', 'Amount', 'Status', 'Due Date'],
                payments.filter((p) => p.status !== 'paid').map((p) => [p.receiptNumber, p.memberName, p.planName, p.amount, p.status, p.dueDate])
              )
            }
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#090B0A] border border-white/[0.09] hover:border-[#C6FF3D]/40 transition-colors text-left"
          >
            <div>
              <p className="text-sm font-medium text-white">Pending Fees Report</p>
              <p className="text-xs text-[#929A91] tabular-nums">{payments.filter((p) => p.status !== 'paid').length} rows</p>
            </div>
            <Download className="w-4 h-4 text-[#C6FF3D] shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
