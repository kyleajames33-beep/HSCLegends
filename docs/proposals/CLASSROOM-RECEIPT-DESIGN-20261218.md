# HSCLegends owner-bound answer receipt design

Date: 18 December 2026 (Sydney)  
Reviewed base: `5875c106b50a8ebc189d1feb050d9fd69ca619ab`  
Status: design and acceptance plan only. Do not deploy this document as a migration.

## Current evidence and release decision

The repository still does not contain the foundational definitions for `game_sessions`, `game_players`, `game_answers`, `submit_answer`, `get_live_question` or `claim_game_xp`. Therefore it is not possible to author a safe migration from this checkout or prove the deployed grants, RLS, transaction locks, answer uniqueness or award semantics.

The retained `live_rejoin` is not owner-bound. It is a `security definer` function granted to both `anon` and `authenticated`; it selects a player by room code plus case-insensitive alias and only *prefers* a row whose non-null `user_id` matches `auth.uid()`. Anonymous joins write `auth.uid()` as null. An anonymous or unrelated signed-in caller who knows a code and alias can therefore receive that player's ID and score. A new receipt read keyed only by `player_id`, room code or alias would turn that weakness into an IDOR and could disclose the live answer key.

The current browser receipt is only same-device acknowledgement. Binding it to room, player, question and optional user prevents accidental reuse, but it is neither server authority nor cross-device recovery. The red uncached-rejoin test should remain red until a backend ownership contract is proven.

Exact reviewed main blobs:

| Path | Git blob |
| --- | --- |
| `supabase/migrations/20260705_arena_robustness.sql` | `b2209d4c1b4e38129b2de07475263e14ee7850a8` |
| `lib/live.ts` | `d7e5ddf5710a4462c0282f40b3a480e244382fc4` |
| `app/join/page.tsx` | `9bfba9999e2699a6b0b6b700bebb17ea443c01e6` |
| `lib/live-session-cache.ts` | `8267e01a3f0d71dc77f70725b76f8702d3239f5b` |
| `tests/regressions/classroom-known-bugs.test.mjs` | `683e6bae6337123d1b558b22b9159d3e0484f4dd` |
| `docs/proposals/CLASSROOM-SERVER-CONTRACT.md` | `d1df7423b3f342b2b7b55d7c136971604ed609d7` |

## Threat model

| Actor | Capability | Must not gain |
| --- | --- | --- |
| Anonymous observer | Knows or guesses the six-character room code and a displayed alias | Player ID, score, receipt, accepted choice, correctness, answer key or ability to submit/claim for that player |
| Foreign signed-in user | Has a valid unrelated `auth.uid()` and may know player/session UUIDs | Fallback access to an anonymous or differently owned participant |
| Same participant after lost response | Retains its approved principal or recovery credential but not the original RPC response | A second award, changed answer or fabricated receipt |
| Same participant after storage loss/new device | Has only an explicit recovery transfer approved by policy | Alias-only recovery or access to another participant sharing an alias |
| Host | Owns the room under a verified host principal | Participant recovery secret, unrevealed private answer beyond approved teacher policy, or ability to mutate receipts directly |
| XSS/browser compromise | Can read JavaScript-accessible storage | This cannot be solved by a local-storage token; minimise exposure and do not describe it as XSS-safe |
| Service role/operator | Can bypass RLS | Unlogged or unnecessary use in ordinary student/host flows |

Protected assets are the participant binding, accepted choice, correctness and `correct_index`, awarded points, cumulative score, idempotency state, recovery secret and completion/XP award. Enumeration responses must not reveal whether a room, alias, player or credential exists.

## Two viable ownership foundations

### A. Authenticated anonymous principal

Create a Supabase anonymous Auth session before joining and require every participant row to have a non-null `user_id = auth.uid()`. Every participant snapshot, submit, receipt and claim RPC derives the participant from `auth.uid()`; a client `player_id` is only a selector. This is the preferred primary identity because authorization is handled by an existing signed principal and ordinary RLS/RPC checks can reject foreign callers.

This alone does **not** solve cleared storage or cross-device recovery: losing the anonymous refresh token loses the principal. Do not fall back to code plus alias. Recovery needs an explicit, separately reviewed transfer such as a one-time server-minted recovery credential that rebinds a new anonymous principal and immediately rotates itself.

### B. Server-minted participant credential

At join, generate 32 random bytes on the server. Return the plaintext once and store only a SHA-256 digest, expiry, participant binding and revocation/rotation metadata. Use a public random credential ID plus secret (`credential_id.secret`) so the server performs one indexed lookup before digest comparison. The secret must never be accepted from the client when it is first created, written to logs, stored in plaintext in the database or exposed to the host/roster.

Every participant RPC validates the secret, derives the participant row from that validation and ignores a client-supplied owner identity. Room code, alias and `player_id` remain selectors, never proof. Rotate the credential after any recovery transfer. Expire and revoke it with the room/retention policy.

Because the browser app calls Supabase directly, a credential used on every RPC would be JavaScript-readable and vulnerable to XSS. A same-site server endpoint with an HttpOnly cookie would reduce that exposure but is a larger architecture change. If the direct-client architecture stays, prefer authenticated anonymous Auth for ordinary calls and reserve the high-entropy credential for explicit recovery/rebinding.

## Recommended minimal contract

