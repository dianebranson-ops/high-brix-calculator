"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  formatEpsomRemainingBalance,
  SoilPrintReport,
} from "@/components/SoilPrintReport";
import {
  convertLbsPerAcreToDiyNutrient,
  formatDiyNutrientFieldValue,
  fromDiy,
  type DiyEcUnit,
  type DiyErgsSource,
  type DiySoilType,
} from "@/lib/diyAdapter";
import {
  displayTargetPToK,
  fromLab,
  type PkReportingForm,
} from "@/lib/labAdapter";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { interpolate } from "@/lib/i18n/translations";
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
import { formatNo3ToNh4Ratio } from "@/lib/soilRatioDisplay";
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
  summary,
}: {
  children: ReactNode;
  note?: string;
  summary: string;
}) {
  return (
    <details className="rounded-xl border border-[var(--line)] bg-[rgba(61,90,64,0.04)] p-3">
      <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        {summary}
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

interface DiyQuickPickChip {
  value: number;
  /** LaMotte chart color on the swatch only. */
  swatchClassName: string;
  /** Text color paired with the swatch. */
  className: string;
  label: string;
}

/** RBTI-relevant 4.0–8.0 set including essentials 6.2, 6.4, 6.5, 6.8 (11 chips). */
const DIY_PH_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 4.0, swatchClassName: "bg-emerald-50", className: "text-emerald-900", label: "4.0" },
  { value: 5.0, swatchClassName: "bg-emerald-100", className: "text-emerald-900", label: "5.0" },
  { value: 5.5, swatchClassName: "bg-emerald-100", className: "text-emerald-900", label: "5.5" },
  { value: 6.0, swatchClassName: "bg-emerald-200", className: "text-emerald-900", label: "6.0" },
  { value: 6.2, swatchClassName: "bg-emerald-200", className: "text-emerald-900", label: "6.2" },
  { value: 6.4, swatchClassName: "bg-emerald-200", className: "text-emerald-900", label: "6.4" },
  { value: 6.5, swatchClassName: "bg-emerald-300", className: "text-emerald-900", label: "6.5" },
  { value: 6.8, swatchClassName: "bg-emerald-300", className: "text-emerald-900", label: "6.8" },
  { value: 7.0, swatchClassName: "bg-emerald-300", className: "text-emerald-900", label: "7.0" },
  { value: 7.5, swatchClassName: "bg-emerald-400", className: "text-emerald-950", label: "7.5" },
  { value: 8.0, swatchClassName: "bg-emerald-400", className: "text-emerald-950", label: "8.0" },
];

const DIY_NITRATE_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 10, swatchClassName: "bg-pink-100", className: "text-pink-900", label: "10" },
  { value: 20, swatchClassName: "bg-pink-200", className: "text-pink-900", label: "20" },
  { value: 40, swatchClassName: "bg-pink-300", className: "text-rose-900", label: "40" },
  { value: 60, swatchClassName: "bg-rose-200", className: "text-red-800", label: "60" },
  { value: 100, swatchClassName: "bg-red-200", className: "text-red-900", label: "100" },
  { value: 150, swatchClassName: "bg-red-300", className: "text-red-900", label: "150" },
];

const DIY_PHOSPHATE_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 10, swatchClassName: "bg-blue-100", className: "text-blue-900", label: "10" },
  { value: 20, swatchClassName: "bg-blue-100", className: "text-blue-900", label: "20" },
  { value: 40, swatchClassName: "bg-blue-200", className: "text-blue-900", label: "40" },
  { value: 60, swatchClassName: "bg-blue-200", className: "text-blue-900", label: "60" },
  { value: 100, swatchClassName: "bg-blue-300", className: "text-blue-900", label: "100" },
  { value: 150, swatchClassName: "bg-blue-300", className: "text-blue-900", label: "150" },
];

const DIY_POTASH_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 50, swatchClassName: "bg-orange-100", className: "text-orange-900", label: "50" },
  { value: 100, swatchClassName: "bg-orange-100", className: "text-orange-900", label: "100" },
  { value: 150, swatchClassName: "bg-orange-200", className: "text-orange-900", label: "150" },
  { value: 200, swatchClassName: "bg-orange-200", className: "text-orange-900", label: "200" },
  { value: 300, swatchClassName: "bg-orange-300", className: "text-orange-900", label: "300" },
];

