import {
  cropTypePkLabel,
  displayTargetPToK,
  type PkReportingForm,
} from "@/lib/labAdapter";
import {
  fromLbsPerAcre,
  outputUnitLabel,
  type ExtractionMethod,
  type InputUnit,
  type OutputUnit,
  type SoilBalanceResult,
  type SoilTestInput,
} from "@/lib/soilCalculator";

type InputMode = "lab" | "diy";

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

function sampleSource(mode: InputMode, extraction: ExtractionMethod): string {
  if (mode === "diy") return "LaMotte DIY kit";
  return `Lab — ${EXTRACTION_LABEL[extraction]}`;
}

function formatNumber(value: number): string {
  return String(value);
}

function formatErgs(value: number | null): string {
  return value === null ? "Not Measured" : formatNumber(value);
}

function formatAmount(value: number): string {
  return value.toFixed(1);
}

function formatPrintPrimary(
  lbsAcre: number,
  unit: OutputUnit,
): { primary: string; alternate: string } {
  const amount = formatAmount(fromLbsPerAcre(lbsAcre, unit));
  const acre = formatAmount(lbsAcre);
  const garden = formatAmount(fromLbsPerAcre(lbsAcre, "lbs_per_1000_sqft"));
  const kgHa = formatAmount(fromLbsPerAcre(lbsAcre, "kg_per_ha"));
  switch (unit) {
    case "lbs_per_1000_sqft":
      return {
        primary: `${amount} lbs/1,000 sq ft`,
        alternate: `${acre} lbs/acre`,
      };
    case "kg_per_ha":
      return {
        primary: `${amount} kg/ha`,
        alternate: `${acre} lbs/acre`,
      };
    case "kg_per_100_m2":
      return {
        primary: `${amount} kg/100 m²`,
        alternate: `${kgHa} kg/ha`,
      };
    case "lbs_per_acre":
    default:
      return {
        primary: `${amount} lbs/acre`,
        alternate: `${garden} lbs/1,000 sq ft`,
      };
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
  const displayForm: PkReportingForm =
    mode === "lab" ? pkReportingForm : "oxide";
  const printedTargetPToK = displayTargetPToK(input.cropType, displayForm);
  const nutrientUnit = inputUnitLabel(input.unit);
  const inputs: ReadonlyArray<readonly [string, string, string]> = [
    ["pH", formatNumber(input.pH), "pH"],
    ["Calcium", formatNumber(input.calcium), nutrientUnit],
    ["Magnesium", formatNumber(input.magnesium), nutrientUnit],
    ["Phosphate P2O5", formatNumber(input.phosphateP2o5), nutrientUnit],
    ["Potash K2O", formatNumber(input.potashK2o), nutrientUnit],
    ["Nitrate NO3", formatNumber(input.nitrateNo3), nutrientUnit],
    ["Ammonium NH4", formatNumber(input.ammoniumNh4), nutrientUnit],
    [
      "ERGS",
      formatErgs(input.ergs),
      input.ergs === null ? "" : "µmhos",
    ],
  ];

  const converted: ReadonlyArray<readonly [string, number]> = [
    ["Calcium", result.valuesLbsPerAcre.calcium],
    ["Magnesium", result.valuesLbsPerAcre.magnesium],
    ["Phosphate P2O5", result.valuesLbsPerAcre.phosphateP2o5],
    ["Potash K2O", result.valuesLbsPerAcre.potashK2o],
    ["Nitrate NO3", result.valuesLbsPerAcre.nitrateNo3],
    ["Ammonium NH4", result.valuesLbsPerAcre.ammoniumNh4],
  ];

  const targets: ReadonlyArray<readonly [string, string]> = [
    ["Calcium", `${formatNumber(result.targetsLbsPerAcre.calcium)} lbs/acre`],
    [
      "Magnesium",
      `${formatNumber(result.targetsLbsPerAcre.magnesiumMin)}–${formatNumber(result.targetsLbsPerAcre.magnesiumMax)} lbs/acre`,
    ],
    [
      "Phosphate P2O5",
      `${formatNumber(result.targetsLbsPerAcre.phosphateP2o5)} lbs/acre`,
    ],
    ["Potash K2O", `${formatNumber(result.targetsLbsPerAcre.potashK2o)} lbs/acre`],
    [
      "Nitrate NO3",
      `${formatNumber(result.targetsLbsPerAcre.nitrateNo3)} lbs/acre`,
    ],
    [
      "Ammonium NH4",
      `${formatNumber(result.targetsLbsPerAcre.ammoniumNh4)} lbs/acre`,
    ],
    ["pH", formatNumber(result.targetsLbsPerAcre.pH)],
  ];

  const deficits: ReadonlyArray<readonly [string, number]> = [
    ["Calcium", result.deficitsLbsPerAcre.calcium],
    ["Phosphate P2O5", result.deficitsLbsPerAcre.phosphateP2o5],
    ["Potash K2O", result.deficitsLbsPerAcre.potashK2o],
    ["Nitrate NO3", result.deficitsLbsPerAcre.nitrateNo3],
    ["Ammonium NH4", result.deficitsLbsPerAcre.ammoniumNh4],
  ];

  return (
    <article className="print-report" aria-hidden="true">
      <header className="print-report-header">
        <p className="print-report-kicker">High Brix Calc</p>
        <h1>Soil balancing report</h1>
        <dl className="print-report-meta">
          <div>
            <dt>Date generated</dt>
            <dd>{generatedAt || "—"}</dd>
          </div>
          <div>
            <dt>Sample source</dt>
            <dd>{sampleSource(mode, input.extraction)}</dd>
          </div>
          <div>
            <dt>Crop type</dt>
            <dd>{cropTypePkLabel(input.cropType, displayForm)}</dd>
          </div>
          <div>
            <dt>Extraction method</dt>
            <dd>{EXTRACTION_LABEL[input.extraction]}</dd>
          </div>
          <div>
            <dt>Input units</dt>
            <dd>{nutrientUnit}</dd>
          </div>
        </dl>
      </header>

      <section className="print-block">
        <h2>Submitted inputs</h2>
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Value</th>
              <th>Unit</th>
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
        <h2>Energy and ratios</h2>
        <p>
          {result.ergsZone === "not_measured"
            ? result.ergsMessage
            : `ERGS zone: ${result.ergsZone.replace(/_/g, " ")}. ${result.ergsMessage}`}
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
              <th>Target P:K</th>
              <td>{printedTargetPToK}:1</td>
            </tr>
            <tr>
              <th>Dolomitic lime</th>
              <td>{result.dolomiticLimeAllowed ? "Allowed" : "Forbidden"}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>Converted values (lbs/acre)</h2>
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {converted.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{formatNumber(value)} lbs/acre</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>Targets</h2>
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Target</th>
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
        <h2>Deficits (lbs/acre)</h2>
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Deficit</th>
            </tr>
          </thead>
          <tbody>
            {deficits.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>{formatNumber(value)} lbs/acre</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="print-block">
        <h2>Amendments ({outputUnitLabel(outputUnit)})</h2>
        {result.amendments.length === 0 ? (
          <p>No mineral amendments recommended for this reading.</p>
        ) : (
          result.amendments.map((amendment) => {
            const lbsAcre = amendment.thisSeasonLbsPerAcre;
            const followAcre = amendment.followUpLbsPerAcre;
            const season = formatPrintPrimary(lbsAcre, outputUnit);
            const follow =
              followAcre > 0
                ? formatPrintPrimary(followAcre, outputUnit)
                : null;
            return (
              <article key={amendment.product} className="print-amendment">
                <h3>{amendment.product}</h3>
                <p>
                  Apply {season.primary} ({season.alternate}).
                </p>
                {follow ? (
                  <p>
                    Follow-up: Apply {follow.primary} ({follow.alternate}).
                  </p>
                ) : null}
                <p>{amendment.reason}</p>
              </article>
            );
          })
        )}
      </section>

      {result.traceDeferredMessage ? (
        <section className="print-block">
          <h2>Trace Amendments</h2>
          <p>{result.traceDeferredMessage}</p>
        </section>
      ) : (result.traceAmendments && result.traceAmendments.length > 0) ||
        (result.traceNotes && result.traceNotes.length > 0) ? (
        <section className="print-block">
          <h2>Trace Amendments</h2>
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
        <h2>Alerts</h2>
        <ol className="print-alerts">
          {result.warnings.map((warning) => (
            <li key={warning.code + warning.message.slice(0, 24)}>
              {warning.severity}: {warning.message}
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
