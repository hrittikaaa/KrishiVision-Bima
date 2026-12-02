# KrishiVision Bima Frontend Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the KrishiVision Bima prototype as a static, mock-data, liquid-glass Next.js site with four responsive workspaces sharing one claim state machine.

**Architecture:** One client-side Zustand store (`src/store/demo.ts`) holds the claim stage, `vstep`, online flag, language, offline queue and form state, ported from `design-reference/runtime/prototype-logic.js` (`seed`, `runVerify`, `submitClaim`, `doSync`, `toggleOnline`, `shoot`, `usePhoto`, `walk`, `plotAction`, `confirmDecision`, `settle`, `reset`). Pages are routes per workspace; navigation state that the prototype kept in `op/fp/ip/mp` becomes the URL. All derived view data lives in pure functions under `src/lib/` and typed fixtures under `src/data/`, so logic is unit-tested and screens stay thin.

**Tech Stack:** Next.js App Router (`output: 'export'`), TypeScript, Tailwind CSS v4 (`@theme` = kvb tokens), Motion (`motion/react`), Zustand, Vitest (logic tests only), `next/font/local`.

**Spec:** `docs/superpowers/specs/2026-12-03-frontend-rebuild-design.md` (visual/behavioural source: `design-reference/design-source/Main.dc.html`, `runtime/prototype-logic.js`, `assets/kvb.css`, `screenshots/*.png`; git-ignored but present locally).

## Global Constraints

- Frontend only: no backend, DB, auth, API routes, server actions, middleware, AI/ML code.
- No network calls: no fetch/axios, no map tiles, no analytics, no CDN scripts, no external URLs in source. Fonts via `next/font/local` (Plus Jakarta Sans, Noto Sans Bengali, JetBrains Mono).
- All data is typed mock data in `src/data/*.ts`; async steps are timers driving the client state machine.
- `next.config` has `output: 'export'`; `npm run build` must produce `out/`; dynamic routes use `generateStaticParams`.
- Camera, GPS and offline are simulated with prototype images and the online/offline toggle. No real camera/GPS APIs.
- Colours: forest `#1F4D3A`, leaf `#3E9B57`, sage `#E3ECE3`, off-white `#F7F5EF`, navy `#14202B`, sky `#2E8FB8`, amber `#D69A22`, coral `#D9614C`; every token in kvb.css `:root` (radii, shadows, `--ease: cubic-bezier(.2,.8,.2,1)`).
- Status is always icon + text. Bangla text: Noto Sans Bengali + `lang="bn"`. IDs: JetBrains Mono. Numbers: tabular figures.
- Animate only `transform` and `opacity`; honour `prefers-reduced-motion` (all animation off).
- Touch targets >= 44 px; visible focus rings; `aria-label` on icon buttons; alt text on all images; caption "AI-generated illustration" wherever generated field/map/satellite images appear.
- Content corrections: Sentinel-1 flood evidence reads `Water on 12 Apr · −19.4 dB`; Sentinel-2 NDVI row labelled `Sentinel-2 NDVI change (secondary signal, cloud-limited)`.
- Domain rules: loan settles first; AI recommends, a named reviewer decides; confidence < 0.70 escalates; offline claim is "saved on this phone" and must not appear in the insurer queue until synced; satellite = area-level only; all figures labelled demo/illustrative. Keep IDs, names, dates, amounts exactly as in the prototype.
- Money waterfall: Tk 30,000 approved → Tk 26,250 loan → Tk 3,750 bKash; Tk 26,250 labelled "outstanding balance incl. service charge (illustrative)" (Tk 25,000 principal + Tk 1,250).
- Breakpoints: 360–480 phone, 768 tablet, 1024 small laptop, 1440+ desktop.
- Supplementary pages beyond the prototype (Task 12) are in scope: they use the same tokens, store and mock data, add no new claim states, and must be stage-aware. The landing page's role chooser is a demo entry point only: no credential, password or sign-in fields (no auth).
- Commits: small and logical, in order design system → shell → one workspace per commit → supplementary pages → animations → responsive pass → README. **Never add a Co-Authored-By / Claude trailer.**

## Review Focus

1. Deep link into a mid-flow state (`?stage=approved`, `?stage=verifying&vstep=2`, `?offline=true`) must seed a consistent store (e.g. `vstep=5` for post-verify stages). Pinned in Task 4.
2. Reset while timers are pending must not let a stale timer flip the stage afterwards. Pinned in Task 4.
3. Double-tapping Sync or Settle must not start two runs. Pinned in Task 4.
4. Offline submit then reload/toggle online with an empty queue must not crash or fake a sync. Pinned in Task 4.
5. Opening `/insurer/claims/CLM-B27-0093` when stage is `none` or `queued` must fall back to the queue (claim not received). Pinned in Task 9.
6. Bangla numerals and `৳` money formatting for `lang='bn'`. Pinned in Task 3.
7. Reduced motion: count-ups show the final value immediately and no looping animation runs. Pinned in Task 6.
8. Stage-gated supplementary pages (decision letter, payout receipt, re-visit task, summary) opened before their stage is reached, e.g. by URL: must show a clear "not available yet" state, never fake data. Pinned in Task 12.

---

## File Structure

