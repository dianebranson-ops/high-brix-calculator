"use client";

import { useMemo, useState } from "react";
import {
  CROP_BRIX_TABLE,
  INSECT_IMMUNITY_BRIX,
  searchCropBrix,
  type CropBrixEntry,
} from "@/lib/soilCalculator";

const CATEGORY_ORDER: Array<CropBrixEntry["category"]> = [
  "fruits",
  "vegetables",
  "grasses",
];

const CATEGORY_LABEL: Record<CropBrixEntry["category"], string> = {
  fruits: "Fruits",
  vegetables: "Vegetables",
  grasses: "Grasses",
};

function CropCard({
  crop,
  index,
}: {
  crop: CropBrixEntry;
  index: number;
}) {
  const immuneAtGood = crop.good >= INSECT_IMMUNITY_BRIX;
  return (
    <article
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
}

export function BrixReference() {
  const [query, setQuery] = useState("");
  const crops = useMemo(() => searchCropBrix(query), [query]);

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      crops: crops.filter((c) => c.category === category),
    })).filter((g) => g.crops.length > 0);
  }, [crops]);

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
          Carey Reams 58-crop refractometer °Brix benchmarks (Fruits /
          Vegetables / Grasses). Readings at or above{" "}
          <strong className="text-[var(--brand)]">
            {INSECT_IMMUNITY_BRIX} °Brix
          </strong>{" "}
          mark the insect immunity threshold.
        </p>
      </div>

      {crops.length === 0 ? (
        <p className="text-sm text-[var(--ink-muted)]">No crops match.</p>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.category} className="space-y-2">
              <h2 className="display text-2xl">
                {CATEGORY_LABEL[group.category]}
              </h2>
              {group.crops.map((crop, index) => (
                <CropCard key={crop.name} crop={crop} index={index} />
              ))}
            </section>
          ))}
        </div>
      )}
      <p className="text-xs text-[var(--ink-muted)]">
        Showing {crops.length} of {CROP_BRIX_TABLE.length} Reams crops.
      </p>
    </div>
  );
}
