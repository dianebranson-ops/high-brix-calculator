"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FoliarPrintReport } from "@/components/FoliarPrintReport";
import { CROP_BRIX_TABLE } from "@/lib/soilCalculator";
import { readActiveSoilPh } from "@/lib/activeSoilReport";
import { consumeBrixHandoff } from "@/lib/brixHandoff";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { interpolate } from "@/lib/i18n/translations";
import {
  formatCategoryOptionLabel,
  formatCropOptionLabel,
  localizeCropLabel,
} from "@/lib/i18n/cropNames";
import { buildFoliarPrintCultivo } from "@/lib/i18n/foliarPrintCultivo";
import {
  localizeFoliarAmount,
  localizeFoliarLine,
  localizeProgramReason,
  localizeTierLabel,
  type Translate,
} from "@/lib/i18n/foliarScreen";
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
import { parseDecimalInput } from "@/lib/parseDecimal";

const DIY_EXTRACT_HOWTO: { titleKey: string; stepsKey: string }[] = [
  { titleKey: "foliar.diyHowTo.wcaTitle", stepsKey: "foliar.diyHowTo.wcaSteps" },
  { titleKey: "foliar.diyHowTo.wcapTitle", stepsKey: "foliar.diyHowTo.wcapSteps" },
  { titleKey: "foliar.diyHowTo.fpjTitle", stepsKey: "foliar.diyHowTo.fpjSteps" },
  {
    titleKey: "foliar.diyHowTo.compostTitle",
    stepsKey: "foliar.diyHowTo.compostSteps",
  },
  {
    titleKey: "foliar.diyHowTo.bananaTitle",
    stepsKey: "foliar.diyHowTo.bananaSteps",
  },
  { titleKey: "foliar.diyHowTo.ashTitle", stepsKey: "foliar.diyHowTo.ashSteps" },
];

function FoliarHowTo({ t }: { t: Translate }) {
  return (
    <details className="group mb-4">
      <summary className="btn btn-ghost mx-auto flex w-fit max-w-full cursor-pointer list-none items-center justify-center gap-2 text-base font-bold text-[var(--brand)] no-underline [&::-webkit-details-marker]:hidden">
        <span>{t("foliar.howTo.summary")}</span>
        <span aria-hidden className="text-[var(--ink)] no-underline group-open:hidden">
          +
        </span>
        <span aria-hidden className="hidden text-[var(--ink)] no-underline group-open:inline">
          −
        </span>
      </summary>
      <div className="mt-3 space-y-4 border-t border-[var(--line)] pt-3 text-sm">
        <div>
          <h3 className="font-semibold text-[var(--ink)]">{t("foliar.howTo.needTitle")}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[var(--ink-muted)]">
            <li>
              <strong className="text-[var(--ink)]">{t("foliar.howTo.cropStrong")}</strong>
              {t("foliar.howTo.cropRest")}
            </li>
            <li>
              <strong className="text-[var(--ink)]">{t("foliar.howTo.brixStrong")}</strong>
              {t("foliar.howTo.brixRest")}
            </li>
            <li>
              <strong className="text-[var(--ink)]">{t("foliar.howTo.stageStrong")}</strong>
              {t("foliar.howTo.stageRest")}
            </li>
            <li>
              <strong className="text-[var(--ink)]">{t("foliar.howTo.soilStrong")}</strong>
              {t("foliar.howTo.soilRest")}
            </li>
            <li>
              <strong className="text-[var(--ink)]">{t("foliar.howTo.modeStrong")}</strong>
              {t("foliar.howTo.modeRest")}
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">{t("foliar.howTo.getTitle")}</h3>
          <p className="mt-2 text-[var(--ink-muted)]">{t("foliar.howTo.getBody")}</p>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--ink)]">{t("foliar.howTo.notTitle")}</h3>
          <p className="mt-2 text-[var(--ink-muted)]">{t("foliar.howTo.notBody")}</p>
        </div>
      </div>
    </details>
  );
}

