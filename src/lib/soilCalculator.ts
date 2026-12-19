/**
 * RBTI / Reams (Morgan Method) soil balancing engine.
 * Pure calculation module — no UI coupling.
 * Spec source: docs/rbti-rules.md
 */

import { soilEngineMsg, type SoilLang } from "@/lib/i18n/soilEngineMsg";

export type { SoilLang };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ExtractionMethod =
  | "morgan"
  | "lamotte"
  | "mehlich3"
  | "bray"
  | "olsen";

export type InputUnit = "lbs_per_acre" | "ppm";
export type OutputUnit =
  | "lbs_per_acre"
  | "lbs_per_1000_sqft"
  | "kg_per_ha"
  | "kg_per_100_m2";
export type CropType = "row_crop" | "forage";

export type ErgsZone =
  | "low_energy"
  | "optimal"
  | "elevated"
  | "salt_toxicity"
  | "not_measured";

export type BrixTier = "poor" | "average" | "good" | "excellent";

export type GrowthStage = "vegetative" | "transition" | "fruiting";

export type TraceMineral = "boron" | "copper" | "iron" | "manganese" | "zinc";

export type LeafPhCondition =
  | "acidic"
  | "balanced"
  | "alkaline"
  | "not_sure";

export interface AmendmentPurities {
  /** Elemental Ca fraction in calcitic lime (default 0.36) */
  calciticLimeCa: number;
  /** Elemental Ca fraction in gypsum (default 0.22) */
  gypsumCa: number;
  /** Total P2O5 fraction in soft rock phosphate (default 0.20) */
  softRockPhosphateP2o5: number;
  /** Secondary elemental Ca fraction contributed by SRP (default 0.20) */
  softRockPhosphateCa: number;
  /** K2O fraction in potassium sulfate 0-0-50 (default 0.50) */
  potassiumSulfateK2o: number;
}

export interface SoilTestInput {
  extraction: ExtractionMethod;
  unit: InputUnit;
  cropType: CropType;
  pH: number;
  calcium: number;
  magnesium: number;
  phosphateP2o5: number;
  potashK2o: number;
  nitrateNo3: number;
  ammoniumNh4: number;
  /** Electrical conductivity in micromhos (ERGS). Null when not measured. */
  ergs: number | null;
  purities?: Partial<AmendmentPurities>;
  /** Ideal Ca target override; default 4000 lbs/acre */
  calciumTarget?: number;
  /** Optional trace minerals in ppm. Omit or null when not tested. */
  boron?: number | null;
  copper?: number | null;
  iron?: number | null;
  manganese?: number | null;
  zinc?: number | null;
}

export interface TraceAmendment {
  mineral: TraceMineral;
  product: string;
  /** ppm shortfall to the calculation target */
  deficitPpm: number;
  /** Element lbs/acre shortfall (deficit ppm × 2) */
  deficitLbsPerAcre: number;
  /** Product lbs/acre: deficit lbs / element fraction */
  productLbsPerAcre: number;
  instruction: string;
}

export interface WarningFlag {
  code: string;
  severity: "info" | "warning" | "critical";
  message: string;
}

/** Stable amendment id for What-If sliders across language toggles. */
export type AmendmentProductId =
  | "softRockPhosphate"
  | "calciticLime"
  | "gypsum"
  | "potassiumSulfate"
  | "calciumNitrate"
  | "ammoniumSulfate"
  | "epsomSalts";

export interface AmendmentRecommendation {
  /** Stable id; display name is localized in `product`. */
  productId: AmendmentProductId;
  product: string;
  /** Product weight in lbs/acre before output-unit conversion */
  lbsPerAcre: number;
  /** Portion applied this season (capped products) */
  thisSeasonLbsPerAcre: number;
  /** Remainder to split into follow-up seasons */
  followUpLbsPerAcre: number;
  reason: string;
}

export interface SoilBalanceResult {
  extractionSupported: boolean;
  valuesLbsPerAcre: {
    calcium: number;
    magnesium: number;
    phosphateP2o5: number;
    potashK2o: number;
    nitrateNo3: number;
    ammoniumNh4: number;
  };
  targetsLbsPerAcre: {
    calcium: number;
    magnesium: number;
    magnesiumMin: number;
    magnesiumMax: number;
    phosphateP2o5: number;
    potashK2o: number;
    nitrateNo3: number;
    ammoniumNh4: number;
    pH: number;
  };
  ratios: {
    caToMg: number | null;
    pToK: number | null;
    targetPToK: number;
  };
  deficitsLbsPerAcre: {
    calcium: number;
    magnesium: number;
    phosphateP2o5: number;
    potashK2o: number;
    nitrateNo3: number;
    ammoniumNh4: number;
  };
  ergsZone: ErgsZone;
  ergsMessage: string;
  dolomiticLimeAllowed: boolean;
  amendments: AmendmentRecommendation[];
  warnings: WarningFlag[];
  /** Present only when at least one trace recommendation was generated. */
  traceAmendments?: TraceAmendment[];
  /** Present only when traces were entered but primary macros/ERGS must be stabilized first. */
  traceDeferredMessage?: string;
  /** Present only when a high-pH iron lockout note was generated. */
  traceNotes?: string[];
}

export interface CropBrixEntry {
  name: string;
  category: "fruits" | "vegetables" | "grasses";
  poor: number;
  average: number;
  good: number;
  excellent: number;
}

export interface BrixClassification {
  crop: CropBrixEntry;
  reading: number;
  tier: BrixTier;
  insectImmunity: boolean;
  calciumPhosphateBottleneck: boolean;
}

export interface FoliarAdviceInput {
  growthStage: GrowthStage;
  sapBrix: number;
  cropName?: string;
  leafOrSoilPh: LeafPhCondition;
}

