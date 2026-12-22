# Security Specification — Cadence

## 1. Data Invariants
1. Every document in `/habits/{habitId}` belongs to exactly one authenticated, email-verified user (`ownerId == request.auth.uid`).
2. `habitId` matches `^[a-zA-Z0-9_\-]+$` and has length `<= 128`.
3. Only the exact keys `['ownerId', 'name', 'emoji', 'completedDates', 'createdAt', 'updatedAt']` are allowed on creation; shadow fields are rejected.
4. `name` is a non-empty string with length `1..40`; `emoji` is a non-empty string with length `1..8`.
5. `completedDates` is a Firestore map bounded to `<= 4000` entries.
6. `createdAt` and `updatedAt` must equal `request.time` on creation; `ownerId` and `createdAt` are immutable on update; `updatedAt` must equal `request.time` on update.
7. List queries must explicitly restrict `resource.data.ownerId == request.auth.uid` in the security rule itself.

## 2. The "Dirty Dozen" Attack Payloads (All must return PERMISSION_DENIED)
1. **Unauthenticated read/write**: No `request.auth` reading `/habits`.
2. **Unverified email write**: `request.auth.token.email_verified == false` creating a habit.
3. **Identity spoofing on create**: Setting `ownerId` to another user's UID.
4. **Cross-user get**: User A calling `get` on User B's habit document.
5. **Unscoped list query**: User A querying `/habits` without `where('ownerId', '==', auth.uid)`.
6. **Shadow field injection on create**: Including `"isAdmin": true` or `"role": "owner"`.
7. **Shadow field injection on update**: Updating `completedDates` plus `"extra": "hack"`.
8. **ID poisoning**: Document ID longer than 128 chars or containing invalid characters (`"bad id!@#"`).
9. **Oversized name string**: `name` of 100 characters (exceeds `maxLength: 40`).
10. **Immutable field tampering**: Changing `ownerId` or `createdAt` during an `update`.
11. **Client timestamp forgery**: Sending a past/future client timestamp instead of `request.time` for `createdAt`/`updatedAt`.
12. **Type poisoning on update**: Setting `completedDates` to a string or array instead of a map.
