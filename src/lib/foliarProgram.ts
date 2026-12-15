/**
 * RBTI Foliar & Drench Program (v2.0).
 * Decision logic only — no soil-balance math, ERGS, or mineral-deficit pulls.
 *
 * Optional future hook for grower-owned product labels (unused in v2.0;
 * recipes stay generic-only, no proprietary brands).
 *
 * export interface FoliarCustomProductLabels {
 *   calcium?: string;
 *   nitrogen?: string;
 *   phosphate?: string;
 *   potassium?: string;
 * }
 */

import { CROP_BRIX_TABLE, type CropBrixEntry } from "@/lib/soilCalculator";

export type FoliarGrowthStage =
  | "vegetative"
  | "pre_bloom"
  | "fruiting_ripening";

export type FoliarSoilState = "balanced" | "acidic" | "alkaline" | "unknown";

export type FoliarInputMode = "generic_commercial" | "homemade_diy";

export type FoliarCropCategoryId =
  | "leafy_greens_brassicas"
  | "fruiting_veg_melons"
  | "root_crops_tubers"
  | "tree_fruit_berries"
  | "grains_legumes";

export type FoliarBrixTier = "poor" | "average" | "good" | "excellent";

export type FoliarProgramKind = "maintenance" | "corrective";

export type FoliarApplicationMethod = "foliar_spray" | "root_drench";

export type FoliarMeasureUnit = "cup" | "tbsp" | "tsp";

export interface BrixBenchmarks {
  poor: number;
  average: number;
  good: number;
  excellent: number;
}

export interface FoliarCropCategory {
  id: FoliarCropCategoryId;
  label: string;
  benchmarks: BrixBenchmarks;
}

export interface FoliarRecipeItem {
  id: string;
  label: string;
  amount: string;
  amountValue: number;
  unit: FoliarMeasureUnit;
  notes: string[];
}

export interface FoliarProgramInput {
  /** Named 58-crop entry, or `category:<id>` for the General Crop Category fallback. */
  cropKey: string;
  /** Null / non-finite means no program output. */
  brix: number | null;
  growthStage: FoliarGrowthStage;
  seedlingLowLeafArea: boolean;
  soilState: FoliarSoilState;
  mode: FoliarInputMode;
  /** Season count used so the boron cap can override the corrective schedule. */
  boronApplicationsThisSeason?: number;
}

export interface FoliarProgramResult {
  kind: FoliarProgramKind;
  method: FoliarApplicationMethod;
  methodBadge: "FOLIAR SPRAY" | "ROOT DRENCH";
  cropLabel: string;
  benchmarks: BrixBenchmarks;
  brix: number;
  tier: FoliarBrixTier;
  betweenAverageAndGood: boolean;
  recipe: FoliarRecipeItem[];
  coverage: string;
  frequency: string;
  notes: string[];
  warnings: string[];
  tankOrder: string[];
  banner: string[];
  blocked: string[];
  dilutionHalved: boolean;
  boronCapped: boolean;
  /** Plain-language Brix gate reason for the result summary. */
  programReason: string;
  /** Plain-language application-method reason for the result summary. */
  methodReason: string;
}

export const GENERAL_CROP_CATEGORIES: FoliarCropCategory[] = [
  {
    id: "leafy_greens_brassicas",
    label: "Leafy Greens & Brassicas",
    benchmarks: { poor: 4, average: 6, good: 8, excellent: 10 },
  },
  {
    id: "fruiting_veg_melons",
    label: "Fruiting Veg & Melons",
    benchmarks: { poor: 6, average: 8, good: 10, excellent: 14 },
  },
  {
    id: "root_crops_tubers",
    label: "Root Crops & Tubers",
    benchmarks: { poor: 6, average: 8, good: 11, excellent: 15 },
  },
  {
    id: "tree_fruit_berries",
    label: "Tree Fruit & Berries",
    benchmarks: { poor: 8, average: 10, good: 14, excellent: 18 },
  },
  {
    id: "grains_legumes",
    label: "Grains & Legumes",
    benchmarks: { poor: 6, average: 8, good: 10, excellent: 14 },
  },
];

