import React, { useState } from 'react';
import { Bell, Check, Inbox, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/layout/AdminLayout';
import { useToast } from '../../contexts/ToastContext';
import { deleteNotification, markNotificationRead, updateInquiryStatus } from '../../lib/db';
import { extractFriendlyError } from '../../lib/firebase';
import type { InquiryRecord } from '../../lib/types';

export function AdminNotificationsPage() {
  const { notifications, inquiries, reloadSlice } = useAdminData();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'alerts' | 'inquiries'>('alerts');

  const handleRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      await reloadSlice('notifications');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id);
      showToast('Notification removed.');
      await reloadSlice('notifications');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryRecord['status']) => {
    try {
      await updateInquiryStatus(id, status);
      showToast(`Inquiry marked ${status}.`);
      await reloadSlice('inquiries');
    } catch (err) {
      showToast(extractFriendlyError(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Notifications & Inbox</h1>
          <p className="text-sm text-[#929A91] mt-1">
            Automated fee reminder queue and public contact form inquiries.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111512] border border-white/[0.09]">
          <button
            onClick={() => setTab('alerts')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium ${
              tab === 'alerts' ? 'bg-[#C6FF3D] text-[#090B0A]' : 'text-[#929A91] hover:text-white'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Fee Alerts ({notifications.length})
          </button>
          <button
            onClick={() => setTab('inquiries')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium ${
              tab === 'inquiries' ? 'bg-[#C6FF3D] text-[#090B0A]' : 'text-[#929A91] hover:text-white'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            Inquiries ({inquiries.length})
          </button>
        </div>
      </div>

      {tab === 'alerts' && (
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] divide-y divide-white/[0.06]">
          {notifications.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#929A91]">
              No notifications queued yet. Visit Fee Management to generate due/overdue alerts.
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${n.read ? 'opacity-65' : ''}`}>
                <div>
                  <p className="text-xs text-[#929A91]">
                    <span className={n.type === 'overdue' ? 'text-rose-400' : n.type === 'due_today' ? 'text-amber-300' : 'text-[#C6FF3D]'}>
                      {n.type.replace(/_/g, ' ')}
                    </span>
                    <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                    <span>Delivery: {n.deliveryStatus.replace(/_/g, ' ')}</span>
                    {n.scheduledFor && (
                      <>
                        <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                        <span className="tabular-nums">{n.scheduledFor}</span>
                      </>
                    )}
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">{n.title}</p>
                  <p className="text-xs text-[#CFD6CE] mt-1 leading-relaxed max-w-2xl">{n.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!n.read && (
                    <button onClick={() => void handleRead(n.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/[0.12] text-xs hover:bg-white/[0.06]">
                      <Check className="w-3.5 h-3.5" /> Read
                    </button>
                  )}
                  <button onClick={() => void handleDelete(n.id)} className="p-2 rounded-lg text-[#929A91] hover:text-rose-400 hover:bg-rose-500/10" aria-label="Delete notification">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="rounded-2xl bg-[#111512] border border-white/[0.09] divide-y divide-white/[0.06]">
          {inquiries.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#929A91]">No contact inquiries received yet.</div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#C6FF3D]">
                    {inq.interest || 'General Inquiry'}
                    <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                    <span className="text-[#929A91] capitalize">{inq.status}</span>
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">{inq.fullName}</p>
                  <p className="text-xs text-[#929A91]">{inq.email}{inq.phone ? ` · ${inq.phone}` : ''}</p>
                  <p className="text-sm text-[#CFD6CE] mt-2 leading-relaxed max-w-2xl">{inq.message}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={(e) => void handleInquiryStatus(inq.id, e.target.value as InquiryRecord['status'])}
                  className="px-3 py-1.5 rounded-lg bg-[#090B0A] border border-white/[0.12] text-xs text-white focus:border-[#C6FF3D] outline-none shrink-0"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