const DIY_CALCIUM_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 500, swatchClassName: "bg-gray-100", className: "text-gray-900", label: "500" },
  { value: 1000, swatchClassName: "bg-gray-100", className: "text-gray-900", label: "1000" },
  { value: 1500, swatchClassName: "bg-gray-200", className: "text-gray-900", label: "1500" },
  { value: 2000, swatchClassName: "bg-gray-200", className: "text-gray-900", label: "2000" },
  { value: 3000, swatchClassName: "bg-gray-300", className: "text-gray-900", label: "3000" },
  { value: 4000, swatchClassName: "bg-gray-300", className: "text-gray-900", label: "4000" },
];

const DIY_MAGNESIUM_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 50, swatchClassName: "bg-gray-100", className: "text-gray-900", label: "50" },
  { value: 100, swatchClassName: "bg-gray-200", className: "text-gray-900", label: "100" },
  { value: 200, swatchClassName: "bg-gray-200", className: "text-gray-900", label: "200" },
  { value: 300, swatchClassName: "bg-gray-300", className: "text-gray-900", label: "300" },
  { value: 400, swatchClassName: "bg-gray-300", className: "text-gray-900", label: "400" },
];

const DIY_AMMONIUM_CHIPS: readonly DiyQuickPickChip[] = [
  { value: 10, swatchClassName: "bg-amber-100", className: "text-amber-950", label: "10" },
  { value: 20, swatchClassName: "bg-amber-100", className: "text-amber-950", label: "20" },
  { value: 40, swatchClassName: "bg-amber-200", className: "text-amber-950", label: "40" },
  { value: 60, swatchClassName: "bg-amber-200", className: "text-amber-950", label: "60" },
  { value: 100, swatchClassName: "bg-amber-300", className: "text-amber-950", label: "100" },
  { value: 150, swatchClassName: "bg-amber-300", className: "text-amber-950", label: "150" },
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
    <div className="diy-quick-pick">
      {chips.map((chip) => (
        <button
          key={chip.value}
          type="button"
          className={`diy-quick-pick-chip ${chip.className}`}
          aria-label={
            ariaUnit
              ? `${ariaPrefix} ${chip.label} ${ariaUnit}`
              : `${ariaPrefix} ${chip.label}`
          }
          onClick={() => onPick(chip.value)}
        >
          <span
            className={`diy-quick-pick-swatch ${chip.swatchClassName}`}
            aria-hidden
          />
          {chip.label}
        </button>
      ))}
    </div>
  );
}

type WhatIfAmendmentKey = keyof AppliedAmendmentsLbsPerAcre;

interface WhatIfSlider {
  key: WhatIfAmendmentKey;
  product: string;
  recommendedLbsPerAcre: number;
}

function whatIfKeyForProduct(
  productId: AmendmentRecommendation["productId"],
): WhatIfAmendmentKey | null {
  switch (productId) {
    case "calciticLime":
      return "calciticLime";
    case "gypsum":
      return "gypsum";
    case "softRockPhosphate":
      return "softRockPhosphate";
    case "potassiumSulfate":
      return "potassiumSulfate";
    default:
      return null;
  }
}