export const FOLIAR_STATIC_BANNER = [
  "Use non-chlorinated water only.",
  "Fill the tank about 50% first, then add inputs one by one.",
  "Spray when air temperature is below 80°F / 27°C.",
  "Target tank pH 5.5–6.2.",
] as const;

const TSP_PER_TBSP = 3;
const MAX_ACTIVE_INPUTS_BEFORE_HALVE = 3;
export const BORON_SEASON_CAP = 2;

/** Session key for optional soil-report pH. Foliar reads pH only; no deficits. */
export const ACTIVE_SOIL_PH_STORAGE_KEY = "hbc-active-soil-report-ph";

export function soilStateFromPh(pH: number): FoliarSoilState {
  if (!Number.isFinite(pH)) return "unknown";
  if (pH < 6.2) return "acidic";
  if (pH <= 6.8) return "balanced";
  return "alkaline";
}

export function parseOptionalSoilPh(raw: string | null): number | null {
  if (raw === null) return null;
  const n = Number(raw.trim());
  if (!Number.isFinite(n) || n < 0 || n > 14) return null;
  return n;
}

export function resolveCropBenchmarks(cropKey: string): {
  label: string;
  benchmarks: BrixBenchmarks;
} | null {
  if (cropKey.startsWith("category:")) {
    const id = cropKey.slice("category:".length) as FoliarCropCategoryId;
    const category = GENERAL_CROP_CATEGORIES.find((c) => c.id === id);
    if (!category) return null;
    return { label: category.label, benchmarks: category.benchmarks };
  }
  const crop = CROP_BRIX_TABLE.find(
    (c: CropBrixEntry) => c.name.toLowerCase() === cropKey.trim().toLowerCase(),
  );
  if (!crop) return null;
  return {
    label: crop.name,
    benchmarks: {
      poor: crop.poor,
      average: crop.average,
      good: crop.good,
      excellent: crop.excellent,
    },
  };
}

/**
 * Poor: reading < Average.
 * Average band (corrective, 10–14 day schedule): Average ≤ reading < Good.
 * Strictly between Average and Good is still below Good → corrective.
 * Good / Excellent: reading ≥ Good.
 */
export function classifyFoliarBrix(
  reading: number,
  benchmarks: BrixBenchmarks,
): { tier: FoliarBrixTier; betweenAverageAndGood: boolean } {
  const betweenAverageAndGood =
    reading > benchmarks.average && reading < benchmarks.good;
  if (reading >= benchmarks.excellent) {
    return { tier: "excellent", betweenAverageAndGood: false };
  }
  if (reading >= benchmarks.good) {
    return { tier: "good", betweenAverageAndGood: false };
  }
  if (reading >= benchmarks.average) {
    return { tier: "average", betweenAverageAndGood };
  }
  return { tier: "poor", betweenAverageAndGood: false };
}

/**
 * Shared tier classifier for Brix tab and Foliar tab.
 * Uses the same 58-crop table + 5 fallback categories via resolveCropBenchmarks.
 * Returns null when cropKey is unknown or brix is non-finite.
 */
export function getBrixTier(
  cropKey: string,
  brix: number,
): FoliarBrixTier | null {
  if (!Number.isFinite(brix)) return null;
  const crop = resolveCropBenchmarks(cropKey);
  if (!crop) return null;
  return classifyFoliarBrix(brix, crop.benchmarks).tier;
}

function item(
  id: string,
  label: string,
  amountValue: number,
  unit: FoliarMeasureUnit,
  notes: string[] = [],
  amount?: string,
): FoliarRecipeItem {
  return {
    id,
    label,
    amountValue,
    unit,
    amount: amount ?? formatAmount(amountValue, unit),
    notes,
  };
}

function formatAmount(value: number, unit: FoliarMeasureUnit): string {
  if (unit === "tsp" && Math.abs(value - 0.125) < 1e-9) return "1/8 tsp";
  if (unit === "tsp" && Math.abs(value - 0.5) < 1e-9) return "1/2 tsp";
  if (unit === "tbsp" && Math.abs(value - 1.5) < 1e-9) return "1.5 tbsp";
  if (Number.isInteger(value)) return `${value} ${unit}`;
  return `${value} ${unit}`;
}

