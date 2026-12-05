# KrishiVision Bima

**Picture-based crop insurance, bundled with MFI crop loans.**

When a flood or hailstorm wrecks a small farmer's paddy, KrishiVision Bima uses phone photos of that exact field, checked by AI and satellite data, to settle the insurance claim in days. The payout clears the farmer's MFI crop loan first and sends the rest to bKash, so the farmer isn't pushed into debt and the MFI doesn't take a bad loan.

![Category: FinTech](https://img.shields.io/badge/Category-FinTech-2E7D32)
![UN SDG 1.5](https://img.shields.io/badge/UN%20SDG-1.5-E5243B)
![Aethermind 2026](https://img.shields.io/badge/Aethermind-2026-1F2937)

**Links:** [Live mockup](https://krishivision-bima.vercel.app/) · [Video](https://www.youtube.com/watch?v=knb5alNgZQM) · [Deck](https://drive.google.com/file/d/17r0dGxH3MtcKF-r6mjYzPJl1pvS4WEbh/view)

> **Status:** this repository holds the static frontend mockup and documentation only. Backend, database and AI code are not here yet (see [Tech architecture](#7-tech-architecture)).

---

![KrishiVision Bima: from a flash flood to a loan-first payout in six steps. A field officer maps the plot and snaps photos offline, six AI checks and satellite data verify the claim, an insurer approves, and the payout clears the loan before the rest goes to the farmer's bKash](assets/hero.png)

*Demo screens use AI-generated field and satellite imagery. Rahim is an illustrative farmer (stock photo).*

---

## 1. The problem

Floods, flash floods and hail wipe out smallholder crops almost every year. Most farmers have no insurance. The few weather-index products that exist pay on a weather reading, not on what happened to the farmer's field.

| Number | What it shows | Source |
|---|---|---|
| **58%** | Boro's share of Bangladesh's rice production. Flash floods hit the Boro crop right before harvest: in late April 2026, rainfall across the seven haor districts ran nearly 76% above normal. | [Think Global Health](https://www.thinkglobalhealth.org/article/bangladesh-faces-rice-shortages-amid-flash-floods-and-global-fuel-crisis), [Financial Express](https://today.thefinancialexpress.com.bd/print/over-10pc-of-boro-crops-still-under-water-1777829224) |
| **850,088** | Households affected by the March 2017 haor flash floods alone. Sunamganj suffered Tk 30 billion in damage. | [Think Global Health](https://www.thinkglobalhealth.org/article/bangladesh-faces-rice-shortages-amid-flash-floods-and-global-fuel-crisis), [PreventionWeb](https://www.preventionweb.net/es/node/16584) |
| **~80%** | Share of Bangladeshi farmers who are small farmers and can't get regular bank loans. | Aethermind 2026 rulebook |
| **~8.5%** | Non-performing loans in microfinance: USD 1.2 bn of a USD 14.1 bn portfolio, June 2025. When a flood wipes out a crop, the crop loan goes bad too. | [AFI](https://afi-global.org/?p=25137) |

**Farmers lose twice.** When a flash flood drowns a field just before harvest, the farmer loses the crop and still owes the loan to the microfinance institution (MFI). With no insurance to fall back on, many borrow from moneylenders and sink deeper into debt, or default, and the MFI is left with a bad loan.

**Why small farmers have no insurance.** Insurers can't see what happened to one small field. Sending a trained assessor to thousands of tiny plots at once costs more than the premium. Weather is too complex to price, so the few products that exist guess the loss from rain readings. Crop insurance here is still mostly small pilots, and weather-based insurance isn't legally recognised yet.

**Basis risk.** A weather-index policy pays on a rainfall or river-level reading, so a farmer whose field flooded can still get nothing if the nearby weather station did not trigger. That gap between the index and the real loss is called basis risk.

More detail: [docs/problem.md](docs/problem.md).

## 2. How it works

```mermaid
flowchart LR
    A["1. Snap<br/>MFI field officer photographs the field<br/>from a fixed marker stick on the weekly visit"]
    B["2. Claim<br/>After the flood, a damage photo<br/>and a claim in two taps"]
    C["3. Check<br/>Six AI checks confirm it is his field and the damage is real.<br/>Satellite shows the flood"]
    D["4. Approve<br/>Insurer sees before and after side by side,<br/>approves in one click"]
    E["5. Paid<br/>MFI loan cleared first,<br/>the rest to the farmer's bKash, with a Bangla SMS"]
    A --> B --> C --> D --> E
```

- **Snap.** The MFI field officer already visits the farmer every week to collect the loan. On that visit the officer photographs the field from a fixed spot marked with a painted stick, at the same angle each time. The app checks photo quality on the phone and works offline.
- **Claim.** After the flood, the officer takes a damage photo and files the claim in two taps.
- **Check.** The AI confirms it is the farmer's own field and the damage is real; satellite data (Sentinel-1 and Sentinel-2) shows the flood. Satellites confirm the event; photos prove the plot.
- **Approve.** The insurer sees the claim queue with AI scores and the before and after photos side by side, and approves in one click. The AI recommends; an insurer reviewer always decides. Uncertain claims go to a human.
- **Paid.** The MFI loan is cleared first. The rest goes to the farmer's bKash, with a Bangla SMS. Target time from flood to payout is about 7 days [assumption].

**Worked example (demo figures).** Rahim Uddin is an illustrative farmer: he grows Boro rice on 0.71 acre in Sunamganj and took a Tk 25,000 crop loan from an MFI. Two weeks before harvest a flash flood drowns his field, and a weather-index policy would pay him Tk 0 because the rain gauge 20 km away reads "rainfall normal". With KrishiVision Bima, insurance covers his crop (Tk 40,000), not just the loan. Payout = damage severity band × crop sum insured. Tk 30,000 is approved: Tk 26,250 clears his loan (Tk 25,000 principal plus Tk 1,250 service charge) and Tk 3,750 goes to his bKash.

Full flows, the season timeline and the policy rules: [docs/user-flows.md](docs/user-flows.md).

## 3. Why it's different

| | Weather-index insurance | KrishiVision Bima |
|---|---|---|
| What triggers a payout | A weather reading, such as rainfall or river level | Damage visible on the farmer's own plot, in photos, confirmed by satellite |
| Basis risk | A flooded field can get nothing if the index does not trigger | Pays on actual, visible loss. Picture-based insurance cut downside basis risk in the India pilot |
| Checking a small plot | No per-plot check | Sending an assessor to every small plot is too expensive. Photos taken by the field officer plus AI make the check cheap, and humans review only the uncertain claims |
| Legal status in Bangladesh | Parametric (weather-based) insurance has no legal recognition yet | Indemnity insurance, which the industry already sells |
| Farmer take-up evidence | Kenya trial: 20-21% bought standard index cover | Kenya trial: 29-35% bought picture-based cover. This is evidence for the method; KrishiVision Bima itself is not yet launched |
| Where it stands in Bangladesh | Pilots exist, for example Green Delta's aggregator model covering about 140,548 acres | Picture-based insurance has not launched in Bangladesh |

Sources and competitors: [docs/market.md](docs/market.md).

## 4. Business model

We are a tech partner, not an insurer. The insurer owns the policy and the risk. The MFI sells it. We run the photo app, the AI checks, the dashboards and the payout flow.

| Who pays | What | When |
|---|---|---|
| Farmer | Premium, added to the crop loan | Each season |
| Insurer | About 12% of each premium as a platform fee (about Tk 96 per policy). The insurer also pays the MFI's commission out of the premium | From the pilot |
| Other insurers | Pay-per-claim verification (claims-check service) | Year 2 |

The MFI sells the cover and earns about 10% commission, paid by the insurer, plus fewer bad loans. It does not pay us. The insurer carries the risk and gets a crop product it can finally sell.

**Bundling with MFI loans.** The cover sits inside the crop loan, so the pitch is "your loan is protected". A payout repays the loan first and the rest goes to the farmer. MFIs already deduct a small credit-life premium at disbursement, so borrowers are used to insurance inside a loan; crop cover is the missing piece.

**Unit economics, per policy [estimate, to validate with partners]:** Tk 800 premium inside the loan → about 12% platform fee, Tk 96 → about Tk 40 cost per policy (cloud, AI checks, satellite, SMS) → about 55% margin. The percentages are estimates, paid by the insurer from the premium.

More detail: [docs/business-model.md](docs/business-model.md).

## 5. Market and target audience

Official starting point: Bangladesh Bank's FY27 agri-credit target of Tk 60,000 crore, with 55% for crops, is **Tk 33,000 crore of crop lending**. Up to half can flow through linkage partners such as MFIs.

| Scenario [assumption] | Farmers covered | Premium pool / yr | Our revenue / yr |
|---|---|---|---|
| Pilot, Boro 2027: one MFI, 2 branches, Sunamganj | 300-500 | ~Tk 2.4-4 lakh | ~Tk 29-48k (proof, not profit) |
| Year 2-3: 2% of crop loans | ~264,000 | ~Tk 21 crore | ~Tk 2.5 crore |
| Scale: 10% of crop loans | ~1.3 million | ~Tk 106 crore | ~Tk 12.7 crore |

Assumes Tk 25,000 average loan, Tk 800 premium and a 12% platform fee (Tk 96). It counts only bank-linked crop credit.

**Target audience:** Boro rice smallholders in Sunamganj, a flood-prone haor district, the MFI field officers who serve them, MFI head offices, and insurers. Around 80% of farmers in Bangladesh are small farmers who can't get regular bank loans (Aethermind rulebook).

More detail: [docs/market.md](docs/market.md).

## 6. SDG 1.5 impact

Target 1.5: *by 2030, build the resilience of the poor and those in vulnerable situations and reduce their exposure and vulnerability to climate-related extreme events and other economic, social and environmental shocks and disasters.* Secondary: target 2.3.

| Indicator we report | Pilot target [assumption] |
|---|---|
| Farmers covered (and % women) | 300-500; at least 30% women |
| Days from disaster to payout | 7 days or fewer |
| Tk paid out per affected farmer | Track |
| Default rate, insured vs uninsured loans after a disaster | Insured lower |
| % of farmers replanting next season | Track |
| % of claims checked automatically | 70% or more |

More detail: [docs/sdg-1.5.md](docs/sdg-1.5.md).

## 7. Tech architecture

> **Competition rule.** Until Dec 11, 12:00 PM this repository contains only the static frontend mockup and documentation. **Backend, database and AI code will be added from Dec 11**, during the 10-day build (Dec 11-20). Everything below is a plan, not shipped code.

The AI is a pipeline of six checks, each doing a real job. A language model is one small part: it only writes the Bangla explanation, filled from the structured results of the other checks.

```mermaid
flowchart LR
    subgraph Phone["Field app: React PWA, Bangla UI, offline queue"]
        direction TB
        P1["Camera + GPS"] --> P2["1. Photo quality gate<br/>on the phone"] --> P3[("IndexedDB queue")]
    end
    P3 -->|"sync when online"| API["API<br/>FastAPI or Supabase"]
    API <--> DB[("PostgreSQL + PostGIS<br/>object storage for photos")]
    API --> Workers
    subgraph Workers["AI workers (background jobs)"]
        direction TB
        W2["2. Same-plot check<br/>GPS, embeddings, hashing, EXIF"] --> W3["3. Growth stage + damage<br/>classifier + VLM second opinion"]
        W3 --> W5["5. Claim decision engine<br/>weighted rules, confidence score"]
        W4["4. Satellite cross-check<br/>Earth Engine: Sentinel-1, Sentinel-2"] --> W5
        W5 --> W6["6. Bangla explanation<br/>LLM, strict template"]
    end
    W6 --> INS["Insurer dashboard<br/>Next.js + Leaflet / OSM"]
    DB --> MFI["MFI dashboard<br/>portfolio map"]
    INS --> PAY["Payout<br/>bKash sandbox or mock + SMS gateway"]
```

Details, data plan and open questions: [docs/architecture.md](docs/architecture.md).

### Tech stack (proposal only)

> **Proposal only.** Apart from the frontend mockup, none of this is built or committed yet. Every choice below is a suggestion that we confirm or change during the build (Dec 11-20).

| Layer | Proposed choice | Why |
|---|---|---|
| Field app (officer) | React PWA, installable on Android, Bangla UI. Camera and GPS from the browser. IndexedDB queue and a service worker for offline use | Officers work with weak signal. One web codebase, no app-store step |
| On-phone photo check | Blur (Laplacian variance) and brightness checks, plus marker-stick detection by colour. How this runs in the browser (OpenCV in a browser build or a custom routine) is undecided | A bad photo is caught while the officer is still at the plot |
| API | Python FastAPI, or Supabase for auth, Postgres and storage (undecided) | One API for the app, the dashboards and the AI workers |
| Database | PostgreSQL with PostGIS for plot polygons | GPS-inside-polygon checks and the portfolio map need spatial queries |
| Photo storage | Object storage. Each photo keeps its hash, GPS and timestamp | Audit trail for every claim |
| AI workers | Background jobs in Python: PyTorch and timm, OpenCV, an image-embedding model (for example DINOv2 or CLIP), perceptual hashing, EXIF checks | Heavy checks run off the request path, so the app never waits |
| Damage classifier | A small pretrained CNN or ViT, fine-tuned on our own labelled field photos. A vision-language model returns structured JSON as a second opinion (provider not chosen) | No public dataset of whole-field paddy damage exists, so we build our own labels |
| Satellite | Google Earth Engine: Sentinel-1 radar flood mask (works through clouds) and Sentinel-2 NDVI drop, compared before and after the claim date | Free data. Satellites confirm the event; photos prove the plot |
| Decision engine | Transparent weighted rules over checks 1-4, giving a confidence score: auto-approve, human review or reject. Weights and thresholds are not set yet and are tuned on demo data | Explainable to insurers. Version 1 is triage, with auto-pay later |
| Bangla explanation | An LLM with a strict template, filled only from the structured results of the other checks | The language model writes the explanation and decides nothing |
| Dashboards | Next.js and React, with Leaflet maps on OpenStreetMap | Insurer claim queue and evidence view; MFI portfolio map |
| Payout and SMS | bKash developer sandbox (a mock service if sandbox access is slow) and an SMS gateway (not chosen) | The demo shows the payout split: loan first, rest to bKash, then a Bangla SMS |
| Hosting | Vercel for the frontend. Render or Railway for the API and workers | Cheap and quick to deploy for the demo |

**Already in the repository (mockup only):** Next.js, React, TypeScript, Tailwind CSS, Motion, Zustand and Vitest, exported as static HTML. The mockup simulates sync, verification and payout with browser timers; each simulated step is replaced by the real service above during the build.

## 8. Roadmap

This is our plan, not work already done. Dates and targets may change as we build and as partners respond.

### 10-day build plan (Dec 11-20)

Backend, database and AI work starts on Day 1. We plan commits on at least 8 of the 10 days, and every team member who writes code pushes from their own GitHub account.

| Day | Focus |
|---|---|
| 1 | Photo labelling schema, DB schema, auth, plot registration API |
| 2 | Photo quality gate (blur, brightness, marker); field app with camera, GPS and offline queue |
| 3 | Same-plot checks (embeddings, perceptual hash, GPS); photo upload, storage and metadata |
| 4 | Damage classifier v1 with a VLM second opinion; claim filing flow in the app |
| 5 | Satellite scripts (Sentinel-1 flood, Sentinel-2 NDVI); insurer dashboard with the claim queue |
| 6 | Decision engine with confidence scores; evidence view (photos, map, satellite) |
| 7 | Bangla explanation generator; MFI portfolio map dashboard |
| 8 | Fraud scenarios and threshold tuning; payout waterfall with bKash sandbox or mock, and SMS |
| 9 | Accuracy report on the test set; end-to-end testing with seeded demo data |
| 10 | Bug fixes, model cards in the README, deploy |

### Pilot and scale plan

| Phase | What happens | Success looks like [assumption] |
|---|---|---|
| **Pilot**, Boro 2027 (Jan-May) | 1 insurer + 1 MFI, 2 branches, 300-500 farmers in Sunamganj. The insurer files the product with IDRA | 80% of policies with 4 good photos; claims paid in 7 days or fewer; 70% checked automatically; lower NPL on insured loans after a disaster |
| **Expand**, Aman 2027 and Boro 2028 | 3-5 MFIs in more districts, add potato and maize | 10-20k policies; 60% repeat purchase |
| **Scale**, 2028 onward | PKSF partner MFIs, bank-linked agri lending, and the claims-check API for other insurers | 100k+ policies; break-even |

Go-to-market detail and fundraising paths: [docs/business-model.md](docs/business-model.md#go-to-market-and-pilot-plan). The full day-by-day plan by role: [docs/architecture.md](docs/architecture.md#build-sequence).

## 9. Risks

| Risk | Likelihood / impact | Mitigation |
|---|---|---|
| Insurer won't partner | Medium / High | Pitch as cost-saving claims tech. Approach Green Delta, SBC and Pragati in parallel |
| Fraud: a neighbour's field, old photos, staged damage | Medium / High | Fixed marker, GPS polygon, image match to baseline, duplicate hashing, satellite check, human review of uncertain claims |
| Premium too expensive | High | Bundle in the loan, use severity bands, seek a subsidy like the state scheme where farmers pay 25% |
| AI accuracy with little data | High at start | Human review for low-confidence claims. Triage first, auto-pay later. The pilot builds the dataset |
| Low connectivity in the field | Medium | Offline-first app, quality checks on the phone, uploads sync later |

Full table: [docs/business-model.md](docs/business-model.md#risks).

## 10. AI tools

AI tools and open-source software used in this repository, listed for the competition's tool-disclosure requirement.

| Tool | Used for |
|---|---|
| Claude Design (Anthropic) | The interactive UI prototype, the brand board, and the generated field, map and satellite imagery used as demo content |
| Claude Code (Anthropic) | Writing the frontend code in this repository from the Claude Design prototype |
| Next.js, React, TypeScript | Application framework and language |
| Tailwind CSS, Motion, Zustand, Vitest | Styling, animation, shared demo state, unit tests |
| Plus Jakarta Sans, Noto Sans Bengali, JetBrains Mono | Self-hosted fonts (SIL Open Font License) |

No outside APIs, map tiles, analytics or CDN scripts are used. Every AI-generated image in the mockup carries an on-screen "AI-generated illustration" label.

The tools in the [proposed tech stack](#tech-stack-proposal-only) (for example Google Earth Engine, a vision-language model, an LLM for the Bangla explanation, bKash sandbox and an SMS gateway) are not used yet. We will add each one to this list when it goes into the code.

**Run the mockup:** `npm install`, then `npm run dev`. `npm run build` exports static HTML to `out/`.

## 11. Team

**Team tokenShesh**, Aethermind 2026 National Innovation Challenge.

- Kazi Md Shahadat Hasan
- Hrittika Saha
- Oditto Akash Dhrubo
- Shahriar Nahin

## License

[MIT License](LICENSE).
