# ARTIVO Firestore Security Specification

## 1. Data Invariants
1. Customers can only read (`get` / `list`) artworks whose `status == 'approved'`. Pending and rejected artworks are never readable by unauthenticated visitors or unrelated users.
2. An artist submitting a new artwork MUST set `ownerId == request.auth.uid`, `status == 'pending'`, and `reviewNote == ''`. Self-approval on creation is strictly blocked.
3. Only a verified Admin (`itrahtechnologies@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`) may transition artwork `status` to `'approved'` or `'rejected'`, or update `reviewNote`.
4. `ownerId` and `createdAt` are immutable across all updates; `createdAt` and `updatedAt` must match `request.time`.
5. `orders` documents contain PII (`customerEmail`, `deliveryAddress`) and are strictly private to `buyerId == request.auth.uid` or Admin.
6. `artworks` contain zero PII (no emails, phones, or street addresses).

## 2. Adversarial Payloads Guarded Against
1. Unauthenticated `create` on `/artworks/{id}` -> `PERMISSION_DENIED`.
2. Artist `create` on `/artworks/{id}` with `status: 'approved'` -> `PERMISSION_DENIED`.
3. Artist `create` on `/artworks/{id}` with spoofed `ownerId != request.auth.uid` -> `PERMISSION_DENIED`.
4. Non-admin `update` on `/artworks/{id}` attempting to approve -> `PERMISSION_DENIED`.
5. Admin `update` attempting to add an unallowed shadow field (`isFeatured: true`) -> `PERMISSION_DENIED`.
6. Unverified email claim spoofing `itrahtechnologies@gmail.com` with `email_verified: false` -> `PERMISSION_DENIED`.
7. Public `list` query on `/artworks` without `where('status', '==', 'approved')` -> `PERMISSION_DENIED`.
8. Non-owner `get` or `list` on `/orders/{id}` -> `PERMISSION_DENIED`.
9. Oversized `title` (> 120 chars) or base64 `imageUrl` (> 600 chars) -> `PERMISSION_DENIED`.
10. Invalid document ID path containing special characters or > 128 chars -> `PERMISSION_DENIED`.
11. Modifying immutable `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
12. Client `write` on `/admins/{uid}` attempting privilege escalation -> `PERMISSION_DENIED`.
