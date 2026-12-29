import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useToast } from '../../contexts/ToastContext';
import { deleteMembershipPlan, saveMembershipPlan } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { MembershipPlan } from '../../lib/types';
import { formatCurrency } from '../../lib/utils';
import { ConfirmDialog, Modal } from '../../components/ui/MotionPrimitives';

export function AdminPlansPage() {
  const { plans, settings, reloadSlice } = useAdminData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);
  const [deleting, setDeleting] = useState<MembershipPlan | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    name: '',
    targetAudience: '',
    durationDays: 30,
    durationLabel: '1 Month',
    price: 4500,
    description: '',
    benefitsText: '',
    featured: false,
    status: 'active' as 'active' | 'inactive',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      targetAudience: '',
      durationDays: 30,
      durationLabel: '1 Month',
      price: 4500,
      description: '',
      benefitsText: 'Unlimited strength floor access\nLocker suite & showers\nDigital membership card',
      featured: false,
      status: 'active',
    });
    setModalOpen(true);
  };

  const openEdit = (p: MembershipPlan) => {
    setEditing(p);
    setForm({
      name: p.name,
      targetAudience: p.targetAudience || '',
      durationDays: p.durationDays,
      durationLabel: p.durationLabel,
      price: p.price,
      description: p.description,
      benefitsText: p.benefits.join('\n'),
      featured: Boolean(p.featured),
      status: p.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const benefits = form.benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await saveMembershipPlan(
        {
          name: form.name,
          targetAudience: form.targetAudience,
          durationDays: Number(form.durationDays),
          durationLabel: form.durationLabel,
          price: Number(form.price),
          description: form.description,
          benefits,
          featured: form.featured,
          status: form.status,
        },
        editing?.id
      );
      showToast(editing ? 'Plan updated.' : 'Plan created.');
      setModalOpen(false);
      await reloadSlice('plans');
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
      await deleteMembershipPlan(deleting.id);
      showToast(`Deleted plan "${deleting.name}".`);
      setDeleting(null);
      await reloadSlice('plans');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Membership Plans</h1>
          <p className="text-sm text-[#929A91] mt-1">
            Plans marked active appear immediately on the public Membership Plans page.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66] transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-12 text-center">
          <p className="text-sm text-[#929A91] mb-4">No custom membership plans in Firestore yet.</p>
          <button onClick={openCreate} className="px-5 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold">
            Create First Plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`rounded-2xl p-6 border flex flex-col justify-between ${
                p.featured ? 'bg-[#151B16] border-[#C6FF3D]/40' : 'bg-[#111512] border-white/[0.09]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#929A91] tabular-nums">{p.durationLabel} · {p.durationDays}d</span>
                  <span className={p.status === 'active' ? 'text-[#C6FF3D] font-medium' : 'text-[#929A91]'}>
                    {p.status}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold mt-2">{p.name}</h2>
                <p className="font-display text-4xl font-bold tabular-nums mt-3">
                  {formatCurrency(p.price, settings.currency)}
                </p>
                <p className="text-xs text-[#929A91] mt-2 leading-relaxed">{p.description}</p>
                <ul className="mt-5 space-y-2">
                  {p.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#CFD6CE]">
                      <Check className="w-3.5 h-3.5 text-[#C6FF3D] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2">
                <button
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.1] text-xs text-white hover:bg-white/[0.05]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => setDeleting(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.1] text-xs text-rose-300 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Membership Plan' : 'Create Membership Plan'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Plan Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Duration (days) *</label>
              <input type="number" min={1} required value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none tabular-nums" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Duration Label *</label>
              <input required value={form.durationLabel} onChange={(e) => setForm({ ...form, durationLabel: e.target.value })} placeholder="e.g. 3 Months" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Price ({settings.currency}) *</label>
              <input type="number" min={0} required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none tabular-nums" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Target Audience</label>
              <input value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} placeholder="e.g. For committed 90-day blocks" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Description *</label>
              <textarea required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none resize-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Benefits (one per line)</label>
              <textarea rows={4} value={form.benefitsText} onChange={(e) => setForm({ ...form, benefitsText: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none resize-none" />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2.5 text-sm text-[#CFD6CE] cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-[#C6FF3D]" />
              Highlight as recommended plan
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-white/[0.12] text-sm text-white hover:bg-white/[0.05]">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] disabled:opacity-60">
              {busy ? 'Saving...' : editing ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Membership Plan?"
        message={`Delete "${deleting?.name}" from the catalog? Existing members assigned to this plan retain their snapshot plan name and price.`}
        confirmLabel="Delete Plan"
        danger
        loading={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
