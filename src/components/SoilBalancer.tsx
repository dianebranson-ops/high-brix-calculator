"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { SoilPrintReport } from "@/components/SoilPrintReport";
import {
  DIY_EC_MIX_NOTE,
  DIY_SOIL_TYPE_NOTE,
  convertLbsPerAcreToDiyNutrient,
  formatDiyNutrientFieldValue,
  fromDiy,
  type DiyEcUnit,
  type DiyErgsSource,
  type DiySoilType,
} from "@/lib/diyAdapter";
import {
  PK_REPORTING_FORM_NOTE,
  cropTypePkLabel,
  displayTargetPToK,
  fromLab,
  type PkReportingForm,
} from "@/lib/labAdapter";
import {
  calculateSoilBalance,
  convertAmendmentWeights,
  fromLbsPerAcre,
  simulateAmendments,
  type AmendmentRecommendation,
  type AppliedAmendmentsLbsPerAcre,
  type CropType,
  type ExtractionMethod,
  type InputUnit,
  type OutputUnit,
  type SoilBalanceResult,
  type SoilTestInput,
} from "@/lib/soilCalculator";
import {
  clearActiveSoilPh,
  rememberActiveSoilPh,
} from "@/lib/activeSoilReport";

type InputMode = "lab" | "diy";

const labEmpty = {
  pH: "6.2",
  calcium: "",
  magnesium: "",
  phosphateP2o5: "",
  potashK2o: "",
  nitrateNo3: "40",
  ammoniumNh4: "40",
  ergs: "400",
  boron: "",
  copper: "",
  iron: "",
  manganese: "",
  zinc: "",
};

const diyEmpty = {
  diyPh: "6.2",
  diyEc: "400",
  diyMagnesium: "",
  diyCalcium: "",
  diyPhosphate: "",
  diyPotash: "",
  diyNitrate: "40",
  diyAmmonia: "40",
  diyCopper: "",
  diyIron: "",
  diyManganese: "",
};

/** Accept comma decimals ("5,2") used by some locales/keyboards. */
function normalizeDecimal(v: string): string {
  const t = v.trim();
  if (/^-?\d+,\d+$/.test(t)) return t.replace(",", ".");
  return t;
}

/** Parse a non-empty numeric field. Empty → null (caller decides). Invalid → null. */
function parseNum(v: string): number | null {
  const t = v.trim();
  if (t === "") return null;
  const n = Number(normalizeDecimal(t));
  return Number.isFinite(n) ? n : null;
}

/** Empty optional nutrients mean 0; invalid non-empty also becomes 0 (legacy). Prefer parseNum for required fields. */
function num(v: string): number {
  return parseNum(v) ?? 0;
}

/** Optional traces stay unset when blank. Never coerce a missing reading to 0. */
function optionalTrace(v: string): number | undefined {
  return parseNum(v) ?? undefined;
}

function TraceMineralsSection({
  children,
  note,
}: {
  children: ReactNode;
  note?: string;
}) {
  return (
    <details className="rounded-xl border border-[var(--line)] bg-[rgba(61,90,64,0.04)] p-3">
      <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        Trace Minerals (Optional)
      </summary>
      <div className="mt-3 space-y-3">
        {note ? (
          <p className="text-sm text-[var(--ink-muted)]">{note}</p>
        ) : null}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>
      </div>
    </details>
  );
}

function inRange(n: number, min: number, max: number): boolean {
  return Number.isFinite(n) && n >= min && n <= max;
}

const DIY_WATER_QUALITY_NOTE =
  "⚠️ Water Quality: Always use distilled or deionized water for your LaMotte tests. Tap or well water contains minerals that will skew your Calcium and ERGS readings.";

const DIY_CHIP_BASE =
  "px-2 py-1 rounded text-xs font-medium cursor-pointer hover:opacity-80";

interface DiyQuickPickChip {
  value: number;
  className: string;
  label: string;
}

const DIY_PH_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 5.0, className: "bg-emerald-100 text-emerald-900", label: "5.0" },
  { value: 5.5, className: "bg-emerald-100 text-emerald-900", label: "5.5" },
  { value: 6.0, className: "bg-emerald-200 text-emerald-900", label: "6.0" },
  { value: 6.5, className: "bg-emerald-200 text-emerald-900", label: "6.5" },
  { value: 7.0, className: "bg-emerald-300 text-emerald-900", label: "7.0" },
  { value: 7.5, className: "bg-emerald-300 text-emerald-900", label: "7.5" },
];

const DIY_NITRATE_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 10, className: "bg-pink-100 text-pink-900", label: "10" },
  { value: 20, className: "bg-pink-200 text-pink-900", label: "20" },
  { value: 40, className: "bg-pink-300 text-rose-900", label: "40" },
  { value: 60, className: "bg-rose-200 text-red-800", label: "60" },
  { value: 100, className: "bg-red-200 text-red-900", label: "100" },
  { value: 150, className: "bg-red-300 text-red-900", label: "150" },
];

