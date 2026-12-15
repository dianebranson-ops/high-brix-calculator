"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CROP_BRIX_TABLE, INSECT_IMMUNITY_BRIX } from "@/lib/soilCalculator";
import {
  GENERAL_CROP_CATEGORIES,
  type FoliarBrixTier,
} from "@/lib/foliarProgram";
import {
  evaluateBrixGrader,
  type LineQuality,
} from "@/lib/brixGrader";
import {
  brixHandoffLabelKey,
  buildBrixHandoffPayload,
  writeBrixHandoff,
} from "@/lib/brixHandoff";
import {
  pestPressureMessageKey,
  type PestPressureStatus,
} from "@/lib/brixPestPressure";
import { BrixHistoryLog } from "@/components/BrixHistoryLog";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  formatCategoryOptionLabel,
  formatCropOptionLabel,
} from "@/lib/i18n/cropNames";
import { interpolate } from "@/lib/i18n/translations";

function tierChipClass(tier: FoliarBrixTier): string {
  switch (tier) {
    case "poor":
      return "chip chip-alert";
    case "average":
      return "chip chip-warn";
    case "good":
    case "excellent":
      return "chip chip-ok";
    default:
      return "chip";
  }
}

function pestToneClass(status: PestPressureStatus): string {
  switch (status) {
    case "elevated":
      return "border-[var(--line)] bg-[rgba(180,60,40,0.08)] text-[var(--ink)]";
    case "moderate_floor_met":
    case "moderate_target_met":
      return "border-[var(--line)] bg-[rgba(180,140,40,0.1)] text-[var(--ink)]";
    case "low_pressure":
      return "border-[var(--line)] bg-[rgba(61,90,64,0.1)] text-[var(--ink)]";
    default:
      return "border-[var(--line)] bg-[rgba(255,255,255,0.55)]";
  }
}

function BrixProgressBar({
  value,
  poor,
  average,
  good,
  excellent,
  t,
}: {
  value: number;
  poor: number;
  average: number;
  good: number;
  excellent: number;
  t: (key: string) => string;
}) {
  const scaleMax = Math.max(40, excellent, value);
  const pct = (n: number) => `${Math.min(100, Math.max(0, (n / scaleMax) * 100))}%`;
  const fillPct = pct(value);

  const markers: { key: string; labelKey: string; at: number }[] = [
    { key: "poor", labelKey: "brix.grader.markerPoor", at: poor },
    { key: "avg", labelKey: "brix.grader.markerAvg", at: average },
    { key: "good", labelKey: "brix.grader.markerGood", at: good },
    { key: "exc", labelKey: "brix.grader.markerExc", at: excellent },
  ];

  return (
    <div
      className="space-y-2"
      role="img"
      aria-label={`${t("brix.grader.progressAria")}: ${value} °Bx`}
    >
      <div className="relative h-3 overflow-hidden rounded-full border border-[var(--line)] bg-[rgba(255,255,255,0.55)]">
        <div
          className="h-full rounded-full bg-[var(--leaf-bright)] transition-[width] duration-300 ease-out"
          style={{ width: fillPct }}
        />
        {markers.map((m) => (
          <span
            key={m.key}
            className="absolute top-0 bottom-0 w-px bg-[var(--ink)]/35"
            style={{ left: pct(m.at) }}
            aria-hidden="true"
          />
        ))}
      </div>
      {/*
        Labels are layout-independent of tick left% so wider ES strings
        (Pobre / Prom. / Bueno / Exc.) never collide. Ticks above still
        map to crop Poor/Avg/Good/Exc values.
      */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--ink-muted)]">
        {markers.map((m) => (
          <span
            key={m.key}
            className="inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap"
            data-testid={`brix-marker-${m.key}`}
          >
            <span>{t(m.labelKey)}</span>
            <span className="tabular-nums font-medium text-[var(--ink)]">
              {m.at}
            </span>
          </span>
        ))}
      </div>
      <p className="text-xs text-[var(--ink-muted)]">
        {interpolate(t("brix.grader.readingSummary"), {
          value: String(value),
          threshold: String(INSECT_IMMUNITY_BRIX),
        })}
      </p>
    </div>
  );
}

function LineQualityToggle({
  value,
  onChange,
  t,
}: {
  value: LineQuality;
  onChange: (next: LineQuality) => void;
  t: (key: string) => string;
}) {
  const options: { id: LineQuality; labelKey: string; bodyKey: string }[] = [
    {
      id: "unsure",
      labelKey: "brix.lineQuality.optionUnsure",
      bodyKey: "brix.lineQuality.unsure",
    },
    {
      id: "sharp",
      labelKey: "brix.lineQuality.optionSharp",
      bodyKey: "brix.lineQuality.sharp",
    },
    {
      id: "fuzzy",
      labelKey: "brix.lineQuality.optionFuzzy",
      bodyKey: "brix.lineQuality.fuzzy",
    },
  ];

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-[var(--ink)]">
          {t("brix.lineQuality.title")}
        </h3>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          {t("brix.lineQuality.subtitle")}
        </p>
      </div>
      <div
        className="grid grid-cols-3 gap-2"
        role="radiogroup"
        aria-label={t("brix.lineQuality.title")}
      >
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={value === opt.id}
            className={`btn w-full text-xs sm:text-sm ${
              value === opt.id ? "btn-primary" : "btn-ghost"
            }`}
            onClick={() => onChange(opt.id)}
          >
            {t(opt.labelKey)}
          </button>
        ))}
      </div>
      <p className="text-sm text-[var(--ink)]">
        {t(options.find((o) => o.id === value)?.bodyKey ?? "brix.lineQuality.unsure")}
      </p>
      <p className="text-xs text-[var(--ink-muted)]">
        {t("brix.lineQuality.caveat")}
      </p>
    </div>
  );
}