function toTbsp(entry: FoliarRecipeItem): number {
  if (entry.unit === "tbsp") return entry.amountValue;
  if (entry.unit === "tsp") return entry.amountValue / TSP_PER_TBSP;
  return entry.amountValue * 16;
}

function isConcentrate(entry: FoliarRecipeItem): boolean {
  return entry.unit !== "cup";
}

function hasId(recipe: FoliarRecipeItem[], id: string): boolean {
  return recipe.some((r) => r.id === id);
}

function removeIds(
  recipe: FoliarRecipeItem[],
  ids: string[],
): FoliarRecipeItem[] {
  return recipe.filter((r) => !ids.includes(r.id));
}

function nitrogenIds(): string[] {
  return ["fish_hydrolysate", "fpj"];
}

function buildBaseRecipe(
  kind: FoliarProgramKind,
  stage: FoliarGrowthStage,
  mode: FoliarInputMode,
): FoliarRecipeItem[] {
  if (kind === "maintenance") {
    if (mode === "generic_commercial") {
      return [
        item("compost_tea", "Compost tea / worm castings", 1, "cup"),
        item("liquid_kelp", "Liquid kelp", 1, "tsp"),
        item("humic_acid", "Humic acid", 0.5, "tsp"),
      ];
    }
    const diy: FoliarRecipeItem[] = [
      item("compost_extract", "Compost extract", 1, "cup"),
      item("molasses", "Blackstrap molasses", 0.5, "tsp"),
    ];
    if (stage !== "fruiting_ripening") {
      diy.push(item("fpj", "Dilute Fermented Plant Juice (FPJ)", 0.5, "tsp"));
    }
    return diy;
  }

  if (stage === "vegetative") {
    if (mode === "generic_commercial") {
      return [
        item("water_soluble_calcium", "Water-soluble calcium", 1, "tbsp"),
        item(
          "fish_hydrolysate",
          "Cold-processed fish hydrolysate",
          1,
          "tbsp",
        ),
        item("liquid_kelp", "Liquid kelp", 1, "tsp"),
      ];
    }
    return [
      item("wca", "Water-Soluble Calcium (WCA)", 2, "tsp", [
        "Use 1–2 tsp per gallon.",
      ], "1–2 tsp"),
      item("fpj", "Fermented Plant Juice (FPJ)", 2, "tsp", [
        "Use 1–2 tsp per gallon.",
      ], "1–2 tsp"),
    ];
  }

  if (stage === "pre_bloom") {
    if (mode === "generic_commercial") {
      return [
        item("liquid_phosphate", "Liquid phosphate", 1.5, "tbsp"),
        item("water_soluble_calcium", "Water-soluble calcium", 1, "tsp"),
        item("borax", "Pre-dissolved borax", 0.125, "tsp", [
          "Dissolve borax in hot water before it enters the tank.",
        ]),
      ];
    }
    return [
      item("wcap", "Water-Soluble Calcium Phosphate (WCAP)", 1, "tsp"),
      item("borax", "Pre-dissolved borax", 0.125, "tsp", [
        "Dissolve borax in hot water before it enters the tank.",
      ]),
    ];
  }

  if (mode === "generic_commercial") {
    return [
      item(
        "potassium_sulfate_or_kelp",
        "Soluble potassium sulfate or liquid kelp",
        1,
        "tbsp",
      ),
      item("liquid_phosphate", "Liquid phosphate", 1, "tsp"),
      item("molasses", "Unsulfured blackstrap molasses", 1, "tsp"),
    ];
  }

  return [
    item("ash_tea", "Hardwood ash tea", 2, "tbsp", [
      "Use 1–2 tbsp per gallon. Caustic; buffer before foliage contact.",
    ], "1–2 tbsp"),
    item("molasses", "Blackstrap molasses", 1, "tsp"),
  ];
}