const DIY_PHOSPHATE_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 10, className: "bg-blue-100 text-blue-900", label: "10" },
  { value: 20, className: "bg-blue-100 text-blue-900", label: "20" },
  { value: 40, className: "bg-blue-200 text-blue-900", label: "40" },
  { value: 60, className: "bg-blue-200 text-blue-900", label: "60" },
  { value: 100, className: "bg-blue-300 text-blue-900", label: "100" },
  { value: 150, className: "bg-blue-300 text-blue-900", label: "150" },
];

const DIY_POTASH_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 50, className: "bg-orange-100 text-orange-900", label: "50" },
  { value: 100, className: "bg-orange-100 text-orange-900", label: "100" },
  { value: 150, className: "bg-orange-200 text-orange-900", label: "150" },
  { value: 200, className: "bg-orange-200 text-orange-900", label: "200" },
  { value: 300, className: "bg-orange-300 text-orange-900", label: "300" },
];

const DIY_CALCIUM_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 500, className: "bg-gray-100 text-gray-900", label: "500" },
  { value: 1000, className: "bg-gray-100 text-gray-900", label: "1000" },
  { value: 1500, className: "bg-gray-200 text-gray-900", label: "1500" },
  { value: 2000, className: "bg-gray-200 text-gray-900", label: "2000" },
  { value: 3000, className: "bg-gray-300 text-gray-900", label: "3000" },
  { value: 4000, className: "bg-gray-300 text-gray-900", label: "4000" },
];

const DIY_MAGNESIUM_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 50, className: "bg-gray-100 text-gray-900", label: "50" },
  { value: 100, className: "bg-gray-200 text-gray-900", label: "100" },
  { value: 200, className: "bg-gray-200 text-gray-900", label: "200" },
  { value: 300, className: "bg-gray-300 text-gray-900", label: "300" },
  { value: 400, className: "bg-gray-300 text-gray-900", label: "400" },
];

const DIY_AMMONIUM_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 10, className: "bg-amber-100 text-amber-950", label: "10" },
  { value: 20, className: "bg-amber-100 text-amber-950", label: "20" },
  { value: 40, className: "bg-amber-200 text-amber-950", label: "40" },
  { value: 60, className: "bg-amber-200 text-amber-950", label: "60" },
  { value: 100, className: "bg-amber-300 text-amber-950", label: "100" },
  { value: 150, className: "bg-amber-300 text-amber-950", label: "150" },
];

type DiyNutrientFieldKey =
  | "diyCalcium"
  | "diyMagnesium"
  | "diyPhosphate"
  | "diyPotash"
  | "diyNitrate"
  | "diyAmmonia";

const DIY_NUTRIENT_CHIPS: Record<
  DiyNutrientFieldKey,
  readonly DiyQuickPickChip[]
> = {
  diyCalcium: DIY_CALCIUM_CHIPS,
  diyMagnesium: DIY_MAGNESIUM_CHIPS,
  diyPhosphate: DIY_PHOSPHATE_CHIPS,
  diyPotash: DIY_POTASH_CHIPS,
  diyNitrate: DIY_NITRATE_CHIPS,
  diyAmmonia: DIY_AMMONIUM_CHIPS,
};

