"use client";

import { useMemo, useState } from "react";
import {
  calculateSoilBalance,
  convertAmendmentWeights,
  type CropType,
  type ExtractionMethod,
  type InputUnit,
  type OutputUnit,
} from "@/lib/soilCalculator";

const empty = {
  pH: "6.2",
  calcium: "",
  magnesium: "",
  phosphateP2o5: "",
  potashK2o: "",
  nitrateNo3: "40",
  ammoniumNh4: "40",
  ergs: "400",
};

function num(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function SoilBalancer() {
  const [extraction, setExtraction] = useState<ExtractionMethod>("morgan");
  const [unit, setUnit] = useState<InputUnit>("lbs_per_acre");
  const [outputUnit, setOutputUnit] = useState<OutputUnit>("lbs_per_acre");
  const [cropType, setCropType] = useState<CropType>("row_crop");
  const [fields, setFields] = useState(empty);
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => {
    if (!submitted) return null;
    return calculateSoilBalance({
      extraction,
      unit,
      cropType,
      pH: num(fields.pH),
      calcium: num(fields.calcium),
      magnesium: num(fields.magnesium),
      phosphateP2o5: num(fields.phosphateP2o5),
      potashK2o: num(fields.potashK2o),
      nitrateNo3: num(fields.nitrateNo3),
      ammoniumNh4: num(fields.ammoniumNh4),
      ergs: num(fields.ergs),
    });
  }, [submitted, extraction, unit, cropType, fields]);

  const amendments = result
    ? convertAmendmentWeights(result.amendments, outputUnit)
    : [];

  const unitLabel =
    outputUnit === "lbs_per_acre" ? "lbs/acre" : "lbs/1,000 sq ft";

  return (
    <div className="space-y-5">
      <form
        className="panel space-y-4 p-4 sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="label">Extraction</span>
            <select
              className="field"
              value={extraction}
              onChange={(e) =>
                setExtraction(e.target.value as ExtractionMethod)
              }
            >
              <option value="morgan">Morgan (Lab)</option>
              <option value="lamotte">LaMotte (DIY)</option>
              <option value="mehlich3">Mehlich-3 (not supported)</option>
              <option value="bray">Bray (not supported)</option>
              <option value="olsen">Olsen (not supported)</option>
            </select>
          </label>
          <label>
            <span className="label">Crop type</span>
            <select
              className="field"
              value={cropType}
              onChange={(e) => setCropType(e.target.value as CropType)}
            >
              <option value="row_crop">Row crops / veg / fruit (2:1 P:K)</option>
              <option value="forage">Forage / pasture / hay (4:1 P:K)</option>
            </select>
          </label>
          <label>
            <span className="label">Input units</span>
            <select
              className="field"
              value={unit}
              onChange={(e) => setUnit(e.target.value as InputUnit)}
            >
              <option value="lbs_per_acre">lbs/acre</option>
              <option value="ppm">ppm (×2 → lbs/acre)</option>
            </select>
          </label>
          <label>
            <span className="label">Recommendation units</span>
            <select
              className="field"
              value={outputUnit}
              onChange={(e) => setOutputUnit(e.target.value as OutputUnit)}
            >
              <option value="lbs_per_acre">lbs/acre</option>
              <option value="lbs_per_1000_sqft">lbs/1,000 sq ft</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(
            [
              ["pH", "pH"],
              ["calcium", "Calcium"],
              ["magnesium", "Magnesium"],
              ["phosphateP2o5", "Phosphate P₂O₅"],
              ["potashK2o", "Potash K₂O"],
              ["nitrateNo3", "Nitrate NO₃"],
              ["ammoniumNh4", "Ammonium NH₄"],
              ["ergs", "ERGS (µmhos)"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className={key === "ergs" ? "col-span-2 sm:col-span-1" : ""}>
              <span className="label">{label}</span>
              <input
                className="field"
                inputMode="decimal"
                value={fields[key]}
                onChange={(e) =>
                  setFields((prev) => ({ ...prev, [key]: e.target.value }))
                }
                required={key === "calcium" || key === "phosphateP2o5"}
                placeholder="0"
              />
            </label>
          ))}
        </div>

        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          Balance soil
        </button>
      </form>

      {result && (
        <div className="space-y-4 fade-up">
          {!result.extractionSupported && (
            <div className="rounded-xl border border-[var(--alert)] bg-[rgba(224,122,95,0.15)] p-4 text-sm">
              <strong>Extraction warning:</strong> Reams targets are calibrated
              for Morgan/LaMotte only. Mehlich-3, Bray, and Olsen results will
              mislead amendment rates.
            </div>
          )}

          <div className="panel p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="display text-xl">Energy & ratios</h2>
              <span
                className={`chip ${
                  result.ergsZone === "optimal"
                    ? "chip-ok"
                    : result.ergsZone === "salt_toxicity"
                      ? "chip-alert"
                      : "chip-warn"
                }`}
              >
                ERGS · {result.ergsZone.replace(/_/g, " ")}
              </span>
            </div>
            <p className="text-sm text-[var(--ink-muted)]">{result.ergsMessage}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-[var(--ink-muted)]">Ca:Mg</dt>
                <dd className="text-lg font-semibold">
                  {result.ratios.caToMg ?? "—"}:1
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">P:K</dt>
                <dd className="text-lg font-semibold">
                  {result.ratios.pToK ?? "—"}:1
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">Target P:K</dt>
                <dd className="text-lg font-semibold">
                  {result.ratios.targetPToK}:1
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">Dolomitic lime</dt>
                <dd className="text-lg font-semibold">
                  {result.dolomiticLimeAllowed ? "Allowed" : "Forbidden"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-3 text-xl">Deficits (lbs/acre)</h2>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
              {(
                [
                  ["Ca", result.deficitsLbsPerAcre.calcium],
                  ["P₂O₅", result.deficitsLbsPerAcre.phosphateP2o5],
                  ["K₂O", result.deficitsLbsPerAcre.potashK2o],
                  ["NO₃", result.deficitsLbsPerAcre.nitrateNo3],
                  ["NH₄", result.deficitsLbsPerAcre.ammoniumNh4],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <div className="text-[var(--ink-muted)]">{label}</div>
                  <div className="text-lg font-semibold">{value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-3 text-xl">
              Amendments{" "}
              <span className="text-base font-normal text-[var(--ink-muted)]">
                ({unitLabel})
              </span>
            </h2>
            {amendments.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">
                No mineral amendments recommended for this reading.
              </p>
            ) : (
              <ul className="space-y-3">
                {amendments.map((a) => (
                  <li
                    key={a.product}
                    className="border-t border-[var(--line)] pt-3 first:border-t-0 first:pt-0"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <strong>{a.product}</strong>
                      <span className="text-[var(--brand)]">
                        {a.displayThisSeason.toFixed(1)} {unitLabel}
                        {a.displayFollowUp > 0
                          ? ` (+${a.displayFollowUp.toFixed(1)} follow-up)`
                          : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      {a.reason}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-3 text-xl">Alerts</h2>
            <ul className="space-y-2 text-sm">
              {result.warnings.map((w) => (
                <li key={w.code + w.message.slice(0, 24)} className="flex gap-2">
                  <span
                    className={`chip shrink-0 ${
                      w.severity === "critical"
                        ? "chip-alert"
                        : w.severity === "warning"
                          ? "chip-warn"
                          : ""
                    }`}
                  >
                    {w.severity}
                  </span>
                  <span className="text-[var(--ink-muted)]">{w.message}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