function applyNitrogenCutoff(
  recipe: FoliarRecipeItem[],
  stage: FoliarGrowthStage,
  blocked: string[],
  warnings: string[],
): FoliarRecipeItem[] {
  if (stage === "vegetative") return recipe;
  const next = removeIds(recipe, nitrogenIds());
  if (next.length !== recipe.length) {
    blocked.push(
      "Nitrogen cutoff: ammoniacal/nitrate nitrogen sources (fish hydrolysate, FPJ) are withheld at pre-bloom and fruiting.",
    );
    warnings.push(
      "Nitrogen cutoff: do not add fish hydrolysate or FPJ at pre-bloom or fruiting / ripening.",
    );
  } else {
    warnings.push(
      "Nitrogen cutoff: no ammoniacal or nitrate nitrogen (including fish hydrolysate and FPJ) at pre-bloom or fruiting.",
    );
  }
  return next;
}

function ensureCalcium(
  recipe: FoliarRecipeItem[],
  mode: FoliarInputMode,
  notes: string[],
): FoliarRecipeItem[] {
  const hasCalcium =
    hasId(recipe, "water_soluble_calcium") ||
    hasId(recipe, "wca") ||
    hasId(recipe, "wcap");
  if (hasCalcium) return recipe;
  if (hasId(recipe, "ash_tea")) {
    const ashLockNote =
      "Acid/base lock: water-soluble calcium / vinegar extracts are kept out of the hardwood ash tea tank. Apply calcium as a separate mix.";
    if (!notes.includes(ashLockNote)) notes.push(ashLockNote);
    return recipe;
  }
  if (mode === "homemade_diy") {
    return [
      item("wca", "Water-Soluble Calcium (WCA)", 1, "tsp"),
      ...recipe,
    ];
  }
  return [
    item("water_soluble_calcium", "Water-soluble calcium", 1, "tsp"),
    ...recipe,
  ];
}

function applySoilModifiers(
  recipe: FoliarRecipeItem[],
  input: FoliarProgramInput,
  notes: string[],
  warnings: string[],
  blocked: string[],
): FoliarRecipeItem[] {
  let next = [...recipe];

  if (input.soilState === "acidic") {
    next = ensureCalcium(next, input.mode, notes);
    notes.push(
      "Acidic soil state: include or maintain water-soluble calcium in the program.",
    );
  }

  if (input.soilState === "alkaline") {
    if (!hasId(next, "fulvic_acid")) {
      next.push(
        item("fulvic_acid", "Fulvic acid", 1, "tsp", [
          "Alkaline soil state: add fulvic acid as a mineral carrier.",
        ]),
      );
    }
    if (!hasId(next, "chelated_traces")) {
      next.push(
        item("chelated_traces", "Chelated trace minerals", 1, "tsp", [
          "Alkaline soil state: add chelated traces.",
        ]),
      );
    }
    if (hasId(next, "ash_tea")) {
      next = removeIds(next, ["ash_tea"]);
      blocked.push("Hardwood ash tea is blocked on alkaline soil.");
      if (input.mode === "homemade_diy") {
        next.unshift(
          item(
            "banana_peel",
            "Banana peel extract (mild organic potassium)",
            2,
            "tbsp",
            [
              "Use 1–2 tbsp per gallon. Mild organic potassium alternative to hardwood ash tea.",
            ],
            "1–2 tbsp",
          ),
        );
        if (!hasId(next, "molasses")) {
          next.push(item("molasses", "Blackstrap molasses", 1, "tsp"));
        }
        notes.push(
          "Alkaline DIY fruiting: banana peel extract replaces hardwood ash tea.",
        );
      }
    }
    warnings.push(
      "Alkaline soil: hardwood ash tea is blocked. Use fulvic acid and chelated trace minerals.",
    );
  }

  return next;
}

function applyCalciumPriority(
  recipe: FoliarRecipeItem[],
  input: FoliarProgramInput,
  tier: FoliarBrixTier,
  notes: string[],
): FoliarRecipeItem[] {
  if (tier !== "poor" || input.soilState !== "acidic") return recipe;
  notes.push(
    "Calcium priority: Poor Brix on acidic soil forces water-soluble calcium regardless of growth stage.",
  );
  return ensureCalcium(recipe, input.mode, notes);
}

