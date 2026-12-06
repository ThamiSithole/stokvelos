# Unified Header — TopBarActions + Functional Search

Date: 2026-12-05
PR: #76
Merge SHA: 1c6eec1f709e281b64dd6052c64c723e93ec92c6

## Problem
Every (app) screen had two stacked top bars: the layout's standalone `TopBar` (bell + avatar) rendered above `{children}`, plus each screen's own `<header>` row. The search icon on /stokvels was an orphaned dead button.

## What was done
- Deleted `src/components/TopBar.tsx` and its layout mount
- Created `src/components/TopBarActions.tsx` — right-side cluster (search toggle + functional bell + avatar); all strings via MESSAGES (search, searchPlaceholder, closeSearch, loading)
- Created `src/lib/user-display.ts` — shared `deriveUserDisplay()` helper used by layout + all 9 RSC pages
- All 9 screens + ProfileSettings: single `<header>` row, screen content left, `TopBarActions` right
- `/stokvels`, `/stokvels/new`, `/join/[token]`, `/stokvels/[id]/settings`, `/stokvels/[id]/members`: converted to thin RSC wrappers + client siblings so identity is derived server-side (no blank avatar on first paint)
- MyStokvels search functional: filters cards by name, `totalAssets` follows filtered list, empty search → `MESSAGES.noSearchResults`
- StokvelHome/StokvelSettings: header always renders in loading/error states
- Removed dead `onSwitchAccount` prop from JoinViaInvite

## Gate results
lint OK | typecheck OK | unit 150/150 | pgTAP 119/119 | integration 61/61 | build OK (15 routes)

## Human gates outstanding
- Visual confirm: single header row on all screens, bell + avatar on right, screen content on left
- Visual confirm: search on /stokvels filters cards
- Full E2E Playwright against live Supabase
