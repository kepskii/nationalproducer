# Security Specification — National Producer XI Auth, Cloud Profile & Global Leaderboard

## 1. Data Invariants
1. All writes require verified Google authentication (`request.auth != null && request.auth.token.email_verified == true`) — enforced in `isVerified()`.
2. `traineeStats/{traineeId}` documents match `^[KJG][0-9]{2}$`, store immutable `traineeId`, `name`, and `cat` after creation, and only allow non-negative `+1` monotonic increments per update on `pickCount`, `debutCount`, and `centerCount`, stamped strictly with `request.time`.
3. `leaderboard/{entryId}` documents enforce `ownerId == request.auth.uid`, strict string length bounds, bounded `score` (`0..50000000`) and `rankOrAcc` (`0..100`), immutable `ownerId` and `createdAt`, and server timestamp `request.time`.
4. `producerProfiles/{userId}` documents contain zero PII (no email/phone), restrict `read`, `create`, and `update` strictly to `request.auth.uid == userId`, and bound array lengths (`unlockedCollectorIds <= 60`, `unlockedBadgeIds <= 30`) with string element validation.
6. `leaderboard` document IDs must embed the owner's UID (`season_<uid>_*`, `arcade_<uid>_*`, `grp_<uid first 24 chars>_<hash>`), and `lineup` must be at most 11 valid trainee IDs (`^[KJG][0-9]{2}$`, every index checked).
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
13. Squatting another player's ID (`season_<victimUid>_NORMAL` with own ownerId) -> PERMISSION_DENIED
14. `lineup` containing non-trainee strings, maps, or very long strings -> PERMISSION_DENIED

## 3. Known, accepted limits (client-trusted game, no server)
- Scores, pick/debut counts and `seasonsCompleted` are self-reported. Rules only bound them (range, +1 per write); a determined player with a real Google account can still inflate their own score or nudge trainee stats. Real fix = Cloud Function that computes them server-side.
- There is no per-user write rate limit and no cap on the number of `grp_*` documents per user (Firestore rules cannot count). Mitigation if abused: App Check, or a Cloud Function.
- Profile string arrays check size + first and last element only (rules have no loops); they are private to the owner so the blast radius is that user's own document.
