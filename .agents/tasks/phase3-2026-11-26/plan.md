# Implementation Plan — Phase 3: Contributions (M3)

Worktree: `/home/kayron1/Work/stokvelos/.worktrees/phase-3-frontend`
Branch: `feat/phase-3-frontend`

---

## Key decisions

**Component breakdown:**
- `src/components/screens/StokvelHome.tsx` — client component for S7 (receives stokvel + member list as props from server page)
- `src/components/screens/ContributionsLedger.tsx` — client component for S8 (receives ledger data as props)
- `src/components/modals/RecordContribution.tsx` — client modal for M1 (organizer-only, opened from S8)
- `src/app/(app)/stokvels/[id]/page.tsx` — server page wiring S7: fetches stokvel + members, passes to StokvelHome
- `src/app/(app)/stokvels/[id]/ledger/page.tsx` — server page wiring S8: fetches ledger data, passes to ContributionsLedger
- `AppNav` receives `stokvelId` from each page; nav links already build correct URLs (`/stokvels/[id]/ledger` etc.) — no AppNav changes needed
- No `Table.tsx` shared component added: §7.2 says Table is "for S8" but the existing pattern is screen-local tables (see Members.tsx). The ledger table is built inline in `ContributionsLedger.tsx`, matching that convention.

**OP17 approach:** `getLedger` and `getMemberStatement` already exist and are fully tested in `contribution.int.test.ts`. No new API function needed.

**Tests already written (Part 1):** `T-US7-1`, `T-US8-1`, `T-EDGE-1`, `T-BR4-1`, `T-SEC-11a/11b`, `T-SEC-12a/12b`, `T-AUTH-3` — all in `tests/integration/contribution.int.test.ts`. `T-BR4-1` unit half is in `src/lib/__tests__/amount.test.ts`. These must pass but must not be duplicated.

**Tests still needed:** `T-S7-1`, `T-S8-1`, `T-M1-1` (component tests for new screens/modal).

**Navigation wiring:** S4→S7 already works (`/stokvels/[id]` link in MyStokvels). S7→S8 is a nav link in AppNav (Ledger tab) + explicit "Open Ledger" button in S7. M1 opens from S8's "Record Contribution" button, visible only when `isOrganizer` is true.

---

## Implementation Plan

