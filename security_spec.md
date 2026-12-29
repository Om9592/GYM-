# Ironhouse Security Specification & Threat Model

## 1. Core Data Invariants
1. **Admin Authority Source**: Admin rights are derived solely from `admins/{uid}` or verified bootstrap email `omgupta9592@gmail.com` (`request.auth.token.email_verified == true`). Client-supplied `role: 'admin'` fields inside `users/{uid}` are never trusted and blocked on create/update.
2. **PII Isolation**: `users`, `members`, `payments`, `attendance`, `notifications`, and `inquiries` never allow blanket `isSignedIn()` reads or list queries. Reads are restricted to `isAdmin()` or the owning `ownerUid` (`resource.data.ownerUid == request.auth.uid`).
3. **Immutable Ownership & Timestamps**: `createdAt`, `uid`, and `ownerUid` (for non-admin edits) cannot change after creation. Server timestamp integrity requires `createdAt == request.time` on create and `updatedAt == request.time` on update.
4. **Public Catalog vs Private Ledger**: `membershipPlans`, `trainers`, and `gymSettings/club` contain non-PII public club catalog metadata (`get`/`list` allowed) and strictly require `isAdmin()` for all mutations.
5. **Key Hygiene & Volumetric Bounds**: Every string field enforces `.size() <= MAX`. Every create validates `hasAll` + `hasOnly`. Every update validates `isValid[Entity]()` + `affectedKeys().hasOnly(...)`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Privilege Escalation (User Create)**: `{ uid: 'u1', fullName: 'Eve', email: 'eve@x.com', role: 'admin', createdAt: now, updatedAt: now }` -> **DENIED** (`role == 'member'` enforced).
2. **Role Tampering (User Update)**: `{ role: 'admin', updatedAt: now }` -> **DENIED** (`affectedKeys().hasOnly(['fullName', 'phone', 'photoUrl', 'updatedAt'])`).
3. **Spoofed Admin Email**: Token `{ email: 'omgupta9592@gmail.com', email_verified: false }` reading `/members` -> **DENIED** (`email_verified == true` required).
4. **Cross-Member PII Read**: Member A issuing `get(/members/memberB)` -> **DENIED**.
5. **Blanket List Scraping**: Member A running `getDocs(collection(db, 'payments'))` without `where('ownerUid', '==', uid)` -> **DENIED**.
6. **Shadow Field Injection**: Member create containing `{ ..., isVerified: true }` -> **DENIED** (`hasOnly` blocks unknown fields).
7. **ID Poisoning**: Document path `/members/<2000-char-string>` or `bad$id` -> **DENIED** (`isValidId()`).
8. **Value Poisoning on Update**: Updating `planPrice` with string `"free"` or negative `-500` -> **DENIED** (`isValidMember` / `isValidPlan`).
9. **Payment Forgery**: Member creating a `status: 'paid'` doc in `/payments` -> **DENIED** (admin-only writes).
10. **Self-Marked Attendance**: Member writing `/attendance/m1_2026-12-29` -> **DENIED** (admin-only writes).
11. **Backdated Timestamp**: Creating inquiry with client timestamp `2020-01-01T00:00:00Z` -> **DENIED** (`createdAt == request.time`).
12. **Public Inquiry Status Forgery**: Anonymous contact form submitting `{ ..., status: 'closed' }` -> **DENIED** (`status == 'new'` enforced).
