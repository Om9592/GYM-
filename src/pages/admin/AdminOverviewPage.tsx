import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Database, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useAdminData } from '../../components/layout/AdminLayout';
import { seedStarterClubData } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import { formatCurrency, formatDateShort, getDueBucket, todayISO } from '../../lib/utils';
import { AnimatedCounter, SkeletonRows } from '../../components/ui/MotionPrimitives';

const PIE_COLORS = ['#C6FF3D', '#6EE7B7', '#60A5FA', '#A78BFA', '#F59E0B'];

export function AdminOverviewPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { members, payments, plans, settings, loading, reloadAll } = useAdminData();
  const [seeding, setSeeding] = useState(false);

  const today = todayISO();

  const stats = useMemo(() => {
    const activeMembers = members.filter((m) => m.status === 'active').length;
    const expiredMembers = members.filter((m) => m.status === 'expired' || m.expiryDate < today).length;
    const todaysRegistrations = members.filter((m) => m.joiningDate === today).length;
    const todaysCollections = payments
      .filter((p) => p.status === 'paid' && p.paidDate === today)
      .reduce((acc, p) => acc + (p.amount || 0), 0);
    const pendingPayments = payments
      .filter((p) => p.status === 'pending' || p.status === 'overdue')
      .reduce((acc, p) => acc + (p.amount || 0), 0);
    return {
      totalMembers: members.length,
      activeMembers,
      expiredMembers,
      todaysRegistrations,
      todaysCollections,
      pendingPayments,
    };
  }, [members, payments, today]);

  const monthlyRevenue = useMemo(() => {
    const buckets = new Map<string, number>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      buckets.set(key, 0);
    }
    payments.forEach((p) => {
      if (p.status !== 'paid') return;
      const dateStr = p.paidDate || p.dueDate;
      if (!dateStr || dateStr.length < 7) return;
      const key = dateStr.slice(0, 7);
      if (buckets.has(key)) {
        buckets.set(key, (buckets.get(key) || 0) + (p.amount || 0));
      }
    });
    return Array.from(buckets.entries()).map(([key, total]) => {
      const [y, m] = key.split('-').map(Number);
      const label = new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'short' });
      return { month: label, revenue: total };
    });
  }, [payments]);

  const planDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    members.forEach((m) => {
      const name = m.planName || 'Unassigned';
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [members]);

  const recentMembers = useMemo(
    () => [...members].sort((a, b) => (b.joiningDate || '').localeCompare(a.joiningDate || '')).slice(0, 5),
    [members]
  );

  const upcomingReminders = useMemo(
    () =>
      members
        .filter((m) => m.status !== 'inactive')
        .map((m) => ({
          member: m,
          bucket: getDueBucket(m.nextDueDate || m.expiryDate, settings.reminderDaysBefore),
        }))
        .filter((x) => x.bucket !== 'upcoming')
        .slice(0, 6),
    [members, settings.reminderDaysBefore]
  );

  const handleSeed = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const res = await seedStarterClubData(user.uid);
      showToast(`Loaded ${res.plans} plans, ${res.trainers} trainers, and ${res.members} sample members.`);
      await reloadAll();
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  if (loading && members.length === 0) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/[0.03] animate-pulse border border-white/[0.06]" />
          ))}
        </div>
        <SkeletonRows rows={6} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Club Overview</h1>
          <p className="text-sm text-[#929A91] mt-1">
            Live roster, collections, and fee due status from Cloud Firestore.
          </p>
        </div>

        {members.length === 0 && plans.length === 0 && (
          <button
            onClick={() => void handleSeed()}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#151B16] border border-[#C6FF3D]/40 text-[#C6FF3D] text-xs font-semibold hover:bg-[#1B231C] transition-colors disabled:opacity-60"
          >
            <Database className="w-4 h-4" />
            {seeding ? 'Loading Starter Data...' : 'Load Starter Club Data (Demo)'}
          </button>
        )}
      </div>

      {/* Empty Setup Notice */}
      {members.length === 0 && (
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs text-[#C6FF3D] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Firestore database is clean and ready</span>
            </div>
            <h2 className="font-display text-2xl font-bold">Start tracking real members or load starter demo records</h2>
            <p className="text-sm text-[#929A91] mt-1.5 leading-relaxed">
              Add your first membership plan and enroll a member, or click &ldquo;Load Starter Club Data (Demo)&rdquo; to populate 4 plans, 4 coaches, and 5 clearly labeled sample members to test renewals, receipts, and charts right away.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => void handleSeed()}
              disabled={seeding}
              className="px-4 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66] transition-colors disabled:opacity-60"
            >
              {seeding ? 'Seeding...' : 'Load Demo Data'}
            </button>
            <Link
              to="/admin/plans"
              className="px-4 py-2.5 rounded-lg border border-white/[0.14] text-xs font-medium text-white hover:bg-white/[0.05] transition-colors"
            >
              Create First Plan
            </Link>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Total Members', value: stats.totalMembers, accent: false, isMoney: false },
          { label: 'Active Members', value: stats.activeMembers, accent: true, isMoney: false },
          { label: 'Expired Memberships', value: stats.expiredMembers, accent: false, isMoney: false, warn: stats.expiredMembers > 0 },
          { label: "Today's Registrations", value: stats.todaysRegistrations, accent: false, isMoney: false },
          { label: "Today's Collections", value: stats.todaysCollections, accent: true, isMoney: true },
          { label: 'Pending / Overdue Fees', value: stats.pendingPayments, accent: false, isMoney: true, warn: stats.pendingPayments > 0 },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
            <p className="text-xs text-[#929A91]">{kpi.label}</p>
            <p
              className={`font-display text-4xl font-bold mt-2 tracking-tight tabular-nums ${
                kpi.warn ? 'text-rose-400' : kpi.accent ? 'text-[#C6FF3D]' : 'text-white'
              }`}
            >
              <AnimatedCounter
                value={kpi.value}
                formatter={kpi.isMoney ? (n) => formatCurrency(n, settings.currency) : undefined}
              />
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Monthly Revenue</h2>
              <p className="text-xs text-[#929A91] mt-0.5">Recorded paid receipts across the last 6 months</p>
            </div>
            <Link to="/admin/reports" className="text-xs text-[#C6FF3D] hover:underline whitespace-nowrap">
              Full reports
            </Link>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C6FF3D" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#C6FF3D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="month" stroke="#929A91" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#929A91" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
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
                <Area type="monotone" dataKey="revenue" stroke="#C6FF3D" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-[#111512] border border-white/[0.09] p-6 flex flex-col">
          <h2 className="font-display text-2xl font-bold">Membership Distribution</h2>
          <p className="text-xs text-[#929A91] mt-0.5 mb-4">Active and historical plan enrollment</p>
          {planDistribution.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[#929A91]">
              No member enrollments yet.
            </div>
          ) : (
            <>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={planDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {planDistribution.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111512',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#fff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-4 space-y-2 text-xs">
                {planDistribution.map((item, idx) => (
                  <li key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[#CFD6CE] truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-mono-data text-white tabular-nums">{item.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-2xl font-bold">Recent Registrations</h2>
            <Link to="/admin/members" className="text-xs text-[#C6FF3D] hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentMembers.length === 0 ? (
            <p className="text-sm text-[#929A91] py-6">No members enrolled yet.</p>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {recentMembers.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{m.fullName}</p>
                    <p className="text-xs text-[#929A91] truncate">
                      {m.planName} · Joined {formatDateShort(m.joiningDate)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium capitalize shrink-0 ${
                      m.status === 'active'
                        ? 'text-[#C6FF3D]'
                        : m.status === 'expired'
                        ? 'text-rose-400'
                        : 'text-[#929A91]'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-2xl font-bold">Upcoming Fee Reminders</h2>
            <Link to="/admin/fees" className="text-xs text-[#C6FF3D] hover:underline inline-flex items-center gap-1">
              Manage fees <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {upcomingReminders.length === 0 ? (
            <p className="text-sm text-[#929A91] py-6">
              No members are due within the next {settings.reminderDaysBefore} days.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {upcomingReminders.map(({ member, bucket }) => (
                <div key={member.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{member.fullName}</p>
                    <p className="text-xs text-[#929A91] tabular-nums">
                      Due {formatDateShort(member.nextDueDate || member.expiryDate)} · {formatCurrency(member.planPrice, settings.currency)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      bucket === 'overdue'
                        ? 'text-rose-400'
                        : bucket === 'due_today'
                        ? 'text-amber-300'
                        : 'text-[#C6FF3D]'
                    }`}
                  >
                    {bucket === 'overdue' ? 'Overdue' : bucket === 'due_today' ? 'Due today' : 'Due soon'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
