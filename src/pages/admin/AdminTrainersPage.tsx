import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useToast } from '../../contexts/ToastContext';
import { deleteTrainer, saveTrainer } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { TrainerRecord } from '../../lib/types';
import { ConfirmDialog, ImageWithFallback, Modal } from '../../components/ui/MotionPrimitives';

export function AdminTrainersPage() {
  const { trainers, reloadSlice } = useAdminData();
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TrainerRecord | null>(null);
  const [deleting, setDeleting] = useState<TrainerRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    name: '',
    role: '',
    specialty: '',
    experience: '',
    credentials: '',
    bio: '',
    photoUrl: '',
    status: 'active' as 'active' | 'inactive',
  });

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      role: 'Strength Coach',
      specialty: 'Strength & Hypertrophy',
      experience: '5 years',
      credentials: '',
      bio: '',
      photoUrl: '',
      status: 'active',
    });
    setOpen(true);
  };

  const openEdit = (t: TrainerRecord) => {
    setEditing(t);
    setForm({
      name: t.name,
      role: t.role,
      specialty: t.specialty,
      experience: t.experience,
      credentials: t.credentials || '',
      bio: t.bio,
      photoUrl: t.photoUrl || '',
      status: t.status,
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveTrainer(form, editing?.id);
      showToast(editing ? 'Trainer updated.' : 'Trainer added.');
      setOpen(false);
      await reloadSlice('trainers');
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
      await deleteTrainer(deleting.id);
      showToast(`Removed ${deleting.name}.`);
      setDeleting(null);
      await reloadSlice('trainers');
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
          <h1 className="font-display text-4xl font-bold tracking-tight">Trainers</h1>
          <p className="text-sm text-[#929A91] mt-1">Manage coaches displayed across the public Trainers page.</p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-xs font-semibold hover:bg-[#D4FF66]"
        >
          <Plus className="w-4 h-4" />
          Add Trainer
        </button>
      </div>

      {trainers.length === 0 ? (
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-12 text-center text-sm text-[#929A91]">
          No trainers added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {trainers.map((t) => (
            <div key={t.id} className="rounded-2xl bg-[#111512] border border-white/[0.09] overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#171C18]">
                <ImageWithFallback src={t.photoUrl} alt={t.name} className="w-full h-full object-cover object-top" fallbackTitle={t.name} />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#C6FF3D]">{t.role}</span>
                  <span className={t.status === 'active' ? 'text-[#929A91]' : 'text-rose-400'}>{t.status}</span>
                </div>
                <h2 className="font-display text-2xl font-bold mt-1">{t.name}</h2>
                <p className="text-xs text-[#929A91] mt-0.5">{t.specialty} · {t.experience}</p>
                <p className="text-xs text-[#CFD6CE] mt-3 leading-relaxed flex-1">{t.bio}</p>
                <div className="mt-5 pt-4 border-t border-white/[0.08] flex justify-end gap-2">
                  <button onClick={() => openEdit(t)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/[0.1] text-xs hover:bg-white/[0.06]">
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => setDeleting(t)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/[0.1] text-xs text-rose-300 hover:bg-rose-500/10">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Trainer' : 'Add Trainer'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Full Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Role *</label>
              <input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Specialty *</label>
              <input required value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Experience *</label>
              <input required value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 8 years" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Credentials</label>
              <input value={form.credentials} onChange={(e) => setForm({ ...form, credentials: e.target.value })} placeholder="CSCS · USAW-L2" className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div>
              <label className="block text-xs text-[#929A91] mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Photo URL</label>
              <input value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} placeholder="https://..." className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#929A91] mb-1">Bio *</label>
              <textarea required rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none resize-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg border border-white/[0.12] text-sm">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] disabled:opacity-60">
              {busy ? 'Saving...' : 'Save Trainer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Trainer?"
        message={`Remove ${deleting?.name} from the coaching roster?`}
        confirmLabel="Delete"
        danger
        loading={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
