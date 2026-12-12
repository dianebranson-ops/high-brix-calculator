/**
 * DIY LaMotte kit → SoilTestInput adapter.
 * Does not alter the RBTI engine; maps kit readings into SoilTestInput only.
 */

import type { CropType, SoilTestInput } from "@/lib/soilCalculator";

export type DiyEcUnit = "uS/cm" | "mS/cm";

export interface DiyFormValues {
  diyPh: number;
  diyEc: number;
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
 * mS/cm is scaled ×1000 into the same micromho/µS scale.
 */
export function normalizeEcToRbtiConductivity(
  ec: number,
  unit: DiyEcUnit,
): number {
  if (unit === "mS/cm") return ec * 1000;
  return ec;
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
    ergs: normalizeEcToRbtiConductivity(form.diyEc, form.diyEcUnit),
    copper: form.copper,
    iron: form.iron,
    manganese: form.manganese,
  };
}