function applyAcidBaseLock(
  recipe: FoliarRecipeItem[],
  blocked: string[],
  warnings: string[],
): FoliarRecipeItem[] {
  const hasAsh = hasId(recipe, "ash_tea");
  const hasVinegar = hasId(recipe, "wca") || hasId(recipe, "wcap");
  warnings.push(
    "Acid/base lock: never combine hardwood ash tea with vinegar extracts (WCA / WCAP).",
  );
  if (!hasAsh || !hasVinegar) return recipe;
  blocked.push(
    "Acid/base lock fired: vinegar extracts removed from a hardwood ash tea tank.",
  );
  return removeIds(recipe, ["wca", "wcap"]);
}

function applyBoronCap(
  recipe: FoliarRecipeItem[],
  seasonCount: number,
  notes: string[],
  warnings: string[],
  blocked: string[],
): { recipe: FoliarRecipeItem[]; boronCapped: boolean } {
  warnings.push(
    "Boron cap: maximum 2 borax applications per season. Pre-dissolve borax in hot water.",
  );
  if (!hasId(recipe, "borax")) {
    return { recipe, boronCapped: false };
  }
  if (seasonCount >= BORON_SEASON_CAP) {
    blocked.push(
      "Boron season cap reached (2 applications). Borax is omitted and the corrective boron spray is not scheduled.",
    );
    notes.push(
      "Boron cap overrides the corrective spray schedule until the next season.",
    );
    return { recipe: removeIds(recipe, ["borax"]), boronCapped: true };
  }
  notes.push(
    `Boron applications used this season: ${seasonCount} of ${BORON_SEASON_CAP}.`,
  );
  return { recipe, boronCapped: false };
}

function applyDilutionCap(
  recipe: FoliarRecipeItem[],
  notes: string[],
  warnings: string[],
): { recipe: FoliarRecipeItem[]; dilutionHalved: boolean } {
  const concentrates = recipe.filter(isConcentrate);
  warnings.push(
    "Dilution cap: if more than 3 active concentrate inputs are used, halve doses so total concentrate stays at or below 1.5–2 tbsp per gallon.",
  );
  if (concentrates.length <= MAX_ACTIVE_INPUTS_BEFORE_HALVE) {
    return { recipe, dilutionHalved: false };
  }
  const halved = recipe.map((entry) => {
    if (!isConcentrate(entry)) return entry;
    const amountValue = entry.amountValue / 2;
    return {
      ...entry,
      amountValue,
      amount: formatAmount(amountValue, entry.unit),
      notes: [
        ...entry.notes,
        "Dose halved by the dilution cap (more than 3 active inputs).",
      ],
    };
  });
  const totalTbsp = halved.filter(isConcentrate).reduce((sum, e) => sum + toTbsp(e), 0);
  notes.push(
    `Dilution cap: ${concentrates.length} active inputs. Doses halved. Concentrate total after halving is about ${totalTbsp.toFixed(2)} tbsp per gallon (target ≤ 1.5–2 tbsp).`,
  );
  return { recipe: halved, dilutionHalved: true };
}

function collectStandingWarnings(
  recipe: FoliarRecipeItem[],
  warnings: string[],
  tankOrder: string[],
): void {
  warnings.push(
    "Chloride ban: do not use potassium chloride (muriate of potash) or chlorinated water.",
  );
  warnings.push(
    "Tank pH adjust: use vinegar or citric acid only. Do not use phosphoric or sulfuric acid in calcium mixes.",
  );

  const hasCalcium =
    hasId(recipe, "water_soluble_calcium") ||
    hasId(recipe, "wca") ||
    hasId(recipe, "wcap");
  const hasPhosphate =
    hasId(recipe, "liquid_phosphate") || hasId(recipe, "wcap");
  if (hasCalcium && hasPhosphate && !hasId(recipe, "wcap")) {
    tankOrder.push(
      "Ca + P tank order: dilute calcium in 50% water first, fill to 90%, then add phosphate.",
    );
    warnings.push(
      "Calcium and phosphate: dilute calcium first in half the water, fill to 90%, then add phosphate.",
    );
  } else if (hasId(recipe, "wcap")) {
    tankOrder.push(
      "WCAP already pairs calcium and phosphate in one extract; still fill the tank 50% first and add the extract slowly.",
    );
  }

  if (hasId(recipe, "ash_tea")) {
    warnings.push(
      "Hardwood ash tea is caustic. Buffer the mix and keep it off foliage until diluted; do not combine with vinegar extracts.",
    );
  }
  if (hasId(recipe, "banana_peel")) {
    warnings.push(
      "Banana peel extract is a mild organic potassium alternative to hardwood ash tea.",
    );
  }
  if (hasId(recipe, "borax")) {
    warnings.push(
      "Pre-dissolve borax in hot water before adding it to the spray tank.",
    );
  }
}

