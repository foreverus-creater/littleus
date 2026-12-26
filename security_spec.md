# Security Specification — A Little World of Us

## 1. Data Invariants
1. **Default Deny**: No collection or document path is readable or writable unless explicitly matched and permitted.
2. **Verified Owner Authority**: Only the bootstrapped owner (`ammuluhasini56@gmail.com`) with `request.auth.token.email_verified == true` may create or mutate `/admins/{adminId}` or `/worlds/{worldId}`.
3. **Zero PII in World Documents**: `/worlds/{worldId}` contains zero emails, phone numbers, addresses, or plaintext secret codes.
4. **Immutable Ownership & Timestamps**: `ownerUid` and `createdAt` cannot change after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Exact Schema Synchronization**: Every string field enforces both non-empty minimum and exact `maxLength` mirrored verbatim from `firebase-blueprint.json`.
6. **Strict Update Surface**: Every update runs `isValidWorld(incoming())` and `incoming().diff(existing()).affectedKeys().hasOnly([...])` to block shadow fields and value poisoning.
7. **Server-Side Passcode Verification**: The entrance passcode is never hardcoded in client React code or stored in plaintext in Firestore; it is verified via `crypto.scryptSync` + `crypto.timingSafeEqual` on the Express backend with per-IP rate limiting and HMAC-SHA256 bearer session tokens.

## 2. Dirty Dozen Payloads (Must All Yield PERMISSION_DENIED)
1. **Unauthenticated read of `/worlds/our-world`** (no `request.auth`).
2. **Non-owner authenticated read of `/worlds/our-world`** (`email: attacker@example.com`).
3. **Unverified email spoofing attack** (`email: ammuluhasini56@gmail.com`, `email_verified: false`).
4. **Shadow field injection on create** (`{ ...validWorld, isAdmin: true }`).
5. **Shadow field injection on update** (`{ updatedAt: serverTimestamp(), ghostField: 'hack' }`).
6. **Owner UID spoofing on create** (`{ ...validWorld, ownerUid: 'other-uid-123' }`).
7. **Immutable `ownerUid` mutation on update** (`{ ownerUid: 'different-uid' }`).
8. **Immutable `createdAt` backdating on update** (`{ createdAt: Timestamp(2020) }`).
9. **Client-spoofed `updatedAt` timestamp** (`{ updatedAt: Timestamp(2030) }`).
10. **ID poisoning attack** (`/worlds/` + 200-char or invalid symbol doc ID).
11. **Value poisoning / resource exhaustion** (`{ bestFriendLetter: 'a'.repeat(15000) }`).
12. **Privilege escalation on `/admins/{attackerUid}`** (`{ uid: attackerUid, role: 'owner', createdAt: request.time }` by non-owner).
