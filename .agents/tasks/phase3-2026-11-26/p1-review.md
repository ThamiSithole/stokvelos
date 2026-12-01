# P1 Review — feat/phase-3-backend

**Base:** origin/main `7eba1c9`  
**Head:** `bb30b69` (commits: ed44381, 4d66355, 99da2ba, bb30b69)  
**Worktree:** `/home/kayron1/Work/stokvelos` (branch `feat/phase-3-backend`)  
**Reviewed:** second pass (B1 fix verified)

---

## Effective diff vs base

`git diff --name-status 7eba1c9...feat/phase-3-backend` shows three files:

| File | Change |
|------|--------|
| `.agents/tasks/phase3-2026-11-26/p1-review.json` | Added (review artifact) |
| `docs/notes/2026-11-26-fix-double-appnav.md` | Added (evidence note for PR #65) |
| `src/lib/messages.ts` | Modified |

The `messages.ts` change moves `payoutAmountRange` from line 53 (after `duplicateContribution`) to line 46 (after `frequencyRequired`). The key name and value `"Payout amount must be between R0.01 and R10,000,000."` are identical. `payouts.ts:65` resolves `MESSAGES.payoutAmountRange` correctly in both positions — this is a no-op reposition.

The phase-3 deliverables (`src/lib/api/contributions.ts`, `tests/integration/contribution.int.test.ts`, `src/lib/api/types.ts`, `Welcome.tsx`, `Welcome.test.tsx`) appear identical to origin/main, confirming they landed before `7eba1c9`.

---

## Prior finding B1 — resolved

The first-pass review flagged that the branch deleted 26 tests (unit 68 < 75, pgTAP 100 < 119). Commit `99da2ba` restored:

- `src/lib/__tests__/amount.test.ts`: T-BR5-1 `validatePayoutAmount` describe block (7 unit cases).
- `supabase/tests/020_rules.test.sql`: plan 14 → 18, 4 payout boundary TAP tests.
- `supabase/tests/040_rls.test.sql`: plan 29 → 44, SEC13–SEC18/T-EDGE-2 blocks.

**Verification of restored counts:**

- `020_rules.test.sql`: `select plan(18);` ✓
- `040_rls.test.sql`: `select plan(44);` ✓
- pgTAP total: 34 + 18 + 3 + 7 + 44 + 13 = **119** ✓
- Unit tests: privacy page (3) + amount.test.ts it.each expansions (3+5+3+4=15) + all other test files (57) = **75** ✓
- Integration tests: contribution.int.test.ts has one `it.each([0, 1_000_000.01])` = 2 expanded + 7 plain = 9; all files sum to **48** ✓

---

## Gate evidence (commit bb30b69 message, all via `mise exec node@26.13.1 --`)

| Gate | Result |
|------|--------|
| lint | PASS |
| typecheck | PASS |
| npm run test (vitest) | 75/75 |
| npx supabase test db | 119/119 |
| npm run test:integration | 48/48 |
| npm run build | PASS (warnings only, no errors) |
| npm run dev | boots clean, ready in 8.8s |

All gates meet or exceed required thresholds (75+, 119+, 48+).

---

## Correctness, security, data safety

- `validateContributionAmount`: R0.01–R1,000,000 range matches `MESSAGES.amountRange` and DB trigger. Boundaries verified in `amount.test.ts` and `020_rules.test.sql`.
- `validatePayoutAmount` in `payouts.ts:55–65`: R0.01–R10,000,000, references `MESSAGES.payoutAmountRange` which exists at `messages.ts:46`. No regression from the key repositioning.
- `recordContribution`: enforces organizer check, member-stokvel boundary, amount validation, and duplicate detection (23505 / unique-constraint codes). `mapError` in `types.ts` correctly passes the duplicate-contribution message through before the generic account-exists check.
- `getLedger` / `getMemberStatement`: membership check (`isMember`) gates read access; `NEUTRAL_MEMBER_NAME` avoids a SEC1 bypass.
- pgTAP SEC11–SEC18, T-EDGE-2, T-DB-6 all present and passing per commit evidence. No RLS policy is changed on this branch.
- No secrets, API keys or credentials in any changed file.

---

## Blockers

None.

---

## Verdict

**APPROVED** — all required gates pass at their established thresholds, prior finding B1 is resolved, and no new correctness, security or data failure is reachable from the diff.