function chooseMethod(
  kind: FoliarProgramKind,
  input: FoliarProgramInput,
): FoliarApplicationMethod {
  if (kind === "maintenance") return "root_drench";
  if (input.growthStage === "vegetative" && input.seedlingLowLeafArea) {
    return "root_drench";
  }
  return "foliar_spray";
}

function coverageFor(method: FoliarApplicationMethod): string {
  if (method === "foliar_spray") {
    return "Foliar: 1 gallon covers 500–1,000 sq ft. Mist leaves to drip.";
  }
  return "Root drench: 1 gallon covers 50–100 sq ft, or 1 cup per plant, at the same 1× per-gallon concentration.";
}

function frequencyFor(
  kind: FoliarProgramKind,
  tier: FoliarBrixTier,
  boronCapped: boolean,
): string {
  if (kind === "maintenance") {
    return "Maintenance drench every 14–21 days, or after heavy rain.";
  }
  if (boronCapped) {
    return "Corrective schedule paused for boron: season cap of 2 applications is reached. Re-test Brix and continue the rest of the corrective mix without borax.";
  }
  if (tier === "poor") {
    return "Poor Brix: apply every 7 days for up to 3 weeks. Re-test 24–48 hours after each application.";
  }
  return "Average Brix (including readings strictly between Average and Good): apply every 10–14 days. Re-test 24–48 hours after spray. Switch to the maintenance drench when Brix reaches Good.";
}

/** Display-only. Does not change the Brix gate or schedule. */
export function foliarProgramReason(
  brix: number,
  cropLabel: string,
  good: number,
  average: number,
  kind: FoliarProgramKind,
): string {
  const reading = String(brix);
  if (kind === "maintenance") {
    return `Brix ${reading} meets or exceeds Good (${good}) for ${cropLabel} → Maintenance Biological Drench (Root Drench).`;
  }
  if (brix >= average) {
    return `Brix ${reading} is below Good (${good}) for ${cropLabel} → Corrective program (10–14 day schedule).`;
  }
  return `Brix ${reading} is at/below Average → Corrective program (7 day schedule up to 3 weeks).`;
}

/** Display-only. Does not change the chosen application method. */
export function foliarMethodReason(
  kind: FoliarProgramKind,
  method: FoliarApplicationMethod,
): string {
  if (kind === "maintenance") {
    return "Application method: ROOT DRENCH (maintenance)";
  }
  if (method === "root_drench") {
    return "Application method: ROOT DRENCH (seedling/low leaf area)";
  }
  return "Application method: FOLIAR SPRAY (corrective, established leaf area)";
}

export interface MixApplyBasics {
  sharedRecipeLine: string;
  always: string[];
  methodSteps: string[];
}

export const MIX_APPLY_SHARED_RECIPE_LINE =
  "Same 1-gallon recipe for Foliar Spray and Root Drench. Only the delivery method and coverage change.";

/** Display-only mix/apply bullets. Guardrails themselves are unchanged. */
export function mixApplyBasics(
  method: FoliarApplicationMethod,
): MixApplyBasics {
  const always = [
    "Use non-chlorinated water.",
    "Add inputs one by one.",
    "Target tank pH 5.5–6.2.",
    "Follow the safety guardrails.",
  ];
  if (method === "foliar_spray") {
    return {
      sharedRecipeLine: MIX_APPLY_SHARED_RECIPE_LINE,
      always,
      methodSteps: [
        "Spray early morning or evening, below 80°F / 27°C.",
        "Mist leaves to drip, including the undersides.",
        "1 gallon covers 500–1,000 sq ft.",
      ],
    };
  }
  return {
    sharedRecipeLine: MIX_APPLY_SHARED_RECIPE_LINE,
    always,
    methodSteps: [
      "Pour at the base / feeder root zone.",
      "1 gallon covers 50–100 sq ft, or 1 cup per plant.",
      "If the soil is bone dry, water lightly before drenching.",
    ],
  };
}

