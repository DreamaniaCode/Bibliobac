# Security Specification — BiblioBac Firestore Rules

## 1. Data Invariants
- Every document under `/users/{userId}` and its subcollections belongs exclusively to the authenticated, email-verified user whose `request.auth.uid == userId`.
- No user can read, list, create, update, or delete another user's profile, email, progress, exam attempts, or quiz attempts.
- `uid`, `ownerId`, and `createdAt` are immutable after creation; timestamps must equal `request.time`.
- All array fields in `progress/summary` are strictly bounded (`<= 20..120`) and validated when non-empty.
- `examAttempts` and `quizAttempts` are append-only immutable records once created (deletable only by owner).
- Default-deny catch-all closes all unlisted paths.

## 2. The "Dirty Dozen" Attack Payloads (must return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get /users/userA`.
2. **Profile list scraping**: Authenticated user attempts `list /users`.
3. **Unverified email write**: User with `email_verified: false` attempts `create /users/userA`.
4. **UID spoofing on create**: User A sends `{ uid: "userB", ... }` to `/users/userA`.
5. **Shadow / ghost field injection**: User A sends `{ ..., role: "admin", isVerified: true }` on create or update.
6. **ID poisoning**: User A attempts write to `/users/userA/examAttempts/` with a 500-char ID or invalid characters (`../bad$id`).
7. **Client timestamp forgery**: User A sends `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
8. **Score overflow**: User A sends `totalScore: 99` (`> 20`) or `studyScore: -5` to `examAttempts`.
9. **Array DoS bomb**: User A sends `readBoite` with 500 entries (`> 20`) to `progress/summary`.
10. **Immutable field mutation**: User A attempts `update` changing `ownerId` or `createdAt`.
11. **Non-owner subcollection list**: User B attempts `list /users/userA/examAttempts`.
12. **Unlisted collection access**: Authenticated user attempts `read/write /admins/foo` or `/test/secret`.

## 3. Audit Notes
- All 4 paths (`users/{userId}`, `users/{userId}/progress/{docId}`, `users/{userId}/examAttempts/{attemptId}`, `users/{userId}/quizAttempts/{attemptId}`) enforce `isSignedIn()`, `isVerified()`, `isValidId()`, `isOwner(userId)`, standalone `isValid[Entity]()` wrappers, `hasAll`/`hasOnly`, `affectedKeys().hasOnly()`, and `request.time` validation.