- [ ] 1. Write three failing component tests (Red step).
      Create `src/lib/__tests__/StokvelHome.test.tsx`, `src/lib/__tests__/Ledger.test.tsx`, and `src/lib/__tests__/RecordContribution.test.tsx`. Each test must import the not-yet-existing component and verify the states below; they must FAIL because the components don't exist yet.

      **T-S7-1 `StokvelHome.test.tsx`:**
      - Normal: renders stokvel name ("Soweto Savers"), breadcrumb "Back to My Stokvels", stat cards (Managed Vault Balance with R-formatted amount, Scheduled Payout label, Round progress, Burial & Standby Reserve), "Stokvel Operations Hub" section with 5 cards (Ledger Matrix "Open Ledger >", Payout Schedule "View Schedule >", Member Roster "Manage Members >", Audit Log "View Audit Trail >", Export Ledger "Export Report >"), "Recent Verified Activity" section.
      - Loading: `<Spinner size="lg" />` with aria-label "Loading".
      - Error: `<Banner variant="error">` with text "Couldn't load. Try again."
      - Verifies AppNav is NOT rendered by this component (the layout owns it).

      **T-S8-1 `Ledger.test.tsx`:**
      - Normal: renders "Contributions Ledger" heading, "Reconciled Ledger" badge, stat cards (TARGET VAULT POOL, CURRENT PERIOD, SETTLED STATUS), period filter tabs (2026-W45, 2026-W46, 2026-W47 current highlighted), member filter dropdown, table headers ("Member & Rotation Slot", period columns, "Cycle Cumulative", "Status", "Action"), member rows with avatar initials, amounts with payment method labels (✓ EFT, ✓ Capitec etc.), totals row "Period Ledger Totals", "Record Contribution" button is shown to organizer and absent to member; pagination "Page 1 of 2 / Previous / Next".
      - Empty: renders `<EmptyState>` with text "No contributions yet. Record the first one."
      - Loading: `<Spinner size="lg" />`.
      - Error: `<Banner variant="error">` "Couldn't load. Try again."
      - Success (after record): `<Banner variant="success">` "Contribution recorded."

      **T-M1-1 `RecordContribution.test.tsx`:**
      - Normal: modal title "Record Contribution", subtitle "[Stokvel Name] • Organizer Only", Member dropdown pre-populated with member names and slot labels e.g. "Nomsa Dlamini (Slot #3)", Amount field pre-filled with stokvel contribution amount prefixed "R", hint label "R250 weekly / R500 monthly", Period dropdown defaults to current period "2026-W47", Note textarea optional.
      - Loading: "Record Contribution" button shows Spinner and is disabled.
      - Error (amount): inline field error "Amount must be between R0.01 and R1,000,000."
      - Error (duplicate): `<Banner variant="error">` with text matching `MESSAGES.duplicateContribution(name, period)`.
      - Error (offline): `<Banner variant="alert">` "No connection."
      - Success: `<Banner variant="success">` "Contribution recorded." and modal closes.
      - Close: clicking ✕ or Cancel calls onClose.

      Files: `src/lib/__tests__/StokvelHome.test.tsx`, `src/lib/__tests__/Ledger.test.tsx`, `src/lib/__tests__/RecordContribution.test.tsx`
      Verify: `mise exec node@26.13.1 -- npm run test -- --reporter=verbose 2>&1 | grep -E "T-S7-1|T-S8-1|T-M1-1"` — these tests must FAIL (component not found).

- [ ] 2. Create `src/components/modals/RecordContribution.tsx`.
      Client component (`"use client"`). Props:
      ```ts
      {
        open: boolean;
        stokvelName: string;
        members: { id: string; name: string; slot: number }[];
        defaultAmount: number;
        frequency: "weekly" | "monthly";
        currentPeriod: string; // e.g. "2026-W47"
        availablePeriods: string[]; // past periods for the dropdown
        onClose: () => void;
        onSubmit: (input: RecordContributionInput) => Promise<void>;
        loading?: boolean;
        error?: string;
        offline?: boolean;
      }
      ```
      Exact layout matching M1.png:
      - White card, max-w-md, rounded-xl, border border-border, shadow-lg; backdrop overlay `fixed inset-0 z-50 flex items-center justify-center bg-text/40`.
      - Header: title `<h2>` "Record Contribution", sub-line `<p>` "{stokvelName} • Organizer Only", ✕ close button top-right (`aria-label="Close"`).
      - **Member** `<label>` with `<select>` dropdown; options formatted as "{name} (Slot #{n})"; pre-selects first member.
      - **Amount** `<label>` + badge `"R{contribution_amount} {frequency} / R{contribution_amount*2} monthly"` (use TextInput leadingIcon `<span>R</span>`); default value = `defaultAmount`; inline error on invalid.
      - **Period** `<label>` + `<select>` defaulting to `currentPeriod`; options include last 4 periods + all cycles option.
      - **Note** `<label>` + `<textarea>` with trailing badge "Optional"; placeholder "EFT payment Ref #EFT-9942".
      - Footer: `<Button variant="secondary">Cancel</Button>` + `<Button variant="primary" loading={loading}>Record Contribution</Button>`.
      - Banners: error (duplicate) above fields; alert (offline); success "Contribution recorded." on success.
      - `onSubmit` calls the API and surfaces errors via the `error` prop; parent manages loading state.
      - Uses `MESSAGES.amountRange`, `MESSAGES.couldNotSave`, `MESSAGES.noConnection`, `MESSAGES.contributionRecorded` from `src/lib/messages.ts`.
      - No AppNav/BottomNav.

      Files: `src/components/modals/RecordContribution.tsx`
      Verify: `mise exec node@26.13.1 -- npm run test -- --reporter=verbose 2>&1 | grep -E "T-M1-1"` — T-M1-1 passes.

