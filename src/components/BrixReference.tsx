"use client";

import { useMemo, useState } from "react";
import {
  CROP_BRIX_TABLE,
  INSECT_IMMUNITY_BRIX,
  searchCropBrix,
} from "@/lib/soilCalculator";

export function BrixReference() {
  const [query, setQuery] = useState("");
  const crops = useMemo(() => searchCropBrix(query), [query]);

  return (
    <div className="space-y-4">
      <div className="panel p-4 sm:p-5">
        <label>
          <span className="label">Search crops</span>
          <input
            className="field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Apples, alfalfa, vegetables…"
            autoComplete="off"
          />
        </label>
        <p className="mt-3 text-sm text-[var(--ink-muted)]">
          Carey Reams refractometer °Brix benchmarks. Readings at or above{" "}
          <strong className="text-[var(--brand)]">{INSECT_IMMUNITY_BRIX} °Brix</strong>{" "}
          mark the insect immunity threshold.
        </p>
      </div>

      <div className="space-y-2">
        {crops.length === 0 && (
          <p className="text-sm text-[var(--ink-muted)]">No crops match.</p>
        )}
        {crops.map((crop, index) => {
          const immuneAtGood = crop.good >= INSECT_IMMUNITY_BRIX;
          return (
            <article
              key={crop.name}
              className="panel fade-up p-4"
              style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="display text-xl">{crop.name}</h2>
                <span className="chip capitalize">{crop.category}</span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center text-sm">
                {(
                  [
                    ["Poor", crop.poor],
                    ["Avg", crop.average],
                    ["Good", crop.good],
                    ["Exc", crop.excellent],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label}>
                    <div className="text-[var(--ink-muted)]">{label}</div>
                    <div
                      className={`text-lg font-semibold ${
                        value >= INSECT_IMMUNITY_BRIX ? "text-[var(--leaf-bright)]" : ""
                      }`}
                    >
                      {value}
                    </div>
                  </div>
                ))}
              </div>
              {(immuneAtGood || crop.excellent >= INSECT_IMMUNITY_BRIX) && (
                <p className="mt-3 text-xs text-[var(--leaf-bright)]">
                  ≥{INSECT_IMMUNITY_BRIX} °Brix — insect immunity threshold
                </p>
              )}
            </article>
          );
        })}
      </div>
      <p className="text-xs text-[var(--ink-muted)]">
        Showing {crops.length} of {CROP_BRIX_TABLE.length} representative crops
        (extensible toward the full 58-crop set).
      </p>
    </div>
  );
}
