"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { interpolate } from "@/lib/i18n/translations";
import {
  displayTargetPToK,
  type PkReportingForm,
} from "@/lib/labAdapter";
import {
  CA_MIN,
  fromLbsPerAcre,
  type ExtractionMethod,
  type InputUnit,
  type OutputUnit,
  type SoilBalanceResult,
  type SoilTestInput,
} from "@/lib/soilCalculator";
import { formatNo3ToNh4Ratio } from "@/lib/soilRatioDisplay";

type InputMode = "lab" | "diy";
type Translate = (key: string) => string;

const EXTRACTION_LABEL: Record<ExtractionMethod, string> = {
  morgan: "Morgan",
  lamotte: "LaMotte",
  mehlich3: "Mehlich-3",
  bray: "Bray",
  olsen: "Olsen",
};

function inputUnitLabel(unit: InputUnit): string {
  return unit === "ppm" ? "ppm" : "lbs/acre";
}

function sampleSource(
  mode: InputMode,
  extraction: ExtractionMethod,
  t: Translate,
): string {
  if (mode === "diy") return t("soil.print.diySource");
  return interpolate(t("soil.print.labSource"), {
    extraction: EXTRACTION_LABEL[extraction],
  });
}

function formatNumber(value: number): string {
  return String(value);
}

function formatErgs(value: number | null, t: Translate): string {
  return value === null ? t("soil.engine.ergs.notMeasured") : formatNumber(value);
}

function formatAmount(value: number): string {
  return value.toFixed(1);
}

function formatUnitAmount(
  amount: string,
  unit: OutputUnit,
  t: Translate,
): string {
  switch (unit) {
    case "lbs_per_1000_sqft":
      return interpolate(t("soil.print.amountGarden"), { amount });
    case "kg_per_ha":
      return interpolate(t("soil.print.amountKgHa"), { amount });
    case "kg_per_100_m2":
      return interpolate(t("soil.print.amountKg100"), { amount });
    case "lbs_per_acre":
    default:
      return interpolate(t("soil.print.amountLbsAcre"), { amount });
  }
}

function formatPrintPrimary(
  lbsAcre: number,
  unit: OutputUnit,
  t: Translate,
): { primary: string; alternate: string } {
  const amount = formatAmount(fromLbsPerAcre(lbsAcre, unit));
  const acre = formatAmount(lbsAcre);
  const garden = formatAmount(fromLbsPerAcre(lbsAcre, "lbs_per_1000_sqft"));
  const kgHa = formatAmount(fromLbsPerAcre(lbsAcre, "kg_per_ha"));
  switch (unit) {
    case "lbs_per_1000_sqft":
      return {
        primary: formatUnitAmount(amount, "lbs_per_1000_sqft", t),
        alternate: formatUnitAmount(acre, "lbs_per_acre", t),
      };
    case "kg_per_ha":
      return {
        primary: formatUnitAmount(amount, "kg_per_ha", t),
        alternate: formatUnitAmount(acre, "lbs_per_acre", t),
      };
    case "kg_per_100_m2":
      return {
        primary: formatUnitAmount(amount, "kg_per_100_m2", t),
        alternate: formatUnitAmount(kgHa, "kg_per_ha", t),
      };
    case "lbs_per_acre":
    default:
      return {
        primary: formatUnitAmount(amount, "lbs_per_acre", t),
        alternate: formatUnitAmount(garden, "lbs_per_1000_sqft", t),
      };
  }
}

/**
 * Epsom-only remaining-balance copy. Cap text stays in lbs/1,000 sq ft;
 * amount pair follows recommendation units (imperial template or metric pair).
 */
export function formatEpsomRemainingBalance(
  followUpLbsPerAcre: number,
  outputUnit: OutputUnit,
  t: Translate,
  keyPrefix: "soil.result" | "soil.print" = "soil.result",
): string {
  if (outputUnit === "kg_per_ha" || outputUnit === "kg_per_100_m2") {
    const pair = formatPrintPrimary(followUpLbsPerAcre, outputUnit, t);
    return interpolate(t(`${keyPrefix}.epsomRemainingBalanceUnits`), {
      primary: pair.primary,
      alternate: pair.alternate,
    });
  }
  return interpolate(t(`${keyPrefix}.epsomRemainingBalance`), {
    lbsPerAcre: formatAmount(followUpLbsPerAcre),
    lbsPer1000SqFt: formatAmount(
      fromLbsPerAcre(followUpLbsPerAcre, "lbs_per_1000_sqft"),
    ),
  });
}

