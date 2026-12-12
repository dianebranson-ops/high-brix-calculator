# High Brix Calc

**Biological & High-Brix Soil Balancing Calculator (Reams / Morgan Method)**

Phone-first Next.js app for regenerative / living-soil growers:

1. **Soil balancing** — Morgan & LaMotte inputs → deficits, ratios, ERGS, amendments
2. **Crop Brix reference** — searchable Poor / Avg / Good / Excellent °Brix table (≥12 insect immunity)
3. **Foliar & Brix advisor** — growth stage + sap Brix + pH → foliar guidance

All RBTI math lives in [`src/lib/soilCalculator.ts`](src/lib/soilCalculator.ts) with zero UI coupling. Do **not** duplicate formulas in a separate mobile codebase (Capacitor can wrap this app later).

## DIY mode scope (v1)

- DIY mode is LaMotte-only in v1.
- This is a deliberate decision, not an oversight: LaMotte uses the Morgan extract, which matches the RBTI reference method.
- Generic-kit support is a deferred follow-up.
- Do not add or map other `ExtractionMethod` values in the DIY adapter without revisiting that decision.

## Quick start

```bash
npm install
npm test          # Vitest — soil engine cases must stay green
npm run dev       # http://localhost:3000
npm run build && npm start
```

## Architecture

| Piece | Status |
| --- | --- |
| `src/lib/soilCalculator.ts` | Done — Morgan/LaMotte engine, Brix, foliar |
| Unit tests (`vitest`) | ≥5 required samples + extras |
| Next.js + Tailwind UI | Soil / Brix / Foliar surfaces |
| Supabase | Stub in `src/lib/supabase.ts` |
| Stripe (Free / Grower Pro / Consultant) | Stub in `src/lib/stripe.ts` |
| Capacitor | Out of scope until web math is solid |

## Hostinger deploy notes

Production target is **Hostinger Node.js hosting** (not static export).

1. This repo sets `output: "standalone"` in `next.config.ts`.
2. Build on the server or in CI:

   ```bash
   npm ci
   npm run build
   ```

3. After build, Hostinger (or your process manager) should run the standalone server:

   ```bash
   node .next/standalone/server.js
   ```

   Copy `public/` and `.next/static` beside the standalone output as Next.js documents for `output: "standalone"`.

4. Set Node version ≥ 20 on the Hostinger plan.
5. Point the domain / reverse proxy at the Node process port Hostinger assigns (`PORT` env).
6. When billing/auth land, add env vars for Supabase + Stripe (never commit secrets).

Static HTML export is **not** recommended here — App Router + future auth/webhooks need Node.

## Scripts

- `npm test` — run soil engine tests once
- `npm run test:watch` — watch mode
- `npm run lint` — ESLint
- `npm run build` — production build (standalone)

## Spec sources (project store)

Executable rules: `docs/rbti-rules.md` in the High Brix Calc project store. Supporting PDFs under `docs/sources/`.
