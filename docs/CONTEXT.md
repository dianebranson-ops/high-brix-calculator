# High Brix Calc — Project Context

> Use this file at the start of any new chat. Read it before proposing changes.
> Do not re-litigate items marked DECIDED.

## What the app is
A bilingual (EN/ES) RBTI / High Brix soil balancing + plant Brix + foliar/drench calculator.
Tech: Next.js (App Router), TypeScript, Tailwind, Lucide icons.
Fully local — no accounts, no backend, no database. All user data is in browser localStorage / sessionStorage.

Live at: https://calculator.highbrixcalc.com (Hostinger) — also reachable at the original Cursor Origin preview URL.
GitHub: dianebranson-ops/high-brix-calculator
WordPress stays on highbrixcalc.com (main domain).

## Tabs
- Home — hero + three buttons (Balance soil, Plant Brix, Foliar & Drench) + "Three field tools" cards. No pricing/plans section.
- Soil — Morgan Lab + LaMotte STH-14 DIY, dynamic ratio engine, amendments, What-If simulator, print report.
- Brix — 58-crop Reams chart, interactive grader, line-quality interpreter, Before You Test checklist, local history log, handoff to Foliar.
- Foliar & Drench — Ready-made + Homemade DIY programs, Brix gate, maintenance/corrective schedules, safety guardrails, DIY extract instructions, print report.

## DECIDED (do not change without an explicit request)
- Supported extraction methods: Morgan (Lab) and LaMotte STH-14 (DIY, Morgan Universal Extract). Mehlich-3 / Olsen / Bray are shown as "not supported". Do not add support for these.
- LaMotte DIY is STH-14-only. Other LaMotte kits (AST, smaller STH) are incomplete; UI copy says LaMotte STH-14.
- Units: inputs support lbs/acre and ppm (ppm × 2 = lbs/acre for 6-inch furrow slice). Outputs: lbs/acre, lbs/1,000 sq ft, kg/ha, kg/100 m².
- P/K Reporting Form toggle (Oxide vs Elemental): elemental P × 2.29 = P₂O₅; elemental K × 1.205 = K₂O. Normalize before engine. Lab form only; DIY is Oxide only.
- Volcanic / Light Soil (Trumao) toggle on DIY ppm inputs: 1.2× multiplier; Standard Mineral = 1.0×.
- Ideal targets (Classical Reams): Ca 2000–4000 (target 4000), Mg 285–570 (dynamic target = Ca/7 when Ca ≥ 2000, else 428), P₂O₅ 400, K₂O 200, NO₃ 40, NH₄ 40, pH 6.4 (acceptable 6.2–6.8), ERGS 200–600 optimal.
- Dynamic ratios: Ca:Mg 7:1 (withhold Mg when tight; Epsom salts when wide — Ca:Mg > 7 and Mg < Ca/7 — cap 10 lbs/1,000 sq ft per application + Apply/Follow-up split). P:K 2:1 row crops/veg/fruit (oxide) / 4:1 forage; if K₂O > 200, dynamically scale P target and set K amendment to 0. NO₃:NH₄ 1:1 (40:40).
- Amendments: High-Calcium Lime (36% Ca, pH <6.4), Gypsum (22% Ca, 51% SO₄, pH ≥6.4), Soft Rock Phosphate (20% P₂O₅, 19% Ca credit, capped 2000 lbs/acre/season), Potassium Sulfate (0-0-50, 50% K₂O, 51% SO₄), Ammonium Sulfate (21% NH₄, 72% SO₄, cap 100 lbs/acre/application, split), Calcium Nitrate (15.5-0-0, 14.5% NO₃, 1% NH₄, 19% Ca; for NO₃ deficit; computed before lime/gypsum/Am-Sulfate so credits apply), Epsom Salts (9.8% Mg, cap 10 lbs/1,000 sq ft/application, split). Never muriate of potash (0-0-60).
- Safety guardrails: ERGS ≥ 1000 → salt toxicity lockout (no soluble amendments, flush rec, no Ca Nitrate/Epsom). ERGS < 200 → low energy, prioritize minerals + carbon/humates. Nitrogen cutoff on Foliar at pre-bloom/fruiting. Chloride ban (no KCl / chlorinated water). Lime vs ammonium spacing 2–3 weeks. Boron max 2 applications/season, pre-dissolve Borax. Tank pH target 5.5–6.2; vinegar/citric acid only (no phosphoric/sulfuric in calcium mixes). Trace minerals deferred when primary macros (Ca, P) or ERGS unstable; message mentions only actual blockers.
- Polarity (correct): NO₃⁻ (anion) = reproductive/fruiting energy; NH₄⁺ (cation) = vegetative/leaf/stem growth. Do NOT reverse this in copy.
- Brix gate (Foliar): ≥ crop Good → Maintenance Biological Drench (root drench only). Below Good → Corrective (foliar spray default; root drench if Vegetative + Seedling checkbox). 10–14 day schedule for Average–Good band; 7-day up to 3 weeks for Poor. Boron cap overrides weekly schedule.
- Brix → Foliar handoff: sessionStorage rbti_brix_handoff_v1; payload { cropKey (canonical English key like "Tomatoes"), brix, lineQuality?, source: 'brix_tab', ts }; delete-on-read; TTL ~60s; never auto-submit.
- Brix history: localStorage rbti_brix_history_v1; hydration-safe useEffect read; cap 200 FIFO; canonical cropKey + ISO timestamp; same-crop-only delta; pre_foliar tag shows re-test reminder; export JSON/CSV; "Stored locally in this browser only" badge.
- Soil → Foliar soil pH handoff: separate sessionStorage key hbc-active-soil-report-ph. Must not conflict with Brix handoff.
- Brix reference chart layout: 2 columns on desktop/tablet — Fruits (+ Grasses stacked below) left, Vegetables right; 1 column on mobile (Fruits → Vegetables → Grasses). Single ≥12 °Brix legend above grid at lg+, per-column legend below lg. Compact cards, no per-card category pills.
- i18n rule (AGENTS.md): Every new user-facing string must go in src/lib/i18n/translations.ts under both en and es, rendered via t(). Never hardcode new English UI text in components or engine outputs. Language toggle EN | ES in nav; default en; persist in localStorage hbc_lang; hydration-safe read inside useEffect.
- No specific lab/vendor names in public UI or print reports. "Morgan" and "LaMotte" are allowed (supported methods/kits), not competitor lab brands.
- Print reports: Soil and Foliar each have a print-only view; @media print hides nav/form/on-screen chrome; DATE GENERATED must always render a real timestamp (never "—"); footer stays "Generated by High Brix Calc — high-brix-calc-cb7d.apps.grok.bot/[soil|foliar]" unless domain is intentionally changed; tip to uncheck "Headers and footers" stays on screen.
- No proprietary products. Only standard amendments and generic / homemade DIY extracts (WCA, WCAP, FPJ, compost extract, banana peel, hardwood ash tea). No branded products.
- No accounts, backend, database, or billing. Local-only architecture by design. Do not introduce server-side storage or auth without an explicit request.
- No pricing/plans section on Home. Removed deliberately.