function recommendationUnitLabel(unit: OutputUnit, t: Translate): string {
  switch (unit) {
    case "lbs_per_1000_sqft":
      return t("soil.result.amendmentsUnitGarden");
    case "kg_per_ha":
      return t("soil.result.amendmentsUnitKgHa");
    case "kg_per_100_m2":
      return t("soil.result.amendmentsUnitKg100");
    case "lbs_per_acre":
    default:
      return t("soil.result.amendmentsUnitAcre");
  }
}

function ergsZoneDisplay(zone: string, t: Translate): string {
  switch (zone) {
    case "optimal":
      return t("soil.result.ergsOptimal");
    case "low_energy":
      return t("soil.result.ergsLowEnergy");
    case "elevated":
      return t("soil.result.ergsElevated");
    case "salt_toxicity":
      return t("soil.result.ergsSaltToxicity");
    case "not_measured":
      return t("soil.result.notMeasured");
    default:
      return zone.replace(/_/g, " ");
  }
}

export function SoilPrintReport({
  generatedAt,
  mode,
  input,
  result,
  pkReportingForm = "oxide",
  outputUnit = "lbs_per_1000_sqft",
}: {
  generatedAt: string;
  mode: InputMode;
  input: SoilTestInput;
  result: SoilBalanceResult;
  pkReportingForm?: PkReportingForm;
  outputUnit?: OutputUnit;
}) {
  const { t } = useLanguage();
  const displayForm: PkReportingForm =
    mode === "lab" ? pkReportingForm : "oxide";
  const printedTargetPToK = displayTargetPToK(input.cropType, displayForm);
  const nutrientUnit = inputUnitLabel(input.unit);
  const cropTypeLabel = interpolate(
    t(input.cropType === "forage" ? "soil.form.forage" : "soil.form.rowCrop"),
    { ratio: String(printedTargetPToK) },
  );
  const unitLabel = recommendationUnitLabel(outputUnit, t);

  const inputs: ReadonlyArray<readonly [string, string, string]> = [
    ["pH", formatNumber(input.pH), "pH"],
    [t("soil.form.calcium"), formatNumber(input.calcium), nutrientUnit],
    [t("soil.form.magnesium"), formatNumber(input.magnesium), nutrientUnit],
    [t("soil.print.phosphateP2o5"), formatNumber(input.phosphateP2o5), nutrientUnit],
    [t("soil.print.potashK2o"), formatNumber(input.potashK2o), nutrientUnit],
    [t("soil.print.nitrateNo3"), formatNumber(input.nitrateNo3), nutrientUnit],
    [t("soil.print.ammoniumNh4"), formatNumber(input.ammoniumNh4), nutrientUnit],
    [
      "ERGS",
      formatErgs(input.ergs, t),
      input.ergs === null ? "" : "µmhos",
    ],
  ];

  const converted: ReadonlyArray<readonly [string, number]> = [
    [t("soil.form.calcium"), result.valuesLbsPerAcre.calcium],
    [t("soil.form.magnesium"), result.valuesLbsPerAcre.magnesium],
    [t("soil.print.phosphateP2o5"), result.valuesLbsPerAcre.phosphateP2o5],
    [t("soil.print.potashK2o"), result.valuesLbsPerAcre.potashK2o],
    [t("soil.print.nitrateNo3"), result.valuesLbsPerAcre.nitrateNo3],
    [t("soil.print.ammoniumNh4"), result.valuesLbsPerAcre.ammoniumNh4],
  ];

  const targets: ReadonlyArray<readonly [string, string]> = [
    [
      t("soil.form.calcium"),
      interpolate(t("soil.print.lbsAcreSuffix"), {
        amount: formatNumber(result.targetsLbsPerAcre.calcium),
      }),
    ],
    [
      t("soil.form.magnesium"),
      result.valuesLbsPerAcre.calcium >= CA_MIN
        ? interpolate(t("soil.print.magnesiumDynamic"), {
            amount: formatNumber(result.targetsLbsPerAcre.magnesium),
          })
        : interpolate(t("soil.print.magnesiumFixedTarget"), {
            amount: formatNumber(result.targetsLbsPerAcre.magnesium),
          }),
    ],
    [
      t("soil.print.phosphateP2o5"),
      interpolate(t("soil.print.lbsAcreSuffix"), {
        amount: formatNumber(result.targetsLbsPerAcre.phosphateP2o5),
      }),
    ],
    [
      t("soil.print.potashK2o"),
      interpolate(t("soil.print.lbsAcreSuffix"), {
        amount: formatNumber(result.targetsLbsPerAcre.potashK2o),
      }),
    ],
    [
      t("soil.print.nitrateNo3"),
      interpolate(t("soil.print.lbsAcreSuffix"), {
        amount: formatNumber(result.targetsLbsPerAcre.nitrateNo3),
      }),
    ],
    [
      t("soil.print.ammoniumNh4"),
      interpolate(t("soil.print.lbsAcreSuffix"), {
        amount: formatNumber(result.targetsLbsPerAcre.ammoniumNh4),
      }),
    ],
    ["pH", formatNumber(result.targetsLbsPerAcre.pH)],
  ];

  const deficits: ReadonlyArray<readonly [string, number]> = [
    [t("soil.form.calcium"), result.deficitsLbsPerAcre.calcium],
    [t("soil.form.magnesium"), result.deficitsLbsPerAcre.magnesium],
    [t("soil.print.phosphateP2o5"), result.deficitsLbsPerAcre.phosphateP2o5],
    [t("soil.print.potashK2o"), result.deficitsLbsPerAcre.potashK2o],
    [t("soil.print.nitrateNo3"), result.deficitsLbsPerAcre.nitrateNo3],
    [t("soil.print.ammoniumNh4"), result.deficitsLbsPerAcre.ammoniumNh4],
  ];

  return (
    <article className="print-report" aria-hidden="true">
      <header className="print-report-header">
        <p className="print-report-kicker">High Brix Calc</p>
        <h1>{t("soil.print.title")}</h1>
        <dl className="print-report-meta">
          <div>
            <dt>{t("soil.print.dateGenerated")}</dt>
            <dd>{generatedAt || "—"}</dd>
          </div>
          <div>
            <dt>{t("soil.print.sampleSource")}</dt>
            <dd>{sampleSource(mode, input.extraction, t)}</dd>
          </div>
          <div>
            <dt>{t("soil.print.cropType")}</dt>
            <dd>{cropTypeLabel}</dd>
          </div>
          <div>
            <dt>{t("soil.print.extractionMethod")}</dt>
            <dd>{EXTRACTION_LABEL[input.extraction]}</dd>
          </div>
          <div>
            <dt>{t("soil.print.inputUnits")}</dt>
            <dd>{nutrientUnit}</dd>
          </div>
        </dl>
      </header>

      <section className="print-block">
        <h2>{t("soil.print.submittedInputs")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("soil.print.parameter")}</th>
              <th>{t("soil.print.value")}</th>
              <th>{t("soil.print.unit")}</th>
            </tr>
          </thead>
          <tbody>
            {inputs.map(([label, value, unit]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{value}</td>
                <td>{unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>{t("soil.print.energyRatios")}</h2>
        <p>
          {result.ergsZone === "not_measured"
            ? result.ergsMessage
            : interpolate(t("soil.print.ergsZoneLine"), {
                zone: ergsZoneDisplay(result.ergsZone, t),
                message: result.ergsMessage,
              })}
        </p>
        <table>
          <tbody>
            <tr>
              <th>Ca:Mg</th>
              <td>{result.ratios.caToMg ?? "—"}:1</td>
            </tr>
            <tr>
              <th>P:K</th>
              <td>{result.ratios.pToK ?? "—"}:1</td>
            </tr>
            <tr>
              <th>{t("soil.result.targetPk")}</th>
              <td>{printedTargetPToK}:1</td>
            </tr>
            <tr>
              <th>{t("soil.result.no3Nh4")}</th>
              <td>
                {formatNo3ToNh4Ratio(
                  result.valuesLbsPerAcre.nitrateNo3,
                  result.valuesLbsPerAcre.ammoniumNh4,
                )}{" "}
                ({t("soil.result.targetNo3Nh4")})
              </td>
            </tr>
            <tr>
              <th>{t("soil.result.dolomiticLime")}</th>
              <td>
                {result.dolomiticLimeAllowed
                  ? result.amendments.some((a) => a.productId === "epsomSalts")
                    ? t("soil.result.allowedEpsomPreferred")
                    : t("soil.result.allowed")
                  : t("soil.result.forbidden")}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>{t("soil.print.convertedValues")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("soil.print.parameter")}</th>
              <th>{t("soil.print.value")}</th>
            </tr>
          </thead>
          <tbody>
            {converted.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>
                  {interpolate(t("soil.print.lbsAcreSuffix"), {
                    amount: formatNumber(value),
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>{t("soil.print.targets")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("soil.print.parameter")}</th>
              <th>{t("soil.print.target")}</th>
            </tr>
          </thead>
          <tbody>
            {targets.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>{t("soil.print.deficits")}</h2>
        <table>
          <thead>
            <tr>
              <th>{t("soil.print.parameter")}</th>
              <th>{t("soil.print.deficit")}</th>
            </tr>
          </thead>
          <tbody>
            {deficits.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>
                  {interpolate(t("soil.print.lbsAcreSuffix"), {
                    amount: formatNumber(value),
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>
          {interpolate(t("soil.print.amendments"), { unit: unitLabel })}
        </h2>
        {result.amendments.length === 0 ? (
          <p>{t("soil.print.noAmendments")}</p>
        ) : (
          <>
            {result.amendments.map((amendment) => {
              const lbsAcre = amendment.thisSeasonLbsPerAcre;
              const followAcre = amendment.followUpLbsPerAcre;
              const season = formatPrintPrimary(lbsAcre, outputUnit, t);
              const isEpsom = amendment.productId === "epsomSalts";
              const follow =
                followAcre > 0 && !isEpsom
                  ? formatPrintPrimary(followAcre, outputUnit, t)
                  : null;
              const epsomRemaining =
                followAcre > 0 && isEpsom
                  ? formatEpsomRemainingBalance(
                      followAcre,
                      outputUnit,
                      t,
                      "soil.print",
                    )
                  : null;
              return (
                <article key={amendment.productId} className="print-amendment">
                  <h3>{amendment.product}</h3>
                  <p>
                    {interpolate(t("soil.print.apply"), {
                      primary: season.primary,
                      alternate: season.alternate,
                    })}
                  </p>
                  {follow ? (
                    <p>
                      {interpolate(t("soil.print.followUpApply"), {
                        primary: follow.primary,
                        alternate: follow.alternate,
                      })}
                    </p>
                  ) : null}
                  {epsomRemaining ? <p>{epsomRemaining}</p> : null}
                  <p>{amendment.reason}</p>
                </article>
              );
            })}
            <p className="print-foliar-hint">{t("soil.result.seeFoliarDrench")}</p>
          </>
        )}
      </section>

      {result.traceDeferredMessage ? (
        <section className="print-block">
          <h2>{t("soil.result.traceAmendments")}</h2>
          <p>{result.traceDeferredMessage}</p>
        </section>
      ) : (result.traceAmendments && result.traceAmendments.length > 0) ||
        (result.traceNotes && result.traceNotes.length > 0) ? (
        <section className="print-block">
          <h2>{t("soil.result.traceAmendments")}</h2>
          {result.traceNotes?.map((note) => (
            <p key={note}>{note}</p>
          ))}
          {result.traceAmendments?.map((amendment) => (
            <article key={amendment.mineral} className="print-amendment">
              <h3>{amendment.product}</h3>
              <p>{amendment.instruction}</p>
            </article>
          ))}
        </section>
      ) : null}

      <section className="print-block">
        <h2>{t("soil.result.alerts")}</h2>
        <ol className="print-alerts">
          {result.warnings.map((warning) => (
            <li key={warning.code + warning.message.slice(0, 24)}>
              {t(`soil.severity.${warning.severity}`)}: {warning.message}
            </li>
          ))}
        </ol>
      </section>

      <footer className="print-report-footer">
        Generated by High Brix Calc — high-brix-calc-cb7d.apps.grok.bot/soil
      </footer>
    </article>
  );
}