function whatIfSlidersFromAmendments(
  amendments: AmendmentRecommendation[],
): WhatIfSlider[] {
  const sliders: WhatIfSlider[] = [];
  for (const amendment of amendments) {
    const key = whatIfKeyForProduct(amendment.productId);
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
  if (unit === "kg_per_ha") {
    const acreAmount = lbsPerAcre.toLocaleString("en-US", {
      maximumFractionDigits: 1,
    });
    return `${formattedDisplay} kg/ha (${acreAmount} lbs/acre)`;
  }
  if (unit === "kg_per_100_m2") {
    const kgHa = fromLbsPerAcre(lbsPerAcre, "kg_per_ha").toLocaleString(
      "en-US",
      { maximumFractionDigits: 1 },
    );
    return `${formattedDisplay} kg/100 m² (${kgHa} kg/ha)`;
  }
  return `${formattedDisplay} lbs/acre`;
}

function ergsZoneLabel(
  zone: string,
  t: (key: string) => string,
): string {
  switch (zone) {
    case "not_measured":
      return t("soil.result.notMeasured");
    case "optimal":
      return interpolate(t("soil.result.ergsZone"), {
        zone: t("soil.result.ergsOptimal"),
      });
    case "low_energy":
      return interpolate(t("soil.result.ergsZone"), {
        zone: t("soil.result.ergsLowEnergy"),
      });
    case "elevated":
      return interpolate(t("soil.result.ergsZone"), {
        zone: t("soil.result.ergsElevated"),
      });
    case "salt_toxicity":
      return interpolate(t("soil.result.ergsZone"), {
        zone: t("soil.result.ergsSaltToxicity"),
      });
    default:
      return interpolate(t("soil.result.ergsZone"), {
        zone: zone.replace(/_/g, " "),
      });
  }
}

function recommendationUnitLabel(
  unit: OutputUnit,
  t: (key: string) => string,
): string {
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

function formatWhatIfRatio(value: number | null): string {
  return `${value ?? "—"}:1`;
}

function WhatIfRatioBox({
  name,
  current,
  after,
  currentLabel,
  afterLabel,
}: {
  name: string;
  current: number | null;
  after: number | null;
  currentLabel: string;
  afterLabel: string;
}) {
  return (
    <div className="min-h-[4.75rem]">
      <dt className="text-[var(--ink-muted)]">{name}</dt>
      {/*
        Reserve two lines so a wrap caused by an extra digit cannot change
        the box height while a slider is moving.
      */}
      <dd className="mt-1 min-h-[2.5rem] text-sm leading-5 tabular-nums text-[var(--ink)]">
        {currentLabel} {formatWhatIfRatio(current)} → {afterLabel}{" "}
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
  const { t } = useLanguage();
  const sliders = whatIfSlidersFromAmendments(amendments);
  const [appliedLbs, setAppliedLbs] = useState<AppliedAmendmentsLbsPerAcre>(
    () => recommendedAppliedLbs(sliders),
  );

  const current = simulateAmendments(baseInputs, {});
  const projected = simulateAmendments(baseInputs, appliedLbs);

  return (
    <details className="panel p-4 sm:p-5">
      <summary className="cursor-pointer list-none display text-xl [&::-webkit-details-marker]:hidden">
        {t("soil.whatIf.title")}
      </summary>
      <p className="mt-4 text-sm text-[var(--ink-muted)]">
        {t("soil.whatIf.planningNote")}
      </p>
      {/*
        Keep sliders full width so the reserved ratio boxes cannot resize the
        slider track when the current or after-amendment numbers change.
      */}
      <div className="mt-4 space-y-4">
        <div className="space-y-4">
          {sliders.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              {t("soil.whatIf.noSliders")}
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
            currentLabel={t("soil.whatIf.current")}
            afterLabel={t("soil.whatIf.afterAmendment")}
          />
          <WhatIfRatioBox
            name="P:K"
            current={current.pToK}
            after={projected.pToK}
            currentLabel={t("soil.whatIf.current")}
            afterLabel={t("soil.whatIf.afterAmendment")}
          />
        </dl>
      </div>
    </details>
  );
}

export function SoilBalancer() {
  const { lang, t } = useLanguage();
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
    return calculateSoilBalance(engineInput, lang);
  }, [engineInput, lang]);

  const amendments = result
    ? convertAmendmentWeights(result.amendments, outputUnit)
    : [];

  const unitLabel = recommendationUnitLabel(outputUnit, t);

  const cropPkForm: PkReportingForm =
    mode === "lab" ? pkReportingForm : "oxide";
  const displayedPkForm: PkReportingForm =
    submittedMode === "lab" ? submittedPkReportingForm : "oxide";
  const displayedTargetPToK = engineInput
    ? displayTargetPToK(engineInput.cropType, displayedPkForm)
    : null;

  function captureGeneratedAt(): string {
    const formatted = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());
    setReportGeneratedAt(formatted);
    return formatted;
  }

  function submitLab() {
    const pH = parseNum(labFields.pH);
    if (pH === null || !inRange(pH, 0, 14)) {
      setFormError(t("soil.errors.phRange"));
      return;
    }

    setFormError(null);
    setReportNonce((n) => n + 1);
    captureGeneratedAt();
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
      setFormError(t("soil.errors.magnesiumRequired"));
      return;
    }
    if (!diyFields.diyCalcium.trim() || !diyFields.diyPhosphate.trim()) {
      setFormError(t("soil.errors.calciumPhosphateRequired"));
      return;
    }
    if (diyPh === null || !inRange(diyPh, 0, 14)) {
      setFormError(t("soil.errors.phRange"));
      return;
    }
    if (diyErgsSource !== "not_measured" && (diyEc === null || !(diyEc >= 0))) {
      setFormError(
        diyErgsSource === "direct_ergs"
          ? t("soil.errors.ergsReading")
          : t("soil.errors.conductivityReading"),
      );
      return;
    }
    if (!(diyMagnesium >= 0) || !(diyCalcium >= 0) || !(diyPhosphate >= 0) || !(diyPotash >= 0) || !(diyNitrate >= 0) || !(diyAmmonia >= 0)) {
      setFormError(t("soil.errors.nutrientsNonNegative"));
      return;
    }

    setFormError(null);
    setReportNonce((n) => n + 1);
    captureGeneratedAt();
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
    // Keep the submit snapshot; only fill if somehow empty.
    if (!reportGeneratedAt) {
      flushSync(() => {
        captureGeneratedAt();
      });
    }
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
          aria-label={t("soil.form.inputMode")}
        >
          <button
            type="button"
            className={`btn max-w-full whitespace-normal text-center ${mode === "lab" ? "btn-primary" : ""}`}
            aria-pressed={mode === "lab"}
            onClick={() => switchMode("lab")}
          >
            {t("soil.form.labReport")}
          </button>
          <button
            type="button"
            className={`btn max-w-full whitespace-normal text-center ${mode === "diy" ? "btn-primary" : ""}`}
            aria-pressed={mode === "diy"}
            onClick={() => switchMode("diy")}
          >
            {t("soil.form.diyKit")}
          </button>
        </div>

        {mode === "diy" ? (
          <p
            className="rounded-xl border border-[var(--warn)] bg-[rgba(196,154,42,0.12)] p-3 text-sm text-[var(--ink)]"
            role="note"
          >
            {t("soil.diy.waterQuality")}
          </p>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="label">{t("soil.form.cropType")}</span>
            <select
              className="field"
              value={cropType}
              onChange={(e) => setCropType(e.target.value as CropType)}
            >
              <option value="row_crop">
                {interpolate(t("soil.form.rowCrop"), {
                  ratio: String(displayTargetPToK("row_crop", cropPkForm)),
                })}
              </option>
              <option value="forage">
                {interpolate(t("soil.form.forage"), {
                  ratio: String(displayTargetPToK("forage", cropPkForm)),
                })}
              </option>
            </select>
          </label>
          <label>
            <span className="label">{t("soil.form.recommendationUnits")}</span>
            <select
              className="field"
              value={outputUnit}
              onChange={(e) => setOutputUnit(e.target.value as OutputUnit)}
            >
              <option value="lbs_per_1000_sqft">lbs/1,000 sq ft</option>
              <option value="lbs_per_acre">lbs/acre</option>
              <option value="kg_per_ha">kg/ha</option>
              <option value="kg_per_100_m2">kg/100 m²</option>
            </select>
          </label>
        </div>

        {mode === "lab" ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="label">{t("soil.form.extraction")}</span>
                <select
                  className="field"
                  value={extraction}
                  onChange={(e) =>
                    setExtraction(e.target.value as ExtractionMethod)
                  }
                >
                  <option value="morgan">{t("soil.form.morganLab")}</option>
                  <option value="mehlich3">{t("soil.form.mehlich3Unsupported")}</option>
                  <option value="bray">{t("soil.form.brayUnsupported")}</option>
                  <option value="olsen">{t("soil.form.olsenUnsupported")}</option>
                </select>
              </label>
              <label>
                <span className="label">{t("soil.form.inputUnits")}</span>
                <select
                  className="field"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as InputUnit)}
                >
                  <option value="lbs_per_acre">lbs/acre</option>
                  <option value="ppm">{t("soil.form.ppmTimesTwo")}</option>
                </select>
              </label>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">
              {t("soil.form.morganTargetsNote")}
            </p>

            <label className="block">
              <span className="label">{t("soil.form.pkReportingForm")}</span>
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
                <option value="oxide">{t("soil.form.oxideOption")}</option>
                <option value="elemental">{t("soil.form.elementalOption")}</option>
              </select>
              <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                {t("soil.form.pkReportingNote")}
              </span>
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(
                [
                  ["pH", t("soil.form.pH")],
                  ["calcium", t("soil.form.calcium")],
                  ["magnesium", t("soil.form.magnesium")],
                  ["phosphateP2o5", t("soil.form.phosphate")],
                  ["potashK2o", t("soil.form.potash")],
                  ["nitrateNo3", t("soil.form.nitrate")],
                  ["ammoniumNh4", t("soil.form.ammonium")],
                  ["ergs", t("soil.form.ergsUmhos")],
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

            <TraceMineralsSection summary={t("soil.form.traceMinerals")}>
              {(
                [
                  ["boron", t("soil.form.boronPpm")],
                  ["copper", t("soil.form.copperPpm")],
                  ["iron", t("soil.form.ironPpm")],
                  ["manganese", t("soil.form.manganesePpm")],
                  ["zinc", t("soil.form.zincPpm")],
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
              {t("soil.diy.kitSupport")}
            </div>

            <div className="space-y-2 text-sm text-[var(--ink-muted)]">
              <p>{t("soil.diy.lbsAcreNote")}</p>
              <p>
                <strong className="text-[var(--ink)]">{t("soil.diy.phStrong")}</strong>
                {t("soil.diy.phRest")}
              </p>
              <p>
                <strong className="text-[var(--ink)]">{t("soil.diy.ergsStrong")}</strong>
                {t("soil.diy.ergsRest")}
              </p>
              <p>
                <strong className="text-[var(--ink)]">{t("soil.diy.nutrientsStrong")}</strong>
                {t("soil.diy.nutrientsRest")}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="label">{t("soil.form.inputUnits")}</span>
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
                  <option value="ppm">{t("soil.form.ppmTimesTwo")}</option>
                </select>
              </label>
              <label>
                <span className="label">{t("soil.form.soilType")}</span>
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
                  <option value="standard">{t("soil.form.standardSoil")}</option>
                  <option value="volcanic">{t("soil.form.volcanicSoil")}</option>
                </select>
                <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                  {t("soil.form.soilTypeNote")}
                </span>
              </label>
            </div>

            {/*
              DIY grid: 1 col mobile / 2 cols sm+.
              pH and ERGS span full width; nutrients pair as Ca|Mg,
              Phosphate|Potash, Nitrate|Ammonium. Lab mode keeps sm:grid-cols-3.
            */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="col-span-full sm:col-span-2">
                <label>
                  <span className="label">{t("soil.form.pH")}</span>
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
                  ariaPrefix={t("soil.form.setPhTo")}
                  onPick={fillDiyPhChip}
                />
              </div>

              <div className="col-span-full sm:col-span-2 space-y-2">
                <label>
                  <span className="label">{t("soil.form.ergsSource")}</span>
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
                    <option value="ec_pen">{t("soil.form.pocketEcPen")}</option>
                    <option value="direct_ergs">{t("soil.form.professionalErgs")}</option>
                    <option value="not_measured">{t("soil.form.noErgsSkip")}</option>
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
                        {t("soil.diy.ecMixNote")}
                      </p>
                      <span className="label" id="diy-ec-label">
                        {t("soil.form.ecConductivity")}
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
                            aria-label={t("soil.form.ecUnit")}
                          >
                            <option value="uS/cm">µS/cm</option>
                            <option value="mS/cm">mS/cm</option>
                            <option value="tds_ppm">TDS ppm</option>
                          </select>
                        </div>
                      </div>
                      <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                        {t("soil.diy.ecConvertNote")}
                      </span>
                    </>
                  ) : null}

                  {diyErgsSource === "direct_ergs" ? (
                    <label>
                      <span className="label">{t("soil.form.ergsMicromhos")}</span>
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
                      {t("soil.diy.notMeasuredNote")}
                    </p>
                  ) : null}
                </div>
              </div>

              {(
                [
                  ["diyCalcium", t("soil.form.calcium"), true],
                  ["diyMagnesium", t("soil.form.magnesium"), true],
                  ["diyPhosphate", t("soil.form.phosphate"), true],
                  ["diyPotash", t("soil.form.potash"), false],
                  ["diyNitrate", t("soil.form.nitrate"), false],
                  ["diyAmmonia", t("soil.form.ammonium"), false],
                ] as const
              ).map(([key, nutrient, required]) => {
                const unitSuffix =
                  diyNutrientUnit === "ppm" ? "ppm" : "lbs/acre";
                const label = interpolate(t("soil.form.nutrientWithUnit"), {
                  nutrient,
                  unit: unitSuffix,
                });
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
                      ariaPrefix={interpolate(t("soil.form.setNutrientTo"), {
                        nutrient,
                      })}
                      ariaUnit="lbs/acre"
                      onPick={(value) => fillDiyNutrientChip(key, value)}
                    />
                  </div>
                );
              })}
            </div>

            <TraceMineralsSection
              summary={t("soil.form.traceMinerals")}
              note={t("soil.diy.noBoronZinc")}
            >
              {(
                [
                  ["diyCopper", t("soil.form.copperPpm")],
                  ["diyIron", t("soil.form.ironPpm")],
                  ["diyManganese", t("soil.form.manganesePpm")],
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
          {t("soil.form.balanceSoil")}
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
              {t("soil.result.print")}
            </button>
            <p className="mt-2 text-xs text-[var(--ink-muted)]">
              {t("soil.result.printTip")}
            </p>
          </div>
          <SoilPrintReport
            generatedAt={reportGeneratedAt}
            mode={submittedMode}
            input={engineInput}
            result={result}
            pkReportingForm={displayedPkForm}
            outputUnit={outputUnit}
          />
        <div className="space-y-4 fade-up screen-results">
          {submittedMode === "diy" && (
            <div className="rounded-xl border border-[var(--brand)] bg-[rgba(61,90,64,0.12)] p-4 text-sm">
              {t("soil.diy.resultsBanner")}{" "}
              <Link
                href="/brix"
                className="font-medium text-[var(--brand)] underline-offset-2 hover:underline"
              >
                {t("soil.diy.measureBrix")}
              </Link>
            </div>
          )}

          {!result.extractionSupported && (
            <div className="rounded-xl border border-[var(--alert)] bg-[rgba(224,122,95,0.15)] p-4 text-sm">
              <strong>{t("soil.result.extractionWarningTitle")}</strong>
              {t("soil.result.extractionWarningBody")}
            </div>
          )}

          <div className="panel p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="display text-xl">{t("soil.result.energyRatios")}</h2>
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
                {ergsZoneLabel(result.ergsZone, t)}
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
                <dt className="text-[var(--ink-muted)]">{t("soil.result.targetPk")}</dt>
                <dd className="text-lg font-semibold">
                  {displayedTargetPToK}:1
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">
                  {t("soil.result.no3Nh4")}
                </dt>
                <dd className="text-lg font-semibold">
                  {formatNo3ToNh4Ratio(
                    result.valuesLbsPerAcre.nitrateNo3,
                    result.valuesLbsPerAcre.ammoniumNh4,
                  )}
                </dd>
                <dd className="text-xs text-[var(--ink-muted)]">
                  {t("soil.result.targetNo3Nh4")}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">{t("soil.result.dolomiticLime")}</dt>
                <dd className="text-lg font-semibold">
                  {result.dolomiticLimeAllowed
                    ? result.amendments.some((a) => a.productId === "epsomSalts")
                      ? t("soil.result.allowedEpsomPreferred")
                      : t("soil.result.allowed")
                    : t("soil.result.forbidden")}
                </dd>
              </div>
            </dl>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="display mb-3 text-xl">{t("soil.result.deficits")}</h2>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
              {(
                [
                  ["Ca", result.deficitsLbsPerAcre.calcium],
                  ["Mg", result.deficitsLbsPerAcre.magnesium],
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
              {interpolate(t("soil.result.amendments"), { unit: unitLabel })}
            </h2>
            {amendments.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">
                {t("soil.result.noAmendments")}
              </p>
            ) : (
              <>
                <ul className="space-y-3">
                  {amendments.map((a) => {
                    const isEpsom = a.productId === "epsomSalts";
                    const primaryKey =
                      outputUnit === "lbs_per_1000_sqft"
                        ? "soil.result.applyGarden"
                        : outputUnit === "kg_per_ha"
                          ? "soil.result.applyKgHa"
                          : outputUnit === "kg_per_100_m2"
                            ? "soil.result.applyKg100"
                            : "soil.result.applyAcre";
                    const primary = interpolate(t(primaryKey), {
                      amount: a.displayThisSeason.toFixed(1),
                    });
                    const followUp =
                      !isEpsom && a.displayFollowUp > 0
                        ? interpolate(t("soil.result.followUp"), {
                            amount: a.displayFollowUp.toFixed(1),
                          })
                        : "";
                    const altUnit: OutputUnit =
                      outputUnit === "lbs_per_1000_sqft" ||
                      outputUnit === "kg_per_ha" ||
                      outputUnit === "kg_per_100_m2"
                        ? outputUnit === "kg_per_100_m2"
                          ? "kg_per_ha"
                          : "lbs_per_acre"
                        : "lbs_per_1000_sqft";
                    const altFollowUp =
                      !isEpsom && a.followUpLbsPerAcre > 0
                        ? interpolate(t("soil.result.followUpAcre"), {
                            amount: fromLbsPerAcre(
                              a.followUpLbsPerAcre,
                              altUnit,
                            ).toFixed(1),
                          })
                        : "";
                    const altKey =
                      altUnit === "lbs_per_acre"
                        ? "soil.result.altAcre"
                        : altUnit === "kg_per_ha"
                          ? "soil.result.altKgHa"
                          : "soil.result.altGarden";
                    const alternate = interpolate(t(altKey), {
                      amount: fromLbsPerAcre(
                        a.thisSeasonLbsPerAcre,
                        altUnit,
                      ).toFixed(1),
                      followUp: altFollowUp,
                    });
                    const epsomRemaining =
                      isEpsom && a.followUpLbsPerAcre > 0
                        ? formatEpsomRemainingBalance(
                            a.followUpLbsPerAcre,
                            outputUnit,
                            t,
                            "soil.result",
                          )
                        : null;
                    return (
                    <li
                      key={a.product}
                      className="border-t border-[var(--line)] pt-3 first:border-t-0 first:pt-0"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <strong>{a.product}</strong>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-[var(--brand)]">
                            {primary}
                            {followUp}
                          </div>
                          <div className="mt-0.5 text-sm font-normal text-[var(--ink-muted)]">
                            {alternate}
                          </div>
                        </div>
                      </div>
                      {epsomRemaining ? (
                        <p className="mt-1 text-sm text-[var(--ink-muted)]">
                          {epsomRemaining}
                        </p>
                      ) : null}
                      <p className="mt-1 text-sm text-[var(--ink-muted)]">
                        {a.reason}
                      </p>
                    </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-sm text-[var(--ink-muted)]">
                  {t("soil.result.seeFoliarDrench")}
                </p>
              </>
            )}
          </div>

          <WhatIfSimulator
            key={`${reportNonce}-${submittedMode}-${engineInput.extraction}-${engineInput.unit}-${engineInput.pH}-${engineInput.calcium}-${engineInput.magnesium}-${engineInput.phosphateP2o5}-${engineInput.potashK2o}-${engineInput.ergs}-${result.amendments.map((a) => `${a.productId}:${a.thisSeasonLbsPerAcre}`).join("|")}`}
            baseInputs={engineInput}
            amendments={result.amendments}
            outputUnit={outputUnit}
          />

          {(result.traceAmendments && result.traceAmendments.length > 0) ||
          result.traceDeferredMessage ||
          (result.traceNotes && result.traceNotes.length > 0) ? (
            <div className="panel p-4 sm:p-5">
              <h2 className="display mb-3 text-xl">{t("soil.result.traceAmendments")}</h2>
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
            <h2 className="display mb-3 text-xl">{t("soil.result.alerts")}</h2>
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
                    {t(`soil.severity.${w.severity}`)}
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
