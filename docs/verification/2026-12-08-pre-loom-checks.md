# Pre-Loom verification — 2026-12-08

Scope: verify every outstanding checklist item except the Loom link, then record evidence. Local verification used clean local Supabase; production checks targeted `https://stokvelos-mu.vercel.app`. No credentials or secrets are recorded.

## Verified

- Full repository check on Node 26: lint, typecheck, unit/component, pgTAP, integration, production build.
- Playwright E2E + responsive checks at **320 / 768 / 1024 / 1440** for public and authenticated screens.
- All modals **M1–M7** render with no page-level or dialog horizontal overflow at all four widths (28 checks).
- Navigation shell breakpoints: bottom nav `<768`, rail `768–1023`, sidebar `≥1024`.
- Responsive narrow-screen overflow corrections in Contributions Ledger, Payouts, Audit Log.
- M5 invite copy actually writes to `navigator.clipboard`, still calls `onCopy`, preserves WhatsApp share, validates single-use / seven-day expiry.
- M5 copy regression test + S13 logout test; logout returns to S1 `/`, not `/log-in`.
- Confirmation `emailRedirectTo` + password-reset `redirectTo` point to `/auth/callback` on the current origin.
- Live confirmation + password-reset requests contain `redirect_to=https://stokvelos-mu.vercel.app/auth/callback`; requests were intercepted, no test email was sent by the verification script.
- Live Google OAuth reaches `accounts.google.com`, provider `google`, return URL `https://stokvelos-mu.vercel.app/auth/callback?...`; no `Unsupported provider`.
- Google age + privacy consent gates in code and component tests.
- CI lint/typecheck/unit/build + Vercel production deploy on merged PR #77.
- Follow-up PR #78 CI lint/typecheck/unit/build passed.
- Production live link + portfolio repo/live links return HTTP 200.
- Source feature checklist evidence for stokvels, invites, contributions, payouts, audit/disputes, notifications, export, RLS, roles, permissions.
- `.env*` ignored; no secrets in Git; secrets test; `.env.example` tracked without real values.
- Clean local migrations + local seed; local `0005` seed is not production seed.
- `docs/designs/` desktop-width exports + Stitch project link; no PWA/offline assets.
- `docs/brand/kit/` logo kit.
- README + `docs/CHECKIN_SUBMISSION.md` live + repo links; local test-login docs; production has no shared logins.
- Portfolio published separately.
- Remaining Loom link intentionally not checked.

## Verified checklist items now checked

- Section 15: accounts/auth, logout, Google OAuth, admin/roles, stokvels, invites, contributions, duplicates, payouts, rotation, member-removal guard, audit, disputes, notifications, export, responsive, RLS, CI.
- Section 16: hosted project/migrations, env hygiene, Vercel/live links, test-login docs, designs, clean-install full check, check-in completion except Loom, portfolio.
- **Still unchecked:** WCAG AA + ≥44px + ARIA + name checks; full per-state S1–S13 / M1–M7; full pixel match to Stitch; wordmark outlined to paths; actual inbox delivery of confirmation/reset emails; disposable-production real-data end-to-end; Loom.

## Findings left open

### Accessibility (not falsely checked)

An axe-core + target scan across S1/S2/S3/S4/S7–S13 routes found remaining work; it did not pass WCAG AA. Current findings:

- `aria-hidden-focus`: hidden navigation contains focusable links/controls (systemic).
- `aria-progressbar-name`: progressbars need accessible names.
- `color-contrast`: contrast failures on warning/success/error/secondary elements and muted text.
- `label-content-name-mismatch`: accessible names must contain visible text.
- Custom target scan found elements below **44×44**; review which are intentional inline controls vs. primary actions.
- **Passing:** body font is at least 14px; `prefers-reduced-motion: reduce` collapses animation/transition duration; no `label` violation was emitted in the sampled axe scan.
- Reduced motion test value observed: `1e-05s`; body font observed: `14px`.

### Branding

`docs/brand/kit/wordmark.svg`, `lockup-horizontal.svg`, `lockup-stacked.svg`, and `docs/brand/kit/exports/*lockup*.svg` still contain live `<text>`; wordmark must be outlined to paths before final delivery.

### Screen states / design match

Normal-state rendering and responsive M1–M7 checks passed. Full state inventory per §7.3 and full pixel-level matching against Stitch PNGs were not performed.

### Production data

No disposable production account credentials were supplied. Confirmation/reset requests were verified to leave with the correct `redirect_to`, and Google OAuth was verified to reach Google; actual inbox links and disposable real-hosted-data end-to-end checks remain.