function DiyQuickPickChips({
  chips,
  ariaPrefix,
  ariaUnit,
  onPick,
}: {
  chips: readonly DiyQuickPickChip[];
  ariaPrefix: string;
  ariaUnit?: string;
  onPick: (value: number) => void;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {chips.map((chip) => (
        <button
          key={chip.value}
          type="button"
          className={`${DIY_CHIP_BASE} ${chip.className}`}
          aria-label={
            ariaUnit
              ? `${ariaPrefix} ${chip.label} ${ariaUnit}`
              : `${ariaPrefix} ${chip.label}`
          }
          onClick={() => onPick(chip.value)}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}

type WhatIfAmendmentKey = keyof AppliedAmendmentsLbsPerAcre;

const WHAT_IF_PLANNING_NOTE =
  "This is your planning sandbox. The sliders start at the recommended amounts. Drag them to see how applying more or less of each amendment will change your soil's Ca:Mg and P:K ratios before you buy or spread a single pound.";

interface WhatIfSlider {
  key: WhatIfAmendmentKey;
  product: string;
  recommendedLbsPerAcre: number;
}

function whatIfKeyForProduct(product: string): WhatIfAmendmentKey | null {
  if (product.includes("Calcitic Lime")) return "calciticLime";
  if (product.includes("Gypsum")) return "gypsum";
  if (product.includes("Soft Rock Phosphate")) return "softRockPhosphate";
  if (product.includes("Potassium Sulfate")) return "potassiumSulfate";
  return null;
}

function whatIfSlidersFromAmendments(
  amendments: AmendmentRecommendation[],
): WhatIfSlider[] {
  const sliders: WhatIfSlider[] = [];
  for (const amendment of amendments) {
    const key = whatIfKeyForProduct(amendment.product);
    if (!key) continue;
    if (amendment.thisSeasonLbsPerAcre <= 0) continue;
    sliders.push({
      key,
      product: amendment.product,
      recommendedLbsPerAcre: amendment.thisSeasonLbsPerAcre,
    });
  }
  return sliders;
}

function recommendedAppliedLbs(
  sliders: WhatIfSlider[],
): AppliedAmendmentsLbsPerAcre {
  const applied: AppliedAmendmentsLbsPerAcre = {};
  for (const slider of sliders) {
    applied[slider.key] =
      slider.recommendedLbsPerAcre > 0 ? slider.recommendedLbsPerAcre : 0;
  }
  return applied;
}

function formatWhatIfAmount(lbsPerAcre: number, unit: OutputUnit): string {
  const displayValue = fromLbsPerAcre(lbsPerAcre, unit);
  const formattedDisplay = displayValue.toLocaleString("en-US", {
    maximumFractionDigits: 1,
  });
  if (unit === "lbs_per_1000_sqft") {
    const acreAmount = lbsPerAcre.toLocaleString("en-US", {
      maximumFractionDigits: 1,
    });
    return `${formattedDisplay} lbs/1,000 sq ft (${acreAmount} lbs/acre)`;
  }
  return `${formattedDisplay} lbs/acre`;
}

function formatWhatIfRatio(value: number | null): string {
  return `${value ?? "—"}:1`;
}

function WhatIfRatioBox({
  name,
  current,
  after,
}: {
  name: string;
  current: number | null;
  after: number | null;
}) {
  return (
    <div className="min-h-[4.75rem]">
      <dt className="text-[var(--ink-muted)]">{name}</dt>
      {/*
        Reserve two lines so a wrap caused by an extra digit cannot change
        the box height while a slider is moving.
      */}
      <dd className="mt-1 min-h-[2.5rem] text-sm leading-5 tabular-nums text-[var(--ink)]">
        Current: {formatWhatIfRatio(current)} → After amendment:{" "}
        <span className="font-bold">{formatWhatIfRatio(after)}</span>
      </dd>
    </div>
  );
}

function WhatIfSimulator({
  baseInputs,
  amendments,
  outputUnit,
}: {
  baseInputs: SoilTestInput;
  amendments: AmendmentRecommendation[];
  outputUnit: OutputUnit;
}) {
  const sliders = whatIfSlidersFromAmendments(amendments);
  const [appliedLbs, setAppliedLbs] = useState<AppliedAmendmentsLbsPerAcre>(
    () => recommendedAppliedLbs(sliders),
  );

  const current = simulateAmendments(baseInputs, {});
  const projected = simulateAmendments(baseInputs, appliedLbs);

  return (
    <details className="panel p-4 sm:p-5">
      <summary className="cursor-pointer list-none display text-xl [&::-webkit-details-marker]:hidden">
        What-If Simulator
      </summary>
      <p className="mt-4 text-sm text-[var(--ink-muted)]">
        {WHAT_IF_PLANNING_NOTE}
      </p>
      {/*
        Keep sliders full width so the reserved ratio boxes cannot resize the
        slider track when the current or after-amendment numbers change.
      */}
      <div className="mt-4 space-y-4">
        <div className="space-y-4">
          {sliders.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              No calcitic lime, gypsum, soft rock phosphate, or potassium
              sulfate is recommended for this reading.
            </p>
          ) : (
            sliders.map((slider) => {
              const maxLbs = slider.recommendedLbsPerAcre * 1.5;
              const currentLbs =
                appliedLbs[slider.key] ??
                (slider.recommendedLbsPerAcre > 0
                  ? slider.recommendedLbsPerAcre
                  : 0);
              const step = maxLbs >= 10 ? 1 : 0.1;
              return (
                <label key={slider.key} className="block">
                  {/*
                    Stack the product and amount, and give the amount the full
                    row width. The dual-unit lbs/1,000 sq ft label grows and
                    shrinks with each digit; a wrapping flex row then flips
                    between one and two lines and moves the slider.
                  */}
                  <span className="flex h-[2.75rem] flex-col justify-between">
                    <span className="label mb-0 truncate">{slider.product}</span>
                    <span className="block h-5 w-full whitespace-nowrap text-right text-sm font-semibold tabular-nums text-[var(--ink)]">
                      {formatWhatIfAmount(currentLbs, outputUnit)}
                    </span>
                  </span>
                  <input
                    className="mt-2 w-full accent-[var(--brand)]"
                    type="range"
                    min={0}
                    max={maxLbs}
                    step={step}
                    value={currentLbs}
                    aria-valuetext={formatWhatIfAmount(currentLbs, outputUnit)}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setAppliedLbs((prev) => ({
                        ...prev,
                        [slider.key]: Number.isFinite(next) ? next : 0,
                      }));
                    }}
                  />
                </label>
              );
            })
          )}
        </div>
        <dl className="grid w-full gap-3 rounded-xl border border-[var(--line)] bg-[rgba(61,90,64,0.04)] p-3 text-sm sm:grid-cols-2">
          <WhatIfRatioBox
            name="Ca:Mg"
            current={current.caToMg}
            after={projected.caToMg}
          />
          <WhatIfRatioBox
            name="P:K"
            current={current.pToK}
            after={projected.pToK}
          />
        </dl>
      </div>
    </details>
  );
}

export function SoilBalancer() {
  const [mode, setMode] = useState<InputMode>("lab");

  const [extraction, setExtraction] = useState<ExtractionMethod>("morgan");
  const [unit, setUnit] = useState<InputUnit>("lbs_per_acre");
  const [pkReportingForm, setPkReportingForm] =
    useState<PkReportingForm>("oxide");
  const [labFields, setLabFields] = useState(labEmpty);

  const [diyFields, setDiyFields] = useState(diyEmpty);
  const [diyEcUnit, setDiyEcUnit] = useState<DiyEcUnit>("uS/cm");
  const [diyErgsSource, setDiyErgsSource] =
    useState<DiyErgsSource>("ec_pen");
  const [diyNutrientUnit, setDiyNutrientUnit] =
    useState<InputUnit>("lbs_per_acre");
  const [diySoilType, setDiySoilType] = useState<DiySoilType>("standard");

  const [cropType, setCropType] = useState<CropType>("row_crop");
  const [outputUnit, setOutputUnit] = useState<OutputUnit>("lbs_per_1000_sqft");

  const [submittedMode, setSubmittedMode] = useState<InputMode | null>(null);
  const [submittedPkReportingForm, setSubmittedPkReportingForm] =
    useState<PkReportingForm>("oxide");
  const [engineInput, setEngineInput] = useState<SoilTestInput | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [reportGeneratedAt, setReportGeneratedAt] = useState("");
  const [reportNonce, setReportNonce] = useState(0);

  const result: SoilBalanceResult | null = useMemo(() => {
    if (!engineInput) return null;
    return calculateSoilBalance(engineInput);
  }, [engineInput]);

  const amendments = result
    ? convertAmendmentWeights(result.amendments, outputUnit)
    : [];

  const unitLabel =
    outputUnit === "lbs_per_acre" ? "lbs/acre" : "lbs/1,000 sq ft";

  const cropPkForm: PkReportingForm =
    mode === "lab" ? pkReportingForm : "oxide";
  const displayedPkForm: PkReportingForm =
    submittedMode === "lab" ? submittedPkReportingForm : "oxide";
  const displayedTargetPToK = engineInput
    ? displayTargetPToK(engineInput.cropType, displayedPkForm)
    : null;

  function submitLab() {
    const pH = parseNum(labFields.pH);
    if (pH === null || !inRange(pH, 0, 14)) {
      setFormError("pH must be a number between 0 and 14.");
      return;
    }

    setFormError(null);
    setReportNonce((n) => n + 1);
    setEngineInput(
      fromLab({
        extraction,
        unit,
        cropType,
        pH,
        calcium: num(labFields.calcium),
        magnesium: num(labFields.magnesium),
        phosphate: num(labFields.phosphateP2o5),
        potash: num(labFields.potashK2o),
        nitrateNo3: num(labFields.nitrateNo3),
        ammoniumNh4: num(labFields.ammoniumNh4),
        ergs: num(labFields.ergs),
        pkReportingForm,
        boron: optionalTrace(labFields.boron),
        copper: optionalTrace(labFields.copper),
        iron: optionalTrace(labFields.iron),
        manganese: optionalTrace(labFields.manganese),
        zinc: optionalTrace(labFields.zinc),
      }),
    );
    setSubmittedPkReportingForm(pkReportingForm);
    setSubmittedMode("lab");
    rememberActiveSoilPh(pH);
  }

  function submitDiy() {
    const diyPh = parseNum(diyFields.diyPh);
    const diyEc =
      diyErgsSource === "not_measured" ? null : parseNum(diyFields.diyEc);
    const diyMagnesium = num(diyFields.diyMagnesium);
    const diyCalcium = num(diyFields.diyCalcium);
    const diyPhosphate = num(diyFields.diyPhosphate);
    const diyPotash = num(diyFields.diyPotash);
    const diyNitrate = num(diyFields.diyNitrate);
    const diyAmmonia = num(diyFields.diyAmmonia);

    if (!diyFields.diyMagnesium.trim()) {
      setFormError("Magnesium is required for DIY kit readings (Ca:Mg / lime rules).");
      return;
    }
    if (!diyFields.diyCalcium.trim() || !diyFields.diyPhosphate.trim()) {
      setFormError("Calcium and phosphate are required.");
      return;
    }
    if (diyPh === null || !inRange(diyPh, 0, 14)) {
      setFormError("pH must be a number between 0 and 14.");
      return;
    }
    if (diyErgsSource !== "not_measured" && (diyEc === null || !(diyEc >= 0))) {
      setFormError(
        diyErgsSource === "direct_ergs"
          ? "Enter an ERGS reading of zero or greater."
          : "Enter a conductivity reading of zero or greater.",
      );
      return;
    }
    if (!(diyMagnesium >= 0) || !(diyCalcium >= 0) || !(diyPhosphate >= 0) || !(diyPotash >= 0) || !(diyNitrate >= 0) || !(diyAmmonia >= 0)) {
      setFormError("Nutrient values must be zero or greater.");
      return;
    }

    setFormError(null);
    setReportNonce((n) => n + 1);
    setEngineInput(
      fromDiy({
        diyPh,
        diyErgsSource,
        diyEc,
        diyEcUnit,
        diyMagnesium,
        diyCalcium,
        diyPhosphate,
        diyPotash,
        diyNitrate,
        diyAmmonia,
        cropType,
        copper: optionalTrace(diyFields.diyCopper),
        iron: optionalTrace(diyFields.diyIron),
        manganese: optionalTrace(diyFields.diyManganese),
        diyNutrientUnit,
        soilType: diySoilType,
      }),
    );
    setSubmittedPkReportingForm("oxide");
    setSubmittedMode("diy");
    rememberActiveSoilPh(diyPh);
  }

  function printReport() {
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

  function switchMode(next: InputMode) {
    if (next === mode) return;
    setMode(next);
    // Result is derived from engineInput; clearing the snapshot hides the report.
    setEngineInput(null);
    setSubmittedMode(null);
    setReportGeneratedAt("");
    clearActiveSoilPh();
  }

  function fillDiyPhChip(value: number) {
    setDiyFields((prev) => ({ ...prev, diyPh: value.toFixed(1) }));
  }

  function fillDiyNutrientChip(key: DiyNutrientFieldKey, lbsPerAcre: number) {
    const fieldValue = convertLbsPerAcreToDiyNutrient(
      lbsPerAcre,
      diyNutrientUnit,
      diySoilType,
    );
    const formatted = formatDiyNutrientFieldValue(
      fieldValue,
      diyNutrientUnit,
      diySoilType,
      lbsPerAcre,
    );
    setDiyFields((prev) => ({ ...prev, [key]: formatted }));
  }

  return (
    <div className="space-y-5">
      <form
        className="panel space-y-4 p-4 sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (mode === "lab") submitLab();
          else submitDiy();
        }}
      >
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Soil input mode"
        >
          <button
            type="button"
            className={`btn max-w-full whitespace-normal text-center ${mode === "lab" ? "btn-primary" : ""}`}
            aria-pressed={mode === "lab"}
            onClick={() => switchMode("lab")}
          >
            Lab report
          </button>
          <button
            type="button"
            className={`btn max-w-full whitespace-normal text-center ${mode === "diy" ? "btn-primary" : ""}`}
            aria-pressed={mode === "diy"}
            onClick={() => switchMode("diy")}
          >
            DIY kit (LaMotte STH-14)
          </button>
        </div>

        {mode === "diy" ? (
          <p
            className="rounded-xl border border-[var(--warn)] bg-[rgba(196,154,42,0.12)] p-3 text-sm text-[var(--ink)]"
            role="note"
          >
            {DIY_WATER_QUALITY_NOTE}
          </p>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="label">Crop type</span>
            <select
              className="field"
              value={cropType}
              onChange={(e) => setCropType(e.target.value as CropType)}
            >
              <option value="row_crop">
                {cropTypePkLabel("row_crop", cropPkForm)}
              </option>
              <option value="forage">
                {cropTypePkLabel("forage", cropPkForm)}
              </option>
            </select>
          </label>
          <label>
            <span className="label">Recommendation units</span>
            <select
              className="field"
              value={outputUnit}
              onChange={(e) => setOutputUnit(e.target.value as OutputUnit)}
            >
              <option value="lbs_per_1000_sqft">lbs/1,000 sq ft</option>
              <option value="lbs_per_acre">lbs/acre</option>
            </select>
          </label>
        </div>

        {mode === "lab" ? (
          <>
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
                  <option value="mehlich3">Mehlich-3 (not supported)</option>
                  <option value="bray">Bray (not supported)</option>
                  <option value="olsen">Olsen (not supported)</option>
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
            </div>

            <label className="block">
              <span className="label">P / K Reporting Form</span>
              <select
                className="field"
                value={pkReportingForm}
                onChange={(e) => {
                  setPkReportingForm(e.target.value as PkReportingForm);
                  setEngineInput(null);
                  setSubmittedMode(null);
                  setReportGeneratedAt("");
                  clearActiveSoilPh();
                }}
              >
                <option value="oxide">Oxide (P₂O₅ / K₂O)</option>
                <option value="elemental">Elemental (P / K)</option>
              </select>
              <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                {PK_REPORTING_FORM_NOTE}
              </span>
            </label>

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
                <label
                  key={key}
                  className={key === "ergs" ? "col-span-2 sm:col-span-1" : ""}
                >
                  <span className="label">{label}</span>
                  <input
                    className="field"
                    inputMode="decimal"
                    value={labFields[key]}
                    onChange={(e) =>
                      setLabFields((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    required={
                      key === "pH" ||
                      key === "calcium" ||
                      key === "phosphateP2o5"
                    }
                    placeholder={key === "pH" ? "6.2" : "0"}
                  />
                </label>
              ))}
            </div>

            <TraceMineralsSection>
              {(
                [
                  ["boron", "Boron (ppm)"],
                  ["copper", "Copper (ppm)"],
                  ["iron", "Iron (ppm)"],
                  ["manganese", "Manganese (ppm)"],
                  ["zinc", "Zinc (ppm)"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  <span className="label">{label}</span>
                  <input
                    className="field"
                    inputMode="decimal"
                    value={labFields[key]}
                    onChange={(e) =>
                      setLabFields((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    placeholder="ppm"
                  />
                </label>
              ))}
            </TraceMineralsSection>
          </>
        ) : (
          <>
            <div className="rounded-xl border border-[var(--line)] bg-[rgba(61,90,64,0.08)] p-3 text-sm leading-relaxed break-words text-[var(--ink-muted)]">
              Supports the LaMotte STH-14 Combination Soil Testing Outfit
              (Morgan Extract). Other DIY kit brands do not use Morgan extract
              and are not calibrated for these Reams targets. Choose ppm or
              lbs/acre for the nutrient readings below.
            </div>

            <div className="space-y-2 text-sm text-[var(--ink-muted)]">
              <p>
                LaMotte kits usually report lbs/acre for a 6-inch sample. If
                your kit reports ppm, select ppm; the calculator converts at
                ×2 to lbs/acre.
              </p>
              <p>
                <strong className="text-[var(--ink)]">pH:</strong> Measure a
                1:5 soil-to-distilled-water slurry with a pH meter or strips.
              </p>
              <p>
                <strong className="text-[var(--ink)]">ERGS:</strong> Optional.
                Choose an ERGS / conductivity source if you have a meter or a
                known micromho reading.
              </p>
              <p>
                <strong className="text-[var(--ink)]">Nutrients:</strong> Use
                your kit&apos;s color chart; enter the midpoint if the color
                falls between two standards.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="label">Input units</span>
                <select
                  className="field"
                  value={diyNutrientUnit}
                  onChange={(e) => {
                    setDiyNutrientUnit(e.target.value as InputUnit);
                    setEngineInput(null);
                    setSubmittedMode(null);
                    setReportGeneratedAt("");
                    clearActiveSoilPh();
                  }}
                >
                  <option value="lbs_per_acre">lbs/acre</option>
                  <option value="ppm">ppm (×2 → lbs/acre)</option>
                </select>
              </label>
              <label>
                <span className="label">Soil Type</span>
                <select
                  className="field"
                  value={diySoilType}
                  onChange={(e) => {
                    setDiySoilType(e.target.value as DiySoilType);
                    setEngineInput(null);
                    setSubmittedMode(null);
                    setReportGeneratedAt("");
                    clearActiveSoilPh();
                  }}
                >
                  <option value="standard">Standard Mineral Soil</option>
                  <option value="volcanic">
                    Volcanic / Light Soil (Trumao)
                  </option>
                </select>
                <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                  {DIY_SOIL_TYPE_NOTE}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label>
                  <span className="label">pH</span>
                  <input
                    className="field"
                    inputMode="decimal"
                    value={diyFields.diyPh}
                    onChange={(e) =>
                      setDiyFields((prev) => ({
                        ...prev,
                        diyPh: e.target.value,
                      }))
                    }
                    required
                    placeholder="6.2"
                  />
                </label>
                <DiyQuickPickChips
                  chips={DIY_PH_CHIPS}
                  ariaPrefix="Set pH to"
                  onPick={fillDiyPhChip}
                />
              </div>

              <div className="col-span-2 sm:col-span-2 space-y-2">
                <label>
                  <span className="label">ERGS / Conductivity Source</span>
                  <select
                    className="field"
                    value={diyErgsSource}
                    onChange={(e) => {
                      setDiyErgsSource(e.target.value as DiyErgsSource);
                      setEngineInput(null);
                      setSubmittedMode(null);
                      setReportGeneratedAt("");
                      clearActiveSoilPh();
                    }}
                  >
                    <option value="ec_pen">Pocket EC Pen</option>
                    <option value="direct_ergs">Professional ERGS Reading</option>
                    <option value="not_measured">No ERGS Reading (Skip)</option>
                  </select>
                </label>

                {/*
                  Keep a reserved slot so switching sources does not shift the
                  nutrient fields below.
                */}
                <div className="min-h-[11.5rem] space-y-2">
                  {diyErgsSource === "ec_pen" ? (
                    <>
                      <p className="text-sm text-[var(--ink-muted)]">
                        {DIY_EC_MIX_NOTE}
                      </p>
                      <span className="label" id="diy-ec-label">
                        EC (conductivity)
                      </span>
                      {/*
                        Wrap the unit select: unlayered .field { width:100% } beats
                        Tailwind w-* utilities, which previously made the select fill
                        the row and squeezed the EC value input to ~30px.
                      */}
                      <div className="flex min-w-0 items-stretch gap-2">
                        <input
                          className="field min-w-0 flex-1"
                          inputMode="decimal"
                          value={diyFields.diyEc}
                          onChange={(e) =>
                            setDiyFields((prev) => ({
                              ...prev,
                              diyEc: e.target.value,
                            }))
                          }
                          required
                          placeholder="400"
                          aria-labelledby="diy-ec-label"
                        />
                        <div className="w-[7.5rem] shrink-0">
                          <select
                            className="field"
                            value={diyEcUnit}
                            onChange={(e) =>
                              setDiyEcUnit(e.target.value as DiyEcUnit)
                            }
                            aria-label="EC unit"
                          >
                            <option value="uS/cm">µS/cm</option>
                            <option value="mS/cm">mS/cm</option>
                            <option value="tds_ppm">TDS ppm</option>
                          </select>
                        </div>
                      </div>
                      <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                        Converted to ERGS micromhos for the engine (1 µmho/cm =
                        1 µS/cm; TDS ppm uses the 500 scale).
                      </span>
                    </>
                  ) : null}

                  {diyErgsSource === "direct_ergs" ? (
                    <label>
                      <span className="label">ERGS (micromhos)</span>
                      <input
                        className="field"
                        inputMode="decimal"
                        value={diyFields.diyEc}
                        onChange={(e) =>
                          setDiyFields((prev) => ({
                            ...prev,
                            diyEc: e.target.value,
                          }))
                        }
                        required
                        placeholder="400"
                      />
                    </label>
                  ) : null}

                  {diyErgsSource === "not_measured" ? (
                    <p className="text-sm text-[var(--ink-muted)]">
                      ERGS will be recorded as Not Measured. Soluble fertilizer
                      rates are reduced by 50% until you have a conductivity
                      reading.
                    </p>
                  ) : null}
                </div>
              </div>

              {(
                [
                  ["diyCalcium", "Calcium", true],
                  ["diyMagnesium", "Magnesium", true],
                  ["diyPhosphate", "Phosphate P₂O₅", true],
                  ["diyPotash", "Potash K₂O", false],
                  ["diyNitrate", "Nitrate NO₃", false],
                  ["diyAmmonia", "Ammonium NH₄", false],
                ] as const
              ).map(([key, nutrient, required]) => {
                const unitSuffix =
                  diyNutrientUnit === "ppm" ? "ppm" : "lbs/acre";
                const label = `${nutrient} (${unitSuffix})`;
                return (
                  <div key={key}>
                    <label>
                      <span className="label">{label}</span>
                      <input
                        className="field"
                        inputMode="decimal"
                        value={diyFields[key]}
                        onChange={(e) =>
                          setDiyFields((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        required={required}
                        placeholder="0"
                      />
                    </label>
                    <DiyQuickPickChips
                      chips={DIY_NUTRIENT_CHIPS[key]}
                      ariaPrefix={`Set ${nutrient} to`}
                      ariaUnit="lbs/acre"
                      onPick={(value) => fillDiyNutrientChip(key, value)}
                    />
                  </div>
                );
              })}
            </div>

            <TraceMineralsSection note="LaMotte STH-14 does not test for Boron or Zinc.">
              {(
                [
                  ["diyCopper", "Copper (ppm)"],
                  ["diyIron", "Iron (ppm)"],
                  ["diyManganese", "Manganese (ppm)"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  <span className="label">{label}</span>
                  <input
                    className="field"
                    inputMode="decimal"
                    value={diyFields[key]}
                    onChange={(e) =>
                      setDiyFields((prev) => ({
                        ...prev,
                        [key]: e.target.value,
                      }))
                    }
                    placeholder="ppm"
                  />
                </label>
              ))}
            </TraceMineralsSection>
          </>
        )}

        {formError && (
          <p className="text-sm text-[var(--alert)]" role="alert">
            {formError}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          Balance soil
        </button>
      </form>

      {result && engineInput && submittedMode && (
        <>
          <div className="print-screen-only">
            <button
              type="button"
              className="btn btn-primary w-full sm:w-auto"
              onClick={printReport}
            >
              Print report / Save as PDF
            </button>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              Tip: Uncheck &quot;Headers and footers&quot; in your print dialog for a clean PDF.
            </p>
          </div>
          <SoilPrintReport
            generatedAt={reportGeneratedAt}
            mode={submittedMode}
            input={engineInput}
            result={result}
            pkReportingForm={displayedPkForm}
          />
        <div className="space-y-4 fade-up screen-results">
          {submittedMode === "diy" && (
            <div className="rounded-xl border border-[var(--brand)] bg-[rgba(61,90,64,0.12)] p-4 text-sm">
              DIY LaMotte reading. Results use the same Reams balancer with
              extraction fixed to LaMotte and nutrients as lbs/acre. DIY results
              are directional — best for tracking trends and what-if planning;
              use a lab RBTI report for a definitive baseline.{" "}
              <Link
                href="/brix"
                className="font-medium text-[var(--brand)] underline-offset-2 hover:underline"
              >
                Measure plant Brix →
              </Link>
            </div>
          )}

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
                      : result.ergsZone === "not_measured"
                        ? ""
                        : "chip-warn"
                }`}
              >
                {result.ergsZone === "not_measured"
                  ? "Not Measured"
                  : `ERGS · ${result.ergsZone.replace(/_/g, " ")}`}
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
                  {displayedTargetPToK}:1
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
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <strong>{a.product}</strong>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-[var(--brand)]">
                          {outputUnit === "lbs_per_1000_sqft"
                            ? `Apply ${a.displayThisSeason.toFixed(1)} lbs / 1,000 sq ft`
                            : `Apply ${a.displayThisSeason.toFixed(1)} lbs/acre`}
                          {a.displayFollowUp > 0
                            ? ` (+${a.displayFollowUp.toFixed(1)} follow-up)`
                            : ""}
                        </div>
                        <div className="mt-0.5 text-sm font-normal text-[var(--ink-muted)]">
                          {outputUnit === "lbs_per_1000_sqft"
                            ? `(${fromLbsPerAcre(a.thisSeasonLbsPerAcre, "lbs_per_acre").toFixed(1)} lbs/acre${
                                a.followUpLbsPerAcre > 0
                                  ? `, +${fromLbsPerAcre(a.followUpLbsPerAcre, "lbs_per_acre").toFixed(1)} follow-up`
                                  : ""
                              })`
                            : `(${fromLbsPerAcre(a.thisSeasonLbsPerAcre, "lbs_per_1000_sqft").toFixed(1)} lbs / 1,000 sq ft${
                                a.followUpLbsPerAcre > 0
                                  ? `, +${fromLbsPerAcre(a.followUpLbsPerAcre, "lbs_per_1000_sqft").toFixed(1)} follow-up`
                                  : ""
                              })`}
                        </div>
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      {a.reason}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <WhatIfSimulator
            key={`${reportNonce}-${submittedMode}-${engineInput.extraction}-${engineInput.unit}-${engineInput.pH}-${engineInput.calcium}-${engineInput.magnesium}-${engineInput.phosphateP2o5}-${engineInput.potashK2o}-${engineInput.ergs}-${result.amendments.map((a) => `${a.product}:${a.thisSeasonLbsPerAcre}`).join("|")}`}
            baseInputs={engineInput}
            amendments={result.amendments}
            outputUnit={outputUnit}
          />

          {(result.traceAmendments && result.traceAmendments.length > 0) ||
          result.traceDeferredMessage ||
          (result.traceNotes && result.traceNotes.length > 0) ? (
            <div className="panel p-4 sm:p-5">
              <h2 className="display mb-3 text-xl">Trace Amendments</h2>
              {result.traceDeferredMessage ? (
                <p className="text-sm text-[var(--ink-muted)]">
                  {result.traceDeferredMessage}
                </p>
              ) : (
                <>
                  {result.traceNotes && result.traceNotes.length > 0 ? (
                    <ul className="mb-3 space-y-2">
                      {result.traceNotes.map((note) => (
                        <li
                          key={note}
                          className="rounded-xl border border-[var(--alert)] bg-[rgba(224,122,95,0.15)] p-3 text-sm"
                          role="alert"
                        >
                          {note}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {result.traceAmendments && result.traceAmendments.length > 0 ? (
                    <ul className="space-y-3">
                      {result.traceAmendments.map((amendment) => (
                        <li
                          key={amendment.mineral}
                          className="border-t border-[var(--line)] pt-3 first:border-t-0 first:pt-0"
                        >
                          <strong>{amendment.product}</strong>
                          <p className="mt-1 text-sm text-[var(--ink-muted)]">
                            {amendment.instruction}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              )}
            </div>
          ) : null}

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-3 text-xl">Alerts</h2>
            <ul className="space-y-2 text-sm">
              {result.warnings.map((w) => (
                <li
                  key={w.code + w.message.slice(0, 24)}
                  className="flex gap-2"
                >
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
        </>
      )}
    </div>
  );
}
