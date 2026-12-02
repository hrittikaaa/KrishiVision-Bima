# KrishiVision-Bima

**Picture-based crop insurance, bundled with MFI crop loans.**

Built for the [Aethermind 2026 National Innovation Challenge](https://aethermind.bracucc.org) (hosted by BRAC University Computer Club), theme: *AI and Software for Social Good with a Sustainable Business Model*.

> **This repository is a static Round 1 mockup.** Every screen runs on mock data in the browser. There is no backend, database, login, API route, AI/ML code or network call. All figures are demo or illustrative, and all field, map and satellite images are AI-generated illustrations (each one is labelled on screen).

## The idea

When a flood or hailstorm wrecks a small farmer's paddy, KrishiVision-Bima uses phone photos of that exact field, checked by AI and satellite data, to settle the insurance claim in days. The payout clears the farmer's microfinance (MFI) crop loan first and sends the rest to the farmer's bKash, so the farmer isn't pushed into debt and the MFI doesn't take a bad loan.

We are a technology partner, not an insurer. The insurer owns the policy and the risk, the MFI sells it, and we provide the photo capture, AI verification, dashboards and payout flow.

## Core user flow

One traceable demo claim, `CLM-B27-0093` (Rahim Uddin, flash flood, Jamalganj, Sunamganj), moves through four connected workspaces. A guided demo panel ("step X of 5") deep-links to the next workspace.

1. **Field Officer** (phone, works offline) files the damage claim. The first photo fails the blur check on purpose; the retake passes. Offline, the claim is "saved on this phone" and is not visible to the insurer until it syncs.
2. **AI verification** runs six stages in sequence (quality gate, same-plot check, growth stage and damage, satellite cross-check, decision engine, Bangla explanation). The AI recommends; it never decides.
3. **Insurer** (desktop) reviews before/after photos, the AI stages, and Sentinel-1/Sentinel-2/NDVI/flood-mask layers, then approves, sends for human review, or rejects. A named reviewer always decides.
4. **MFI Head Office** (desktop) releases the payout loan-first: Tk 30,000 approved → Tk 26,250 settles the loan → Tk 3,750 to bKash.
5. **Farmer** (phone, Bangla first) sees plain-language progress, the payout breakdown and the Bangla SMS.

| Field Officer: quality gate | Field Officer: plot boundary | Farmer: claim and payout (Bangla) |
|---|---|---|
| ![Camera quality gate failing a blurry photo](docs/screenshots/officer-camera-mobile.png) | ![Plot boundary on aerial imagery with glass tools](docs/screenshots/officer-plot-mobile.png) | ![Farmer claim tracker and payout in Bangla](docs/screenshots/farmer-claim-mobile.png) |

| Insurer: claim review |
|---|
| ![Insurer claim review with before/after slider, AI stages and satellite layers](docs/screenshots/insurer-review-desktop.png) |

| MFI: loan-first payout | MFI: portfolio risk map |
|---|---|
| ![Payout waterfall: Tk 30,000, Tk 26,250 to loan, Tk 3,750 to bKash](docs/screenshots/mfi-payouts-desktop.png) | ![Portfolio map with exposure, flood extent and claims](docs/screenshots/mfi-map-desktop.png) |

Other screens: landing page and workspace chooser (no sign-in), "how it works", end-of-flow demo summary, farmer profile, enrolment certificate, plot re-visit task, alerts, farmer welcome / photo record / help, insurer policies / assessments / decision letter / reports, MFI enrolments / payout receipt / reports.

## Run it

```bash
npm install
npm run dev          # development server
npm run build        # static export to out/
npx serve out        # serve the static build
npm run test         # logic tests (Vitest)
npm run check        # competition hard-rule scan (no fetch/axios/API routes/external URLs)
```

Start the demo at any point with a deep link, for example `/?ws=insurer&page=detail&stage=review`. Parameters: `ws` (officer, farmer, insurer, mfi), `page`, `stage` (none, queued, verifying, review, human, approved, paid, rejected), `lang` (bn, en), `offline=true`. The **Reset demo** button restarts the story, and the online/offline switch is in the demo bar.

## Planned architecture (text only)

This is the architecture we intend to build after the Round 1 mockup; none of it exists in this repository yet.

- **Field Officer app (PWA).** An installable Android web app keeps an on-device queue of enrolments, plot boundaries, claims and photos. It runs the blur and quality gate locally and syncs when connectivity returns, so work in the haor is never lost.
- **Verification service.** After sync, a pipeline checks photo quality, same-plot geometry (GPS inside the boundary, similarity to the baseline view, duplicate detection, clock check), classifies growth stage and damage, and cross-checks Sentinel-1 flood and Sentinel-2 vegetation context. It outputs a confidence score and a recommendation. Confidence below 0.70 escalates to a human assessor. Satellite data only supports area-level flooding; plot-level damage rests on the field photos.
- **Decision and settlement.** Insurer reviewers approve, escalate or reject. An approval notifies the MFI, which applies the payout to the outstanding loan first and releases any remainder to the farmer's bKash.
- **Farmer communication.** Plain-language Bangla SMS and automated voice calls at every step, with an app view for smartphone users.
- **Data and audit.** A relational store holds farmers, plots, photos, claims and an append-only audit trail of who decided what and when.

## What is in this repository (Round 1 mockup)

- Next.js App Router, exported as static HTML (`output: 'export'`), so `out/` deploys to Vercel or GitHub Pages.
- One client-side Zustand store holds the claim stage (`none → queued → verifying → review → human → approved → paid / rejected`) and drives every workspace. Sync, AI verification and payout are timers.
- Mock data lives in typed files under `src/data/`. The camera, GPS and connectivity are simulated.
- Four responsive workspaces: Field Officer and Farmer are mobile-first (bottom navigation with camera button, sidebar on desktop); Insurer and MFI are desktop-first (collapsible sidebar, bottom navigation on phones).
- Liquid-glass surfaces (top bars, sidebars, map toolbars, sheets, toasts, guided-demo panel) over soft gradients and imagery; tables, figures and form inputs stay on solid surfaces. `prefers-reduced-motion` turns all animation off.

## AI and tools used

The competition rules (section 7.2) require us to list AI tools, outside APIs and open-source tools used in this project.

| Tool | Used for |
|---|---|
| Claude Design (Anthropic) | The interactive UI prototype, the brand board, and the generated field, map and satellite imagery used as demo content |
| Claude Code (Anthropic) | Writing the frontend code in this repository from the Claude Design prototype |
| Next.js, React, TypeScript | Application framework and language (MIT / Apache-2.0) |
| Tailwind CSS | Styling, with a theme mapped to the design tokens (MIT) |
| Motion | Animation: route transitions, shared elements, springs (MIT) |
| Zustand | Shared demo state (MIT) |
| Vitest | Unit tests for the demo logic (MIT) |
| Plus Jakarta Sans, Noto Sans Bengali, JetBrains Mono | Self-hosted fonts via `next/font/local` (SIL Open Font License, from Fontsource) |

No outside APIs, map tiles, analytics or CDN scripts are used. Any image made fully by AI carries a clear on-screen label ("AI-generated illustration").

## Competition details

| | |
|---|---|
| Category | Agriculture (Agro / Agritech) |
| UN SDG target | 1.5 (build the resilience of the poor to climate-related extreme events) |
| Secondary target | 2.3 (access to financial services for small food producers) |

Per the competition rules, until December 11, 2026 (12:00 PM) this repository contains only documentation and the static frontend mockup. Backend, database and AI code will be added during the build phase (December 11-20, 2026).

## License

Released under the [MIT License](LICENSE), as required by the competition rules (section 7.1). Copyright (c) 2026 KrishiVision-Bima Team.