- [ ] 3. Create `src/components/screens/ContributionsLedger.tsx`.
      Client component (`"use client"`). Props:
      ```ts
      {
        stokvelId: string;
        stokvelName: string;
        members: { id: string; name: string }[];
        rows: ContributionRecord[];        // from LedgerData
        periods: string[];                 // sorted period labels
        totals: { total: number };
        isOrganizer: boolean;
        currentPeriod: string;             // current active period label
        defaultAmount: number;             // stokvel contribution_amount
        frequency: "weekly" | "monthly";
        loading?: boolean;
        error?: string;
        successBanner?: string;
      }
      ```
      Exact layout matching S8.png:
      - **Header bar** (not TopAppBar — custom bar matching the design): back link "← Back to Overview", stokvel chip (avatar initial circle in #1b5e20, stokvel name, "Active Cycle N of M" badge), right side: "Export CSV" ghost button + "+ Record Contribution" primary button (only rendered when `isOrganizer`).
      - **Summary cards** (3-column row): "TARGET VAULT POOL" (total of all contributions), "CURRENT PERIOD (W47)" showing current period total / period target, "SETTLED STATUS" showing "X/Y Paid (Z Deficit)" in warning color if deficit.
      - **Filter bar**: search input "Filter by member", period tab pills for last 3 periods + "All Cycles", stokvel dropdown.
      - **Contributions table** (`<table>`): sticky header row; columns: "Member & Rotation Slot", one column per selected period (current highlighted with green header + dot), "Cycle Cumulative", "Status", "Action". Per-row member cell: avatar initials circle (bg-primary text-white if organizer, bg-gray-200 text-text otherwise), member name, role badge (Organizer/Member), slot + "Payout Recipient" note if applicable. Amount cell: amount formatted "R250.00", payment method below in text-secondary (✓ EFT / ✓ Capitec etc.); overdue member row highlighted pink bg; zero amount shown as "R0.00" in error color with "▲ Deficit (−R250)". Totals row pinned at bottom: "Period Ledger Totals", per-period totals, grand total, "Vault Solvency X%" pill. Status badge: "Up to Date" (success tone, check icon), "Deficit" (error tone, warning icon). Action: "View Slip" link, "Remind" button for overdue (organizer-only).
      - **Empty state**: when `rows.length === 0`, renders `<EmptyState message={MESSAGES.noContributions} />`.
      - **Pagination**: "Showing N of M active registered members in [Stokvel Name]", Previous / Page N of M / Next.
      - **Loading state**: `<Spinner size="lg" />` centered in main.
      - **Error state**: `<Banner variant="error">{error}</Banner>`.
      - **Success banner**: `<Banner variant="success">{successBanner}</Banner>` when set.
      - Record Contribution button opens M1 modal (`RecordContribution` component); on successful submit, refetch ledger data via a passed-in `onRecorded` callback; show success banner.
      - Uses `MESSAGES.noContributions`, `MESSAGES.couldNotLoad`, `MESSAGES.contributionRecorded`.
      - No AppNav/BottomNav.

      Files: `src/components/screens/ContributionsLedger.tsx`
      Verify: `mise exec node@26.13.1 -- npm run test -- --reporter=verbose 2>&1 | grep -E "T-S8-1"` — T-S8-1 passes.

- [ ] 4. Create `src/components/screens/StokvelHome.tsx`.
      Client component (`"use client"`). Props:
      ```ts
      {
        stokvelId: string;
        stokvelName: string;
        memberCount: number;
        contributionAmount: number;
        frequency: "weekly" | "monthly";
        cycleNumber?: number;        // e.g. 3
        totalCycles?: number;        // e.g. 12
        loading?: boolean;
        error?: string;
      }
      ```
      Exact layout matching S7.png:
      - **Header bar**: back breadcrumb "← Back to My Stokvels / {stokvelName}", right: bell icon + user avatar circle (links to /profile). No TopAppBar component — the design shows a custom flat header with breadcrumb text, not the mobile-only TopAppBar.
      - **Page heading row**: `<h1>` with stokvel name + "NASASA Registered" badge (green circle-check icon), subtitle "Active Rotational Pool • Cycle N of M", right: "Share Link" ghost button + "Record Deposit" primary button.
      - **Stat cards** (4-column grid): "Managed Vault Balance" (R-formatted total, "100% reconciled (N members)" line, "Standard Bank Notice / Auto-Sync On"), "Scheduled Payout" (amount in orange/warning, recipient name + slot, "Disbursement Due" date), "Round N of M Progress" (percent large, "N/M Verified" with progress bar, "Pending Clearance" row), "Burial & Standby Reserve" (R amount, "Dual-Signatory Protected" badge, "Escrow Rule 2/2 Signatures req.").
      - **Rotational Disbursement milestone card** (full-width): "ROTATIONAL DISBURSEMENT" label + "Milestone N of M", "Cycle N Recipient: {name}" heading, description text, Disbursement Target / Release Date / Payout Channel fields. Right column: "Dual-Signatory Audit" with two signing members (name, role, Signed badge), "View Release Voucher" CTA button.
      - **Stokvel Operations Hub** (5-card grid): Ledger Matrix (Book icon, R250/wk label, description, "Open Ledger >" link to `/stokvels/[id]/ledger`), Payout Schedule (Calendar icon, "Slot #3" label, description, "View Schedule >" link to `/stokvels/[id]/payouts`), Member Roster (Users icon, "15/20 Max" label, description, "Manage Members >" link to `/stokvels/[id]/members`), Audit Log (Shield icon, "Immutable" label, description, "View Audit Trail >" link to `/stokvels/[id]/audit`), Export Ledger (Download icon, "CSV • PDF" label, description, "Export Report >" link).
      - **Recent Verified Activity** section: heading "Recent Verified Activity" + sub-line "Real-time ledger entries confirmed by group treasurer", "Filter Entries" button. Activity items list (static sample in loading/empty state): avatar initials + name + action description + relative timestamp + status badge (Verified/Countersigned/Synced).
      - **Your Other Stokvels** right column (desktop): "3 Active Pools" count, list of stokvel cards with initials, name, member count, frequency + "Current" badge for active, "→" chevron links. "+ Create or Join a Stokvel" CTA.
      - Two-column layout (main content left, "Your Other Stokvels" right) on ≥1024px; single column on smaller.
      - **Loading state**: full-area `<Spinner size="lg" />`.
      - **Error state**: `<Banner variant="error">` "Couldn't load. Try again." with no content below.
      - No AppNav/BottomNav.
      - All navigation links use Next.js `<Link>` component.
      - `stokvelId` is passed to AppNav via the page (not from this component — the layout's AppNav doesn't know the stokvelId; the page passes `stokvelId` prop to AppNav by upgrading the layout pattern used by S4; see item 6).

      Files: `src/components/screens/StokvelHome.tsx`
      Verify: `mise exec node@26.13.1 -- npm run test -- --reporter=verbose 2>&1 | grep -E "T-S7-1"` — T-S7-1 passes.

- [ ] 5. Update `src/app/(app)/layout.tsx` to accept and forward `stokvelId` to `AppNav`.
      The current layout renders `<AppNav>` without `stokvelId`, so Ledger/Payouts/Audit nav links fall back to `/stokvels`. The detail pages (S7, S8) need to pass the stokvel ID into the nav so tabs link correctly.
      
      Strategy: convert the layout to accept an optional `stokvelId` search param that child pages set. The cleanest approach given Next.js App Router is to have the layout read the URL path itself via the `params` from a slot or segment — but the layout is at `(app)/layout.tsx` and cannot receive `[id]` params directly. Instead, pass `stokvelId` as a data attribute via a wrapper and read from URL in `AppNav` using `usePathname()` (already in AppNav).
      
      `AppNav` already derives `stokvelId` from props OR uses the pathname. Add `stokvelId` extraction from pathname in `AppNav.isActive` — it already has access via `usePathname()`. Extract stokvelId from pathname in `AppNav` itself:
      ```ts
      const stokvelIdFromPath = pathname.match(/\/stokvels\/([^/]+)/)?.[1];
      const effectiveStokvelId = stokvelId ?? stokvelIdFromPath;
      ```
      Use `effectiveStokvelId` everywhere `stokvelId` is used in `AppNav`. This means the layout does NOT need to change and S7/S8 pages do NOT need to pass stokvelId explicitly.

      Files: `src/components/AppNav.tsx`
      Verify: `mise exec node@26.13.1 -- npm run test 2>&1 | tail -10` — all existing component tests pass.

- [ ] 6. Create the S7 server page at `src/app/(app)/stokvels/[id]/page.tsx`.
      Replace the placeholder. Server component that:
      1. Gets the Supabase server client + current user (redirect to /log-in if none).
      2. Calls `getStokvel(client, id)` and `listMembers(client, id)` from `src/lib/api/stokvels.ts`.
      3. Checks membership: if `getStokvel` fails (RLS denies non-members), redirects to `/stokvels` (§11: "only members of that stokvel; otherwise S4").
      4. Checks if the current user is the organizer from the member list.
      5. Renders `<StokvelHome stokvelId={id} stokvelName={stokvel.name} memberCount={members.length} contributionAmount={stokvel.contributionAmount} frequency={stokvel.contributionFrequency} />`. On API error, passes `error={MESSAGES.couldNotLoad}`.
      SEC11/SEC12 boundary: RLS on the `stokvels` table enforces SEC3 — non-members get no row back, the app catches that and redirects. No server-side permissions code beyond checking the result.

      Files: `src/app/(app)/stokvels/[id]/page.tsx`
      Verify: `mise exec node@26.13.1 -- npm run build 2>&1 | tail -20` — build succeeds.

- [ ] 7. Create the S8 server page at `src/app/(app)/stokvels/[id]/ledger/page.tsx`.
      Server component that:
      1. Gets Supabase server client + user (redirect if none).
      2. Calls `getStokvel(client, id)`, `listMembers(client, id)`, `getLedger(client, id)` from `src/lib/api/contributions.ts`.
      3. If `getStokvel` fails (non-member), redirect to `/stokvels`.
      4. Determines `isOrganizer` from member list by matching `user.id` to `member.userId` with `role === "organizer"`.
      5. Derives `currentPeriod` as the lexicographically latest period in `ledger.periods` (or the current ISO week label if empty: `new Date()` → format `YYYY-WNN`).
      6. Renders `<ContributionsLedger stokvelId={id} stokvelName={stokvel.name} members={ledger.data.members} rows={ledger.data.rows} periods={ledger.data.periods} totals={ledger.data.totals} isOrganizer={isOrganizer} currentPeriod={currentPeriod} defaultAmount={stokvel.contributionAmount} frequency={stokvel.contributionFrequency} />`. On API error, passes `error={MESSAGES.couldNotLoad}`.
      SEC11 (read): `getLedger` enforces membership check internally and returns fail if not a member; the page passes that error down.
      SEC12 (write): `isOrganizer` boolean hides the "Record Contribution" button; the `recordContribution` API function enforces the actual write permission server-side.
      BR4: amount validation is in `recordContribution` (already tested in integration tests).
      BR9: audit trigger fires on DB insert; no frontend action needed.
      `ContributionsLedger` calls `recordContribution` via a client action when M1 is submitted — pass a `createClient()` instance from the client side (the component is `"use client"`).

      Files: `src/app/(app)/stokvels/[id]/ledger/page.tsx`
      Verify: `mise exec node@26.13.1 -- npm run build 2>&1 | tail -20` — build succeeds.

- [ ] 8. Run the full test suite and confirm all Phase 3 component tests pass alongside all earlier tests.
      This is the green confirmation step.

      Files: none
      Verify: `mise exec node@26.13.1 -- npm run test 2>&1 | tail -20` — all tests pass including T-S7-1, T-S8-1, T-M1-1, T-BR4-1 (unit half), and all Phase 1–2 tests. Zero failures.

- [ ] 9. Run typecheck and lint.
      Files: none
      Verify: `mise exec node@26.13.1 -- npm run typecheck && mise exec node@26.13.1 -- npm run lint` — zero errors/warnings.

- [ ] 10. Commit on the branch with the Phase 3 commit message.
       Conventional commit: `feat(phase-3): S7 Stokvel Home, S8 Contributions Ledger, M1 Record Contribution`.
       Body: "Refs #2. Implements Phase 3 (M3, F3 — Contributions): S7, S8, M1. All component tests pass (T-S7-1, T-S8-1, T-M1-1). Integration tests (T-US7-1, T-US8-1, T-EDGE-1, T-BR4-1, T-SEC-11, T-SEC-12) already green from Part 1."

       Files: none — commit all staged changes.
       Verify: `git -C /home/kayron1/Work/stokvelos/.worktrees/phase-3-frontend log --oneline -1` — commit appears on `feat/phase-3-frontend`.

---

## Digest

### Files touched

| File | Block | Covering test | Status |
|---|---|---|---|
| `src/lib/__tests__/StokvelHome.test.tsx` | New file — T-S7-1 component tests | T-S7-1 | Create in item 1 |
| `src/lib/__tests__/Ledger.test.tsx` | New file — T-S8-1 component tests | T-S8-1 | Create in item 1 |
| `src/lib/__tests__/RecordContribution.test.tsx` | New file — T-M1-1 component tests | T-M1-1 | Create in item 1 |
| `src/components/modals/RecordContribution.tsx` | New file — M1 modal component | T-M1-1 | Create in item 2 |
| `src/components/screens/ContributionsLedger.tsx` | New file — S8 screen component | T-S8-1 | Create in item 3 |
| `src/components/screens/StokvelHome.tsx` | New file — S7 screen component | T-S7-1 | Create in item 4 |
| `src/components/AppNav.tsx` | `AppNav` function body — add `stokvelIdFromPath` extraction from `usePathname()` | Existing T-C-11 | Modify in item 5 |
| `src/app/(app)/stokvels/[id]/page.tsx` | `StokvelHomePlaceholder` → real server component | T-S7-1 (integration path) | Replace in item 6 |
| `src/app/(app)/stokvels/[id]/ledger/page.tsx` | New file — S8 server page | T-S8-1 (integration path) | Create in item 7 |

### Existing tests that must remain green

All tests in `src/lib/__tests__/` and `tests/integration/contribution.int.test.ts`. Build command: `mise exec node@26.13.1 -- npm run build`. Unit/component test command: `mise exec node@26.13.1 -- npm run test`. Integration test command: `mise exec node@26.13.1 -- npm run test:integration`.

### Design fidelity reference (extracted from PNGs)

**S7 layout (2560×2668px):**
- Sidebar: StokvelOS logo, Home (active, #1b5e20 bg), Ledger, Payouts, Audit, Profile nav items; bottom user card "Nomsa Dlamini / Pool Treasurer (Slot #3)"
- Header: `← back` icon, "Khanyisa Club / Cycle 12 · Stokvel" dropdown, bell icon (notification dot), user avatar
- Breadcrumb: "← Back to My Stokvels / Soweto Sisanda Women's Club"
- Page heading: stokvel name h1 + "NASASA Registered" badge (green, shield-check icon), "Share Link" + "Record Deposit" (primary #1b5e20)
- Subtitle: "Active Rotational Pool • Cycle 3 of 12"
- 4 stat cards: Managed Vault Balance (R37,500.00, 100% reconciled 15 members, Standard Bank Notice, Auto-Sync On), Scheduled Payout (R22,500.00 in orange/warning, Nomsa Dlamini Slot #3, Disbursement Due 2026-12-05), Round 8 of 15 Progress (93%, 14/15 Verified progress bar, Pending Clearance 1×R250 FNB), Burial & Standby Reserve (R15,000.00, Dual-Signatory Protected, Escrow Rule 2/2 Signatures req.)
- Milestone card: "ROTATIONAL DISBURSEMENT" amber pill + "Milestone 3 of 12", h2 "Cycle 3 Recipient: Nomsa Dlamini", narrative text, 3 field rows, right: Dual-Signatory Audit panel with Sisanda Ndlovu (Chairperson·Signed) + Zanele Buthelezi (Secretary·Signed), "View Release Voucher" #1b5e20 button
- Operations Hub: 5 cards in row (Ledger Matrix, Payout Schedule, Member Roster, Audit Log, Export Ledger) with icon, label, description, CTA button
- Recent Activity: 4 items (Sipho Nkosi 2h, Sisanda Ndlovu 5h, Lindiwe Mazibuko Yesterday, Automated Escrow 2d) + right column "Your Other Stokvels" (Soweto Sisanda Club current, Soweto Dynamic Investors, Khomonani Burial Society)

**S8 layout (2560×2754px):**
- Header: "← Back to Overview", "S Soweto Sisanda Women's Club / Active Cycle 3 of 12" chip, right: "Export CSV" + "+ Record Contribution" (#1b5e20)
- Heading: "Contributions Ledger" + "● Reconciled Ledger" success badge, sub: "Cycle 3 • 15 members • R250 weekly contribution rule (Period 2026-W47)"
- 3 stat cards in row: TARGET VAULT POOL R37,500.00; CURRENT PERIOD (W47) R3,500.00/R3,750 (progress fraction); SETTLED STATUS 14/15 Paid (1 Deficit) in warning
- Filter bar: 🔍 search, period tabs (2026-W45, 2026-W46, 2026-W47 Current highlighted #1b5e20, All Cycles), stokvel dropdown
- Table: 7 rows + totals row; columns: "Member & Rotation Slot", 2026-W45, 2026-W46, 2026-W47● (highlighted green header), 2026-W48 (Next), Cycle Cumulative, Status, Action
- Member rows: initials circle (#1b5e20 for ND organizer, grey for others), name, Organizer/Member/Overdue badge, slot + "Payout Recipient" note; amounts "R250.00 / ✓ EFT"; current period highlighted; Lindiwe row pink bg, R0.00 red, "▲ Deficit (−R250)"; Status "Up to Date" (green, check), "Deficit" (red, warning); Action "View Slip" / "Remind" (bell icon) for overdue
- Totals row: bold "Period Ledger Totals / 14/15 Members Settled", R3,750.00 per settled period, R3,500.00 (1 Deficit −R250) current, R37,500.00 Full Vault Pool, "Vault Solvency 93.3%" pill
- Pagination: "Showing 7 of 15 active…", Previous (disabled), Page 1 of 2, Next

**M1 layout (2560×2048px):**
- Overlay: dark scrim; white card max-w-md, rounded-xl, border border-border, shadow-lg; centered
- Header: "Record Contribution" h2 (font.h2 20px 600), "[Stokvel] • Organizer Only" caption, ✕ close (top-right)
- Member: `<label>Member</label>` + select dropdown, default "Nomsa Dlamini (Slot #3)"
- Amount: `<label>Amount</label>` badge "R250 weekly / R500 monthly"; TextInput prefixed "R", default value "250.00"
- Period: `<label>Period</label>` + select dropdown, default "2026-W47"
- Note: `<label>Note</label>` badge "Optional"; textarea placeholder "EFT payment Ref #EFT-9942"
- Footer: Cancel (secondary, grey border) + "Record Contribution" (primary #1b5e20)
- States shown at bottom: Normal / Loading / Error (Amount) / Error (Duplicate) / Error (Offline) / Success