const CHECKLIST_KEYS = [
  "brix.checklist.calibrate",
  "brix.checklist.clean",
  "brix.checklist.sample",
  "brix.checklist.sameTime",
  "brix.checklist.avoidRain",
  "brix.checklist.median",
] as const;

export function BrixGrader() {
  const { t } = useLanguage();
  const router = useRouter();
  const [cropKey, setCropKey] = useState("Tomatoes");
  const [brixRaw, setBrixRaw] = useState("");
  const [lineQuality, setLineQuality] = useState<LineQuality>("unsure");

  const view = useMemo(
    () => evaluateBrixGrader({ cropKey, brixRaw, lineQuality }),
    [cropKey, brixRaw, lineQuality],
  );

  function handleHandoff() {
    if (
      !view.handoffEnabled ||
      view.value === undefined ||
      !view.benchmarks
    ) {
      return;
    }
    const payload = buildBrixHandoffPayload({
      cropKey,
      brix: view.value,
      lineQuality,
    });
    writeBrixHandoff(payload);
    router.push("/foliar");
  }

  return (
    <div className="space-y-4">
      <div className="panel space-y-4 p-4 sm:p-5">
        <h2 className="display text-2xl">{t("brix.grader.title")}</h2>

        <label>
          <span className="label">{t("brix.grader.crop")}</span>
          <select
            className="field"
            value={cropKey}
            onChange={(e) => setCropKey(e.target.value)}
            data-testid="brix-grader-crop"
          >
            <optgroup label={t("brix.grader.cropCategoryGroup")}>
              {GENERAL_CROP_CATEGORIES.map((category) => (
                <option
                  key={category.id}
                  value={`category:${category.id}`}
                >
                  {formatCategoryOptionLabel(
                    t,
                    category.id,
                    category.benchmarks,
                  )}
                </option>
              ))}
            </optgroup>
            <optgroup label={t("brix.grader.cropTableGroup")}>
              {CROP_BRIX_TABLE.map((c) => (
                <option key={c.name} value={c.name}>
                  {formatCropOptionLabel(t, c.name, c)}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label>
          <span className="label">{t("brix.grader.brix")}</span>
          <input
            className="field"
            inputMode="decimal"
            value={brixRaw}
            onChange={(e) => setBrixRaw(e.target.value)}
            autoComplete="off"
            aria-invalid={view.inputState === "invalid" ? true : undefined}
            aria-describedby="brix-grader-hint"
            data-testid="brix-grader-input"
          />
          <span
            id="brix-grader-hint"
            className="mt-1.5 block text-xs text-[var(--ink-muted)]"
          >
            {t("brix.grader.brixHint")}
          </span>
        </label>

        {view.inputState === "empty" && (
          <p
            className="text-sm text-[var(--ink-muted)]"
            data-testid="brix-grader-empty"
          >
            {t("brix.grader.emptyPrompt")}
          </p>
        )}

        {view.inputState === "invalid" && view.errorKey && (
          <p
            className="text-sm font-medium text-[#8b2e1f]"
            role="alert"
            data-testid="brix-grader-error"
          >
            {t(view.errorKey)}
          </p>
        )}

        {view.showResults &&
          view.tier &&
          view.pestStatus &&
          view.benchmarks &&
          view.value !== undefined && (
            <div
              className="space-y-4 border-t border-[var(--line)] pt-4"
              data-testid="brix-grader-results"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={tierChipClass(view.tier)}
                  data-testid="brix-grader-tier"
                >
                  {t(`brix.tiers.${view.tier}`)}
                </span>
                <span className="text-sm text-[var(--ink-muted)]">
                  {view.value} °Bx
                </span>
              </div>

              <BrixProgressBar
                value={view.value}
                poor={view.benchmarks.poor}
                average={view.benchmarks.average}
                good={view.benchmarks.good}
                excellent={view.benchmarks.excellent}
                t={t}
              />

              <div
                className={`rounded-xl border p-3 text-sm ${pestToneClass(view.pestStatus)}`}
                data-testid="brix-grader-pest"
                data-pest-status={view.pestStatus}
              >
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {t("brix.grader.pestLabel")}
                </p>
                <p>
                  {interpolate(t(pestPressureMessageKey(view.pestStatus)), {
                    good: String(view.benchmarks.good),
                  })}
                </p>
              </div>

              {view.handoffEnabled && (
                <button
                  type="button"
                  className="btn btn-primary w-full sm:w-auto"
                  onClick={handleHandoff}
                  data-testid="brix-grader-handoff"
                >
                  {t(
                    brixHandoffLabelKey(
                      view.value,
                      view.benchmarks.good,
                    ),
                  )}
                </button>
              )}
            </div>
          )}
      </div>

      <div className="panel p-4 sm:p-5">
        <LineQualityToggle
          value={lineQuality}
          onChange={setLineQuality}
          t={t}
        />
      </div>

      <details className="panel p-4 sm:p-5">
        <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
          {t("brix.checklist.title")}
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[var(--ink)]">
          {CHECKLIST_KEYS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </details>

      <BrixHistoryLog
        graderCropKey={cropKey}
        graderBrixRaw={brixRaw}
        graderLineQuality={lineQuality}
      />
    </div>
  );
}
