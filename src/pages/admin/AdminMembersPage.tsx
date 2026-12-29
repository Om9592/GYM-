import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Search, Trash2, UserPlus } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useToast } from '../../contexts/ToastContext';
import { deleteMember, updateMember } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { Gender, MemberRecord, MemberStatus } from '../../lib/types';
import { formatCurrency, formatDateShort, getDaysRemaining } from '../../lib/utils';
import { ConfirmDialog, Modal, SkeletonRows } from '../../components/ui/MotionPrimitives';

export function AdminMembersPage() {
  const { members, payments, settings, loading, reloadSlice } = useAdminData();
  const { showToast } = useToast();

  const [queryText, setQueryText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MemberStatus>('all');
  const [selected, setSelected] = useState<MemberRecord | null>(null);
  const [editing, setEditing] = useState<MemberRecord | null>(null);
  const [deleting, setDeleting] = useState<MemberRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    gender: 'prefer_not_to_say' as Gender,
    address: '',
    emergencyContact: '',
    status: 'active' as MemberStatus,
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.membershipCode.toLowerCase().includes(q) ||
        m.planName.toLowerCase().includes(q)
      );
    });
  }, [members, queryText, statusFilter]);

  const openEdit = (m: MemberRecord) => {
    setEditing(m);
    setEditForm({
      fullName: m.fullName,
      phone: m.phone,
      email: m.email,
      gender: m.gender || 'prefer_not_to_say',
      address: m.address || '',
      emergencyContact: m.emergencyContact || '',
      status: m.status,
      notes: m.notes || '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      await updateMember(editing.id, editForm);
      showToast(`Updated ${editForm.fullName}.`);
      setEditing(null);
      await reloadSlice('members');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteMember(deleting.id);
      showToast(`Removed ${deleting.fullName}.`);
      setDeleting(null);
      await reloadSlice('members');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const memberPayments = useMemo(
    () => (selected ? payments.filter((p) => p.memberId === selected.id) : []),
    [selected, payments]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Members</h1>
          <p className="text-sm text-[#929A91] mt-1 tabular-nums">
            {members.length} total records in roster
          </p>
        </div>
        <Link
          to="/admin/members/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66] transition-colors whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          Add New Member
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#929A91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search by name, code, phone, email, or plan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111512] border border-white/[0.1] text-sm text-white placeholder:text-[#929A91]/60 focus:border-[#C6FF3D] outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111512] border border-white/[0.09] self-start">
          {(['all', 'active', 'expired', 'inactive'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#C6FF3D] text-[#090B0A]'
                  : 'text-[#929A91] hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden">
        {loading && members.length === 0 ? (
          <div className="p-6"><SkeletonRows rows={6} /></div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-[#929A91]">No members match your search or filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-medium text-[#929A91]">
                  <th className="py-3.5 px-5">Member</th>
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Expiry</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filtered.map((m) => {
                  const days = getDaysRemaining(m.expiryDate);
                  return (
                    <tr key={m.id} className="hover:bg-white/[0.025] transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-white">{m.fullName}</p>
                        <p className="text-xs text-[#929A91] tabular-nums">{m.phone} · {m.email}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono-data text-xs text-[#CFD6CE] whitespace-nowrap">
                        {m.membershipCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-[#E4E9E3] whitespace-nowrap">{m.planName}</p>
                        <p className="text-xs text-[#929A91] tabular-nums">{formatCurrency(m.planPrice, settings.currency)}</p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="text-[#E4E9E3] tabular-nums">{formatDateShort(m.expiryDate)}</p>
                        <p className={`text-xs tabular-nums ${days < 0 ? 'text-rose-400' : days <= 3 ? 'text-amber-300' : 'text-[#929A91]'}`}>
                          {days < 0 ? `${Math.abs(days)}d overdue` : `${days}d remaining`}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-medium capitalize ${
                            m.status === 'active'
                              ? 'text-[#C6FF3D]'
                              : m.status === 'expired'
                              ? 'text-rose-400'
                              : 'text-[#929A91]'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setSelected(m)}
                            className="p-2 rounded-lg text-[#929A91] hover:text-white hover:bg-white/[0.06]"
                            title="View Profile"
                            aria-label={`View ${m.fullName}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(m)}
                            className="p-2 rounded-lg text-[#929A91] hover:text-white hover:bg-white/[0.06]"
                            title="Edit Member"
                            aria-label={`Edit ${m.fullName}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(m)}
                            className="p-2 rounded-lg text-[#929A91] hover:text-rose-400 hover:bg-rose-500/10"
                            title="Delete Member"
                            aria-label={`Delete ${m.fullName}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Member Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.fullName || 'Member Profile'}
        subtitle={selected ? `${selected.membershipCode} · ${selected.planName}` : undefined}
      >
        {selected && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs text-[#929A91]">Phone</p><p className="mt-1 tabular-nums">{selected.phone}</p></div>
              <div><p className="text-xs text-[#929A91]">Email</p><p className="mt-1 break-all">{selected.email}</p></div>
              <div><p className="text-xs text-[#929A91]">Joined</p><p className="mt-1 tabular-nums">{formatDateShort(selected.joiningDate)}</p></div>
              <div><p className="text-xs text-[#929A91]">Expiry / Next Due</p><p className="mt-1 tabular-nums">{formatDateShort(selected.expiryDate)}</p></div>
              <div><p className="text-xs text-[#929A91]">Gender</p><p className="mt-1 capitalize">{(selected.gender || 'not specified').replace(/_/g, ' ')}</p></div>
              <div><p className="text-xs text-[#929A91]">Date of Birth</p><p className="mt-1 tabular-nums">{selected.dateOfBirth || '—'}</p></div>
              <div className="col-span-2"><p className="text-xs text-[#929A91]">Address</p><p className="mt-1">{selected.address || '—'}</p></div>
              <div className="col-span-2"><p className="text-xs text-[#929A91]">Emergency Contact</p><p className="mt-1">{selected.emergencyContact || '—'}</p></div>
              {selected.notes && (
                <div className="col-span-2"><p className="text-xs text-[#929A91]">Notes</p><p className="mt-1 text-[#CFD6CE]">{selected.notes}</p></div>
              )}
            </div>

            <div className="pt-5 border-t border-white/[0.08]">
              <h3 className="text-sm font-semibold mb-3">Payment History</h3>
              {memberPayments.length === 0 ? (
                <p className="text-xs text-[#929A91]">No payments recorded yet.</p>
              ) : (
                <div className="divide-y divide-white/[0.06] text-xs">
                  {memberPayments.map((p) => (
                    <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono-data text-white">{p.receiptNumber}</p>
                        <p className="text-[#929A91]">{p.planName} · {p.method.toUpperCase()} · {formatDateShort(p.dueDate)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium tabular-nums">{formatCurrency(p.amount, settings.currency)}</p>
                        <p className={p.status === 'paid' ? 'text-[#C6FF3D]' : p.status === 'overdue' ? 'text-rose-400' : 'text-amber-300'}>
                          {p.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Member Modal */}
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Member">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Full Name</label>
              <input
                required
                value={editForm.fullName}
                onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Phone</label>
              <input
                required
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Email</label>
              <input
                type="email"
                required
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as MemberStatus })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
              >
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Address</label>
              <input
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Emergency Contact</label>
              <input
                value={editForm.emergencyContact}
                onChange={(e) => setEditForm({ ...editForm, emergencyContact: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Notes</label>
              <textarea
                rows={3}
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none resize-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-white/[0.12] text-sm text-white hover:bg-white/[0.05]">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="px-5 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] disabled:opacity-60">
              {busy ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Remove Member?"
        message={`This deletes the member profile for ${deleting?.fullName}. Historical payment receipts remain preserved in the ledger.`}
        confirmLabel="Delete Member"
        danger
        loading={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
