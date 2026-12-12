/**
 * DIY LaMotte kit → SoilTestInput adapter.
 * Does not alter the RBTI engine; maps kit readings into SoilTestInput only.
 */

import type { CropType, SoilTestInput } from "@/lib/soilCalculator";

export type DiyEcUnit = "uS/cm" | "mS/cm" | "tds_ppm";

export type DiyErgsSource = "not_measured" | "ec_pen" | "direct_ergs";

/** Exact grower note shown when a pocket EC/TDS pen is used. */
export const DIY_EC_MIX_NOTE =
  "Mix 1 part dry soil + 2 parts distilled water, settle 15 min, and test the clear liquid.";

/**
 * US/NaCl 500-scale TDS pens: 1000 µS/cm displays as 500 ppm,
 * so ERGS µmhos = TDS ppm × 2.
 */
export const TDS_PPM_TO_US_CM = 2;

export interface DiyFormValues {
  diyPh: number;
  /** How the grower supplied ERGS / conductivity. */
  diyErgsSource: DiyErgsSource;
  /** Null when source is not_measured. */
  diyEc: number | null;
  diyEcUnit: DiyEcUnit;
  diyMagnesium: number;
  diyCalcium: number;
  diyPhosphate: number;
  diyPotash: number;
  diyNitrate: number;
  diyAmmonia: number;
  cropType: CropType;
  /** Optional DIY trace readings in ppm. Blank stays omitted. */
  copper?: number | null;
  iron?: number | null;
  manganese?: number | null;
}

/**
 * Convert kit EC into the conductivity value the engine consumes as ERGS.
 * Engine ERGS is micromhos consumed raw.
 * Numerically 1 µmho/cm = 1 µS/cm, so µS/cm passes through unchanged;
 * mS/cm is scaled ×1000 into the same micromho/µS scale;
 * TDS ppm on the 500 scale is scaled ×2 into µS/cm.
 */
export function normalizeEcToRbtiConductivity(
  ec: number,
  unit: DiyEcUnit,
): number {
  if (unit === "mS/cm") return ec * 1000;
  if (unit === "tds_ppm") return ec * TDS_PPM_TO_US_CM;
  return ec;
}

/**
 * Map the DIY ERGS source into the engine value.
 * not_measured stays null. ec_pen uses the existing unit conversion.
 * direct_ergs passes the micromho reading through unchanged.
 */
export function resolveDiyErgs(
  source: DiyErgsSource,
  reading: number | null,
  unit: DiyEcUnit,
): number | null {
  if (source === "not_measured" || reading === null) return null;
  if (source === "direct_ergs") return reading;
  return normalizeEcToRbtiConductivity(reading, unit);
}

/** Map DIY LaMotte form values into a complete SoilTestInput. */
export function fromDiy(form: DiyFormValues): SoilTestInput {
  return {
    // DIY mode is LaMotte-only in v1. This is a deliberate decision, not an
    // oversight: LaMotte uses the Morgan extract, which matches the RBTI
    // reference method. Generic-kit support is a deferred follow-up.
    // Do not add or map other ExtractionMethod values here without revisiting
    // that decision.
    extraction: "lamotte",
    unit: "lbs_per_acre",
    cropType: form.cropType,
    pH: form.diyPh,
    calcium: form.diyCalcium,
    magnesium: form.diyMagnesium,
    phosphateP2o5: form.diyPhosphate,
    potashK2o: form.diyPotash,
    nitrateNo3: form.diyNitrate,
    ammoniumNh4: form.diyAmmonia,
    ergs: resolveDiyErgs(form.diyErgsSource, form.diyEc, form.diyEcUnit),
    copper: form.copper,
    iron: form.iron,
    manganese: form.manganese,
  };
}
