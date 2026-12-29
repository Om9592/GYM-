/**
 * Deployable Firebase Cloud Functions (v2) template for automated fee reminders.
 *
 * Deployment steps:
 * 1. Initialize Firebase Functions in your Firebase project (Blaze plan required for scheduled functions).
 * 2. Copy this handler into your functions package with dependencies:
 *    firebase-admin, firebase-functions, resend (or your preferred provider).
 * 3. Configure secrets:
 *    firebase functions:secrets:set RESEND_API_KEY
 * 4. Deploy:
 *    firebase deploy --only functions
 */

import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

initializeApp();

// Matches the provisioned databaseId in firebase-applet-config.json
const DATABASE_ID = 'ai-studio-9c9a3055-3a71-4aa9-93b7-0624fcda5ec2';

function isoDaysOffset(base: Date, days: number): string {
  const copy = new Date(base);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy.toISOString().slice(0, 10);
}

export const dailyFeeReminderJob = onSchedule(
  {
    schedule: '0 8 * * *', // Runs daily at 08:00 Asia/Kolkata
    timeZone: 'Asia/Kolkata',
    secrets: ['RESEND_API_KEY'],
  },
  async () => {
    const db = getFirestore(DATABASE_ID);
    const today = isoDaysOffset(new Date(), 0);
    const settingsSnap = await db.doc('gymSettings/club').get();
    const reminderDays = Number(settingsSnap.data()?.reminderDaysBefore ?? 2);
    const emailProvider = String(settingsSnap.data()?.emailProvider ?? 'not_configured');
    const gymName = String(settingsSnap.data()?.gymName ?? 'Ironhouse');
    const apiKey = process.env.RESEND_API_KEY;

    const twoDaysOut = isoDaysOffset(new Date(), reminderDays);

    const membersSnap = await db
      .collection('members')
      .where('status', 'in', ['active', 'expired'])
      .get();

    const batch = db.batch();
    for (const docSnap of membersSnap.docs) {
      const m = docSnap.data();
      const dueDate = String(m.nextDueDate || m.expiryDate || '');
      if (!dueDate) continue;

      let type: 'due_soon' | 'due_today' | 'overdue' | null = null;
      if (dueDate === twoDaysOut) type = 'due_soon';
      else if (dueDate === today) type = 'due_today';
      else if (dueDate < today) type = 'overdue';

      if (!type) continue;

      const title =
        type === 'overdue'
          ? `${gymName}: Membership fee overdue`
          : type === 'due_today'
          ? `${gymName}: Membership fee due today`
          : `${gymName}: Renewal due in ${reminderDays} days`;
      const message = `Hi ${m.fullName}, your ${m.planName} membership (${m.membershipCode}) due date is ${dueDate}.`;

      let deliveryStatus: 'queued' | 'sent' | 'manual_only' = 'queued';
      if (emailProvider === 'resend' && apiKey && m.email) {
        const resp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'billing@yourdomain.com',
            to: [m.email],
            subject: title,
            text: message,
          }),
        });
        deliveryStatus = resp.ok ? 'sent' : 'queued';
      }

      const notifRef = db.collection('notifications').doc(`cron_${docSnap.id}_${type}_${today}`);
      batch.set(notifRef, {
        memberId: docSnap.id,
        ownerUid: m.ownerUid || '',
        recipientName: m.fullName || '',
        recipientEmail: m.email || '',
        type,
        title,
        message,
        read: false,
        deliveryStatus,
        scheduledFor: today,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();
  }
);
