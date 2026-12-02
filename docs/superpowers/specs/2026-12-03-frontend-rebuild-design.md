# KrishiVision Bima: static frontend rebuild (Round 1 mockup)

Status: approved by the user on 2026-12-03 (plan + keeping `design-reference/` out of git).

## Intent and why
Rebuild the Claude Design prototype as a production-quality, static, mock-data Next.js site for the Aethermind 2026
Round 1 submission. One demo claim (Rahim Uddin, `CLM-B27-0093`) flows through four workspaces: Field Officer,
Farmer, Insurer, MFI Head Office. Judges must be able to run the whole flow from a guided panel.

## Goals
- Same design language as `kvb.css` (all tokens, radii, shadows, `--ease`, components) plus liquid glass and motion.
- Every prototype screen, state, copy string and demo value, with the content corrections (Sentinel-1 about
  -19.4 dB; Sentinel-2 NDVI labelled "secondary signal (cloud-limited)").
- Beyond the prototype's 18 screens, add the pages an end-to-end demo needs (user request, 2026-12-03): landing/role
  chooser (no auth), about, demo summary, 404; officer profile/farmer detail/enrolment success/re-visit/alerts;
  farmer welcome/photo record/help; insurer policies/assessments/decision letter/reports; MFI enrolments/payout
  receipt/reports. All stage-aware, mock data, no new claim states.
- Real responsive layouts per role (mobile-first: Officer, Farmer; desktop-first: Insurer, MFI), not scaled screens.
- `npm run build` produces `out/`; no network calls; WCAG AA; reduced-motion respected.

## Non-goals / anti-goals
- No backend, DB, auth, API routes, server actions, middleware, AI/ML code, real camera/GPS, map tiles, CDN, analytics.
- No redrawn imagery. No claim of real statistics; figures stay labelled demo/illustrative.
- No co-author trailers on commits (user rule overrides the default attribution).

## Constraints
- Next.js App Router, `output: 'export'`, TypeScript, Tailwind (theme = kvb tokens), Motion, Zustand.
- Fonts via `next/font/local` from the existing woff2 files (Plus Jakarta Sans, Noto Sans Bengali, JetBrains Mono).
- Icons: typed `<Icon name>` with inline SVG paths (no `http://` xmlns strings in the source).
- Mock data in typed `src/data/*.ts`; async steps are timers driving a client-side state machine.
- Before finishing: grep for `fetch(`, `axios`, `/api/`, `"use server"`, external URLs.

## Approaches considered
1. Real responsive layouts per role on the shared store (chosen). Costs more layout work; meets the brief.
2. Keep the phone frame on desktop for Officer/Farmer. Cheap, but contradicts "desktop responsive alternative".
3. Compile the prototype runtime in an iframe. Violates "production-quality" and animation requirements.

## Decisions (as agreed)
- Source of truth: `design-reference/design-source/Main.dc.html`, `runtime/prototype-logic.js`, `assets/kvb.css`,
  `screenshots/*.png`. State machine ported near 1:1 into a typed Zustand store
  (`none -> queued -> verifying(0..5) -> review -> human? -> approved -> paid | rejected`).
- Routes: `/officer/*`, `/farmer/*`, `/insurer/*`, `/mfi/*`; claim review via `generateStaticParams`.
- `design-reference/` is git-ignored; only images and fonts are copied into `public/` / `src/`.
- Label Tk 26,250 as "outstanding balance incl. service charge (illustrative)" (Tk 25,000 principal).
- Commit order: design system, shell/navigation, one workspace per commit, animations, responsive pass, README.

## Left to the builder
Component structure, file layout, chart implementation (SVG, ported from the prototype builders), exact
breakpoint tuning (360-480 / 768 / 1024 / 1440+), screenshot capture for the README.
