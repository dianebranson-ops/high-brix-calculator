"use client";

import { useMemo, useState } from "react";
import {
  CROP_BRIX_TABLE,
  adviseFoliar,
  type GrowthStage,
  type LeafPhCondition,
} from "@/lib/soilCalculator";

export function FoliarAdvisor() {
  const [growthStage, setGrowthStage] = useState<GrowthStage>("vegetative");
  const [sapBrix, setSapBrix] = useState("8");
  const [cropName, setCropName] = useState("Tomatoes");
  const [leafOrSoilPh, setLeafOrSoilPh] =
    useState<LeafPhCondition>("balanced");
  const [ready, setReady] = useState(false);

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
      <form
        className="panel space-y-4 p-4 sm:p-5"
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
          <label>
            <span className="label">Leaf / soil pH condition</span>
            <select
              className="field"
              value={leafOrSoilPh}
              onChange={(e) =>
                setLeafOrSoilPh(e.target.value as LeafPhCondition)
              }
            >
              <option value="acidic">Acidic</option>
              <option value="balanced">Balanced</option>
              <option value="alkaline">Alkaline</option>
            </select>
          </label>
        </div>
        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          Get foliar advice
        </button>
      </form>

      {advice && (
        <div className="space-y-4 fade-up">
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