function DiyExtractHowTo({ t }: { t: Translate }) {
  return (
    <details className="group rounded-xl border border-[var(--line)] bg-white/70 p-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        <span>{t("foliar.diyHowTo.summary")}</span>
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
          <li key={item.titleKey}>
            <strong className="text-[var(--ink)]">{t(item.titleKey)}</strong>
            <span className="mt-0.5 block">{t(item.stepsKey)}</span>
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
  t,
}: {
  visible: boolean;
  checked: boolean;
  onChange: (next: boolean) => void;
  t: Translate;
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
          {t("foliar.form.seedling")}
          <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">
            {t("foliar.form.seedlingHelper")}
          </span>
        </span>
      </label>
    </div>
  );
}

function parseBrix(raw: string): number | null {
  return parseDecimalInput(raw);
}

export function FoliarAdvisor() {
  const { lang, t } = useLanguage();
  const [growthStage, setGrowthStage] =
    useState<FoliarGrowthStage>("vegetative");
  const [sapBrix, setSapBrix] = useState("");
  const [cropKey, setCropKey] = useState("Tomatoes");
  const [soilState, setSoilState] = useState<FoliarSoilState>("unknown");
  const [mode, setMode] = useState<FoliarInputMode>("generic_commercial");
  const [seedlingLowLeafArea, setSeedlingLowLeafArea] = useState(false);
  const [boronApplications, setBoronApplications] = useState("0");
  const [ready, setReady] = useState(false);
  const [brixError, setBrixError] = useState(false);
  const [reportPh, setReportPh] = useState<number | null>(null);
  const [autoFilled, setAutoFilled] = useState(false);
  const [reportGeneratedAt, setReportGeneratedAt] = useState("");
  const generatedAtRef = useRef("");
  const resultsRef = useRef<HTMLDivElement | null>(null);

  function captureGeneratedAt(): string {
    if (generatedAtRef.current) {
      return generatedAtRef.current;
    }
    const formatted = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());
    generatedAtRef.current = formatted;
    setReportGeneratedAt(formatted);
    return formatted;
  }

  const seedlingVisible = growthStage === "vegetative";

  useEffect(() => {
    const pH = readActiveSoilPh();
    setReportPh(pH);
  }, []);

  // Brix → Foliar handoff (separate key from Soil pH; delete-on-read).
  // Prefills crop + Brix only — does not auto-submit or change stage/soil.
  useEffect(() => {
    const handoff = consumeBrixHandoff();
    if (!handoff) return;
    setCropKey(handoff.cropKey);
    setSapBrix(String(handoff.brix));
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
  const programSnapshot = program
    ? {
        program,
        generatedAt: generatedAtRef.current || reportGeneratedAt,
      }
    : null;

  function applyReportPh() {
    if (reportPh === null) return;
    setSoilState(soilStateFromPh(reportPh));
    setAutoFilled(true);
  }

  function printProgram() {
    flushSync(() => {
      captureGeneratedAt();
    });
    window.print();
  }

  return (
    <div className="space-y-4">
      <div className="panel space-y-0 p-4 sm:p-5 foliar-print-hide">
        <FoliarHowTo t={t} />
        <form
          className="space-y-4 border-t border-[var(--line)] pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            const brix = parseBrix(sapBrix);
            if (brix === null) {
              setReady(false);
              setBrixError(true);
              return;
            }
            setBrixError(false);
            generatedAtRef.current = "";
            setReportGeneratedAt("");
            captureGeneratedAt();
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
            <legend className="label">{t("foliar.form.inputMode")}</legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`btn w-full ${
                  mode === "generic_commercial" ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setMode("generic_commercial")}
              >
                {t("foliar.form.commercial")}
              </button>
              <button
                type="button"
                className={`btn w-full ${
                  mode === "homemade_diy" ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setMode("homemade_diy")}
              >
                {t("foliar.form.homemade")}
              </button>
            </div>
          </fieldset>

          <label>
            <span className="label">{t("foliar.form.growthStage")}</span>
            <select
              className="field"
              value={growthStage}
              onChange={(e) =>
                setGrowthStage(e.target.value as FoliarGrowthStage)
              }
            >
              <option value="vegetative">{t("foliar.form.vegetative")}</option>
              <option value="pre_bloom">{t("foliar.form.transition")}</option>
              <option value="fruiting_ripening">{t("foliar.form.fruiting")}</option>
            </select>
          </label>

          <SeedlingToggle
            visible={seedlingVisible}
            checked={seedlingVisible && seedlingLowLeafArea}
            onChange={setSeedlingLowLeafArea}
            t={t}
          />

          <label>
            <span className="label">{t("foliar.form.crop")}</span>
            <select
              className="field"
              value={cropKey}
              onChange={(e) => setCropKey(e.target.value)}
            >
              <optgroup label={t("foliar.form.cropCategoryGroup")}>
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
              <optgroup label={t("foliar.form.cropTableGroup")}>
                {CROP_BRIX_TABLE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {formatCropOptionLabel(t, c.name, c)}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="label">{t("foliar.form.brix")}</span>
              <input
                className="field"
                inputMode="decimal"
                value={sapBrix}
                onChange={(e) => {
                  setSapBrix(e.target.value);
                  setBrixError(false);
                }}
                required
                aria-invalid={brixError ? true : undefined}
                aria-describedby="brix-hint"
              />
              <span
                id="brix-hint"
                className="mt-1.5 block text-xs text-[var(--ink-muted)]"
              >
                {t("foliar.form.brixHelper")}
              </span>
            </label>
            <label className="block">
              <span className="label">{t("foliar.form.soilState")}</span>
              <select
                className="field"
                value={soilState}
                onChange={(e) => {
                  setSoilState(e.target.value as FoliarSoilState);
                  setAutoFilled(false);
                }}
                aria-describedby="soil-state-hint"
              >
                <option value="unknown">{t("foliar.form.unknown")}</option>
                <option value="balanced">{t("foliar.form.balanced")}</option>
                <option value="acidic">{t("foliar.form.acidic")}</option>
                <option value="alkaline">{t("foliar.form.alkaline")}</option>
              </select>
              <span
                id="soil-state-hint"
                className="mt-1.5 block text-xs text-[var(--ink-muted)]"
              >
                {t("foliar.form.soilHelper")}
              </span>
            </label>
          </div>

          {reportPh !== null ? (
            <div className="rounded-xl border border-[var(--line)] bg-white/70 p-3 text-sm">
              <p className="text-[var(--ink-muted)]">
                {t("foliar.form.activeReport")}{" "}
                <strong className="text-[var(--ink)]">{reportPh}</strong>
                {autoFilled ? t("foliar.form.autoFilled") : "."}
              </p>
              <button
                type="button"
                className="btn btn-ghost mt-2"
                onClick={applyReportPh}
              >
                {t("foliar.form.fillFromPh")}
              </button>
            </div>
          ) : (
            <p className="text-xs text-[var(--ink-muted)]">
              {t("foliar.form.noActiveReport")}
            </p>
          )}

          <label>
            <span className="label">{t("foliar.form.boron")}</span>
            <input
              className="field"
              inputMode="numeric"
              value={boronApplications}
              onChange={(e) => setBoronApplications(e.target.value)}
            />
            <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">
              {t("foliar.form.boronHelper")}
            </span>
          </label>

          {brixError && (
            <p className="text-sm text-[var(--alert)]" role="alert">
              {t("foliar.form.brixError")}
            </p>
          )}

          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            {t("foliar.form.generate")}
          </button>

          {mode === "homemade_diy" ? <DiyExtractHowTo t={t} /> : null}
        </form>
      </div>

      {program && programSnapshot && mixApply && (
        <div
          ref={resultsRef}
          className="space-y-4 fade-up"
          key={`${cropKey}-${growthStage}-${sapBrix}-${soilState}-${mode}-${seedlingLowLeafArea}-${boronApplications}-${lang}`}
        >
          <FoliarPrintReport
            key={`print-${lang}-${cropKey}-${program.brix}`}
            generatedAt={programSnapshot.generatedAt}
            mode={mode}
            growthStage={growthStage}
            seedlingLowLeafArea={seedlingVisible && seedlingLowLeafArea}
            soilState={soilState}
            boronApplications={boronApplications}
            program={programSnapshot.program}
            cropLine={
              buildFoliarPrintCultivo(
                t,
                cropKey,
                program.benchmarks,
                lang,
              ).line
            }
          />
          <div className="space-y-4 screen-results">
          <div className="panel p-4 sm:p-5">
            <h2 className="display text-xl">{t("foliar.result.program")}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={`chip ${
                  program.method === "root_drench" ? "chip-ok" : "chip-warn"
                }`}
              >
                {localizeFoliarLine(t, program.methodBadge)}
              </span>
              <span className="chip capitalize">
                {program.kind === "maintenance"
                  ? t("foliar.result.maintenance")
                  : t("foliar.result.corrective")}
              </span>
              <span className="chip capitalize">
                {t("foliar.result.tier")} · {localizeTierLabel(t, program.tier)}
              </span>
            </div>
            <p className="mt-3 text-sm text-[var(--ink)]">
              {localizeProgramReason(t, program)}
            </p>
            <p className="mt-2 text-sm text-[var(--ink)]">
              {localizeFoliarLine(t, program.methodReason)}
            </p>
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              {interpolate(t("foliar.result.cropAt"), {
                crop: localizeCropLabel(t, program.cropLabel),
                brix: String(program.brix),
                poor: String(program.benchmarks.poor),
                average: String(program.benchmarks.average),
                good: String(program.benchmarks.good),
                excellent: String(program.benchmarks.excellent),
              })}
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              {localizeFoliarLine(t, program.coverage)}
            </p>
            <p className="mt-2 text-sm text-[var(--ink)]">
              {localizeFoliarLine(t, program.frequency)}
            </p>
          </div>

          <div className="print-screen-only">
            <button
              type="button"
              className="btn btn-primary w-full sm:w-auto"
              onClick={printProgram}
            >
              {t("foliar.result.print")}
            </button>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              {t("foliar.result.printTip")}
            </p>
          </div>

          <div className="grid items-stretch gap-4 sm:grid-cols-2">
            <section className="panel flex h-full flex-col p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">{t("foliar.result.recipe")}</h2>
              <p className="mb-2 text-sm text-[var(--ink)]">
                {localizeFoliarLine(t, MIX_APPLY_SHARED_RECIPE_LINE)}
              </p>
              <p className="mb-3 text-xs text-[var(--ink-muted)]">
                {t("foliar.result.nonChlorinated")}{" "}
                {mode === "homemade_diy"
                  ? t("foliar.result.diyInputs")
                  : t("foliar.result.commercialInputs")}
              </p>
              <ul className="space-y-2 text-sm text-[var(--ink-muted)]">
                {program.recipe.map((entry, index) => (
                  <li key={`${entry.id}-${index}`}>
                    <strong className="text-[var(--ink)]">
                      {localizeFoliarLine(t, entry.label)}
                    </strong>
                    {" — "}
                    {localizeFoliarAmount(entry.amount, lang)}
                    {entry.notes.length > 0 && (
                      <span className="mt-0.5 block text-xs">
                        {entry.notes
                          .map((note) => localizeFoliarLine(t, note))
                          .join(" ")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel flex h-full flex-col p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">{t("foliar.result.mixApply")}</h2>
              <p className="mb-3 text-sm text-[var(--ink)]">
                {program.methodBadge === "FOLIAR SPRAY"
                  ? t("foliar.result.mixFoliar")
                  : t("foliar.result.mixDrench")}
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
                {mixApply.always.map((line, index) => (
                  <li key={`always-${index}-${line}`}>
                    {localizeFoliarLine(t, line)}
                  </li>
                ))}
                {mixApply.methodSteps.map((line, index) => (
                  <li key={`method-${index}-${line}`}>
                    {localizeFoliarLine(t, line)}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {program.tankOrder.length > 0 && (
            <div className="panel p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">{t("foliar.result.tankOrder")}</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
                {[...new Set(program.tankOrder)].map((line, index) => (
                  <li key={`tank-${index}-${line}`}>
                    {localizeFoliarLine(t, line)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {program.blocked.length > 0 && (
            <div className="panel p-4 sm:p-5">
              <h2 className="display mb-2 text-xl">{t("foliar.result.blocked")}</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
                {[...new Set(program.blocked)].map((line, index) => (
                  <li key={`blocked-${index}-${line}`}>
                    {localizeFoliarLine(t, line)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">{t("foliar.result.warnings")}</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {[...new Set(program.warnings)].map((line, index) => (
                <li key={`warn-${index}-${line}`}>
                  {localizeFoliarLine(t, line)}
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-2 text-xl">{t("foliar.result.notes")}</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--ink-muted)]">
              {[...new Set(program.notes)].map((line, index) => (
                <li key={`note-${index}-${line}`}>
                  {localizeFoliarLine(t, line)}
                </li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
