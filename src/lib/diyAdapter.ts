/**
 * DIY LaMotte kit → SoilTestInput adapter.
 * Does not alter the RBTI engine; maps kit readings into SoilTestInput only.
 */

import {
  PPM_TO_LBS_PER_ACRE,
  toLbsPerAcre,
  type CropType,
  type InputUnit,
  type SoilTestInput,
} from "@/lib/soilCalculator";

export type DiyEcUnit = "uS/cm" | "mS/cm" | "tds_ppm";

export type DiyErgsSource = "not_measured" | "ec_pen" | "direct_ergs";

/** DIY bulk-density class used only on the ppm → lbs/acre nutrient path. */
export type DiySoilType = "standard" | "volcanic";

/**
 * Volcanic / light soils (Trumao) are lighter than standard mineral soil,
 * so the same LaMotte ppm reading represents more lbs/acre.
 */
export const VOLCANIC_SOIL_LBS_FACTOR = 1.2;

/** Exact grower note shown under the DIY Soil Type select. */
export const DIY_SOIL_TYPE_NOTE =
  "Volcanic soils are lighter, so LaMotte ppm readings represent more lbs/acre than standard charts show.";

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
  /**
   * DIY nutrient entry unit. Defaults to lbs/acre to keep existing kit
   * readings unchanged. ppm uses the existing ×2 conversion.
   */
  diyNutrientUnit?: InputUnit;
  /** Bulk-density class. Defaults to standard mineral soil. */
  soilType?: DiySoilType;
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

/**
 * Convert a DIY macro-nutrient reading into engine lbs/acre.
 * lbs/acre values pass through unchanged. ppm uses the existing ×2 factor,
 * then volcanic soil scales that converted lbs/acre by 1.2.
 * ERGS and trace ppm readings are not converted here.
 */
export function convertDiyNutrientToLbsPerAcre(
  value: number,
  unit: InputUnit,
  soilType: DiySoilType,
): number {
  const lbsPerAcre = toLbsPerAcre(value, unit);
  if (unit === "ppm" && soilType === "volcanic") {
    return lbsPerAcre * VOLCANIC_SOIL_LBS_FACTOR;
  }
  return lbsPerAcre;
}

/**
 * Invert the DIY nutrient conversion so a lbs/acre chip can fill the form
 * in the grower's current input unit. lbs/acre stays the chip value. ppm
 * divides by the existing ×2 factor, then by 1.2 on volcanic soil.
 */
export function convertLbsPerAcreToDiyNutrient(
  lbsPerAcre: number,
  unit: InputUnit,
  soilType: DiySoilType,
): number {
  if (unit === "lbs_per_acre") return lbsPerAcre;
  const ppm = lbsPerAcre / PPM_TO_LBS_PER_ACRE;
  if (soilType === "volcanic") return ppm / VOLCANIC_SOIL_LBS_FACTOR;
  return ppm;
}

/**
 * Format a chip-filled DIY nutrient so the field text round-trips through
 * convertDiyNutrientToLbsPerAcre back to the chip's lbs/acre when possible.
 */
export function formatDiyNutrientFieldValue(
  fieldValue: number,
  unit: InputUnit,
  soilType: DiySoilType,
  targetLbsPerAcre: number,
): string {
  const exact = String(fieldValue);
  if (
    convertDiyNutrientToLbsPerAcre(Number(exact), unit, soilType) ===
    targetLbsPerAcre
  ) {
    for (let digits = 1; digits <= 12; digits += 1) {
      const shorter = String(Number(fieldValue.toFixed(digits)));
      if (
        convertDiyNutrientToLbsPerAcre(Number(shorter), unit, soilType) ===
        targetLbsPerAcre
      ) {
        return shorter;
      }
    }
    return exact;
  }
  return exact;
}

/** Map DIY LaMotte form values into a complete SoilTestInput. */
export function fromDiy(form: DiyFormValues): SoilTestInput {
  const nutrientUnit = form.diyNutrientUnit ?? "lbs_per_acre";
  const soilType = form.soilType ?? "standard";
  const toEngineLbs = (value: number): number =>
    convertDiyNutrientToLbsPerAcre(value, nutrientUnit, soilType);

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
    calcium: toEngineLbs(form.diyCalcium),
    magnesium: toEngineLbs(form.diyMagnesium),
    phosphateP2o5: toEngineLbs(form.diyPhosphate),
    potashK2o: toEngineLbs(form.diyPotash),
    nitrateNo3: toEngineLbs(form.diyNitrate),
    ammoniumNh4: toEngineLbs(form.diyAmmonia),
    ergs: resolveDiyErgs(form.diyErgsSource, form.diyEc, form.diyEcUnit),
    copper: form.copper,
    iron: form.iron,
    manganese: form.manganese,
  };
}