```
package.json, next.config.ts, tsconfig.json, postcss.config.mjs, vitest.config.ts
scripts/icons-from-css.mjs        one-off: kvb.css masks -> src/components/ui/iconPaths.ts
scripts/check-compliance.mjs      forbidden-pattern grep (npm run check)
public/images/*                   copied from design-reference/assets/images (unchanged)
src/fonts/*.woff2                 copied from design-reference/assets/fonts (needed weights only)
src/app/layout.tsx, template.tsx, globals.css, page.tsx
src/app/officer|farmer|insurer|mfi/**/page.tsx
src/styles/kvb.css                ported component classes (btn, badge, chip, seg, input, tbl, nav, dcard, pill, bar)
src/components/ui/                Icon, Glass, Badge, Button, Chip, Seg, Field, Card, Reveal, CountUp, Toast, Sheet, Modal
src/components/charts/            Sparkline, VBars, Donut, AreaChart, Rings, HBars
src/components/shell/             WorkspaceSwitcher, GuidePanel, DemoControls, OfflineBanner, TopBar, SideRail, BottomNav
src/components/officer|farmer|insurer|mfi/   screen components
src/data/                         claims.ts, farmers.ts, geo.ts, ai.ts, loans.ts, copy.ts, images.ts
src/lib/                          format.ts, derive.ts (guide/trace/progress), motion.ts, seed.ts
src/store/demo.ts                 Zustand store + timer registry
```

---

### Task 1: Scaffold, assets, fonts, build pipeline

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `public/images/*`, `src/fonts/*`
- Modify: `.gitignore` (add `node_modules`, `.next`, `out`, `next-env.d.ts`)

**Interfaces:**
- Produces: `src/lib/fonts.ts` exporting `fontSans`, `fontBn`, `fontMono` (each `NextFontWithVariable`, variables `--font-sans`, `--font-bn`, `--font-mono`); `npm run build`, `npm run test`, `npm run check` scripts.

- [ ] **Step 1:** Create the Next.js app by hand (no create-next-app prompt) with latest stable `next`, `react`, `react-dom`, `typescript`, `tailwindcss` + `@tailwindcss/postcss`, `motion`, `zustand`, dev: `vitest`, `@types/*`. `next.config.ts`: `{ output: 'export', images: { unoptimized: true }, trailingSlash: true }`.
- [ ] **Step 2:** Copy `design-reference/assets/images/*` to `public/images/` and the woff2 files for weights Jakarta 400–800 (latin), Noto Bengali 400–700 (bengali + latin), JetBrains Mono 500/600 (latin) to `src/fonts/`. Define the three fonts with `next/font/local` in `src/lib/fonts.ts`; apply variables on `<html>`; set `<html lang="en">`.
- [ ] **Step 3:** `src/app/page.tsx` is a client component calling `router.replace('/officer/')` in an effect and rendering a minimal `<a href="/officer/">` fallback.
- [ ] **Step 4:** Run `npm run build`. Expected: exits 0 and `out/index.html` exists; `out/_next` contains the font files (no Google font requests).
- [ ] **Step 5:** Commit `chore: scaffold Next.js static-export app with local fonts and assets`.

---

### Task 2: Design tokens, component CSS, Icon

**Files:**
- Create: `scripts/icons-from-css.mjs`, `src/components/ui/iconPaths.ts` (generated), `src/components/ui/Icon.tsx`, `src/components/ui/Icon.test.ts`, `src/styles/kvb.css`
- Modify: `src/app/globals.css` (`@import "tailwindcss"`; `@theme` mapping every kvb `:root` token to Tailwind colours/radii/shadows/`--ease`; import `kvb.css`)

**Interfaces:**
- Produces: `type IconName` (union of all 85 icon names, without the `i-` prefix, e.g. `'camera' | 'check-circle' | 'wifi-off'`); `<Icon name: IconName; size?: 'xs'|'s'|'m'|'l'|'xl'; className?; title?: string />` rendering inline `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=1.9 strokeLinecap/Linejoin="round" aria-hidden>` (or `role="img"` + `aria-label` when `title` is given).
- `src/styles/kvb.css` ports (faithfully, same class names): `.btn` + variants (`primary leaf ghost outline danger amber white glass`, sizes `sm lg block`), `.icon-btn`, `.badge` + `b-*`, `.chip(.on)`, `.seg/.seg-i`, `.field/.input`, `.bar`, `.tbl` (sticky headers), `.nav-i`, `.bnav/.fab`, `.dcard/.dcard-t`, `.pill-*`, `.rail*`, `.wnav*`, typography (`.display .h1–.h4 .label .kpi .mono .num .bn`), `.kv-bg`, `.hero-forest`, keyframes; icons classes are NOT ported.