Use a hybrid: authenticated anonymous Auth is the normal owner; a server-minted recovery credential is used only to rebind after the Auth session is lost.

1. `classroom_join_v1(code, alias)`
   - Requires non-null `auth.uid()` from an anonymous or permanent account.
   - Inserts one participant owned by that UID.
   - Generates a 256-bit recovery secret, stores only its digest and returns the plaintext once.
   - Returns the participant/session IDs plus current state. It never accepts a client-created secret.
2. `classroom_snapshot_v1(session_id)`
   - Derives the participant from `auth.uid()` and the session; no participant ID is proof.
   - Returns the authoritative question state and only that participant's immutable receipt.
   - Does not expose another participant's choice, receipt or key. Pre-answer key visibility must not be broader than the current product policy.
3. `classroom_submit_v1(session_id, question_instance_id, choice, request_id)`
   - In one transaction, derives ownership, locks the authoritative question, validates state/deadline/choice, inserts one answer and one award, and returns the committed receipt.
   - Unique constraints cover `(participant, question_instance)` and `(participant, request_id)`. Any retry returns the original receipt and never changes the accepted choice or adds points.
4. `classroom_recover_v1(credential_id, secret)`
   - Requires a new signed anonymous/permanent principal and a valid unexpired recovery secret.
   - Under one lock, rebinds the participant to `auth.uid()` (not a caller-supplied UID), revokes the old credential and returns a rotated credential.
   - A failure is uniform and reveals no room/player existence. Repeated redemption cannot bind twice.
5. `classroom_claim_xp_v1(session_id, request_id)`
   - Requires a permanent authenticated account that owns or has completed an explicitly reviewed anonymous-to-account upgrade.
   - Derives participant ownership and enforces one immutable completion award. No bare `player_id` claim.

Do not change or overload the existing RPC names until the versioned endpoints pass disposable-database tests. New endpoints allow the current client to remain unchanged while the contract is independently reviewed.

## Schema and grant obligations

The approved baseline must decide whether existing answer rows can be made immutable/idempotent or whether a versioned receipt/award ledger is needed. Do not create duplicate scoring tables blindly.

At minimum the reviewed migration needs:

- non-null participant ownership for new joins, with an explicit policy for existing null-owner rows;
- high-entropy credential ID, secret digest, created/expiry/revoked timestamps and rotation lineage;
- versioned question instances rather than index alone;
- immutable accepted-answer identity and immutable award ledger identity;
- request-ID uniqueness for submit, recovery and completion claims;
- transaction locks and indexes for owner lookup, active question and receipt lookup;
- no direct participant/answer table read for `anon`; least-privilege execute grants on the new RPCs;
- uniform authorization failures and no `security definer` fallback from a failed owner match to alias matching;
- explicit retention, revocation and audit-log boundaries that never log the recovery secret or answer key.

Before writing SQL, obtain an authorised schema-only baseline including function bodies, grants, RLS policies, indexes, constraints, extensions and the deployed migration ledger. Use no production/student rows.

## Disposable-database acceptance matrix

All cases below must run against a fresh local/ephemeral Supabase project with synthetic identities. A page-double test cannot replace them.

1. Join as anonymous principal A. The participant has non-null owner A. Principal B, an unsigned caller, and a caller with only code/alias/player UUID all receive the same forbidden/not-found shape for snapshot, receipt, submit and claim.
2. Create two participants with the same alias. Each principal sees only its own participant and receipt. Rejoin never selects the latest alias as a fallback.
3. Submit 30 concurrent requests with the same request ID. Exactly one answer and award exist; all successful responses contain the same receipt.
4. Submit the same question with different request IDs and choices. The first accepted choice remains authoritative and points do not change.
5. Drop the first submit response, then snapshot under the same principal. The committed receipt returns with no second write/award and no client inference from score.
6. Call snapshot before answering as A and after answering as B. Neither response exposes A's choice, correctness, `correct_index` or receipt. Verify key visibility at each teacher-controlled phase.
7. Redeem a valid recovery secret from new principal A2. Ownership transfers once, the old principal and old secret fail, and the rotated secret works. Concurrent redemption has exactly one winner.
8. Try null, short, malformed, guessed, expired and revoked secrets plus a valid credential ID with a wrong secret. Responses are uniform and do not disclose which part matched. Confirm secrets are absent from database logs and audit payloads.
9. Recover/submit during room expiry, question transition and completion under database locks. No stale question is accepted and no recovery bypasses retention.
10. Attempt direct table reads/writes as `anon`, A, B and host. Only explicitly approved views/RPCs succeed; answer keys and secret digests are never selectable.
11. Upgrade anonymous A to a permanent account or use the approved linking flow. Ownership remains unique and B cannot claim A's XP. Concurrent completion claims create one ledger row.
12. Re-run the existing client regression only after the new wrapper uses `classroom_snapshot_v1`. It must restore the real receipt after a lost response without changing score. Keep the regression red until the database cases above pass.

## Implementation gate

No migration or client wrapper should be committed from the current repository snapshot. The next authorised step is a schema-only export plus a disposable Supabase environment and synthetic accounts. After that, author the new versioned migration, database tests and client wrapper on an isolated branch; review grant/RLS diffs before any deployment. The existing free gameplay, account integration and red regression remain unchanged meanwhile.
