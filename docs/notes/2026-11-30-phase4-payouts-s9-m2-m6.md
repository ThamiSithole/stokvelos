# Phase 4 Frontend — S9 Payouts, M2 Schedule Payout, M6 Mark Payout Paid

Date: 2026-11-30
PR: #70
Merge SHA: 9df7f7fc0f03cfb4b739b707264100010251dc46
Branch: feat/phase-4-frontend

## What was done
- Added MESSAGES.noPayouts, payoutScheduled, payoutMarkedPaid to src/lib/messages.ts
- TDD Red: committed Payouts.test.tsx, SchedulePayout.test.tsx, MarkPayoutPaid.test.tsx as failing tests (commit 507e0f2)
- Implemented PayoutsScreen (S9), SchedulePayout modal (M2), MarkPayoutPaid modal (M6-inferred), payouts/page.tsx RSC (commit 796d810)
- Fixed Spinner double-role="status" (wrapper div had duplicate role conflicting with Spinner component)
- Fixed CI typecheck failure: replaced @testing-library/user-event import with fireEvent from @testing-library/react (commit ef67cf9)
- Full gate: lint OK | typecheck OK | unit 109/109 | pgTAP 119/119 | integration 48/48 | build OK
- CI green (38s) → PR #70 merged

## Human gates outstanding
- Visual sign-off against docs/designs/S9.png and docs/designs/M2.png
- Playwright E2E: schedule payout → mark paid flow; due notification appears on S9
- docs/designs/M6.png shows Remove Member modal; MarkPayoutPaid was inferred from design system + markPayoutPaid API

## Lasting decisions
- MarkPayoutPaid modal built from RecordContribution pattern since M6.png is actually the Remove Member design
- Amount formatted with regex formatter (not en-ZA locale) for jsdom test compatibility: R22,500.00
- @testing-library/user-event not used in test files — fireEvent from @testing-library/react preferred for consistency and CI compatibility
