import React, { useMemo, useState } from 'react';
import { Check, Download, Search, X } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { markMemberAttendance } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { AttendanceStatus, MemberRecord } from '../../lib/types';
import { exportToCSV, formatDateShort, todayISO } from '../../lib/utils';

export function AdminAttendancePage() {
  const { members, attendance, reloadSlice } = useAdminData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const monthPrefix = selectedDate.slice(0, 7);

  const dayMap = useMemo(() => {
    const map = new Map<string, { status: AttendanceStatus; time: string }>();
    attendance.forEach((a) => {
      if (a.date === selectedDate) {
        map.set(a.memberId, { status: a.status, time: a.checkInTime });
      }
    });
    return map;
  }, [attendance, selectedDate]);

  const monthPresentCount = useMemo(
    () => attendance.filter((a) => a.date.startsWith(monthPrefix) && a.status === 'present').length,
    [attendance, monthPrefix]
  );

  const dayPresentCount = useMemo(
    () => Array.from(dayMap.values()).filter((v) => v.status === 'present').length,
    [dayMap]
  );

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      (m) =>
        m.status !== 'inactive' &&
        (!q ||
          m.fullName.toLowerCase().includes(q) ||
          m.membershipCode.toLowerCase().includes(q))
    );
  }, [members, search]);

  const handleMark = async (member: MemberRecord, status: AttendanceStatus) => {
    if (!user) return;
    setBusyId(member.id);
    try {
      await markMemberAttendance(member, selectedDate, status, user.uid);
      showToast(`${member.fullName} marked ${status}.`);
      await reloadSlice('attendance');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = () => {
    const rows = attendance
      .filter((a) => a.date.startsWith(monthPrefix))
      .map((a) => [a.date, a.memberName, a.checkInTime, a.status]);
    exportToCSV(`ironhouse-attendance-${monthPrefix}`, ['Date', 'Member', 'Check-In', 'Status'], rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Attendance</h1>
          <p className="text-sm text-[#929A91] mt-1 tabular-nums">
            {dayPresentCount} present on {formatDateShort(selectedDate)} · {monthPresentCount} total check-ins in {monthPrefix}
          </p>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/[0.14] text-xs font-medium text-white hover:bg-white/[0.06] whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Export Monthly CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member name or code..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
          />
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none tabular-nums"
        />
      </div>

      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden">
        {filteredMembers.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#929A91]">No active members to check in.</div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredMembers.map((m) => {
              const entry = dayMap.get(m.id);
              const memberMonthTotal = attendance.filter(
                (a) => a.memberId === m.id && a.date.startsWith(monthPrefix) && a.status === 'present'
              ).length;
              return (
                <div key={m.id} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]">
                  <div>
                    <p className="font-medium text-white">{m.fullName}</p>
                    <p className="text-xs text-[#929A91] tabular-nums">
                      {m.membershipCode} · {m.planName} · {memberMonthTotal} check-ins this month
                      {entry?.status === 'present' && entry.time ? ` · Checked in at ${entry.time}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      disabled={busyId === m.id}
                      onClick={() => void handleMark(m, 'present')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        entry?.status === 'present'
                          ? 'bg-[#C6FF3D] text-[#090B0A]'
                          : 'border border-white/[0.12] text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Present
                    </button>
                    <button
                      disabled={busyId === m.id}
                      onClick={() => void handleMark(m, 'absent')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        entry?.status === 'absent'
                          ? 'bg-rose-500 text-white'
                          : 'border border-white/[0.12] text-[#929A91] hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
