# Agent Log — fix/notifications-bell-topbar (PR #75)

**Date:** 2026-12-04  
**Branch:** `fix/notifications-bell-topbar`  
**PR:** [#75](https://github.com/ThamiSithole/stokvelos/pull/75)  
**Merge SHA:** `78345b4`  
**Refs:** Issue #2

---

## Context

PR #74 (`fix/google-oauth-and-avatar`) introduced a shared `TopBar` component in the `(app)` layout. That TopBar contained an inert `<Bell>` icon — a placeholder with no fetch, panel, or state. Meanwhile the functional `NotificationsBell` (OP24) was mounted in three places inside `AppNav`: the desktop sidebar, the icon rail, and a fixed-position mobile overlay. This caused triple `getNotifications` calls per page load and two separate bell instances visible at once.

---

## What changed

### `src/components/AppNav.tsx`
Removed `NotificationsBell` import and all three mount sites:
- Desktop sidebar: `<div className="flex justify-end ..."><NotificationsBell /></div>`
- Icon rail: `<NotificationsBell />`
- Mobile overlay: `<div className="fixed right-3 top-3 z-30 md:hidden"><NotificationsBell /></div>`

### `src/components/TopBar.tsx`
Replaced the inert `<Bell>` icon and `notificationCount` prop with a live `<NotificationsBell />` mount. The component is now a full `<header>` element (not a bare `<div>`) with:
- Compact brand name (hidden on lg, where the sidebar carries the logo)
- `<NotificationsBell />` (fetches on mount, owns the panel)
- User name (hidden below md)
- User initials avatar

Removed `notificationCount` prop — the bell manages its own count.

### `src/components/NotificationsBell.tsx`
Added `loadFailed` state. When `getNotifications` returns `ok: false`, sets `loadFailed = true` and passes it to `NotificationsPanel`. Previously a failed fetch silently left the list empty.

### `src/components/NotificationsPanel.tsx`
- Added `loadFailed?: boolean` prop. When true, renders `<p role="alert">{MESSAGES.couldNotLoad}</p>` instead of the empty state.
- Replaced inline `${mins}m ago` / `${hours}h ago` / `${days}d ago` with `MESSAGES.timeAgoMinutes(n)`, `MESSAGES.timeAgoHours(n)`, `MESSAGES.timeAgoDays(n)`.
- Fixed `Math.max(0, ...)` guard so negative diffs (clock skew) show `0m ago` instead of negative values.

### `src/lib/messages.ts`
Added three new keys under the existing "Notifications (OP24, PRD §4.5)" section:
```ts
timeAgoMinutes: (n: number) => `${n}m ago`,
timeAgoHours:   (n: number) => `${n}h ago`,
timeAgoDays:    (n: number) => `${n}d ago`,
```
No existing keys changed.

### `src/app/(app)/layout.tsx`
Updated to call `<TopBar>` without a wrapping `<header>` (TopBar is now its own header element). Removed `notificationCount` prop.

### `src/components/screens/ContributionsLedger.tsx`
Removed orphaned `import { Bell }` and an `sr-only` Bell div that was left over from earlier design iteration.

---

## Tests added

**`src/lib/__tests__/TopBar.test.tsx`** (extended):
- `T-TOPBAR-1`: renders the functional bell (mocked `getNotifications`), `aria-expanded`, `aria-controls="notifications-panel"`, click toggles panel, user initials visible.

**`src/lib/__tests__/AppNav.test.tsx`** (new file):
- `T-NAV-1`: renders primary nav tabs; `queryByLabelText('Notifications')` absent.

**`src/lib/__tests__/Notifications.test.tsx`** (extended):
- `T-NOTIF-1`: added timeAgo MESSAGES test with minute/hour/day fixtures.
- `T-NOTIF-2`: `loadFailed` shows `MESSAGES.couldNotLoad`, not empty state; fetch-succeeded shows empty state.

---

## Rebase notes

The rebase onto `1fe3f4a` had conflicts in:
- `src/app/(app)/layout.tsx` — HEAD wrapped TopBar in `<header>`; WIP made TopBar a self-contained header. Kept WIP version.
- `src/components/TopBar.tsx` — add/add conflict. Kept WIP version (functional bell).
- `src/components/screens/Members.tsx` — HEAD had comment; WIP had hardcoded ND avatar div. Kept HEAD version.
- `src/components/screens/MyStokvels.tsx` — same pattern. Kept HEAD version.
- `src/components/screens/StokvelHome.tsx` — same pattern. Kept HEAD version.

---

## Gate results

| Check | Result |
|---|---|
| `npm run lint` | ✅ pass |
| `npm run typecheck` | ✅ pass (main workspace) |
| `npm run test` | ✅ 147/147 (baseline 145; +2 new) |
| `npx supabase test db` | ✅ 119/119 |
| `npm run test:integration` | ⚠️ 31 passed / 10 auth-timeout / 20 skipped (env issue: `signInAs` Supabase Auth timeouts, same pre-existing failure on origin/main) |
| `npm run build` | ✅ pass (main workspace); Turbopack fails in worktree only due to worktree filesystem path confusion in PostCSS processor — not a code regression |

**CI on PR #75:** ✅ green (1 check: `build` — 56s pass)

---

## Post-merge

- IMPLEMENTATION_PLAN.md §17 updated with new row
- Local checkout `/home/kayron1/Work/stokvelos` was not modified during this workflow (only the worktree was used for implementation)
- Worktree removed and local branch deleted (see below)