export function buildFoliarProgram(
  input: FoliarProgramInput,
): FoliarProgramResult | null {
  if (input.brix === null || !Number.isFinite(input.brix)) {
    return null;
  }

  const crop = resolveCropBenchmarks(input.cropKey);
  if (!crop) return null;

  const tier = getBrixTier(input.cropKey, input.brix);
  if (tier === null) return null;
  const { betweenAverageAndGood } = classifyFoliarBrix(
    input.brix,
    crop.benchmarks,
  );
  const kind: FoliarProgramKind =
    input.brix >= crop.benchmarks.good ? "maintenance" : "corrective";

  const notes: string[] = [
    "Brix gate: readings at or above Good use the maintenance biological drench. Readings at or below Average use the corrective program. Readings strictly between Average and Good are still below Good, so they stay on the corrective program with the Average 10–14 day schedule.",
  ];
  const warnings: string[] = [];
  const blocked: string[] = [];
  const tankOrder: string[] = [];

  let recipe = buildBaseRecipe(kind, input.growthStage, input.mode);
  recipe = applyNitrogenCutoff(recipe, input.growthStage, blocked, warnings);
  recipe = applySoilModifiers(recipe, input, notes, warnings, blocked);
  recipe = applyCalciumPriority(recipe, input, tier, notes);
  recipe = applyAcidBaseLock(recipe, blocked, warnings);

  const boron = applyBoronCap(
    recipe,
    input.boronApplicationsThisSeason ?? 0,
    notes,
    warnings,
    blocked,
  );
  recipe = boron.recipe;

  const dilution = applyDilutionCap(recipe, notes, warnings);
  recipe = dilution.recipe;

  collectStandingWarnings(recipe, warnings, tankOrder);

  if (tier === "poor" && kind === "corrective") {
    notes.push(
      "If Brix fails to rise after 2-3 weekly applications, check soil moisture and address underlying dry soil mineral deficits.",
    );
  }

  if (input.brix >= 12) {
    notes.push(
      "12°+ Brix reaches the insect immunity threshold. This note is informational only. Crop-specific Good still decides maintenance versus corrective.",
    );
  }

  const method = chooseMethod(kind, input);
  if (input.seedlingLowLeafArea && input.growthStage === "vegetative") {
    notes.push(
      "Seedling / low leaf area: root drench is forced while leaf area is too small for an efficient foliar spray.",
    );
  } else if (input.seedlingLowLeafArea && input.growthStage !== "vegetative") {
    notes.push(
      "Seedling / low leaf area forces a root drench only in the vegetative stage. Pre-bloom and fruiting corrective programs stay foliar sprays.",
    );
  }

  return {
    kind,
    method,
    methodBadge: method === "foliar_spray" ? "FOLIAR SPRAY" : "ROOT DRENCH",
    cropLabel: crop.label,
    benchmarks: crop.benchmarks,
    brix: input.brix,
    tier,
    betweenAverageAndGood,
    recipe,
    coverage: coverageFor(method),
    frequency: frequencyFor(kind, tier, boron.boronCapped),
    notes,
    warnings,
    tankOrder,
    banner: [...FOLIAR_STATIC_BANNER],
    blocked,
    dilutionHalved: dilution.dilutionHalved,
    boronCapped: boron.boronCapped,
    programReason: foliarProgramReason(
      input.brix,
      crop.label,
      crop.benchmarks.good,
      crop.benchmarks.average,
      kind,
    ),
    methodReason: foliarMethodReason(kind, method),
  };
}

export function recipeMentionsChloride(recipe: FoliarRecipeItem[]): boolean {
  return recipe.some((entry) =>
    /kcl|potassium chloride|muriate|chlorinated/i.test(
      `${entry.id} ${entry.label}`,
    ),
  );
}

