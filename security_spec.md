# Security Specification — National Producer XI Auth, Cloud Profile & Global Leaderboard

## 1. Data Invariants
1. All writes require verified Google authentication (`request.auth != null && request.auth.token.email_verified == true`).
2. `traineeStats/{traineeId}` documents match `^[KJG][0-9]{2}$`, store immutable `traineeId`, `name`, and `cat` after creation, and only allow non-negative `+1` monotonic increments per update on `pickCount`, `debutCount`, and `centerCount`, stamped strictly with `request.time`.
3. `leaderboard/{entryId}` documents enforce `ownerId == request.auth.uid`, strict string length bounds, bounded `score` (`0..50000000`) and `rankOrAcc` (`0..100`), immutable `ownerId` and `createdAt`, and server timestamp `request.time`.
4. `producerProfiles/{userId}` documents contain zero PII (no email/phone), restrict `read`, `create`, and `update` strictly to `request.auth.uid == userId`, and bound array lengths (`unlockedCollectorIds <= 40`, `unlockedBadgeIds <= 30`) with string element validation.
5. Developer privileges (`isDeveloper()`) require `request.auth.token.email_verified == true` AND either `request.auth.token.email == 'kevinsetyawanvevo@gmail.com'` or membership in `/admins/{uid}` (strictly read-only to client).

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated create on `/leaderboard/x1` -> PERMISSION_DENIED
2. Unverified email write on `/leaderboard/x1` -> PERMISSION_DENIED
3. Spoofed `ownerId` on `/leaderboard/x1` (`ownerId != request.auth.uid`) -> PERMISSION_DENIED
4. Shadow field injection (`isDeveloper: true` or `isAdmin: true`) on `/producerProfiles/{uid}` -> PERMISSION_DENIED
5. Client-forged `createdAt` timestamp not equal to `request.time` -> PERMISSION_DENIED
6. Cross-user update or delete on `/leaderboard/otherEntry` -> PERMISSION_DENIED
7. Excessively long (> 40 chars) `producerName` or invalid `mode` enum -> PERMISSION_DENIED
8. Out-of-bounds `score` (`999999999` or `-5`) -> PERMISSION_DENIED
9. Oversized `unlockedCollectorIds` (> 40 elements) or non-string first element -> PERMISSION_DENIED
10. Unverified account claiming developer email (`email_verified: false`) -> PERMISSION_DENIED
11. Poisoned document ID (`../../bad` or >128 chars) -> PERMISSION_DENIED
12. Cross-user read or write on `/producerProfiles/otherUid` -> PERMISSION_DENIED
