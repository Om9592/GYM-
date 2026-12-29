import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useToast } from '../../contexts/ToastContext';
import { saveGymSettings } from '../../lib/db';
import { extractFriendlyError, FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../../lib/firebase';
import type { CurrencyCode, EmailProvider, GymSettings } from '../../lib/types';

export function AdminSettingsPage() {
  const { settings, reloadSlice } = useAdminData();
  const { showToast } = useToast();
  const [form, setForm] = useState<Omit<GymSettings, 'updatedAt'>>(settings);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveGymSettings(form);
      showToast('Club settings saved to Firestore.');
      await reloadSlice('settings');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-[#929A91] mt-1">
          Configure club profile, currency, tax rate, and fee reminder timing.
        </p>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Club Name</label>
            <input required value={form.gymName} onChange={(e) => setForm({ ...form, gymName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Currency</label>
            <select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#929A91] mb-1.5">Tagline</label>
            <input value={form.tagline || ''} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Contact Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Phone</label>
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#929A91] mb-1.5">Street Address</label>
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">City / Postal</label>
            <input value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Opening Hours</label>
            <input value={form.openingHours || ''} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Tax Rate (%)</label>
            <input type="number" min={0} max={50} value={form.taxRate || 0} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none tabular-nums" />
          </div>
          <div>
            <label className="block text-xs text-[#929A91] mb-1.5">Reminder Window (days before due)</label>
            <input type="number" min={1} max={14} required value={form.reminderDaysBefore} onChange={(e) => setForm({ ...form, reminderDaysBefore: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none tabular-nums" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#929A91] mb-1.5">Outbound Email Provider (Cloud Functions)</label>
            <select value={form.emailProvider} onChange={(e) => setForm({ ...form, emailProvider: e.target.value as EmailProvider })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#090B0A] border border-white/[0.1] text-sm text-white focus:border-[#C6FF3D] outline-none">
              <option value="not_configured">Not configured (in-app queue only)</option>
              <option value="resend">Resend (requires RESEND_API_KEY secret)</option>
              <option value="sendgrid">SendGrid (requires SENDGRID_API_KEY secret)</option>
              <option value="smtp">SMTP (requires SMTP credentials)</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] disabled:opacity-60">
            <Save className="w-4 h-4" />
            {busy ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Honest Firebase & Cloud Functions Setup Summary */}
      <div className="rounded-2xl bg-[#111512] border border-white/[0.09] p-6 sm:p-8 space-y-3 text-xs text-[#929A91] leading-relaxed">
        <h2 className="font-display text-2xl font-bold text-white">Connected Firebase Backend</h2>
        <p>Project ID: <span className="font-mono-data text-white">{FIREBASE_PROJECT_ID}</span></p>
        <p>Firestore Database ID: <span className="font-mono-data text-white">{FIRESTORE_DATABASE_ID}</span></p>
        <p className="pt-2">
          To enable automated daily reminder emails (2 days before due date, on due date, and overdue), deploy the scheduled Cloud Function template included at <span className="font-mono-data text-white">/functions/index.ts</span> and set your email provider API key via Firebase Functions secrets. Until deployed, reminders are accurately recorded as <span className="text-white">queued</span> in Firestore without sending fake emails.
        </p>
      </div>
    </div>
  );
}
