# Agent log — fix/google-oauth-and-avatar (2026-12-04)

**PR:** https://github.com/ThamiSithole/stokvelos/pull/74  
**Merge SHA:** `1fe3f4a24d40655cfcbedcb70d3f307431f773bd`  
**Branch:** `fix/google-oauth-and-avatar`  
**Worktree:** `.worktrees/fix-oauth-avatar`

---

## Root causes

### Bug 1 — "Continue with Google" silently failed

`auth/callback/route.ts` called `supabase.auth.exchangeCodeForSession(code)` but discarded its return value. Any OAuth exchange failure (revoked token, mismatched state, Supabase error) silently redirected the user to the success path (`/stokvels`), leaving them with no session and no feedback.

### Bug 2 — Top-bar avatar showed hardcoded initials "ND"

Each of `MyStokvels`, `StokvelHome`, and `Members` rendered its own right-side header cluster containing a hard-coded `<Avatar>` with initials `"ND"` (Nomsa Dlamini, the design sample persona). The app layout computed the real `userInitials` from the authenticated Supabase profile but never threaded them down to these screens, so every logged-in user saw "ND" regardless of who they were.

---

## Changes

| File | Change |
|---|---|
| `src/app/auth/callback/route.ts` | Capture `exchangeCodeForSession` result; on error redirect to `/log-in?auth=failed`; validate `next` is a safe relative path |
| `src/app/(auth)/log-in/page.tsx` | Read `auth=failed` search param; pass `authFailed` boolean to `LogIn` screen; clear param via `router.replace` |
| `src/components/screens/LogIn.tsx` | Accept `authFailed` prop; render `<Banner variant="error">` with `MESSAGES.noConnection` on failure |
| `src/components/TopBar.tsx` | New shared component: Bell (inert), optional badge, user-initials avatar, optional user name — no hooks |
| `src/app/(app)/layout.tsx` | Mount `<TopBar>` in a sticky header above page children, passing computed `userInitials` / `userName` |
| `src/components/screens/MyStokvels.tsx` | Remove hardcoded "ND" avatar + dead Bell from header row; keep title/search/CTA |
| `src/components/screens/StokvelHome.tsx` | Same cleanup |
| `src/components/screens/Members.tsx` | Same cleanup |
| `src/lib/__tests__/TopBar.test.tsx` | 9 new tests covering initials display, badge render, accessibility |
| `src/lib/__tests__/LogIn.test.tsx` | Added `authFailed` prop tests |
| `src/lib/__tests__/Members.test.tsx` | Updated for removed avatar |
| `src/lib/__tests__/MyStokvels.test.tsx` | Updated for removed avatar |
| `src/lib/__tests__/StokvelHome.test.tsx` | Updated for removed avatar |

---

## Gate counts

| Gate | Result |
|---|---|
| `npm run lint` | ✅ PASS |
| `npm run typecheck` | ✅ PASS |
| `npm run test` | ✅ 145/145 PASS (baseline 136 + 9 new) |
| `npm run test:integration` | ✅ 61/61 PASS |
| `npx supabase test db` | ✅ 119/119 PASS |
| `npm run build` | ✅ PASS — all 15 routes intact |

---

## TDD cycle

1. **Red** — commit `d1e883e`: failing tests for OAuth error redirect and `TopBar` initials
2. **Green** — commit `49d544d`: implementation makes all tests pass
3. **Merge** — PR #74 squash-merged to `main` as `1fe3f4a`

---

## Related

- Issue #2: https://github.com/ThamiSithole/stokvelos/issues/2 (left open — avatar/OAuth UX still tracked there)
- Branch `fix/google-oauth-and-avatar` and worktree `.worktrees/fix-oauth-avatar` removed post-merge