## PARKED / OPTIONAL (do not build without an explicit request)
- Exact amendment percentages beyond what's implemented (e.g., SO₄ credits in a strict solver).
- Full 6-step sequential solver (prevent double-counting across multi-amendment reports). Not surfaced in real reports.
- Tier 2 diagnostics (Al, NO₂, Cl, Fe, Mn, Humus, SO₄ inputs + override rules from the LaMotte STH-14).
- Target Profile selector (Classical Reams vs modern lab targets).
- Dynamic Mg target tuning: consider min(Ca, 4000)/7 when Ca > 4000 (currently Ca/7 can drive ~2+ tons/acre Epsom).
- Affiliate links, Pro unlock, content articles, ads — product strategy, not code.
- Hosting migration from apps.grok.bot to calculator.highbrixcalc.com is in progress (Hostinger + GitHub).

## Known constraints / gotchas
- Comma decimal input must parse ("5,2" → 5.2) via shared normalizeDecimal/parseNum; blank pH must not silently become 0.
- Blank Brix is required on Brix grader & Foliar; never coerce blank to 0.
- getBrixTier(cropKey, brix) is exported from the shared module; BrixTab and FoliarTab must return identical tiers (parity test enforces this).
- Language re-render must recompute engine-generated messages (Soil/Foliar) — do not cache stale English warnings when toggling.
- Hydration-safe: any localStorage/sessionStorage read goes inside useEffect or event handlers, never during render.

## Files to know
- src/lib/soilCalculator.ts — soil engine, targets, ratios, amendments, ERGS zones, Brix crop table + getBrixTier.
- src/lib/diyAdapter.ts — LaMotte DIY normalization, EC → ERGS, bulk density multiplier, LaMotte-only comment.
- src/components/SoilBalancer.tsx — Soil form + results + What-If simulator + trace minerals + EC pen dropdown.
- src/lib/i18n/translations.ts — all EN/ES strings grouped by section (nav, home, soil, brix, foliar).
- src/lib/i18n/LanguageContext.tsx — language state + t(), hydration-safe.
- SoilPrintReport.tsx / Foliar print report — print-only report views.
- docs/ — RBTI_Rules.md, rbti-ideals.md, phase-2-agronomic-safety.md, roadmap-ideas.md, critical-mineral-ratios.md, validation-notes.md, reference/.
- AGENTS.md — project rules for AI agents (i18n rule).

## How to work on this repo (for a new chat)
1. Read this file and AGENTS.md first.
2. For UI changes, match existing Tailwind style and card patterns; keep bilingual parity.
3. For engine changes, add tests in src/lib/soilCalculator.test.ts; run npm run test, npm run build, npm run lint.
4. Never change DECIDED items without asking.
5. If something is PARKED, confirm with the owner before building.
6. For print changes, check DATE GENERATED, footer URL, and both EN and ES.
7. If hosting-related (Hostinger/GitHub/Vercel), ask before changing build config.
