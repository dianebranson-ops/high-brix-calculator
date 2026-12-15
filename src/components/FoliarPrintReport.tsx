"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { interpolate } from "@/lib/i18n/translations";
import { localizeCropLabel } from "@/lib/i18n/cropNames";
import {
  localizeFoliarAmount,
  localizeFoliarLine,
  localizeProgramReason,
  localizeTierLabel,
} from "@/lib/i18n/foliarScreen";
import {
  mixApplyBasics,
  type FoliarGrowthStage,
  type FoliarInputMode,
  type FoliarProgramResult,
  type FoliarSoilState,
} from "@/lib/foliarProgram";

const GROWTH_STAGE_KEY: Record<FoliarGrowthStage, string> = {
  vegetative: "foliar.form.vegetative",
  pre_bloom: "foliar.form.transition",
  fruiting_ripening: "foliar.form.fruiting",
};

const SOIL_STATE_KEY: Record<FoliarSoilState, string> = {
  unknown: "foliar.form.unknown",
  balanced: "foliar.form.balanced",
  acidic: "foliar.form.acidic",
  alkaline: "foliar.form.alkaline",
};

const INPUT_MODE_KEY: Record<FoliarInputMode, string> = {
  generic_commercial: "foliar.form.commercial",
  homemade_diy: "foliar.form.homemade",
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Print-only. Keep the amount on the recipe line; drop a repeated dose from the sub-note. */
function printRecipeSubnote(note: string, amount: string): string | null {
  const dose = amount.trim();
  if (dose === "" || !note.includes(dose)) {
    const trimmed = note.trim();
    return trimmed === "" ? null : trimmed;
  }
  const withoutDose = note
    .replace(new RegExp(escapeRegExp(dose), "g"), "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .trim();
  return withoutDose === "" ? null : withoutDose;
}

export function FoliarPrintReport({
  generatedAt,
  mode,
  growthStage,
  seedlingLowLeafArea,
  soilState,
  boronApplications,
  program,
}: {
  generatedAt: string;
  mode: FoliarInputMode;
  growthStage: FoliarGrowthStage;
  seedlingLowLeafArea: boolean;
  soilState: FoliarSoilState;
  boronApplications: string;
  program: FoliarProgramResult;
}) {
  const { lang, t } = useLanguage();
  const mixApply = mixApplyBasics(program.method);
  const programTypeKey =
    program.kind === "maintenance"
      ? "foliar.print.maintenance"
      : "foliar.print.corrective";

  return (
    <article className="print-report" aria-hidden="true">
      <header className="print-report-header">
        <p className="print-report-kicker">High Brix Calc</p>
        <h1>{t("foliar.print.title")}</h1>
        <dl className="print-report-meta">
          <div>
            <dt>{t("foliar.print.dateGenerated")}</dt>
            <dd>{generatedAt}</dd>
          </div>
          <div>
            <dt>{t("foliar.form.inputMode")}</dt>
            <dd>{t(INPUT_MODE_KEY[mode])}</dd>
          </div>
          <div>
            <dt>{t("foliar.form.growthStage")}</dt>
            <dd>{t(GROWTH_STAGE_KEY[growthStage])}</dd>
          </div>
          {seedlingLowLeafArea ? (
            <div>
              <dt>{t("foliar.form.seedling")}</dt>
              <dd>{t("foliar.print.seedlingChecked")}</dd>
            </div>
          ) : null}
          <div>
            <dt>{t("foliar.form.crop")}</dt>
            <dd>
              {localizeCropLabel(t, program.cropLabel)}{" "}
              {interpolate(t("foliar.print.cropBenchmarks"), {
                poor: String(program.benchmarks.poor),
                average: String(program.benchmarks.average),
                good: String(program.benchmarks.good),
                excellent: String(program.benchmarks.excellent),
              })}
            </dd>
          </div>
          <div>
            <dt>{t("foliar.print.brixReading")}</dt>
            <dd>{program.brix} °Brix</dd>
          </div>
          <div>
            <dt>{t("foliar.form.soilState")}</dt>
            <dd>{t(SOIL_STATE_KEY[soilState])}</dd>
          </div>
          <div>
            <dt>{t("foliar.form.boron")}</dt>
            <dd>{boronApplications}</dd>
          </div>
        </dl>
      </header>

      <section className="print-block">
        <h2>{t("foliar.result.program")}</h2>
        <p>
          {t("foliar.print.programType")}: {t(programTypeKey)}
        </p>
        <p>
          {t("foliar.result.tier")}: {localizeTierLabel(t, program.tier)}
        </p>
        <p>{localizeProgramReason(t, program)}</p>
        <p>{localizeFoliarLine(t, program.methodReason)}</p>
        <p>{localizeFoliarLine(t, program.frequency)}</p>
      </section>

      <section className="print-block print-recipe">
        <h2>{t("foliar.result.recipe")}</h2>
        <p>
          {t("foliar.result.nonChlorinated")}{" "}
          {mode === "homemade_diy"
            ? t("foliar.result.diyInputs")
            : t("foliar.result.commercialInputs")}
        </p>
        <ul className="print-alerts">
          {program.recipe.map((entry, index) => {
            const amount = localizeFoliarAmount(entry.amount, lang);
            const subnotes = entry.notes
              .map((note) => localizeFoliarLine(t, note))
              .map((note) => printRecipeSubnote(note, amount))
              .filter((note): note is string => note !== null);
            return (
              <li key={`${entry.id}-${index}`}>
                {localizeFoliarLine(t, entry.label)} — {amount}
                {subnotes.map((note, noteIndex) => (
                  <p
                    key={`${entry.id}-${index}-note-${noteIndex}`}
                    className="print-recipe-note"
                  >
                    {note}
                  </p>
                ))}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="print-block print-mixing">
        <h2>{t("foliar.result.mixApply")}</h2>
        <p>
          {program.methodBadge === "FOLIAR SPRAY"
            ? t("foliar.result.mixFoliar")
            : t("foliar.result.mixDrench")}
        </p>
        <ul className="print-alerts">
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

      <section className="print-block print-warnings">
        <h2>{t("foliar.result.warnings")}</h2>
        <ul className="print-alerts">
          {[...new Set(program.warnings)].map((line, index) => (
            <li key={`warn-${index}-${line}`}>
              {localizeFoliarLine(t, line)}
            </li>
          ))}
        </ul>
      </section>

      <section className="print-block">
        <h2>{t("foliar.result.notes")}</h2>
        <ul className="print-alerts">
          {[...new Set(program.notes)].map((line, index) => (
            <li key={`note-${index}-${line}`}>
              {localizeFoliarLine(t, line)}
            </li>
          ))}
        </ul>
      </section>

      <footer className="print-report-footer">
        Generated by High Brix Calc — high-brix-calc-cb7d.apps.grok.bot/foliar
      </footer>
    </article>
  );
}
