"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FoliarPrintReport } from "@/components/FoliarPrintReport";
import { CROP_BRIX_TABLE } from "@/lib/soilCalculator";
import { readActiveSoilPh } from "@/lib/activeSoilReport";
import {
  GENERAL_CROP_CATEGORIES,
  MIX_APPLY_SHARED_RECIPE_LINE,
  buildFoliarProgram,
  mixApplyBasics,
  soilStateFromPh,
  type FoliarGrowthStage,
  type FoliarInputMode,
  type FoliarSoilState,
} from "@/lib/foliarProgram";

const SEEDLING_HELPER =
  "Use for seedlings or very small plants with low leaf area. Forces a root drench during vegetative growth.";

const DIY_EXTRACT_HOWTO: { title: string; steps: string }[] = [
  {
    title: "WCA (Water-Soluble Calcium)",
    steps:
      "Crush clean eggshells, cover with white vinegar in a jar (it will fizz), steep 24–48 hours until bubbling stops, strain; dilute before use (approx 1–2 tsp strained extract per gallon).",
  },
  {
    title: "WCAP (Water-Soluble Calcium Phosphate)",
    steps:
      "Char bones (barbecue/oven until black/charred, not gray ash), crush/powder, cover with white vinegar, steep 2–4 weeks until fizzing stops, strain; use ~1 tsp per gallon.",
  },
  {
    title: "FPJ (Fermented Plant Juice)",
    steps:
      "Chop fast-growing plant shoots/leaves, mix 1:1 by weight with brown sugar, pack in jar, ferment 5–7 days, strain liquid.",
  },
  {
    title: "Compost extract / leachate",
    steps:
      "Steep finished compost in non-chlorinated water (about 1 part compost to 5–10 parts water) for a few hours to 24h, stir occasionally, strain. Worm castings can be substituted.",
  },
  {
    title: "Banana peel extract",
    steps:
      "Soak chopped banana peels in non-chlorinated water 24–48h (or ferment lightly with a little molasses), strain.",
  },
  {
    title: "Hardwood ash tea",
    steps:
      "Steep clean hardwood ash in water (approx 1 cup ash per gallon), stir, let settle, strain through fine cloth. Caustic/alkaline (pH ~10–12). Handle with care, never mix with vinegar extracts in concentrate, and buffer final tank pH to 5.5–6.2.",
  },
];

function FoliarHowTo() {
  return (
    <details className="group mb-4">
      <summary className="btn btn-ghost mx-auto flex w-fit max-w-full cursor-pointer list-none items-center justify-center gap-2 text-base font-bold text-[var(--brand)] no-underline [&::-webkit-details-marker]:hidden">
        <span>How to use Foliar &amp; Drench Program</span>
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
              <strong className="text-[var(--ink)]">Crop</strong> — pick a Reams
              table crop, or a General Crop Category if the plant is not listed.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Sap °Brix</strong> — required.
              The program stays blank until a numeric reading is entered.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Growth stage</strong> —
              vegetative, pre-bloom, or fruiting / ripening. The seedling / low
              leaf area option appears only in vegetative growth.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Soil state</strong> —
              balanced, acidic, alkaline, or unknown. If a soil report was just
              balanced in this browser tab, pH can fill this field.
            </li>
            <li>
              <strong className="text-[var(--ink)]">Input mode</strong> —
              Ready-made concentrates, or homemade DIY extracts.
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">What you get</h3>
          <p className="mt-2 text-[var(--ink-muted)]">
            A maintenance root drench when Brix is at or above Good, or a
            corrective mix when Brix is below Good, with a plain-language reason,
            coverage, schedule, tank order, and safety warnings.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">
            Not a soil-test substitute
          </h3>
          <p className="mt-2 text-[var(--ink-muted)]">
            This program uses sap Brix and an optional soil-state choice. It
            does not pull ERGS or mineral deficits. For lime, gypsum, phosphate,
            and potash rates, use Soil Balancing.
          </p>
        </div>
      </div>
    </details>
  );
}

