import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  RefreshCw,
  Settings,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  fetchAllAttendance,
  fetchAllInquiries,
  fetchAllMembers,
  fetchAllNotifications,
  fetchAllPayments,
  fetchGymSettings,
  fetchPublicPlans,
  fetchPublicTrainers,
} from '../../lib/db';
import { DEFAULT_GYM_SETTINGS } from '../../lib/defaults';
import { extractFriendlyError } from '../../lib/firebase';
import type {
  AttendanceRecord,
  GymSettings,
  InquiryRecord,
  MemberRecord,
  MembershipPlan,
  NotificationRecord,
  PaymentRecord,
  TrainerRecord,
} from '../../lib/types';

interface AdminDataContextValue {
  members: MemberRecord[];
  plans: MembershipPlan[];
  payments: PaymentRecord[];
  attendance: AttendanceRecord[];
  notifications: NotificationRecord[];
  trainers: TrainerRecord[];
  inquiries: InquiryRecord[];
  settings: GymSettings;
  loading: boolean;
  error: string;
  reloadAll: () => Promise<void>;
  reloadSlice: (slice: 'members' | 'plans' | 'payments' | 'attendance' | 'notifications' | 'trainers' | 'inquiries' | 'settings') => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function useAdminData(): AdminDataContextValue {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be used inside AdminLayout');
  return ctx;
}

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: Users, end: true },
  { to: '/admin/members/new', label: 'Add New Member', icon: UserPlus, end: true },
  { to: '/admin/plans', label: 'Membership Plans', icon: Layers, end: false },
  { to: '/admin/fees', label: 'Fee Management', icon: CreditCard, end: false },
  { to: '/admin/payments', label: 'Payments', icon: Receipt, end: false },
  { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck, end: false },
  { to: '/admin/trainers', label: 'Trainers', icon: Dumbbell, end: false },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3, end: false },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell, end: false },
  { to: '/admin/settings', label: 'Settings', icon: Settings, end: false },
];

export function AdminLayout() {
  const { profile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [trainers, setTrainers] = useState<TrainerRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [settings, setSettings] = useState<GymSettings>(DEFAULT_GYM_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reloadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [m, p, pay, att, notif, tr, inq, setDoc] = await Promise.all([
        fetchAllMembers(),
        fetchPublicPlans(),
        fetchAllPayments(),
        fetchAllAttendance(),
        fetchAllNotifications(),
        fetchPublicTrainers(),
        fetchAllInquiries(),
        fetchGymSettings(),
      ]);
      setMembers(m);
      setPlans(p);
      setPayments(pay);
      setAttendance(att);
      setNotifications(notif);
      setTrainers(tr);
      setInquiries(inq);
      if (setDoc) setSettings(setDoc);
    } catch (err) {
      setError(extractFriendlyError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const reloadSlice = useCallback(async (slice: 'members' | 'plans' | 'payments' | 'attendance' | 'notifications' | 'trainers' | 'inquiries' | 'settings') => {
    try {
      if (slice === 'members') setMembers(await fetchAllMembers());
      if (slice === 'plans') setPlans(await fetchPublicPlans());
      if (slice === 'payments') setPayments(await fetchAllPayments());
      if (slice === 'attendance') setAttendance(await fetchAllAttendance());
      if (slice === 'notifications') setNotifications(await fetchAllNotifications());
      if (slice === 'trainers') setTrainers(await fetchPublicTrainers());
      if (slice === 'inquiries') setInquiries(await fetchAllInquiries());
      if (slice === 'settings') {
        const s = await fetchGymSettings();
        if (s) setSettings(s);
      }
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void reloadAll();
  }, [reloadAll]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const activeLabel =
    NAV_ITEMS.find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)))?.label ||
    'Overview';

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.08] shrink-0">
        <Link to="/" className="font-display text-2xl font-bold tracking-[0.04em] uppercase text-white">
          IRONHOUSE
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#929A91] hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#C6FF3D] text-[#090B0A]'
                    : 'text-[#929A91] hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.to === '/admin/notifications' && unreadCount > 0 && (
                <span className="font-mono-data text-[11px] tabular-nums opacity-85">{unreadCount}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.08] space-y-2 shrink-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#929A91] hover:text-white hover:bg-white/[0.04] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          View Public Website
        </Link>
        <div className="flex items-center justify-between gap-3 px-3 pt-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{profile?.fullName || 'Admin'}</p>
            <p className="text-[11px] text-[#929A91] truncate">{profile?.email}</p>
          </div>
          <button
            onClick={() => void handleLogout()}
            className="p-2 rounded-lg text-[#929A91] hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <AdminDataContext.Provider
      value={{
        members,
        plans,
        payments,
        attendance,
        notifications,
        trainers,
        inquiries,
        settings,
        loading,
        error,
        reloadAll,
        reloadSlice,
      }}
    >
      <div className="min-h-screen bg-[#090B0A] text-white flex">
        {/* Desktop Fixed Sidebar */}
        <aside className="hidden lg:block w-[260px] fixed inset-y-0 left-0 bg-[#0D100E] border-r border-white/[0.08] z-30 no-print">
          {navContent}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden no-print">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-[270px] h-full bg-[#0D100E] border-r border-white/[0.1]"
              >
                {navContent}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Viewport */}
        <div className="flex-1 lg:pl-[260px] flex flex-col min-w-0">
          <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 bg-[#090B0A]/88 backdrop-blur-xl border-b border-white/[0.08] flex items-center justify-between gap-4 no-print">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-[#929A91] hover:text-white hover:bg-white/[0.06]"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="text-[#929A91] hidden sm:inline">Admin</span>
                <span className="text-white/25 hidden sm:inline">/</span>
                <span className="font-semibold text-white truncate">{activeLabel}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => void reloadAll()}
                disabled={loading}
                className="p-2 rounded-lg border border-white/[0.1] text-[#929A91] hover:text-white hover:bg-white/[0.05] transition-colors disabled:opacity-50"
                aria-label="Refresh club data"
                title="Refresh data"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <Link
                to="/admin/members/new"
                className="px-3.5 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66] transition-colors whitespace-nowrap"
              >
                + Add Member
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-200 flex items-start justify-between gap-4">
                <p>{error}</p>
                <button onClick={() => void reloadAll()} className="text-xs underline shrink-0">
                  Retry
                </button>
              </div>
            )}
            <Outlet />
          </main>
        </div>
      </div>
    </AdminDataContext.Provider>
  );
}