- [ ] **Step 1: Write the failing test** `Icon.test.ts`: `iconPaths` has exactly the names found as `.i-*` rules in `design-reference/assets/kvb.css` (count 85, skip the sizing class `ic`), every value is a non-empty string, and `JSON.stringify(iconPaths)` contains neither `http` nor `xmlns`.
- [ ] **Step 2:** Run `npx vitest run src/components/ui/Icon.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `scripts/icons-from-css.mjs` to parse each `.i-NAME{--i:url('data:image/svg+xml,...')}` rule, URL-decode, extract the inner SVG elements (path/circle/rect markup), and emit `iconPaths.ts` as `Record<IconName, string>` of inner SVG markup; implement `Icon.tsx` rendering that markup via `dangerouslySetInnerHTML` on an `<svg>` (static trusted strings). Run the script and commit its output.
- [ ] **Step 4:** Run the test. Expected: PASS. Then `npm run build` passes.
- [ ] **Step 5:** Port the CSS and tokens as listed above; set body to `bg-[var(--bg)]` with `.kv` font stack (`--font-sans`, `--font-bn`).
- [ ] **Step 6:** Commit `feat: design tokens, ported component styles, typed Icon set`.

---

### Task 3: Data fixtures and formatting

**Files:**
- Create: `src/data/{claims,farmers,geo,ai,loans,copy,images}.ts`, `src/lib/format.ts`, `src/lib/format.test.ts`

**Interfaces:**
- Produces from `format.ts`: `num(n: number): string` (en-IN grouping), `tk(n: number): string` → `"Tk 26,250"`, `bd(s: string): string` (ASCII digits → `০১২৩৪৫৬৭৮৯`), `money(n: number, lang: Lang): string` (`'৳'+bd(num(n))` for `bn`, `tk(n)` for `en`). `type Lang = 'bn' | 'en'`.
- Data modules (all typed, no logic): `images.ts` `IMG` map (t1–t4, flood, aerial, mapv, s2b/s2a, s1b/s1a, nb/na, district, mask) with `alt` text per image and `generated: true`; `claims.ts` `CLAIM_ROWS` (the 9 seeded rows + helper `rahimRow(stage)`), `STM` status meta; `ai.ts` `AI_STAGES` (6 stages, texts verbatim, Sentinel-1 line `Water on 12 Apr · −19.4 dB`, NDVI label per Global Constraints, `AI_BANGLA`); `geo.ts` `UPA` (12 polygons, viewBox 1200×900), `UNI` (15 unions), `POLY` (aerial 900×1600), `expFill`; `loans.ts` `LOANS`, `SETTLE_ROWS`; `farmers.ts` officer farmers/visits/reminders/timeline dates; `copy.ts` Farmer `T` strings in `bn` and `en`, SMS/track/status maps, guide texts.

- [ ] **Step 1: Write the failing test** `format.test.ts`: `tk(26250)==='Tk 26,250'`; `money(3750,'bn')==='৳৩,৭৫০'`; `money(30000,'en')==='Tk 30,000'`; `bd('0.71')==='০.৭১'`; and a data test: `AI_STAGES[3].checks` contains the string `−19.4 dB` and does not contain `−9.8`; waterfall constants `APPROVED=30000, LOAN=26250, BKASH=3750` with `LOAN+BKASH===APPROVED`.
- [ ] **Step 2:** Run vitest on that file. Expected: FAIL.
- [ ] **Step 3:** Port values verbatim from `prototype-logic.js` lines 20–70, 307–316, 585–600, 710–825, 833–1000, 1011–1064, 1246–1312 into the data files with explicit TypeScript types (`interface ClaimRow`, `interface AiStage`, `interface Upazila` …). Add an `outstandingNote` constant for the Tk 26,250 label.
- [ ] **Step 4:** Run vitest. Expected: PASS.
- [ ] **Step 5:** Commit `feat: typed mock data and formatting helpers`.

---

### Task 4: Demo store (state machine) with tests

**Files:**
- Create: `src/store/demo.ts`, `src/store/demo.test.ts`, `src/lib/seed.ts`, `src/lib/derive.ts`, `src/lib/derive.test.ts`

**Interfaces:**
- Produces: `type Stage = 'none'|'queued'|'verifying'|'review'|'human'|'approved'|'paid'|'rejected'`; `seed(params: Partial<SeedParams>): DemoData` (params: `stage, vstep, offline, lang, regStep, regDone, pts, stick, photos, shot, cmp`); `useDemo` (Zustand) exposing the state fields from prototype `seed()` (`stage, vstep, online, lang, toast, reg, plot{pts,stick,saved,mode,walking}, cap, cf, queue, lastSync, syncing, paying, dlg, reason, note, decided`) and actions `submitClaim(), doSync(), toggleOnline(), shoot(), usePhoto(label: string), walk(), plotAction(): 'capture'|void, confirmDecision(), settle(), reset(), setLang(l), pushToast(m: string, k?: 'ok'|'warn'|'ai'), patch(p: Partial<DemoData>), hydrate(params)`.
- `derive.ts`: `guideFor(stage: Stage, online: boolean): { step: string; title: string; text: string; cta: string; href: string; action?: 'sync' }`; `traceFor(stage, vstep): TraceItem[]`; `progressFor(stage): { label: string; state: 'done'|'now'|'todo'|'rej' }[]` and `progressLabel(stage)`.
- Timer semantics (verbatim from prototype): toast clears after 3600 ms; `runVerify` sets `vstep` 1..4 at 1300·i ms and moves to `review`/`vstep=5` at 6500 ms with an `ai` toast; `doSync` finishes after 1600 ms then, if the stage was `queued`, calls `runVerify` 400 ms later; `settle` flips `paid` after 1800 ms; `shoot` resolves `pass|fail` after 1400 ms (`fail` while `cap.blur`). All timers live in a module registry cleared by `reset()`.

- [ ] **Step 1: Write failing tests** (`vitest` fake timers):
  - `seed({stage:'approved'})` → `vstep===5`; `seed({stage:'verifying',vstep:2})` → `vstep===2`; `seed({offline:true})` → `online===false` and queue has the 2 offline items (`Plot boundary`, `Flowering photo`).
  - Offline `submitClaim()` with 1+ photos → `stage==='queued'`, queue gains `Damage claim (draft)`, toast kind `warn`; with `cf.photos===0` → stage stays `none` and toast `Add at least one damage photo first`.
  - Online `submitClaim()` → advancing 6500 ms yields `stage==='review'`, `vstep===5`; at 1300 ms `vstep===1`.
  - `toggleOnline()` back online with queued items triggers `doSync` after 600 ms; sync completes at +1600 ms with empty queue and `lastSync==='09:51'`, then `verifying` begins 400 ms later. **Double `doSync()` while `syncing` does not schedule a second run. Online sync with an empty queue toasts `Everything is already synced` and does not change stage.**
  - `confirmDecision()` with `dlg:'reject'` and empty reason → no stage change, toast `Choose a reason first`; `approve` → `approved`.
  - `settle()` only when `approved`; **calling it twice before 1800 ms yields a single `paid` transition**; toast text `Tk 26,250 applied to the loan · Tk 3,750 sent to bKash · SMS sent to Rahim`.
  - **`reset()` after `submitClaim()` and advancing 3000 ms, then advancing 10 s more → stage is still `none`.**
  - `guideFor('approved', true).href==='/mfi/payouts/'`, `guideFor('none',true).step==='1 of 5'`, `guideFor('paid',true).href==='/farmer/messages/'`, `guideFor('rejected',true).step==='end'`; all 8 stages return a guide.
- [ ] **Step 2:** Run vitest. Expected: FAIL.
- [ ] **Step 3:** Implement `seed.ts`, `derive.ts`, `demo.ts` porting the prototype logic 1:1 (see lines 20–300 and 359–401). Zustand `create` with the timer registry as module state; no `window` access at import time (SSR-safe initial state, `hydrate` applies URL params after mount).
- [ ] **Step 4:** Run vitest. Expected: all PASS.
- [ ] **Step 5:** Commit `feat: shared demo store with claim state machine`.

---

### Task 5: Liquid Glass and motion primitives

**Files:**
- Create: `src/components/ui/Glass.tsx`, `Reveal.tsx`, `CountUp.tsx`, `Toast.tsx`, `Modal.tsx`, `Sheet.tsx`, `src/lib/motion.ts`, `src/styles/glass.css`

**Interfaces:**
- Produces: `<Glass variant?: 'light'|'dark'|'forest'; interactive?: boolean; as?: ElementType; className; children />` (pointer-follow inner glow via CSS vars `--mx/--my` set in a rAF-throttled pointermove handler, desktop `(hover:hover)` only; press/hover lift via transform); `glass.css` has layered `backdrop-filter: blur() saturate()`, specular top highlight, mask-technique gradient hairline border, SVG-free noise via a tiny CSS gradient, and an `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` fallback with near-opaque backgrounds; text on glass uses AA-contrast colours. `EASE = [0.2,0.8,0.2,1]`; `useMotionOK(): boolean` (false under `prefers-reduced-motion`); `<Reveal index?: number>` staggered entrance (opacity+translateY); `<CountUp value: number; format?: (n:number)=>string; duration?: number />` (renders final value at once when `!useMotionOK()`); `<Toast />` reading `useDemo().toast` with spring-in; `<Modal open onClose title>` and `<Sheet open onClose side?: 'bottom'|'right'>` using Glass with focus trap + Escape + `role="dialog" aria-modal`.

- [ ] **Step 1: Write the failing test** `src/lib/motion.test.ts` for the pure helper `countUpValue(from, to, t01): number` (eased, clamps to `to` at `t01>=1`, equals `to` when reduced).
- [ ] **Step 2:** Run vitest on it. Expected: FAIL. Implement; run again. Expected: PASS.
- [ ] **Step 3:** Implement the components; verify visually later in Task 6 screens (glass must sit over `.kv-bg`, imagery, or maps).
- [ ] **Step 4:** `npm run build` passes. Commit `feat: liquid Glass component and motion primitives`.

---

### Task 6: App shell, navigation, guided demo, route transitions

**Files:**
- Create: `src/app/template.tsx`, `src/components/shell/{WorkspaceSwitcher,GuidePanel,DemoControls,OfflineBanner,TopBar,SideRail,BottomNav,DeepLinkSeed}.tsx`, `src/components/ui/Toast` mount in layout
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `useDemo`, `guideFor`, `Glass`, `Toast`.
- Produces: `<DemoControls />` (online/offline toggle with `aria-pressed`, "Reset demo", workspace switcher, `lang` toggle where relevant); `<GuidePanel />` ("step X of 5" + CTA; `next/link` to `guide.href`; the `queued` CTA runs go-online + sync then navigates); `<DeepLinkSeed />` reads `ws/page/stage/lang/offline/vstep` from `useSearchParams` inside `<Suspense>` and calls `hydrate` once, then redirects to the matching workspace route; `template.tsx` wraps children in `AnimatePresence mode="wait"` fade + 12 px slide, 300 ms, `EASE`, disabled when `!useMotionOK()`.
- Layout rules: Officer/Farmer = `BottomNav` (camera FAB for Officer) below `md`, and a left `SideRail` from `lg`; Insurer/MFI = `SideRail` (collapsible to rail) from `lg`, bottom nav/drawer below; `TopBar` is Glass; `OfflineBanner` slides in when `!online`.

- [ ] **Step 1: Write the failing test** `src/lib/seed.test.ts`: `parseDeepLink('?ws=insurer&page=detail&stage=review')` → `{ route: '/insurer/claims/CLM-B27-0093/', params: { stage: 'review' } }`; unknown `ws`/`stage` fall back to officer/`none`; `?offline=true` → `offline: true`.
- [ ] **Step 2:** Run vitest. Expected: FAIL. Implement `parseDeepLink` in `src/lib/seed.ts`; rerun. Expected: PASS.
- [ ] **Step 3:** Build the shell components and root layout (all four workspace layouts import the shared pieces). Add placeholder pages for every route listed in Tasks 8–12 so navigation can be exercised.
- [ ] **Step 4:** Run `npm run build` and serve `out/` (`npx serve out`); with Playwright check at 390 and 1440 px that the switcher, guide panel, offline toggle, reset and route fade work, and that Reveal/CountUp render final values under `emulate_media reducedMotion: reduce`.
- [ ] **Step 5:** Commit `feat: app shell, workspace switcher, guided demo panel, route transitions`.

---

### Task 7: Charts

**Files:**
- Create: `src/components/charts/{Sparkline,VBars,Donut,AreaChart,Rings,HBars}.tsx`, `src/components/charts/builders.ts`, `src/components/charts/builders.test.ts`

**Interfaces:**
- Produces pure builders ported from the prototype (`spark`, `vbarData`, `donutData`, `areaData`, `ringData`; lines 88–172) with the same signatures typed (`vbarData(o: VBarOpts): VBarModel` …) and SVG components that consume the models and grow in (`scaleY`/`scaleX`/`pathLength` transform-origin animations; static when `!useMotionOK()`), each with `role="img"` and `aria-label` from the model.

- [ ] **Step 1: Write the failing test** `builders.test.ts`: `donutData` with segs 127/36/29/21 gives legend pct summing to ~100 and dash strings of the right circumference (`2π·74`); `vbarData` single series bar height for value 128 with max 150 equals `128/150*162`; `spark([1,2,3]).line` has 3 points.
- [ ] **Step 2:** Run vitest. Expected: FAIL. Port builders; rerun. Expected: PASS.
- [ ] **Step 3:** Implement chart components; `npm run build`. Commit `feat: SVG chart components with grow-in`.

---

### Task 8: Field Officer workspace

**Files:**
- Create: `src/app/officer/{page,farmers,register,plot,capture,timeline,claim,sync}/page.tsx` and `src/components/officer/*` (`OfficerHome, FarmerList, RegisterWizard, PlotMap, Camera, Timeline, PhotoViewer, ClaimForm, ClaimStatus, SyncQueue`)

**Interfaces:**
- Consumes: store actions from Task 4; `Glass`, `Reveal`, `Icon`, data modules; Task 6 layout.
- Behaviour to match (read the matching section of `Main.dc.html` and `screenshots/FO-*.png` before building each screen): home stats/quick actions/visits/reminders/activity; 3-step registration (Farmer → Crop & loan → Review; sum insured = loan × 1.6, premium = 2% of it, `Save & enrol` toasts `<name> enrolled · policy bundled with the crop loan`); plot map on `aerial-plot.jpg`/`map-plot.png` with `POLY` overlay, sat/map toggle, corner marking, "walk the bund", marker stick, save, full-bleed on mobile with glass bottom sheet/toolbar; camera with the 5 quality checks, scanline, shutter flash, blur-fail shake then pass, stage chips, ghost overlay toggle, "simulate blur" toggle; timeline with Rahim/new-farmer tabs and photo viewer (6 meta rows, `layoutId` shared element card → viewer); claim form (type chips, date, description, 2 photo slots, submit label changes offline) and claim status (6-step tracker); sync queue with progress animation and offline hero.
- Responsive: mobile single column + bottom nav + camera FAB; `md` two columns; `lg` sidebar + multi-column content, plot map beside a details panel, camera preview beside the checks.

- [ ] **Step 1: Write the failing test** `src/lib/officer.test.ts` for pure helpers `regSummary(reg): {k,v}[]` (sum insured `Tk 32,000`, premium `Tk 640` for loan `20000`) and `plotHint(plot, online): {text,icon,actionLabel}` (pts 0 → `Stand at the first corner of the field, then mark it`; pts 4 no stick → action `Place marker stick`; saved → `Capture baseline photo`).
- [ ] **Step 2:** Run vitest. Expected: FAIL. Implement helpers (`src/lib/officer.ts`); rerun. Expected: PASS.
- [ ] **Step 3:** Build pages/components. Every generated image carries the "AI-generated illustration" caption and alt text; icon buttons carry `aria-label`.
- [ ] **Step 4:** Verify with Playwright at 390 px: filing a claim offline shows "Saved on this phone", sync starts the 6-stage run; blur-fail then retake succeeds; at 1440 px the layout uses the sidebar. Run `npm run build`.
- [ ] **Step 5:** Commit `feat: Field Officer workspace`.

---

### Task 9: Insurer workspace

**Files:**
- Create: `src/app/insurer/{page,queue}/page.tsx`, `src/app/insurer/claims/[id]/page.tsx` (with `generateStaticParams` returning every id in `CLAIM_ROWS` plus `CLM-B27-0093`), `src/components/insurer/*` (`Overview, KpiCard, ClaimsTable, ClaimCards, FilterBar, ClaimReview, BeforeAfter, AiPipeline, SatelliteLayers, DecisionPanel, DecisionDialog`)

**Interfaces:**
- Consumes: store, charts, `AI_STAGES`, `UPA`, `STM`.
- Behaviour: overview = 8 KPI cards (count-up + sparkline), claims-by-type bars, status donut, pass-rate bars, performance area chart, review-workload rings, district map with dots, activity feed; queue = search + filters + status tabs; sticky-header table ≥ `lg`, card list below; rows other than `CLM-B27-0093` toast `Demo: full evidence is seeded for CLM-B27-0093 (Rahim Uddin) only`; claim review = info grid, before/after slider (Motion `drag="x"` with spring, also keyboard-operable `role="slider"`, swipe on touch) with 4 baseline thumbnails, photo metadata, 6 expandable AI stages run sequentially with a running state, check reveal and confidence bars fill, Bangla explanation card, satellite tabs (True colour S-2 / Flood detection S-1 / Crop health NDVI) with cross-fade and plot-outline toggle, decision panel (approve / human review / reject) with dialog and reason chips; claim detail falls back to the queue when `stage` is `none`/`queued`.
- Responsive: desktop-first sidebar + 2-column review (evidence left, AI/decision right); `< lg` collapses to single column with collapsible evidence sections and a sticky glass decision bar.

- [ ] **Step 1: Write the failing test** `src/lib/insurer.test.ts`: `filterRows(rows, filters)` (query `jamal` matches Rahim's row by upazila; `fSev='Severe'`); `reviewAccess(stage): 'detail'|'queue'` (`none`,`queued` → `queue`); `stageRunState(n, stage, vstep): 'done'|'run'|'wait'` (verifying vstep 2 → stages 1–2 done, 3 run, 4–6 wait; `review` → all done).
- [ ] **Step 2:** Run vitest. Expected: FAIL. Implement in `src/lib/insurer.ts`; rerun. Expected: PASS.
- [ ] **Step 3:** Build pages/components; Sentinel-1/NDVI wording per Global Constraints; each satellite pane shows the "AI-generated illustration" caption and alt text.
- [ ] **Step 4:** Verify with Playwright at 1440 and 390: run the demo end to end to `review`, drag the slider, expand stages, switch layers, approve; stage becomes `approved` and the guide points to MFI payouts. `npm run build`.
- [ ] **Step 5:** Commit `feat: Insurer workspace`.

---

### Task 10: MFI Head Office workspace

**Files:**
- Create: `src/app/mfi/{page,map,loans,payouts,risk}/page.tsx`, `src/components/mfi/*` (`Overview, PortfolioMap, LoansTable, LoanDrawer, PayoutWaterfall, SettlementTable, RiskView`)

**Interfaces:**
- Behaviour: overview = 6 KPIs (count-up), district bars, damage donut, stage histogram, recovery area, health rings; map = `district-base.jpg` + `UPA` polygons + union markers, layer toggles (Exposure / Flood extent / Claims / Hotspots), filters, selection panel with 6 stats, ranking; full-bleed on mobile with glass bottom sheet; loans = searchable table (cards on mobile) + glass drawer; payouts = Rahim line, waterfall bar `Tk 30,000 → Tk 26,250 loan → Tk 3,750 bKash` with the outstanding-balance note, `Settle loan & release bKash payout` button (processing state, disabled unless `approved`), settlement table; risk = exposure, flood concentration rings, claims by stage, post-disaster recovery comparison (insured vs uninsured dashed) labelled "Illustrative scenario, not observed performance".
- Responsive: desktop-first rail; mobile = simplified monitoring (KPI scroller, map sheet, card lists).

- [ ] **Step 1: Write the failing test** `src/lib/mfi.test.ts`: `waterfall(approved=30000, outstanding=26250)` → `{ loan: 26250, bkash: 3750 }`; `waterfall(20000, 26250)` → `{ loan: 20000, bkash: 0 }` (never pays the farmer before the loan); `unionRadius(claims)` matches `round(7+sqrt(claims)*4.2)`; `selectionInfo` for `Fenarbak` with `claims 12` when synced.
- [ ] **Step 2:** Run vitest. Expected: FAIL. Implement `src/lib/mfi.ts`; rerun. Expected: PASS.
- [ ] **Step 3:** Build pages/components. The settle button calls `useDemo.settle`.
- [ ] **Step 4:** Verify with Playwright at 1440/390 including settle → `paid` and the Rahim KPI highlight. `npm run build`.
- [ ] **Step 5:** Commit `feat: MFI Head Office workspace`.

---

### Task 11: Farmer workspace

**Files:**
- Create: `src/app/farmer/{page,policy,claim,messages}/page.tsx`, `src/components/farmer/*` (`FarmerHome, PolicyCard, ClaimTracker, PayoutBreakdown, MessageInbox, LangToggle, VoiceBubble`)

**Interfaces:**
- Behaviour: Bangla default with EN toggle (`lang="bn"` on Bangla text, Noto Sans Bengali); home with policy status, claim progress bar, call-officer toast; policy list and covered damages; claim 6-step tracker, payout donut/split (loan repaid vs you receive, "Demo figures" note), voice message with simulated waveform play; Bangla SMS inbox with channel badges (SMS / Voice / App) growing with stage. Money via `money(n, lang)`.
- Responsive: mobile-first single column with bottom nav; `lg` two-column (tracker + payout beside home summary), same components.

- [ ] **Step 1: Write the failing test** `src/lib/farmer.test.ts`: `trackerFor(stage, lang)` returns 6 items; `paid` → all `done`; `rejected` → item 4 `rej` and items 5–6 `skip`; `messagesFor(stage, lang)` for `paid` has 5 entries with the first being the SMS containing `৳২৬,২৫০` (bn) / `Tk 26,250` (en), and `none` has 2 (pre-harvest app note + policy SMS).
- [ ] **Step 2:** Run vitest. Expected: FAIL. Implement `src/lib/farmer.ts`; rerun. Expected: PASS.
- [ ] **Step 3:** Build pages/components; Farmer UI uses plain language and no AI jargon.
- [ ] **Step 4:** Verify with Playwright at 390 and 1440 in `paid` state (use `?stage=paid&ws=farmer`). `npm run build`.
- [ ] **Step 5:** Commit `feat: Farmer workspace`.

---

### Task 12: Supplementary pages for the end-to-end demo

The prototype has 18 screens. A judge walking the whole flow also needs an entry point, the hand-offs between workspaces, and a closing proof. These pages are new; each is stage-aware and has an empty/locked state.

**Pages (route: purpose):**
- Shared: `/` landing (problem, 4-step how it works, four workspace entry cards, "Start guided demo" CTA; replaces the Task 1 redirect; no credential fields); `/about` (how it works, what is simulated, human-in-the-loop, AI-illustration notice, planned architecture as text); `/demo/summary` (end-of-flow trace across all four workspaces with timestamps, the money waterfall, Restart/Reset); `src/app/not-found.tsx` (404 with workspace links).
- Officer: `/officer/farmers/[id]` (profile: policy, plot, loan, 4-photo record, claim status; `generateStaticParams` over the seeded farmers); `/officer/register/success` (enrolment confirmation + policy certificate `KVB-POL-B27-00431`, next step = plot boundary); `/officer/revisit` (field re-visit task, available when the insurer escalates: shows the assessor's reason and a Capture CTA that reuses the camera; adds a queue item, does not change `stage`); `/officer/alerts` (flood alert, photo reminders, sync notices); `/officer/profile` (officer Nasrin Akter, storage/last sync, language, help; no logout/auth).
- Farmer: `/farmer/welcome` (language pick Bangla/English + three plain-language cards on what the insurance does); `/farmer/photos` (crop photo record gallery with viewer, `layoutId` thumbnail → viewer); `/farmer/help` (72-hour rule, how to report damage, FAQ, call-officer toast; Bangla/English).
- Insurer: `/insurer/policies` (policy register table → cards on mobile, drawer with policy details); `/insurer/assessments` (human-assessor tasks: CLM-B27-0092, 0090, plus 0093 when `human`; schedule re-visit action toasts); `/insurer/claims/[id]/decision` (decision letter and audit trail: reviewer Farhana Islam, evidence checklist, timestamps, who was notified; available once `approved`/`rejected`); `/insurer/reports` (season report summary; "Export" toasts, no file generation).
- MFI: `/mfi/enrolments` (new enrolments synced from officers; the `Jahanara Begum` row appears only after registration, with sync state); `/mfi/payouts/receipt` (settlement receipt: Tk 30,000 → Tk 26,250 loan closed → Tk 3,750 bKash, `TrxID DEMO-9KD4X2`, loan `HU-JML-AG-25-1184`; available once `paid`); `/mfi/reports` (recovery and exposure report summary; "Export" toasts).

**Files:**
- Create: the route files above under `src/app/**`, components under `src/components/{shared,officer,farmer,insurer,mfi}/`, `src/lib/pages.ts`, `src/lib/pages.test.ts`
- Modify: `src/app/page.tsx` (landing), `src/components/shell/GuidePanel.tsx` (after step 5 offer "View demo summary"), workspace nav components (add the new links; secondary items go under a "More" section/menu so primary nav stays at 4–5 items)

**Interfaces:**
- Consumes: `Stage`, `useDemo`, data modules.
- Produces: `type GatedPage = 'insurer-decision' | 'mfi-receipt' | 'officer-revisit' | 'demo-summary'`; `gate(page: GatedPage, stage: Stage): { state: 'ready' | 'locked'; reason?: string }`; `summaryModel(stage: Stage, ctx: { lang: Lang; regDone: boolean }): { steps: { ws: Workspace; title: string; detail: string; time: string; done: boolean }[]; money: { approved: number; loan: number; bkash: number } | null }`; `<LockedState reason href cta />` shown by gated routes.

- [ ] **Step 1: Write failing tests** `pages.test.ts`: `gate('mfi-receipt','approved').state==='locked'` and `gate('mfi-receipt','paid').state==='ready'`; `gate('insurer-decision','review')` locked, `'approved'` and `'rejected'` ready; `gate('officer-revisit','human')` ready and `'review'` locked; `gate('demo-summary','none')` locked with a reason that points back to the guide; `summaryModel('paid',{lang:'en',regDone:false}).steps` has 4 entries (Field Officer, Insurer, MFI, Farmer) all `done` and `money` equals `{approved:30000, loan:26250, bkash:3750}`; `summaryModel('rejected',...).money===null`; `summaryModel('queued',...)` marks the Insurer step `done:false` (claim not received).
- [ ] **Step 2:** Run vitest on `pages.test.ts`. Expected: FAIL. Implement `pages.ts`; rerun. Expected: PASS.
- [ ] **Step 3:** Build the shared pages and landing, then commit `feat: landing, about, demo summary and 404 pages`.
- [ ] **Step 4:** Build the Officer pages and commit `feat: officer profile, farmer detail, enrolment success, re-visit and alerts pages`.
- [ ] **Step 5:** Build the Farmer pages and commit `feat: farmer welcome, photo record and help pages`.
- [ ] **Step 6:** Build the Insurer pages and commit `feat: insurer policies, assessments, decision letter and reports pages`.
- [ ] **Step 7:** Build the MFI pages and commit `feat: MFI enrolments, payout receipt and reports pages`.
- [ ] **Step 8:** Verify with Playwright at 390 and 1440 px: from the landing page run the guided demo from stage `none` to `paid` and confirm that each hand-off page shows the right data at each stage (Jahanara appears in MFI enrolments after registration; revisit appears only after "human review"; decision letter and receipt are locked until their stage; summary shows 4 completed steps); open each gated URL directly at stage `none` and confirm the locked state. `npm run build` passes and every new route is in `out/`.

---

### Task 13: Animation pass

**Files:**
- Modify: officer/insurer/farmer/mfi components as needed; `src/app/template.tsx`

- [ ] **Step 1:** Add `layoutId` shared-element transitions: claim row/card → claim review header (`claim-CLM-B27-0093`), plot card → plot map.
- [ ] **Step 2:** Tighten sequences: AI pipeline running → check reveal → confidence bars fill per stage (1300 ms cadence from the store); camera scanline, shutter flash (opacity), blur-fail shake (translateX), success; before/after spring; satellite cross-fade; offline banner slide; sync progress; toast spring; staggered `Reveal` on cards/lists; KPI `CountUp`; charts grow in.
- [ ] **Step 3:** Audit: grep the source for animated `width|height|top|left|box-shadow` in keyframes/`animate` props and replace with `transform`/`opacity` (the prototype `.bar>i` uses scaleX already).
- [ ] **Step 4:** With Playwright `emulate_media reducedMotion: reduce`, confirm no running animation (`document.getAnimations().length === 0` after load).
- [ ] **Step 5:** Commit `feat: shared-element, sequencing and reduced-motion animation pass`.

---

### Task 14: Responsive pass and accessibility

**Files:**
- Modify: all workspace components/layouts as needed

- [ ] **Step 1:** Using Playwright, screenshot every route at 360, 390, 768, 1024, 1440 and 1920 in the relevant stage; fix overflow, touch targets < 44 px, truncated IDs, and table → card switches (tables show only ≥ `lg`).
- [ ] **Step 2:** Compare 390 px and 1440 px captures against `design-reference/screenshots/*.png` for each of the 18 screens; fix mismatches in copy, spacing, colours, data.
- [ ] **Step 3:** Accessibility: keyboard-only walkthrough of the full demo flow (tab order, focus rings, dialog focus trap, slider arrows), `aria` labels on icon buttons, contrast of text on glass (>= 4.5:1 over the lightest and darkest backgrounds it sits on; raise glass opacity where it fails), `lang="bn"` on all Bangla nodes, alt text on all images, AI-illustration captions.
- [ ] **Step 4:** Commit `feat: responsive layouts and accessibility pass`.

---

### Task 15: Compliance checks

**Files:**
- Create: `scripts/check-compliance.mjs`, `src/lib/compliance.test.ts`
- Modify: `package.json` (`"check": "node scripts/check-compliance.mjs"`)

- [ ] **Step 1: Write the failing test** `compliance.test.ts` that runs the checker against a temp dir containing `fetch(` / `axios` / `"use server"` / `https://example.com` / `src/app/api/x/route.ts` and expects a non-zero result listing each; and against the real `src/` expecting zero findings.
- [ ] **Step 2:** Run vitest. Expected: FAIL. Implement the script (scan `src/`, `public/` text files, `next.config.ts`; ignore `node_modules`, `out`, lock files; flag `fetch(`, `axios`, `/api/`, `"use server"`, `http://`, `https://`, `XMLHttpRequest`, `navigator.geolocation`, `getUserMedia`, `middleware.ts`); rerun. Expected: PASS.
- [ ] **Step 3:** Run `npm run check`, `npm run test`, `npm run build`; serve `out/` and, with Playwright, walk the full flow (none → file claim offline → sync → verify → approve → settle → farmer SMS) and assert `browser_network_requests` lists only same-origin static files.
- [ ] **Step 4:** Commit `chore: compliance checker and final verification`.

---

### Task 16: README and screenshots

**Files:**
- Modify: `README.md`; Create: `docs/screenshots/*.png`

- [ ] **Step 1:** Capture screenshots with Playwright (officer home, camera fail, claim review, MFI payouts, farmer SMS; mobile and desktop) into `docs/screenshots/`.
- [ ] **Step 2:** Update `README.md` (keeping existing competition sections): overview, core user flow with screenshots, planned architecture (text only), "AI & tools used" (Claude Design for the UI prototype and images, Claude Code for the frontend code, plus Next.js, React, TypeScript, Tailwind CSS, Motion, Zustand, Vitest, Plus Jakarta Sans, Noto Sans Bengali, JetBrains Mono with licences), how to run (`npm install`, `npm run dev`, `npm run build`, `npx serve out`), and the note that this is a static Round 1 mockup with mock data and no backend; update the tool-disclosure table accordingly.
- [ ] **Step 3:** Commit `docs: README with overview, flow, architecture and AI/tools disclosure`.

---

## Self-review notes

- Spec coverage: tokens/components (T2), glass (T5), motion (T5, T12), all four workspaces (T8–T11), extra e2e pages beyond the prototype (T12), shell/guide/switcher/offline/reset (T6), static export & no-network (T1, T14), content corrections (T3, T9), responsive + a11y (T13), README (T15). Commit order matches the spec.
- Type consistency: `Stage`, `Lang`, `guideFor`, `money`, `seed`, `useDemo` actions are defined in Tasks 3–4 and used under the same names afterwards.
