"use client";

import { useMemo, useState } from "react";
import {
  CROP_BRIX_TABLE,
  adviseFoliar,
  type GrowthStage,
  type LeafPhCondition,
} from "@/lib/soilCalculator";

function FoliarHowTo() {
  return (
    <details className="group mb-4">
      <summary className="btn btn-ghost mx-auto flex w-fit max-w-full cursor-pointer list-none items-center justify-center gap-2 text-base font-bold text-[var(--brand)] no-underline [&::-webkit-details-marker]:hidden">
        <span>How to use Feed the Leaf</span>
        <span aria-hidden className="text-[var(--ink)] no-underline group-open:hidden">
          +
        </span>
        <span aria-hidden className="hidden text-[var(--ink)] no-underline group-open:inline">
          −
        </span>
      </summary>
      <div className="mt-3 space-y-4 border-t border-[var(--line)] pt-3 text-sm">
        <div>
          <h3 className="font-semibold text-[var(--ink)]">What you need</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[var(--ink-muted)]">
            <li>
              <strong className="text-[var(--ink)]">Crop</strong> — pick the
              plant you are reading so °Brix can be scored against Reams Poor /
              Average / Good / Excellent.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Sap °Brix</strong> — juice a
              fresh leaf (or fruit when that is the crop) and read a
              refractometer; enter that number.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Growth stage</strong> —
              vegetative, transition / pre-bloom, or fruiting / grain-fill /
              ripening.
            </li>
            <li>
              <strong className="text-[var(--ink)]">
                Soil more acidic, balanced, or alkaline?
              </strong>{" "}
              — rough field choice (or Not sure). This is not a lab pH number
              like 6.4; it changes the pH tip and Focus / Avoid lists.
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">What you get</h3>
          <p className="mt-2 text-[var(--ink-muted)]">
            Stage-matched foliar focus inputs, what to avoid, a pH tip, a Brix
            tier (and insect-immunity note at ≥12 °Brix), plus water quality,
            timing, and salt-safety reminders.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">
            Not a soil-test substitute
          </h3>
          <p className="mt-2 text-[var(--ink-muted)]">
            This advisor guides leaf feeding from sap readings. For lime,
            gypsum, soft rock phosphate, and potash rates, use the Soil
            Balancing tool with Morgan or LaMotte results.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">Timing &amp; safety</h3>
          <p className="mt-2 text-[var(--ink-muted)]">
            Spray when stomata are open (early morning or late afternoon), never
            in midday heat above 85°F / 29°C, with soft or rain water — and never
            muriate of potash on foliage.
          </p>
        </div>
      </div>
    </details>
  );
}

export function FoliarAdvisor() {
  const [growthStage, setGrowthStage] = useState<GrowthStage>("vegetative");
  const [sapBrix, setSapBrix] = useState("8");
  const [cropName, setCropName] = useState("Tomatoes");
  const [leafOrSoilPh, setLeafOrSoilPh] =
    useState<LeafPhCondition>("balanced");
  const [ready, setReady] = useState(false);

  // Recomputes whenever inputs change after the first "Get foliar advice"
  const advice = useMemo(() => {
    if (!ready) return null;
    return adviseFoliar({
      growthStage,
      sapBrix: Number(sapBrix) || 0,
      cropName,
      leafOrSoilPh,
    });
  }, [ready, growthStage, sapBrix, cropName, leafOrSoilPh]);

  return (
    <div className="space-y-4">
      <div className="panel space-y-0 p-4 sm:p-5">
        <FoliarHowTo />
        <form
          className="space-y-4 border-t border-[var(--line)] pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            setReady(true);
          }}
        >
          <label>
            <span className="label">Growth stage</span>
            <select
              className="field"
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value as GrowthStage)}
            >
              <option value="vegetative">Vegetative</option>
              <option value="transition">Transition / pre-bloom</option>
              <option value="fruiting">Fruiting / grain-fill / ripening</option>
            </select>
          </label>
          <label>
            <span className="label">Crop (for Brix table)</span>
            <select
              className="field"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
            >
              {CROP_BRIX_TABLE.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="label">Sap Brix reading</span>
              <input
                className="field"
                inputMode="decimal"
                value={sapBrix}
                onChange={(e) => setSapBrix(e.target.value)}
                required
              />
            </label>
            <label className="block">
              <span className="label">
                Soil more acidic, balanced, or alkaline?
              </span>
              <select
                className="field"
                value={leafOrSoilPh}
                onChange={(e) =>
                  setLeafOrSoilPh(e.target.value as LeafPhCondition)
                }
                aria-describedby="leaf-ph-hint"
              >
                <option value="acidic">More acidic</option>
                <option value="balanced">Balanced</option>
                <option value="alkaline">More alkaline</option>
                <option value="not_sure">Not sure</option>
              </select>
              <span
                id="leaf-ph-hint"
                className="mt-1.5 block text-xs text-[var(--ink-muted)]"
              >
                Rough field choice — not a lab pH number. Advice updates when
                this changes after you get results.
              </span>
            </label>
          </div>
          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            Get foliar advice
          </button>
        </form>
      </div>

      {advice && (
        <div className="space-y-4 fade-up" key={leafOrSoilPh + growthStage + sapBrix + cropName}>
          <div className="panel p-4 sm:p-5">
            <h2 className="display text-xl">Goal</h2>
            <p className="mt-2 text-[var(--ink-muted)]">{advice.goal}</p>
            {advice.brix && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="chip capitalize">Tier · {advice.brix.tier}</span>
                {advice.brix.insectImmunity && (
                  <span className="chip chip-ok">Insect immunity</span>
                )}
                {advice.brix.calciumPhosphateBottleneck && (
                  <span className="chip chip-warn">Ca + P bottleneck</span>
                )}
              </div>
            )}
          </div>

          <div className="panel border-[var(--brand)]/30 p-4 sm:p-5">
            <h2 className="display mb-2 text-xl text-[var(--brand)]">pH tip</h2>
            <p className="text-sm text-[var(--ink-muted)]">{advice.phTip}</p>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">Focus inputs</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {advice.focusInputs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">Avoid</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {advice.avoid.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">Safety</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {advice.safety.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">Notes</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {advice.notes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
