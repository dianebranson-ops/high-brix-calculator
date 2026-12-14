import {
  mixApplyBasics,
  type FoliarGrowthStage,
  type FoliarInputMode,
  type FoliarProgramResult,
  type FoliarSoilState,
} from "@/lib/foliarProgram";

const GROWTH_STAGE_LABEL: Record<FoliarGrowthStage, string> = {
  vegetative: "Vegetative",
  pre_bloom: "Pre-bloom",
  fruiting_ripening: "Fruiting / ripening",
};

const SOIL_STATE_LABEL: Record<FoliarSoilState, string> = {
  unknown: "Unknown",
  balanced: "Balanced",
  acidic: "Acidic",
  alkaline: "Alkaline",
};

const INPUT_MODE_LABEL: Record<FoliarInputMode, string> = {
  generic_commercial: "Ready-made",
  homemade_diy: "Homemade DIY",
};

const TIER_LABEL: Record<FoliarProgramResult["tier"], string> = {
  poor: "Poor",
  average: "Average",
  good: "Good",
  excellent: "Excellent",
};

function programTypeLabel(kind: FoliarProgramResult["kind"]): string {
  return kind === "maintenance"
    ? "Maintenance Biological Drench"
    : "Corrective Program";
}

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
  const mixApply = mixApplyBasics(program.method);

  return (
    <article className="print-report" aria-hidden="true">
      <header className="print-report-header">
        <p className="print-report-kicker">High Brix Calc</p>
        <h1>Foliar &amp; drench program</h1>
        <dl className="print-report-meta">
          <div>
            <dt>Date generated</dt>
            <dd>{generatedAt || "—"}</dd>
          </div>
          <div>
            <dt>Input mode</dt>
            <dd>{INPUT_MODE_LABEL[mode]}</dd>
          </div>
          <div>
            <dt>Growth stage</dt>
            <dd>{GROWTH_STAGE_LABEL[growthStage]}</dd>
          </div>
          {seedlingLowLeafArea ? (
            <div>
              <dt>Seedling / low leaf area</dt>
              <dd>Checked</dd>
            </div>
          ) : null}
          <div>
            <dt>Crop</dt>
            <dd>
              {program.cropLabel} (Poor {program.benchmarks.poor} / Avg{" "}
              {program.benchmarks.average} / Good {program.benchmarks.good} /
              Exc {program.benchmarks.excellent})
            </dd>
          </div>
          <div>
            <dt>Brix reading</dt>
            <dd>{program.brix} °Brix</dd>
          </div>
          <div>
            <dt>Soil state</dt>
            <dd>{SOIL_STATE_LABEL[soilState]}</dd>
          </div>
          <div>
            <dt>Boron applications this season</dt>
            <dd>{boronApplications}</dd>
          </div>
        </dl>
      </header>

      <section className="print-block">
        <h2>Program</h2>
        <p>Program type: {programTypeLabel(program.kind)}</p>
        <p>Tier: {TIER_LABEL[program.tier]}</p>
        <p>{program.programReason}</p>
        <p>{program.methodReason}</p>
        <p>{program.frequency}</p>
      </section>

      <section className="print-block print-recipe">
        <h2>Recipe per 1 gallon</h2>
        <p>
          Non-chlorinated water.{" "}
          {mode === "homemade_diy"
            ? "Homemade DIY inputs."
            : "Ready-made inputs."}
        </p>
        <ul className="print-alerts">
          {program.recipe.map((entry, index) => {
            const subnotes = entry.notes
              .map((note) => printRecipeSubnote(note, entry.amount))
              .filter((note): note is string => note !== null);
            return (
              <li key={`${entry.id}-${index}`}>
                {entry.label} — {entry.amount}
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
        <h2>How to mix &amp; apply</h2>
        <p>
          {program.methodBadge === "FOLIAR SPRAY"
            ? "Foliar spray delivery for this program."
            : "Root drench delivery for this program."}
        </p>
        <ul className="print-alerts">
          {mixApply.always.map((line, index) => (
            <li key={`always-${index}-${line}`}>{line}</li>
          ))}
          {mixApply.methodSteps.map((line, index) => (
            <li key={`method-${index}-${line}`}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="print-block print-warnings">
        <h2>Safety warnings</h2>
        <ul className="print-alerts">
          {[...new Set(program.warnings)].map((line, index) => (
            <li key={`warn-${index}-${line}`}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="print-block">
        <h2>Notes</h2>
        <ul className="print-alerts">
          {[...new Set(program.notes)].map((line, index) => (
            <li key={`note-${index}-${line}`}>{line}</li>
          ))}
        </ul>
      </section>

      <footer className="print-report-footer">
        Generated by High Brix Calc — high-brix-calc-cb7d.apps.grok.bot/foliar
      </footer>
    </article>
  );
}