function DiyExtractHowTo() {
  return (
    <details className="group rounded-xl border border-[var(--line)] bg-white/70 p-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        <span>How to make the DIY extracts</span>
        <span aria-hidden className="text-[var(--ink-muted)] group-open:hidden">
          +
        </span>
        <span
          aria-hidden
          className="hidden text-[var(--ink-muted)] group-open:inline"
        >
          −
        </span>
      </summary>
      <ul className="mt-3 space-y-3 border-t border-[var(--line)] pt-3 text-sm text-[var(--ink-muted)]">
        {DIY_EXTRACT_HOWTO.map((item) => (
          <li key={item.title}>
            <strong className="text-[var(--ink)]">{item.title}</strong>
            <span className="mt-0.5 block">{item.steps}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function SeedlingToggle({
  visible,
  checked,
  onChange,
}: {
  visible: boolean;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="min-h-[4.75rem]">
      <label
        className={`flex items-start gap-2 text-sm text-[var(--ink)] ${
          visible ? "" : "invisible pointer-events-none"
        }`}
        aria-hidden={visible ? undefined : true}
      >
        <input
          type="checkbox"
          className="mt-1"
          checked={checked}
          disabled={!visible}
          tabIndex={visible ? 0 : -1}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>
          Seedling / low leaf area
          <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
            {SEEDLING_HELPER}
          </span>
        </span>
      </label>
    </div>
  );
}

function parseBrix(raw: string): number | null {
  const t = raw.trim().replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function FoliarAdvisor() {
  const [growthStage, setGrowthStage] =
    useState<FoliarGrowthStage>("vegetative");
  const [sapBrix, setSapBrix] = useState("");
  const [cropKey, setCropKey] = useState("Tomatoes");
  const [soilState, setSoilState] = useState<FoliarSoilState>("unknown");
  const [mode, setMode] = useState<FoliarInputMode>("generic_commercial");
  const [seedlingLowLeafArea, setSeedlingLowLeafArea] = useState(false);
  const [boronApplications, setBoronApplications] = useState("0");
  const [ready, setReady] = useState(false);
  const [brixError, setBrixError] = useState<string | null>(null);
  const [reportPh, setReportPh] = useState<number | null>(null);
  const [autoFilled, setAutoFilled] = useState(false);
  const [reportGeneratedAt, setReportGeneratedAt] = useState("");
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const seedlingVisible = growthStage === "vegetative";

  useEffect(() => {
    const pH = readActiveSoilPh();
    setReportPh(pH);
  }, []);

  const program = useMemo(() => {
    if (!ready) return null;
    const brix = parseBrix(sapBrix);
    if (brix === null) return null;
    const boron = Number(boronApplications);
    return buildFoliarProgram({
      cropKey,
      brix,
      growthStage,
      seedlingLowLeafArea: seedlingVisible && seedlingLowLeafArea,
      soilState,
      mode,
      boronApplicationsThisSeason: Number.isFinite(boron) ? boron : 0,
    });
  }, [
    ready,
    sapBrix,
    cropKey,
    growthStage,
    seedlingLowLeafArea,
    seedlingVisible,
    soilState,
    mode,
    boronApplications,
  ]);

  const mixApply = program ? mixApplyBasics(program.method) : null;

  function applyReportPh() {
    if (reportPh === null) return;
    setSoilState(soilStateFromPh(reportPh));
    setAutoFilled(true);
  }

  function printProgram() {
    flushSync(() => {
      setReportGeneratedAt(
        new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date()),
      );
    });
    window.print();
  }

  return (
    <div className="space-y-4">
      <div className="panel space-y-0 p-4 sm:p-5 foliar-print-hide">
        <FoliarHowTo />
        <form
          className="space-y-4 border-t border-[var(--line)] pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            const brix = parseBrix(sapBrix);
            if (brix === null) {
              setReady(false);
              setBrixError("Enter a numeric Brix reading before generating a program.");
              return;
            }
            setBrixError(null);
            setReady(true);
            window.setTimeout(() => {
              resultsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }, 0);
          }}
        >
          <fieldset>
            <legend className="label">Input mode</legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`btn w-full ${
                  mode === "generic_commercial" ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setMode("generic_commercial")}
              >
                Ready-made
              </button>
              <button
                type="button"
                className={`btn w-full ${
                  mode === "homemade_diy" ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setMode("homemade_diy")}
              >
                Homemade DIY
              </button>
            </div>
          </fieldset>

          <label>
            <span className="label">Growth stage</span>
            <select
              className="field"
              value={growthStage}
              onChange={(e) =>
                setGrowthStage(e.target.value as FoliarGrowthStage)
              }
            >
              <option value="vegetative">Vegetative</option>
              <option value="pre_bloom">Pre-bloom</option>
              <option value="fruiting_ripening">Fruiting / ripening</option>
            </select>
          </label>

          <SeedlingToggle
            visible={seedlingVisible}
            checked={seedlingVisible && seedlingLowLeafArea}
            onChange={setSeedlingLowLeafArea}
          />

          <label>
            <span className="label">Crop</span>
            <select
              className="field"
              value={cropKey}
              onChange={(e) => setCropKey(e.target.value)}
            >
              <optgroup label="General Crop Category">
                {GENERAL_CROP_CATEGORIES.map((category) => (
                  <option
                    key={category.id}
                    value={`category:${category.id}`}
                  >
                    {category.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Reams 58-crop table">
                {CROP_BRIX_TABLE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="label">Brix reading (required)</span>
              <input
                className="field"
                inputMode="decimal"
                value={sapBrix}
                onChange={(e) => {
                  setSapBrix(e.target.value);
                  setBrixError(null);
                }}
                required
                aria-invalid={brixError ? true : undefined}
                aria-describedby="brix-hint"
              />
              <span
                id="brix-hint"
                className="mt-1.5 block text-xs text-[var(--ink-muted)]"
              >
                Leave blank and no program is generated.
              </span>
            </label>
            <label className="block">
              <span className="label">Soil state</span>
              <select
                className="field"
                value={soilState}
                onChange={(e) => {
                  setSoilState(e.target.value as FoliarSoilState);
                  setAutoFilled(false);
                }}
                aria-describedby="soil-state-hint"
              >
                <option value="unknown">Unknown</option>
                <option value="balanced">Balanced</option>
                <option value="acidic">Acidic</option>
                <option value="alkaline">Alkaline</option>
              </select>
              <span
                id="soil-state-hint"
                className="mt-1.5 block text-xs text-[var(--ink-muted)]"
              >
                Manual default. Optional pH fill uses &lt;6.2 acidic, 6.2–6.8
                balanced, &gt;6.8 alkaline.
              </span>
            </label>
          </div>

          {reportPh !== null ? (
            <div className="rounded-xl border border-[var(--line)] bg-white/70 p-3 text-sm">
              <p className="text-[var(--ink-muted)]">
                Active soil report pH in this browser tab:{" "}
                <strong className="text-[var(--ink)]">{reportPh}</strong>
                {autoFilled ? " — soil state filled from that pH." : "."}
              </p>
              <button
                type="button"
                className="btn btn-ghost mt-2"
                onClick={applyReportPh}
              >
                Fill soil state from soil report pH
              </button>
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-muted)]">
              No active soil report in this browser tab. Balance a soil report
              first if you want optional pH auto-fill.
            </p>
          )}

          <label>
            <span className="label">Boron applications this season</span>
            <input
              className="field"
              inputMode="numeric"
              value={boronApplications}
              onChange={(e) => setBoronApplications(e.target.value)}
            />
            <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">
              Cap is 2. At 2, borax is omitted and the boron spray is not
              scheduled.
            </span>
          </label>

          {brixError && (
            <p className="text-sm text-[var(--alert)]" role="alert">
              {brixError}
            </p>
          )}

          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            Build foliar &amp; drench program
          </button>

          {mode === "homemade_diy" ? <DiyExtractHowTo /> : null}
        </form>
      </div>

      {program && mixApply && (
        <div
          ref={resultsRef}
          className="space-y-4 fade-up"
          key={`${cropKey}-${growthStage}-${sapBrix}-${soilState}-${mode}-${seedlingLowLeafArea}-${boronApplications}`}
        >
          <FoliarPrintReport
            generatedAt={reportGeneratedAt}
            mode={mode}
            growthStage={growthStage}
            seedlingLowLeafArea={seedlingVisible && seedlingLowLeafArea}
            soilState={soilState}
            boronApplications={boronApplications}
            program={program}
          />
          <div className="space-y-4 screen-results">
          <div className="panel p-4 sm:p-5">
            <h2 className="display text-xl">Program</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`chip ${
                  program.method === "root_drench" ? "chip-ok" : "chip-warn"
                }`}
              >
                {program.methodBadge}
              </span>
              <span className="chip capitalize">
                {program.kind === "maintenance"
                  ? "Maintenance biological drench"
                  : "Corrective program"}
              </span>
              <span className="chip capitalize">Tier · {program.tier}</span>
            </div>
            <p className="mt-3 text-sm text-[var(--ink)]">{program.programReason}</p>
            <p className="mt-2 text-sm text-[var(--ink)]">{program.methodReason}</p>
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              {program.cropLabel} at {program.brix} °Brix (Poor{" "}
              {program.benchmarks.poor} / Avg {program.benchmarks.average} /
              Good {program.benchmarks.good} / Exc {program.benchmarks.excellent}
              ).
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              {program.coverage}
            </p>
            <p className="mt-2 text-sm text-[var(--ink)]">{program.frequency}</p>
          </div>

          <div className="print-screen-only">
            <button
              type="button"
              className="btn btn-primary w-full sm:w-auto"
              onClick={printProgram}
            >
              Print program / Save as PDF
            </button>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              Tip: Uncheck &quot;Headers and footers&quot; in your print dialog for a clean PDF.
            </p>
          </div>

          <div className="grid items-stretch gap-4 sm:grid-cols-2">
            <section className="panel flex h-full flex-col p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">Recipe per 1 gallon</h2>
              <p className="mb-2 text-sm text-[var(--ink)]">
                {MIX_APPLY_SHARED_RECIPE_LINE}
              </p>
              <p className="mb-3 text-xs text-[var(--ink-muted)]">
                Non-chlorinated water.{" "}
                {mode === "homemade_diy"
                  ? "Homemade DIY inputs."
                  : "Ready-made inputs."}
              </p>
              <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
                {program.recipe.map((entry, index) => (
                  <li key={`${entry.id}-${index}`}>
                    <strong className="text-[var(--ink)]">{entry.label}</strong>
                    {" — "}
                    {entry.amount}
                    {entry.notes.length > 0 && (
                      <span className="mt-0.5 block text-xs">
                        {entry.notes.join(" ")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel flex h-full flex-col p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">How to mix &amp; apply</h2>
              <p className="mb-3 text-sm text-[var(--ink)]">
                {program.methodBadge === "FOLIAR SPRAY"
                  ? "Foliar spray delivery for this program."
                  : "Root drench delivery for this program."}
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
                {mixApply.always.map((line, index) => (
                  <li key={`always-${index}-${line}`}>{line}</li>
                ))}
                {mixApply.methodSteps.map((line, index) => (
                  <li key={`method-${index}-${line}`}>{line}</li>
                ))}
              </ul>
            </section>
          </div>

          {program.tankOrder.length > 0 && (
            <div className="panel p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">Tank order</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
                {[...new Set(program.tankOrder)].map((line, index) => (
                  <li key={`tank-${index}-${line}`}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          {program.blocked.length > 0 && (
            <div className="panel p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">Blocked inputs</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
                {[...new Set(program.blocked)].map((line, index) => (
                  <li key={`blocked-${index}-${line}`}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">Safety warnings</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {[...new Set(program.warnings)].map((line, index) => (
                <li key={`warn-${index}-${line}`}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">Notes</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {[...new Set(program.notes)].map((line, index) => (
                <li key={`note-${index}-${line}`}>{line}</li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