export interface FoliarAdviceResult {
  goal: string;
  focusInputs: string[];
  avoid: string[];
  /** Dedicated tip driven by acidic / balanced / alkaline / not sure */
  phTip: string;
  brix?: BrixClassification;
  safety: string[];
  notes: string[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const DEFAULT_PURITIES: AmendmentPurities = {
  calciticLimeCa: 0.36,
  gypsumCa: 0.22,
  softRockPhosphateP2o5: 0.2,
  softRockPhosphateCa: 0.2,
  potassiumSulfateK2o: 0.5,
};

export const IDEAL_PH = 6.4;
export const PH_RANGE = { min: 6.2, max: 6.8 } as const;
export const CA_MIN = 2000;
export const CA_IDEAL = 4000;
export const MG_MIN = 285;
export const MG_MAX = 570;
export const CA_MG_RATIO_IDEAL = 7;
export const CA_MG_RATIO_WARN = 6.5;
/** Magnesium target when calcium is below the 2,000 lbs/acre minimum. */
export const MG_TARGET_BELOW_CA_MIN = 428;
export const P2O5_IDEAL = 400;
export const P2O5_MIN = 200;
export const K2O_ROW_CROP = 200;
export const K2O_FORAGE = 100;
/** Products that raise magnesium. Withheld when Ca:Mg is tighter than 7:1. */
export const MAGNESIUM_AMENDMENT_PATTERN =
  /epsom|dolomitic|dolomítica|magnesium|magnesio/i;
export const NO3_IDEAL = 40;
export const NH4_IDEAL = 40;
/** Elemental N fraction in ammonium sulfate (21-0-0). */
export const AMMONIUM_SULFATE_N = 0.21;
/** Total N fraction in calcium nitrate (15.5-0-0) — used for NH₄ substitution at low pH. */
export const CALCIUM_NITRATE_N = 0.155;
/** NO₃-N fraction in calcium nitrate (≈14.5% NO₃-N, 1% NH₄-N). */
export const CALCIUM_NITRATE_NO3_N = 0.145;
/** Elemental Ca fraction in calcium nitrate (≈19% Ca). */
export const CALCIUM_NITRATE_CA = 0.19;
/** NH₄-N fraction contributed by calcium nitrate (≈1%). */
export const CALCIUM_NITRATE_NH4_N = 0.01;
/** Elemental Mg fraction in Epsom salts (MgSO₄·7H₂O ≈ 9.8% Mg). */
export const EPSOM_SALTS_MG = 0.098;
/** Ammonium sulfate is withheld below this pH because it acidifies soil. */
export const PH_AMMONIUM_SULFATE_MIN = 6.0;
/** Max ammonium sulfate per application (lbs/acre). */
export const AMMONIUM_SULFATE_APPLICATION_CAP = 100;
/** Max calcium nitrate per application (lbs/acre) — same safety split as ammonium sulfate. */
export const CALCIUM_NITRATE_APPLICATION_CAP = AMMONIUM_SULFATE_APPLICATION_CAP;
/**
 * Max Epsom salts per application: 10 lbs/1,000 sq ft ≈ 435.6 lbs/acre.
 * (10 × LBS_ACRE_TO_1000_SQFT once that constant is in scope below.)
 */
export const EPSOM_SALTS_CAP_LBS_PER_1000_SQFT = 10;
export const LIME_GYPSUM_SEASON_CAP = 2000;
/** ERGS at or above this value lock out all soluble/mineral amendments. */
export const ERGS_LOCKOUT = 1000;
/** Conservative cut applied to soluble fertilizer rates when ERGS is not measured. */
export const UNMEASURED_ERGS_SOLUBLE_FACTOR = 0.5;
export const ERGS_NOT_MEASURED_MESSAGE = "Not Measured";
/**
 * Soluble fertilizers whose rates are halved when ERGS is not measured.
 * Lime, gypsum, and soft rock phosphate stay at the full mineral rate.
 */
export const SOLUBLE_FERTILIZER_PRODUCTS = [
  "Potassium Sulfate (0-0-50)",
  "Ammonium Sulfate",
  "Calcium Nitrate",
  "Epsom Salts",
] as const;
export const PPM_TO_LBS_PER_ACRE = 2;
export const LBS_ACRE_TO_1000_SQFT = 43.56;
/** Display-only: lbs/acre → kg/ha (1 acre ≈ 0.404686 ha; 1 lb ≈ 0.453592 kg). */
export const LBS_ACRE_TO_KG_HA = 1.12085;
/** Max Epsom salts per application in lbs/acre (10 lbs/1,000 sq ft). */
export const EPSOM_SALTS_APPLICATION_CAP =
  EPSOM_SALTS_CAP_LBS_PER_1000_SQFT * LBS_ACRE_TO_1000_SQFT;
/** Max Epsom salts applications per season (Stage 1 seasonal split). */
export const EPSOM_SALTS_SEASON_APPLICATIONS = 2;
export const EPSOM_SALTS_SEASON_CAP =
  EPSOM_SALTS_APPLICATION_CAP * EPSOM_SALTS_SEASON_APPLICATIONS;
export const INSECT_IMMUNITY_BRIX = 12;

/**
 * Grower-facing deferral text. Lists only the gates that actually fired:
 * Ca deficit > 500, P deficit > 100, ERGS >= 1000.
 */
export function buildTraceDeferredMessage(
  calciumDeficit: number,
  phosphateDeficit: number,
  ergs: number | null,
  lang: SoilLang = "en",
): string {
  const macros: string[] = [];
  if (calciumDeficit > 500) {
    macros.push(soilEngineMsg(lang, "soil.engine.element.calcium"));
  }
  if (phosphateDeficit > 100) {
    macros.push(soilEngineMsg(lang, "soil.engine.element.phosphorus"));
  }
  const ergsDeferred = ergsTriggersLockout(ergs);
  const macrosList = macros.join(", ");

  if (macros.length > 0 && ergsDeferred) {
    return soilEngineMsg(lang, "soil.engine.trace.deferMacrosAndErgs", {
      macros: macrosList,
    });
  }
  if (macros.length > 0) {
    return soilEngineMsg(lang, "soil.engine.trace.deferMacros", {
      macros: macrosList,
    });
  }
  return soilEngineMsg(lang, "soil.engine.trace.deferErgs");
}

/** Exact grower note when soil pH is above the RBTI window and Iron is deficient. */
export const HIGH_PH_IRON_NOTE =
  "High pH locks up soil Iron. Do not apply Iron Sulfate to soil. Apply chelated Iron (Fe-EDDHA) as a foliar spray, or acidify the soil with elemental sulfur before applying Iron.";

/** Acceptable ranges in ppm. Copper, iron, manganese, and boron stay on these floors. */
export const TRACE_TARGETS_PPM: Record<
  TraceMineral,
  { min: number; max: number }
> = {
  copper: { min: 0.8, max: 2.5 },
  iron: { min: 10, max: 25 },
  zinc: { min: 1, max: 6 },
  manganese: { min: 8, max: 30 },
  boron: { min: 0.8, max: 1.2 },
};

/**
 * ppm target used for product-rate math.
 * Zinc uses 2 ppm. The other traces use their existing deficiency floors.
 */
export const TRACE_CALCULATION_TARGETS_PPM: Record<TraceMineral, number> = {
  copper: TRACE_TARGETS_PPM.copper.min,
  iron: TRACE_TARGETS_PPM.iron.min,
  zinc: 2,
  manganese: TRACE_TARGETS_PPM.manganese.min,
  boron: TRACE_TARGETS_PPM.boron.min,
};

export const TRACE_PRODUCTS: Record<TraceMineral, string> = {
  boron: "Solubor",
  copper: "Copper Sulfate",
  iron: "Ferrous Sulfate",
  manganese: "Manganese Sulfate",
  zinc: "Zinc Sulfate (Monohydrate)",
};

export const TRACE_ELEMENT_NAMES: Record<TraceMineral, string> = {
  boron: "Boron",
  copper: "Copper",
  iron: "Iron",
  manganese: "Manganese",
  zinc: "Zinc",
};

/** Element fraction in the recommended product. */
export const TRACE_PRODUCT_FRACTIONS: Record<TraceMineral, number> = {
  boron: 0.2,
  copper: 0.25,
  iron: 0.2,
  manganese: 0.32,
  zinc: 0.36,
};

const TRACE_MINERALS: readonly TraceMineral[] = [
  "boron",
  "copper",
  "iron",
  "manganese",
  "zinc",
];

export const UNSUPPORTED_EXTRACTIONS: ExtractionMethod[] = [
  "mehlich3",
  "bray",
  "olsen",
];

const PRODUCT_MSG_KEY: Record<AmendmentProductId, string> = {
  softRockPhosphate: "soil.engine.product.softRockPhosphate",
  calciticLime: "soil.engine.product.calciticLime",
  gypsum: "soil.engine.product.gypsum",
  potassiumSulfate: "soil.engine.product.potassiumSulfate",
  calciumNitrate: "soil.engine.product.calciumNitrate",
  ammoniumSulfate: "soil.engine.product.ammoniumSulfate",
  epsomSalts: "soil.engine.product.epsomSalts",
};

const TRACE_PRODUCT_MSG_KEY: Record<TraceMineral, string> = {
  boron: "soil.engine.product.solubor",
  copper: "soil.engine.product.copperSulfate",
  iron: "soil.engine.product.ferrousSulfate",
  manganese: "soil.engine.product.manganeseSulfate",
  zinc: "soil.engine.product.zincSulfate",
};

const TRACE_ELEMENT_MSG_KEY: Record<TraceMineral, string> = {
  boron: "soil.engine.element.boron",
  copper: "soil.engine.element.copper",
  iron: "soil.engine.element.iron",
  manganese: "soil.engine.element.manganese",
  zinc: "soil.engine.element.zinc",
};

function localizedProduct(lang: SoilLang, id: AmendmentProductId): string {
  return soilEngineMsg(lang, PRODUCT_MSG_KEY[id]);
}

function localizedTraceProduct(lang: SoilLang, mineral: TraceMineral): string {
  return soilEngineMsg(lang, TRACE_PRODUCT_MSG_KEY[mineral]);
}

function localizedTraceElement(lang: SoilLang, mineral: TraceMineral): string {
  return soilEngineMsg(lang, TRACE_ELEMENT_MSG_KEY[mineral]);
}

/**
 * Carey Reams °Brix benchmarks (Poor / Average / Good / Excellent) — full 58-crop set.
 *
 * Priority: `docs/rbti-rules.md` for crops listed there. Remaining tiers come from the
 * classic Carey Reams Brix Index chart (widely circulated Reams-attributed table;
 * Transpac “Brix Index Food Quality Chart” used as the matching 58-crop layout).
 * The uploaded 1957 Reams booklet and Skow pH & Energy PDF do **not** contain this table.
 */
export const CROP_BRIX_TABLE: CropBrixEntry[] = [
  // Fruits (25)
  { name: "Apples", category: "fruits", poor: 6, average: 10, good: 14, excellent: 18 },
  { name: "Avocados", category: "fruits", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Bananas", category: "fruits", poor: 8, average: 10, good: 12, excellent: 14 },
  { name: "Blueberries", category: "fruits", poor: 10, average: 14, good: 16, excellent: 20 },
  { name: "Cantaloupe", category: "fruits", poor: 8, average: 12, good: 14, excellent: 16 },
  { name: "Casaba", category: "fruits", poor: 8, average: 10, good: 12, excellent: 14 },
  { name: "Cherries", category: "fruits", poor: 6, average: 8, good: 14, excellent: 16 },
  { name: "Coconut", category: "fruits", poor: 8, average: 10, good: 12, excellent: 14 },
  { name: "Grapes", category: "fruits", poor: 8, average: 12, good: 16, excellent: 20 },
  { name: "Grapefruit", category: "fruits", poor: 6, average: 10, good: 14, excellent: 18 },
  { name: "Honeydew", category: "fruits", poor: 8, average: 10, good: 12, excellent: 14 },
  { name: "Kumquat", category: "fruits", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Lemons", category: "fruits", poor: 4, average: 6, good: 8, excellent: 12 },
  { name: "Limes", category: "fruits", poor: 4, average: 6, good: 10, excellent: 12 },
  { name: "Mangos", category: "fruits", poor: 4, average: 6, good: 10, excellent: 14 },
  { name: "Oranges", category: "fruits", poor: 6, average: 10, good: 16, excellent: 20 },
  { name: "Papayas", category: "fruits", poor: 6, average: 10, good: 18, excellent: 22 },
  { name: "Peaches", category: "fruits", poor: 6, average: 10, good: 14, excellent: 18 },
  { name: "Pears", category: "fruits", poor: 6, average: 10, good: 12, excellent: 14 },
  { name: "Pineapple", category: "fruits", poor: 12, average: 14, good: 20, excellent: 22 },
  { name: "Raisins", category: "fruits", poor: 60, average: 70, good: 75, excellent: 80 },
  { name: "Raspberries", category: "fruits", poor: 6, average: 8, good: 12, excellent: 14 },
  { name: "Strawberries", category: "fruits", poor: 6, average: 10, good: 14, excellent: 16 },
  { name: "Tomatoes", category: "fruits", poor: 4, average: 6, good: 8, excellent: 12 },
  { name: "Watermelons", category: "fruits", poor: 8, average: 12, good: 14, excellent: 16 },
  // Grasses / grains (3)
  { name: "Alfalfa", category: "grasses", poor: 4, average: 8, good: 16, excellent: 22 },
  { name: "Pasture Grains", category: "grasses", poor: 6, average: 10, good: 14, excellent: 18 },
  { name: "Sorghum", category: "grasses", poor: 6, average: 10, good: 22, excellent: 30 },
  // Vegetables (30)
  { name: "Asparagus", category: "vegetables", poor: 2, average: 4, good: 6, excellent: 8 },
  { name: "Beets", category: "vegetables", poor: 6, average: 8, good: 10, excellent: 12 },
  { name: "Bell Peppers", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 12 },
  { name: "Broccoli", category: "vegetables", poor: 6, average: 8, good: 10, excellent: 12 },
  { name: "Cabbage", category: "vegetables", poor: 6, average: 8, good: 10, excellent: 12 },
  { name: "Carrots", category: "vegetables", poor: 4, average: 6, good: 12, excellent: 18 },
  { name: "Cauliflower", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Celery", category: "vegetables", poor: 4, average: 6, good: 10, excellent: 12 },
  { name: "Corn Stalks", category: "vegetables", poor: 4, average: 8, good: 14, excellent: 20 },
  { name: "Corn (Young)", category: "vegetables", poor: 6, average: 10, good: 18, excellent: 24 },
  { name: "Cow Peas", category: "vegetables", poor: 4, average: 6, good: 10, excellent: 12 },
  { name: "Cucumbers", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 12 },
  { name: "Endives", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "English Peas", category: "vegetables", poor: 8, average: 10, good: 12, excellent: 14 },
  { name: "Escarole", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Field Peas", category: "vegetables", poor: 4, average: 6, good: 10, excellent: 12 },
  { name: "Green Beans", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Hot Peppers", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Kohlrabi", category: "vegetables", poor: 6, average: 8, good: 10, excellent: 12 },
  { name: "Lettuce", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Onions", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Parsley", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Peanuts", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Potatoes", category: "vegetables", poor: 3, average: 5, good: 7, excellent: 8 },
  { name: "Potatoes, Sweet", category: "vegetables", poor: 6, average: 8, good: 10, excellent: 14 },
  { name: "Romaine", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
  { name: "Rutabagas", category: "vegetables", poor: 4, average: 6, good: 10, excellent: 12 },
  { name: "Squash", category: "vegetables", poor: 6, average: 8, good: 12, excellent: 14 },
  { name: "Sweet Corn", category: "vegetables", poor: 6, average: 10, good: 18, excellent: 24 },
  { name: "Turnips", category: "vegetables", poor: 4, average: 6, good: 8, excellent: 10 },
];

// ---------------------------------------------------------------------------
// Unit helpers
// ---------------------------------------------------------------------------

export function toLbsPerAcre(value: number, unit: InputUnit): number {
  if (unit === "ppm") return value * PPM_TO_LBS_PER_ACRE;
  return value;
}

export function fromLbsPerAcre(lbsPerAcre: number, unit: OutputUnit): number {
  if (unit === "lbs_per_1000_sqft") return lbsPerAcre / LBS_ACRE_TO_1000_SQFT;
  if (unit === "kg_per_ha") return lbsPerAcre * LBS_ACRE_TO_KG_HA;
  if (unit === "kg_per_100_m2") return (lbsPerAcre * LBS_ACRE_TO_KG_HA) / 100;
  return lbsPerAcre;
}

/** Short label for a recommendation/output unit (English; print stays English). */
export function outputUnitLabel(unit: OutputUnit): string {
  switch (unit) {
    case "lbs_per_1000_sqft":
      return "lbs/1,000 sq ft";
    case "kg_per_ha":
      return "kg/ha";
    case "kg_per_100_m2":
      return "kg/100 m²";
    case "lbs_per_acre":
    default:
      return "lbs/acre";
  }
}

export function convertAmendmentWeights(
  amendments: AmendmentRecommendation[],
  unit: OutputUnit,
): Array<
  AmendmentRecommendation & {
    displayAmount: number;
    displayThisSeason: number;
    displayFollowUp: number;
    displayUnit: OutputUnit;
  }
> {
  return amendments.map((a) => ({
    ...a,
    displayAmount: fromLbsPerAcre(a.lbsPerAcre, unit),
    displayThisSeason: fromLbsPerAcre(a.thisSeasonLbsPerAcre, unit),
    displayFollowUp: fromLbsPerAcre(a.followUpLbsPerAcre, unit),
    displayUnit: unit,
  }));
}

/** Product weights applied in a what-if pass, always in lbs/acre. */
export interface AppliedAmendmentsLbsPerAcre {
  calciticLime?: number;
  gypsum?: number;
  softRockPhosphate?: number;
  potassiumSulfate?: number;
}

export interface SimulatedAmendmentRatios {
  caToMg: number | null;
  pToK: number | null;
}

function appliedProductLbs(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) return 0;
  return value;
}

function ratioOrNull(numerator: number, denominator: number): number | null {
  const ratio =
    denominator > 0
      ? numerator / denominator
      : numerator > 0
        ? Infinity
        : null;
  if (ratio === Infinity || ratio === null) return null;
  return round1(ratio);
}

/**
 * Project Ca:Mg and P:K after applying slider amounts.
 * Uses the same product percentages as the balance engine and does not
 * rerun amendment recommendations or warnings.
 */
export function simulateAmendments(
  baseInputs: SoilTestInput,
  appliedAmendments: AppliedAmendmentsLbsPerAcre,
): SimulatedAmendmentRatios {
  const purities = mergePurities(baseInputs.purities);
  const limeLbs = appliedProductLbs(appliedAmendments.calciticLime);
  const gypsumLbs = appliedProductLbs(appliedAmendments.gypsum);
  const softRockLbs = appliedProductLbs(appliedAmendments.softRockPhosphate);
  const potassiumLbs = appliedProductLbs(appliedAmendments.potassiumSulfate);

  const calcium =
    toLbsPerAcre(baseInputs.calcium, baseInputs.unit) +
    limeLbs * purities.calciticLimeCa +
    gypsumLbs * purities.gypsumCa +
    softRockLbs * purities.softRockPhosphateCa;
  const magnesium = toLbsPerAcre(baseInputs.magnesium, baseInputs.unit);
  const phosphateP2o5 =
    toLbsPerAcre(baseInputs.phosphateP2o5, baseInputs.unit) +
    softRockLbs * purities.softRockPhosphateP2o5;
  const potashK2o =
    toLbsPerAcre(baseInputs.potashK2o, baseInputs.unit) +
    potassiumLbs * purities.potassiumSulfateK2o;

  return {
    caToMg: ratioOrNull(calcium, magnesium),
    pToK: ratioOrNull(phosphateP2o5, potashK2o),
  };
}

// ---------------------------------------------------------------------------
// ERGS / targets / ratios
// ---------------------------------------------------------------------------

export function isErgsMeasured(ergs: number | null | undefined): ergs is number {
  return ergs !== null && ergs !== undefined && Number.isFinite(ergs);
}

export function classifyErgs(
  ergs: number,
  lang: SoilLang = "en",
): { zone: ErgsZone; message: string } {
  if (ergs < 200) {
    return {
      zone: "low_energy",
      message: soilEngineMsg(lang, "soil.engine.ergs.lowEnergy"),
    };
  }
  if (ergs <= 600) {
    return {
      zone: "optimal",
      message: soilEngineMsg(lang, "soil.engine.ergs.optimal"),
    };
  }
  if (ergs < ERGS_LOCKOUT) {
    return {
      zone: "elevated",
      message: soilEngineMsg(lang, "soil.engine.ergs.elevated"),
    };
  }
  return {
    zone: "salt_toxicity",
    message: soilEngineMsg(lang, "soil.engine.ergs.saltToxicity"),
  };
}

/** Null / missing ERGS is unmeasured — never coerced to 0 / low energy. */
export function classifyErgsReading(
  ergs: number | null | undefined,
  lang: SoilLang = "en",
): { zone: ErgsZone; message: string } {
  if (!isErgsMeasured(ergs)) {
    return {
      zone: "not_measured",
      message: soilEngineMsg(lang, "soil.engine.ergs.notMeasured"),
    };
  }
  return classifyErgs(ergs, lang);
}

export function ergsTriggersLockout(ergs: number | null | undefined): boolean {
  return isErgsMeasured(ergs) && ergs >= ERGS_LOCKOUT;
}

function solubleRateFactor(ergs: number | null | undefined): number {
  return isErgsMeasured(ergs) ? 1 : UNMEASURED_ERGS_SOLUBLE_FACTOR;
}

function unmeasuredSolubleReason(
  reason: string,
  ergs: number | null,
  lang: SoilLang = "en",
): string {
  if (isErgsMeasured(ergs)) return reason;
  return soilEngineMsg(lang, "soil.engine.reason.unmeasuredSoluble", { reason });
}

export function potashTarget(cropType: CropType): number {
  return cropType === "forage" ? K2O_FORAGE : K2O_ROW_CROP;
}

export function targetPToKRatio(cropType: CropType): number {
  return cropType === "forage" ? 4 : 2;
}

/**
 * Magnesium target from the 7:1 Ca:Mg ratio, capped at MG_MAX (570).
 * Calcium at or above 2,000 lbs/acre: min(Ca / 7, MG_MAX).
 * Calcium below 2,000 lbs/acre: fixed 428 lbs/acre.
 */
export function magnesiumTarget(currentCa: number): number {
  if (currentCa >= CA_MIN) {
    return Math.min(currentCa / CA_MG_RATIO_IDEAL, MG_MAX);
  }
  return MG_TARGET_BELOW_CA_MIN;
}

/**
 * Phosphate target from oxide K₂O and crop type, capped at P2O5_IDEAL (400).
 * K₂O at or below 200: 400 lbs/acre P₂O₅.
 * K₂O above 200: min(K₂O × ratio, P2O5_IDEAL).
 * Call only after P and K are in oxide form.
 */
export function phosphateTarget(
  currentK2o: number,
  cropType: CropType,
): number {
  if (currentK2o <= K2O_ROW_CROP) return P2O5_IDEAL;
  return Math.min(currentK2o * targetPToKRatio(cropType), P2O5_IDEAL);
}

function isMagnesiumAmendment(product: string): boolean {
  return MAGNESIUM_AMENDMENT_PATTERN.test(product);
}

function mergePurities(partial?: Partial<AmendmentPurities>): AmendmentPurities {
  return { ...DEFAULT_PURITIES, ...partial };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function flooredDeficit(target: number, current: number): number {
  return Math.max(0, target - current);
}

function splitSeasonCap(totalLbs: number, cap: number): {
  thisSeason: number;
  followUp: number;
} {
  if (totalLbs <= cap) return { thisSeason: totalLbs, followUp: 0 };
  return { thisSeason: cap, followUp: totalLbs - cap };
}

function followUpSeasons(followUpLbs: number, cap: number): number {
  if (followUpLbs <= 0 || cap <= 0) return 0;
  return Math.ceil(followUpLbs / cap);
}

function applicationCount(thisSeasonLbs: number, perAppCap: number): number {
  if (thisSeasonLbs <= 0 || perAppCap <= 0) return 0;
  return Math.ceil(thisSeasonLbs / perAppCap);
}

function isEnteredTrace(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && Number.isFinite(value);
}

function hasAnyTraceInput(input: SoilTestInput): boolean {
  return TRACE_MINERALS.some((mineral) => isEnteredTrace(input[mineral]));
}

/**
 * Optional trace-mineral pass. Blank traces are ignored. Recommendations
 * appear only after Ca, P, and ERGS are stable enough to amend traces.
 */
export function generateTraceRecommendations(
  input: SoilTestInput,
  result: SoilBalanceResult,
  lang: SoilLang = "en",
): Pick<
  SoilBalanceResult,
  "traceAmendments" | "traceDeferredMessage" | "traceNotes"
> {
  if (!hasAnyTraceInput(input)) {
    return {};
  }

  const calcium = toLbsPerAcre(input.calcium, input.unit);
  const phosphateP2o5 = toLbsPerAcre(input.phosphateP2o5, input.unit);
  const calciumTarget = input.calciumTarget ?? result.targetsLbsPerAcre.calcium;
  const calciumDeficit = flooredDeficit(calciumTarget, calcium);
  const phosphateDeficit = flooredDeficit(
    result.targetsLbsPerAcre.phosphateP2o5,
    phosphateP2o5,
  );
  const macrosReady =
    calciumDeficit <= 500 &&
    phosphateDeficit <= 100 &&
    !ergsTriggersLockout(input.ergs);

  if (!macrosReady) {
    return {
      traceDeferredMessage: buildTraceDeferredMessage(
        calciumDeficit,
        phosphateDeficit,
        input.ergs,
        lang,
      ),
    };
  }

  const traceAmendments: TraceAmendment[] = [];
  const traceNotes: string[] = [];
  for (const mineral of TRACE_MINERALS) {
    const reading = input[mineral];
    if (!isEnteredTrace(reading)) continue;
    const targetPpm = TRACE_CALCULATION_TARGETS_PPM[mineral];
    if (reading >= targetPpm) continue;

    // High pH locks Iron; skip Ferrous Sulfate before the standard iron rate.
    if (mineral === "iron" && input.pH > PH_RANGE.max) {
      traceNotes.push(soilEngineMsg(lang, "soil.engine.trace.highPhIron"));
      continue;
    }

    const deficitPpm = targetPpm - reading;
    const deficitLbsPerAcre = deficitPpm * PPM_TO_LBS_PER_ACRE;
    const product = localizedTraceProduct(lang, mineral);
    const productLbsPerAcre = deficitLbsPerAcre / TRACE_PRODUCT_FRACTIONS[mineral];
    const solubleFactor = solubleRateFactor(input.ergs);
    const displayProductLbs = round1(productLbsPerAcre * solubleFactor);
    const displayElementLbs = round1(deficitLbsPerAcre * solubleFactor);
    const elementName = localizedTraceElement(lang, mineral);
    traceAmendments.push({
      mineral,
      product,
      deficitPpm: round1(deficitPpm),
      deficitLbsPerAcre: displayElementLbs,
      productLbsPerAcre: displayProductLbs,
      instruction: soilEngineMsg(lang, "soil.engine.trace.instruction", {
        productLbs: String(displayProductLbs),
        product,
        elementLbs: String(displayElementLbs),
        element: elementName,
      }),
    });
  }

  const traces: Pick<
    SoilBalanceResult,
    "traceAmendments" | "traceDeferredMessage" | "traceNotes"
  > = {};
  if (traceAmendments.length > 0) traces.traceAmendments = traceAmendments;
  if (traceNotes.length > 0) traces.traceNotes = traceNotes;
  return traces;
}

// ---------------------------------------------------------------------------
// Core soil balance
// ---------------------------------------------------------------------------

export function calculateSoilBalance(
  input: SoilTestInput,
  lang: SoilLang = "en",
): SoilBalanceResult {
  const warnings: WarningFlag[] = [];
  const purities = mergePurities(input.purities);
  const extractionSupported = !UNSUPPORTED_EXTRACTIONS.includes(input.extraction);

  if (!extractionSupported) {
    warnings.push({
      code: "extraction_unsupported",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.extractionUnsupported"),
    });
  }

  if (input.extraction === "lamotte") {
    warnings.push({
      code: "lamotte_note",
      severity: "info",
      message: soilEngineMsg(lang, "soil.engine.warn.lamotteNote"),
    });
  }

  // Ratio math runs only after unit conversion. Lab P and K already arrive
  // in oxide form from fromLab; the engine treats phosphateP2o5 / potashK2o
  // as P₂O₅ / K₂O.
  const calcium = toLbsPerAcre(input.calcium, input.unit);
  const magnesium = toLbsPerAcre(input.magnesium, input.unit);
  const phosphateP2o5 = toLbsPerAcre(input.phosphateP2o5, input.unit);
  const potashK2o = toLbsPerAcre(input.potashK2o, input.unit);
  const nitrateNo3 = toLbsPerAcre(input.nitrateNo3, input.unit);
  const ammoniumNh4 = toLbsPerAcre(input.ammoniumNh4, input.unit);

  const calciumTarget = input.calciumTarget ?? CA_IDEAL;
  const magnesiumTargetLbs = magnesiumTarget(calcium);
  const phosphateTargetLbs = phosphateTarget(potashK2o, input.cropType);
  const kTarget = potashTarget(input.cropType);
  const pToKTarget = targetPToKRatio(input.cropType);

  const caToMg =
    magnesium > 0 ? calcium / magnesium : calcium > 0 ? Infinity : null;
  const pToK =
    potashK2o > 0
      ? phosphateP2o5 / potashK2o
      : phosphateP2o5 > 0
        ? Infinity
        : null;

  if (input.pH < PH_RANGE.min || input.pH > PH_RANGE.max) {
    warnings.push({
      code: "ph_out_of_range",
      severity: "warning",
      message: soilEngineMsg(lang, "soil.engine.warn.phOutOfRange", {
        ph: String(input.pH),
        min: String(PH_RANGE.min),
        max: String(PH_RANGE.max),
        ideal: String(IDEAL_PH),
      }),
    });
  }

  const caMgRatioTight =
    caToMg !== null &&
    caToMg !== Infinity &&
    caToMg < CA_MG_RATIO_IDEAL;

  const dolomiticLimeAllowed = false;

  if (caToMg !== null && caToMg !== Infinity && Math.abs(caToMg - CA_MG_RATIO_IDEAL) > 1.5) {
    warnings.push({
      code: "ca_mg_ratio",
      severity: "info",
      message: soilEngineMsg(lang, "soil.engine.warn.caMgRatio", {
        ratio: String(round1(caToMg)),
        ideal: String(CA_MG_RATIO_IDEAL),
      }),
    });
  }

  const ergs = classifyErgsReading(input.ergs, lang);
  if (ergs.zone === "salt_toxicity") {
    warnings.push({
      code: "ergs_salt_toxicity",
      severity: "critical",
      message: ergs.message,
    });
  } else if (ergs.zone === "elevated") {
    warnings.push({
      code: "ergs_elevated",
      severity: "warning",
      message: ergs.message,
    });
  } else if (ergs.zone === "low_energy") {
    warnings.push({
      code: "ergs_low",
      severity: "warning",
      message: ergs.message,
    });
  } else if (ergs.zone === "not_measured") {
    warnings.push({
      code: "ergs_not_measured",
      severity: "info",
      message: soilEngineMsg(lang, "soil.engine.ergs.notMeasuredRates"),
    });
  }

  warnings.push({
    code: "no_muriate",
    severity: "info",
    message: soilEngineMsg(lang, "soil.engine.warn.noMuriate"),
  });

  // Deficits (floored at 0). Nitrate and ammonium stay independent at input;
  // calcium nitrate for NO₃ may credit a small NH₄ amount before ammonium sulfate.
  const calciumNeededForRatio =
    caMgRatioTight && magnesium > 0
      ? magnesium * CA_MG_RATIO_IDEAL
      : 0;
  const calciumAmendmentTarget = Math.max(
    calciumTarget,
    calciumNeededForRatio,
  );
  let calciumDeficit = flooredDeficit(calciumAmendmentTarget, calcium);
  const phosphateDeficit = flooredDeficit(phosphateTargetLbs, phosphateP2o5);
  const potashDeficitRaw = flooredDeficit(kTarget, potashK2o);
  const nitrateDeficit = flooredDeficit(NO3_IDEAL, nitrateNo3);
  let ammoniumDeficit = flooredDeficit(NH4_IDEAL, ammoniumNh4);
  /**
   * Mg deficit toward the dynamic 7:1 target only when the ratio is wide
   * (Ca:Mg > 7). Tight or ideal ratios keep magnesium deficit at 0 (withheld).
   */
  const caMgRatioWide =
    caToMg !== null && caToMg !== Infinity && caToMg > CA_MG_RATIO_IDEAL;
  const magnesiumDeficit =
    caMgRatioWide && magnesium < magnesiumTargetLbs
      ? flooredDeficit(magnesiumTargetLbs, magnesium)
      : 0;

  // Order: SRP (Ca credit) → Calcium Nitrate for NO₃ (Ca + NH₄ credits) →
  // lime/gypsum → SOP → Ammonium Sulfate / low-pH Calcium Nitrate → Epsom.
  const amendments: AmendmentRecommendation[] = [];
  const haltSoluble = ergsTriggersLockout(input.ergs);
  const solubleFactor = solubleRateFactor(input.ergs);

  let softRockLbs = 0;
  let softRockCaCredit = 0;
  if (phosphateDeficit > 0 && !haltSoluble) {
    softRockLbs = phosphateDeficit / purities.softRockPhosphateP2o5;
    softRockCaCredit = softRockLbs * purities.softRockPhosphateCa;
    calciumDeficit = Math.max(0, calciumDeficit - softRockCaCredit);
    const srpSplit = splitSeasonCap(softRockLbs, LIME_GYPSUM_SEASON_CAP);
    let srpReason = soilEngineMsg(lang, "soil.engine.reason.softRock", {
      deficit: String(round1(phosphateDeficit)),
      pct: String(Math.round(purities.softRockPhosphateP2o5 * 100)),
    });
    if (srpSplit.followUp > 0) {
      srpReason = `${srpReason} ${soilEngineMsg(lang, "soil.engine.split.seasonFollowUp", {
        thisSeason: String(round1(srpSplit.thisSeason)),
        followUp: String(round1(srpSplit.followUp)),
        seasons: String(followUpSeasons(srpSplit.followUp, LIME_GYPSUM_SEASON_CAP)),
        cap: String(LIME_GYPSUM_SEASON_CAP),
      })}`;
    }
    amendments.push({
      productId: "softRockPhosphate",
      product: localizedProduct(lang, "softRockPhosphate"),
      lbsPerAcre: round1(softRockLbs),
      thisSeasonLbsPerAcre: round1(srpSplit.thisSeason),
      followUpLbsPerAcre: round1(srpSplit.followUp),
      reason: srpReason,
    });
    if (softRockLbs > LIME_GYPSUM_SEASON_CAP) {
      warnings.push({
        code: "soft_rock_cap",
        severity: "warning",
        message: soilEngineMsg(lang, "soil.engine.warn.softRockCap", {
          cap: String(LIME_GYPSUM_SEASON_CAP),
          followUp: String(round1(srpSplit.followUp)),
        }),
      });
    }
  } else if (phosphateDeficit > 0 && haltSoluble) {
    warnings.push({
      code: "halt_phosphate",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.haltPhosphate"),
    });
  }

  // Calcium Nitrate for NO₃ deficit — before lime/gypsum so Ca/NH₄ credits apply.
  let calciumNitrateLbs = 0;
  let calciumNitrateCaCredit = 0;
  let calciumNitrateAmendmentIndex = -1;
  const calciumNitrateReasons: string[] = [];

  if (nitrateDeficit > 0 && !haltSoluble) {
    const cnForNo3 = (nitrateDeficit / CALCIUM_NITRATE_NO3_N) * solubleFactor;
    calciumNitrateLbs += cnForNo3;
    calciumNitrateCaCredit = cnForNo3 * CALCIUM_NITRATE_CA;
    calciumDeficit = Math.max(0, calciumDeficit - calciumNitrateCaCredit);
    const nh4Credit = cnForNo3 * CALCIUM_NITRATE_NH4_N;
    ammoniumDeficit = Math.max(0, ammoniumDeficit - nh4Credit);
    const no3Reason = soilEngineMsg(lang, "soil.engine.reason.calciumNitrateNo3", {
      deficit: String(round1(nitrateDeficit)),
      no3Pct: String(round1(CALCIUM_NITRATE_NO3_N * 100)),
      caPct: String(Math.round(CALCIUM_NITRATE_CA * 100)),
    });
    calciumNitrateReasons.push(no3Reason);
    const split = splitSeasonCap(
      calciumNitrateLbs,
      CALCIUM_NITRATE_APPLICATION_CAP,
    );
    let cnReason = unmeasuredSolubleReason(no3Reason, input.ergs, lang);
    if (split.followUp > 0) {
      cnReason = `${cnReason} ${soilEngineMsg(lang, "soil.engine.split.applicationFollowUp", {
        cap: String(CALCIUM_NITRATE_APPLICATION_CAP),
        followUp: String(round1(split.followUp)),
      })}`;
    }
    calciumNitrateAmendmentIndex = amendments.length;
    amendments.push({
      productId: "calciumNitrate",
      product: localizedProduct(lang, "calciumNitrate"),
      lbsPerAcre: round1(calciumNitrateLbs),
      thisSeasonLbsPerAcre: round1(split.thisSeason),
      followUpLbsPerAcre: round1(split.followUp),
      reason: cnReason,
    });
    if (calciumNitrateLbs > CALCIUM_NITRATE_APPLICATION_CAP) {
      warnings.push({
        code: "calcium_nitrate_cap",
        severity: "warning",
        message: soilEngineMsg(lang, "soil.engine.warn.calciumNitrateCap"),
      });
    }
  } else if (nitrateDeficit > 0 && haltSoluble) {
    warnings.push({
      code: "halt_nitrate",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.haltNitrate"),
    });
  }

  if (calciumDeficit > 0 && !haltSoluble) {
    const useLime = input.pH < IDEAL_PH;
    if (useLime) {
      const limeLbs = calciumDeficit / purities.calciticLimeCa;
      const split = splitSeasonCap(limeLbs, LIME_GYPSUM_SEASON_CAP);
      let limeReason = caMgRatioTight
        ? soilEngineMsg(lang, "soil.engine.reason.calciticTight", {
            ratio: String(round1(caToMg ?? 0)),
            ideal: String(CA_MG_RATIO_IDEAL),
            target: String(round1(calciumAmendmentTarget)),
            pct: String(Math.round(purities.calciticLimeCa * 100)),
            cap: String(LIME_GYPSUM_SEASON_CAP),
          })
        : soilEngineMsg(lang, "soil.engine.reason.calciticPh", {
            ph: String(input.pH),
            ideal: String(IDEAL_PH),
            pct: String(Math.round(purities.calciticLimeCa * 100)),
            cap: String(LIME_GYPSUM_SEASON_CAP),
          });
      if (split.followUp > 0) {
        limeReason = `${limeReason} ${soilEngineMsg(lang, "soil.engine.split.seasonFollowUp", {
          thisSeason: String(round1(split.thisSeason)),
          followUp: String(round1(split.followUp)),
          seasons: String(followUpSeasons(split.followUp, LIME_GYPSUM_SEASON_CAP)),
          cap: String(LIME_GYPSUM_SEASON_CAP),
        })}`;
      }
      amendments.push({
        productId: "calciticLime",
        product: localizedProduct(lang, "calciticLime"),
        lbsPerAcre: round1(limeLbs),
        thisSeasonLbsPerAcre: round1(split.thisSeason),
        followUpLbsPerAcre: round1(split.followUp),
        reason: limeReason,
      });
    } else {
      const gypsumLbs = calciumDeficit / purities.gypsumCa;
      const split = splitSeasonCap(gypsumLbs, LIME_GYPSUM_SEASON_CAP);
      let gypsumReason = caMgRatioTight
        ? soilEngineMsg(lang, "soil.engine.reason.gypsumTight", {
            ratio: String(round1(caToMg ?? 0)),
            ideal: String(CA_MG_RATIO_IDEAL),
            target: String(round1(calciumAmendmentTarget)),
            pct: String(Math.round(purities.gypsumCa * 100)),
            cap: String(LIME_GYPSUM_SEASON_CAP),
          })
        : soilEngineMsg(lang, "soil.engine.reason.gypsumPh", {
            ph: String(input.pH),
            ideal: String(IDEAL_PH),
            pct: String(Math.round(purities.gypsumCa * 100)),
            cap: String(LIME_GYPSUM_SEASON_CAP),
          });
      if (split.followUp > 0) {
        gypsumReason = `${gypsumReason} ${soilEngineMsg(lang, "soil.engine.split.seasonFollowUp", {
          thisSeason: String(round1(split.thisSeason)),
          followUp: String(round1(split.followUp)),
          seasons: String(followUpSeasons(split.followUp, LIME_GYPSUM_SEASON_CAP)),
          cap: String(LIME_GYPSUM_SEASON_CAP),
        })}`;
      }
      amendments.push({
        productId: "gypsum",
        product: localizedProduct(lang, "gypsum"),
        lbsPerAcre: round1(gypsumLbs),
        thisSeasonLbsPerAcre: round1(split.thisSeason),
        followUpLbsPerAcre: round1(split.followUp),
        reason: gypsumReason,
      });
    }
  } else if (calciumDeficit > 0 && haltSoluble) {
    warnings.push({
      code: "halt_calcium",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.haltCalcium"),
    });
  }

  // Potash only if below target AND P:K ratio allows (would not exceed crop-type max vs phosphate position)
  const projectedP = phosphateP2o5 + phosphateDeficit;
  const maxKFromRatio = projectedP / pToKTarget;
  const allowedKTarget = Math.min(kTarget, maxKFromRatio);
  const potashDeficit =
    potashK2o > K2O_ROW_CROP
      ? 0
      : potashK2o < allowedKTarget
        ? flooredDeficit(allowedKTarget, potashK2o)
        : 0;

  if (potashDeficitRaw > 0 && potashDeficit === 0 && potashDeficitRaw !== potashDeficit) {
    warnings.push({
      code: "pk_ratio_blocks_k",
      severity: "warning",
      message: soilEngineMsg(lang, "soil.engine.warn.pkBlocksK", {
        framework: soilEngineMsg(
          lang,
          input.cropType === "forage"
            ? "soil.engine.crop.forageFramework"
            : "soil.engine.crop.rowCropFramework",
        ),
      }),
    });
  }

  if (potashDeficit > 0 && !haltSoluble) {
    const kSulfateLbs =
      (potashDeficit / purities.potassiumSulfateK2o) * solubleFactor;
    const potashReason = soilEngineMsg(lang, "soil.engine.reason.potash", {
      deficit: String(round1(potashDeficit)),
      pk: soilEngineMsg(
        lang,
        input.cropType === "forage"
          ? "soil.engine.crop.foragePk"
          : "soil.engine.crop.rowCropPk",
      ),
    });
    amendments.push({
      productId: "potassiumSulfate",
      product: localizedProduct(lang, "potassiumSulfate"),
      lbsPerAcre: round1(kSulfateLbs),
      thisSeasonLbsPerAcre: round1(kSulfateLbs),
      followUpLbsPerAcre: 0,
      reason: unmeasuredSolubleReason(potashReason, input.ergs, lang),
    });
  } else if (potashDeficit > 0 && haltSoluble) {
    warnings.push({
      code: "halt_potash",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.haltPotash"),
    });
  }

  if (ammoniumDeficit > 0 && !haltSoluble) {
    if (input.pH < PH_AMMONIUM_SULFATE_MIN) {
      const cnForNh4 = (ammoniumDeficit / CALCIUM_NITRATE_N) * solubleFactor;
      calciumNitrateLbs += cnForNh4;
      const calciumNitrateReason = soilEngineMsg(
        lang,
        "soil.engine.reason.calciumNitrate",
        {
          ph: String(input.pH),
          minPh: String(PH_AMMONIUM_SULFATE_MIN),
          deficit: String(round1(ammoniumDeficit)),
          pct: String(CALCIUM_NITRATE_N * 100),
        },
      );
      calciumNitrateReasons.push(calciumNitrateReason);
      const split = splitSeasonCap(
        calciumNitrateLbs,
        CALCIUM_NITRATE_APPLICATION_CAP,
      );
      let combinedReason = unmeasuredSolubleReason(
        calciumNitrateReasons.join(" "),
        input.ergs,
        lang,
      );
      if (split.followUp > 0) {
        combinedReason = `${combinedReason} ${soilEngineMsg(lang, "soil.engine.split.applicationFollowUp", {
          cap: String(CALCIUM_NITRATE_APPLICATION_CAP),
          followUp: String(round1(split.followUp)),
        })}`;
      }
      if (calciumNitrateAmendmentIndex >= 0) {
        amendments[calciumNitrateAmendmentIndex] = {
          productId: "calciumNitrate",
          product: localizedProduct(lang, "calciumNitrate"),
          lbsPerAcre: round1(calciumNitrateLbs),
          thisSeasonLbsPerAcre: round1(split.thisSeason),
          followUpLbsPerAcre: round1(split.followUp),
          reason: combinedReason,
        };
      } else {
        calciumNitrateAmendmentIndex = amendments.length;
        amendments.push({
          productId: "calciumNitrate",
          product: localizedProduct(lang, "calciumNitrate"),
          lbsPerAcre: round1(calciumNitrateLbs),
          thisSeasonLbsPerAcre: round1(split.thisSeason),
          followUpLbsPerAcre: round1(split.followUp),
          reason: combinedReason,
        });
      }
      if (
        calciumNitrateLbs > CALCIUM_NITRATE_APPLICATION_CAP &&
        !warnings.some((w) => w.code === "calcium_nitrate_cap")
      ) {
        warnings.push({
          code: "calcium_nitrate_cap",
          severity: "warning",
          message: soilEngineMsg(lang, "soil.engine.warn.calciumNitrateCap"),
        });
      }
    } else {
      const ammoniumSulfateLbs =
        (ammoniumDeficit / AMMONIUM_SULFATE_N) * solubleFactor;
      const split = splitSeasonCap(
        ammoniumSulfateLbs,
        AMMONIUM_SULFATE_APPLICATION_CAP,
      );
      let ammoniumReason = soilEngineMsg(
        lang,
        "soil.engine.reason.ammoniumSulfate",
        {
          deficit: String(round1(ammoniumDeficit)),
          pct: String(Math.round(AMMONIUM_SULFATE_N * 100)),
          cap: String(AMMONIUM_SULFATE_APPLICATION_CAP),
        },
      );
      ammoniumReason = unmeasuredSolubleReason(
        ammoniumReason,
        input.ergs,
        lang,
      );
      if (split.followUp > 0) {
        ammoniumReason = `${ammoniumReason} ${soilEngineMsg(lang, "soil.engine.split.applicationFollowUp", {
          cap: String(AMMONIUM_SULFATE_APPLICATION_CAP),
          followUp: String(round1(split.followUp)),
        })}`;
      }
      amendments.push({
        productId: "ammoniumSulfate",
        product: localizedProduct(lang, "ammoniumSulfate"),
        lbsPerAcre: round1(ammoniumSulfateLbs),
        thisSeasonLbsPerAcre: round1(split.thisSeason),
        followUpLbsPerAcre: round1(split.followUp),
        reason: ammoniumReason,
      });
      if (ammoniumSulfateLbs > AMMONIUM_SULFATE_APPLICATION_CAP) {
        warnings.push({
          code: "ammonium_sulfate_cap",
          severity: "warning",
          message: soilEngineMsg(lang, "soil.engine.warn.ammoniumCap"),
        });
      }
    }
  } else if (ammoniumDeficit > 0 && haltSoluble) {
    warnings.push({
      code: "halt_ammonium",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.haltAmmonium"),
    });
  }

  // Epsom salts when Mg is below the dynamic target and Ca:Mg is wide (> 7).
  // Ca < 2000: cap or suppress so projected Ca:Mg stays ≥ ~6.5 — prefer Ca first.
  // Deficit row still shows the full shortfall to the dynamic target.
  if (magnesiumDeficit > 0 && !haltSoluble) {
    let mgToSupply = magnesiumDeficit;
    if (calcium < CA_MIN) {
      const maxMgForRatio = calcium / CA_MG_RATIO_WARN;
      const maxAdd = Math.max(0, maxMgForRatio - magnesium);
      if (maxAdd <= 0) {
        mgToSupply = 0;
        warnings.push({
          code: "epsom_suppressed_low_ca",
          severity: "info",
          message: soilEngineMsg(lang, "soil.engine.warn.epsomSuppressedLowCa", {
            warn: String(CA_MG_RATIO_WARN),
          }),
        });
      } else if (maxAdd < mgToSupply) {
        mgToSupply = maxAdd;
        warnings.push({
          code: "epsom_capped_low_ca",
          severity: "info",
          message: soilEngineMsg(lang, "soil.engine.warn.epsomCappedLowCa", {
            warn: String(CA_MG_RATIO_WARN),
          }),
        });
      }
    }
    if (mgToSupply > 0) {
      const epsomLbs = (mgToSupply / EPSOM_SALTS_MG) * solubleFactor;
      const split = splitSeasonCap(epsomLbs, EPSOM_SALTS_SEASON_CAP);
      let epsomReason = soilEngineMsg(lang, "soil.engine.reason.epsomSalts", {
        deficit: String(round1(mgToSupply)),
        pct: String(EPSOM_SALTS_MG * 100),
        ideal: String(CA_MG_RATIO_IDEAL),
      });
      epsomReason = unmeasuredSolubleReason(epsomReason, input.ergs, lang);
      if (split.followUp > 0) {
        epsomReason = `${epsomReason} ${soilEngineMsg(lang, "soil.engine.split.epsomFollowUp", {
          thisSeason: String(round1(split.thisSeason)),
          applications: String(
            applicationCount(split.thisSeason, EPSOM_SALTS_APPLICATION_CAP),
          ),
          perAppGarden: String(EPSOM_SALTS_CAP_LBS_PER_1000_SQFT),
          followUp: String(round1(split.followUp)),
        })}`;
      }
      amendments.push({
        productId: "epsomSalts",
        product: localizedProduct(lang, "epsomSalts"),
        lbsPerAcre: round1(epsomLbs),
        thisSeasonLbsPerAcre: round1(split.thisSeason),
        followUpLbsPerAcre: round1(split.followUp),
        reason: epsomReason,
      });
      if (epsomLbs > EPSOM_SALTS_SEASON_CAP) {
        warnings.push({
          code: "epsom_salts_cap",
          severity: "warning",
          message: soilEngineMsg(lang, "soil.engine.warn.epsomCap", {
            capAcre: String(round1(EPSOM_SALTS_SEASON_CAP)),
            capGarden: String(EPSOM_SALTS_CAP_LBS_PER_1000_SQFT),
          }),
        });
      }
    }
  } else if (magnesiumDeficit > 0 && haltSoluble) {
    warnings.push({
      code: "halt_magnesium",
      severity: "critical",
      message: soilEngineMsg(lang, "soil.engine.warn.haltMagnesium"),
    });
  }

  if (pToK !== null && pToK !== Infinity && pToK < pToKTarget * 0.75) {
    const pkCropLabel = soilEngineMsg(
      lang,
      input.cropType === "forage"
        ? "soil.engine.crop.forage"
        : "soil.engine.crop.rowCrop",
    );
    const pkLowMessage =
      phosphateDeficit > 0
        ? soilEngineMsg(lang, "soil.engine.warn.pkRatioLowFavorP", {
            ratio: String(round1(pToK)),
            target: String(pToKTarget),
            crop: pkCropLabel,
          })
        : soilEngineMsg(lang, "soil.engine.warn.pkRatioLowExcessK", {
            ratio: String(round1(pToK)),
          });
    warnings.push({
      code: "pk_ratio_low",
      severity: "warning",
      message: pkLowMessage,
    });
  }

  if (caMgRatioTight) {
    for (let i = amendments.length - 1; i >= 0; i -= 1) {
      if (isMagnesiumAmendment(amendments[i].product)) {
        amendments.splice(i, 1);
      }
    }
    warnings.push({
      code: "ca_mg_ratio_tight",
      severity: "warning",
      message: soilEngineMsg(lang, "soil.engine.warn.caMgTight", {
        ratio: String(round1(caToMg ?? 0)),
        ideal: String(CA_MG_RATIO_IDEAL),
      }),
    });
  }

  const coreResult: SoilBalanceResult = {
    extractionSupported,
    valuesLbsPerAcre: {
      calcium: round1(calcium),
      magnesium: round1(magnesium),
      phosphateP2o5: round1(phosphateP2o5),
      potashK2o: round1(potashK2o),
      nitrateNo3: round1(nitrateNo3),
      ammoniumNh4: round1(ammoniumNh4),
    },
    targetsLbsPerAcre: {
      calcium: calciumTarget,
      magnesium: round1(magnesiumTargetLbs),
      magnesiumMin: MG_MIN,
      magnesiumMax: MG_MAX,
      phosphateP2o5: round1(phosphateTargetLbs),
      potashK2o: kTarget,
      nitrateNo3: NO3_IDEAL,
      ammoniumNh4: NH4_IDEAL,
      pH: IDEAL_PH,
    },
    ratios: {
      caToMg: caToMg === Infinity ? null : caToMg === null ? null : round1(caToMg),
      pToK: pToK === Infinity ? null : pToK === null ? null : round1(pToK),
      targetPToK: pToKTarget,
    },
    deficitsLbsPerAcre: {
      calcium: round1(
        Math.max(
          0,
          flooredDeficit(calciumAmendmentTarget, calcium) -
            (haltSoluble ? 0 : softRockCaCredit + calciumNitrateCaCredit),
        ),
      ),
      magnesium: round1(magnesiumDeficit),
      phosphateP2o5: round1(phosphateDeficit),
      potashK2o: round1(potashDeficit),
      nitrateNo3: round1(nitrateDeficit),
      ammoniumNh4: round1(ammoniumDeficit),
    },
    ergsZone: ergs.zone,
    ergsMessage: ergs.message,
    dolomiticLimeAllowed,
    amendments,
    warnings,
  };

  const traces = generateTraceRecommendations(input, coreResult, lang);
  const warningsWithTraces = [...coreResult.warnings];
  if (traces.traceNotes) {
    for (const note of traces.traceNotes) {
      warningsWithTraces.push({
        code: "iron_high_ph",
        severity: "warning",
        message: note,
      });
    }
  }

  return {
    ...coreResult,
    warnings: warningsWithTraces,
    ...traces,
  };
}

// ---------------------------------------------------------------------------
// Crop Brix reference
// ---------------------------------------------------------------------------

export function searchCropBrix(query: string): CropBrixEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...CROP_BRIX_TABLE];
  return CROP_BRIX_TABLE.filter(
    (c) =>
      c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q),
  );
}

export function classifyBrixReading(
  cropName: string,
  reading: number,
): BrixClassification | null {
  const crop = CROP_BRIX_TABLE.find(
    (c) => c.name.toLowerCase() === cropName.trim().toLowerCase(),
  );
  if (!crop) return null;

  let tier: BrixTier;
  if (reading >= crop.excellent) tier = "excellent";
  else if (reading >= crop.good) tier = "good";
  else if (reading >= crop.average) tier = "average";
  else tier = "poor";

  return {
    crop,
    reading,
    tier,
    insectImmunity: reading >= INSECT_IMMUNITY_BRIX,
    calciumPhosphateBottleneck: tier === "poor" || tier === "average",
  };
}

// ---------------------------------------------------------------------------
// Foliar & Brix advisor
// ---------------------------------------------------------------------------

export function adviseFoliar(input: FoliarAdviceInput): FoliarAdviceResult {
  const safety = [
    "Use rainwater, reverse-osmosis, or low-TDS soft water — high-bicarbonate hard water ties up foliar minerals.",
    "Never spray potassium chloride (muriate) or harsh synthetic salt sprays on foliage (leaf burn / ERGS disruption).",
    "Spray only when stomata are open (early morning or late afternoon) and foliage can dry before nightfall. Avoid midday heat above 85°F / 29°C.",
  ];

  const notes = [
    "Refractometer line: a fuzzy/blurry line indicates higher calcium and mineral density; a razor-sharp line indicates excess water/nitrate and low mineral density.",
  ];

  let goal: string;
  let focusInputs: string[];
  let avoid: string[];

  switch (input.growthStage) {
    case "vegetative":
      goal =
        "Drive cationic / vegetative energy (NH₄⁺) — build leaves, roots, and frame.";
      focusInputs = [
        "Mild nitrogen favoring ammonium for leaf/stem growth (keep NO₃:NH₄ near 1:1)",
        "Calcium nitrate or fish hydrolysate",
        "Kelp / seaweed extract",
        "Humic / fulvic acid",
      ];
      avoid = [
        "Heavy potassium sprays",
        "High-phosphate sprays too early (premature flowering / stunting)",
      ];
      break;
    case "transition":
      goal = "Slow vegetative sprawl and trigger strong bud/flower set.";
      focusInputs = [
        "Calcium + phosphate foliar (liquid calcium + soft rock phosphate extract or fish-bone phosphorus)",
        "Trace minerals: boron, manganese, zinc",
      ];
      avoid = ["Excessive vegetative nitrogen that prolongs sprawl"];
      break;
    case "fruiting":
      goal =
        "Maximize sugar transport, fruit density, flavor, and shelf life.";
      focusInputs = [
        "Calcium + potassium sulfate (K drives sugar translocation)",
        "Trace minerals",
        "Blackstrap molasses (microbial leaf food)",
      ];
      avoid = ["Muriate of potash on foliage"];
      break;
  }

  let phTip: string;
  switch (input.leafOrSoilPh) {
    case "acidic":
      phTip =
        "Soil/leaf reads more acidic — favor calcium-forward foliar nutrition and re-check Morgan/LaMotte soil calcium.";
      focusInputs = [
        "Calcium-forward foliar (liquid calcium or calcium nitrate as stage allows)",
        ...focusInputs.filter((f) => !/calcium-forward/i.test(f)),
      ];
      avoid = [
        "Skipping calcium while chasing N or K only",
        ...avoid.filter((a) => !/skipping calcium/i.test(a)),
      ];
      break;
    case "alkaline":
      phTip =
        "Soil/leaf reads more alkaline — avoid further liming foliar strategies; emphasize phosphate availability and humic/fulvic carriers.";
      focusInputs = [
        "Phosphate availability with humic/fulvic carriers (keep sprays low-salt)",
        ...focusInputs.filter((f) => !/phosphate availability with humic/i.test(f)),
      ];
      avoid = [
        "Liming foliar sprays or more calcitic lime on foliage",
        ...avoid.filter((a) => !/liming foliar/i.test(a)),
      ];
      break;
    case "balanced":
      phTip =
        "Condition looks balanced — follow the growth-stage focus without a liming or acidifying bias; confirm with Morgan/LaMotte when amending soil.";
      break;
    case "not_sure":
      phTip =
        "Not sure on acidity — use stage + sap Brix guidance first, then confirm with a Morgan/LaMotte soil test before liming or acidifying sprays.";
      break;
  }

  let brix: BrixClassification | undefined;
  if (input.cropName) {
    const classified = classifyBrixReading(input.cropName, input.sapBrix);
    if (classified) {
      brix = classified;
      if (classified.calciumPhosphateBottleneck) {
        notes.push(
          "Sap Brix is Poor or Average (< Good): flag calcium and phosphate deficiency as the primary bottleneck. Test foliar compatibility, then apply a low-salt Calcium + Phosphate + Molasses spray in early morning or late evening.",
        );
        if (!focusInputs.some((f) => /calcium/i.test(f) && /phosphate/i.test(f))) {
          focusInputs = [
            "Low-salt Calcium + Phosphate + Molasses foliar",
            ...focusInputs,
          ];
        }
      }
      if (classified.insectImmunity) {
        notes.push(
          `Reading ≥ ${INSECT_IMMUNITY_BRIX} °Brix — insect immunity threshold where plant sap resists chewing and sucking pests.`,
        );
      }
    }
  } else if (input.sapBrix < 8) {
    notes.push(
      "Low sap Brix without a crop reference — prioritize calcium + phosphate energy before potassium-heavy sprays.",
    );
  }

  return { goal, focusInputs, avoid, phTip, brix, safety, notes };
}
