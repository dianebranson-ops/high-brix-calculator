/**
 * Lab report → SoilTestInput adapter.
 * Converts elemental P and K into the oxide forms the RBTI engine consumes.
 * Does not alter ideal targets or ratio math.
 */

import {
  type CropType,
  type ExtractionMethod,
  type InputUnit,
  type SoilTestInput,
} from "@/lib/soilCalculator";

export type PkReportingForm = "oxide" | "elemental";

/** Elemental phosphorus (P) → phosphate (P₂O₅). */
export const ELEMENTAL_P_TO_P2O5 = 2.29;

/** Elemental potassium (K) → potash (K₂O). */
export const ELEMENTAL_K_TO_K2O = 1.205;

/** Exact grower note shown under the lab P / K Reporting Form select. */
export const PK_REPORTING_FORM_NOTE =
  "Check your lab report for the correct form. If it lists P or K, choose Elemental. If it lists P₂O₅ or K₂O, choose Oxide.";

/**
 * Target P:K shown to the grower for the chosen reporting form.
 * Engine math stays on oxide targets (2:1 row crops, 4:1 forage).
 * Elemental P:K is half the oxide ratio: 1:1 row crops, 2:1 forage.
 * DIY has no elemental toggle and always uses the oxide display targets.
 */
export function displayTargetPToK(
  cropType: CropType,
  pkReportingForm: PkReportingForm = "oxide",
): number {
  const oxideTarget = cropType === "forage" ? 4 : 2;
  return pkReportingForm === "elemental" ? oxideTarget / 2 : oxideTarget;
}

/** Crop-type option / print label using the grower-facing Target P:K. */
export function cropTypePkLabel(
  cropType: CropType,
  pkReportingForm: PkReportingForm = "oxide",
): string {
  const ratio = displayTargetPToK(cropType, pkReportingForm);
  return cropType === "forage"
    ? `Forage / pasture / hay (${ratio}:1 P:K)`
    : `Row crops / veg / fruit (${ratio}:1 P:K)`;
}

export interface NormalizedLabPk {
  phosphateP2o5: number;
  potashK2o: number;
}

/**
 * Normalize lab phosphorus and potassium into oxide lbs or ppm.
 * Oxide values pass through unchanged. Elemental P and K are scaled to
 * P₂O₅ and K₂O so the engine can use its existing oxide targets.
 */
export function normalizeLabPkToOxide(
  phosphate: number,
  potash: number,
  pkReportingForm: PkReportingForm,
): NormalizedLabPk {
  if (pkReportingForm === "elemental") {
    return {
      phosphateP2o5: phosphate * ELEMENTAL_P_TO_P2O5,
      potashK2o: potash * ELEMENTAL_K_TO_K2O,
    };
  }
  return {
    phosphateP2o5: phosphate,
    potashK2o: potash,
  };
}

export interface LabFormValues {
  extraction: ExtractionMethod;
  unit: InputUnit;
  cropType: CropType;
  pH: number;
  calcium: number;
  magnesium: number;
  /** Lab phosphorus as entered. Oxide or elemental depending on pkReportingForm. */
  phosphate: number;
  /** Lab potassium as entered. Oxide or elemental depending on pkReportingForm. */
  potash: number;
  nitrateNo3: number;
  ammoniumNh4: number;
  ergs: number | null;
  /** Defaults to oxide, matching existing lab reports. */
  pkReportingForm?: PkReportingForm;
  boron?: number;
  copper?: number;
  iron?: number;
  manganese?: number;
  zinc?: number;
}

/**
 * Map lab form values into SoilTestInput after P/K normalization.
 * The engine always receives phosphate as P₂O₅ and potash as K₂O.
 */
export function fromLab(form: LabFormValues): SoilTestInput {
  const pkReportingForm = form.pkReportingForm ?? "oxide";
  const normalized = normalizeLabPkToOxide(
    form.phosphate,
    form.potash,
    pkReportingForm,
  );

  return {
    extraction: form.extraction,
    unit: form.unit,
    cropType: form.cropType,
    pH: form.pH,
    calcium: form.calcium,
    magnesium: form.magnesium,
    phosphateP2o5: normalized.phosphateP2o5,
    potashK2o: normalized.potashK2o,
    nitrateNo3: form.nitrateNo3,
    ammoniumNh4: form.ammoniumNh4,
    ergs: form.ergs,
    boron: form.boron,
    copper: form.copper,
    iron: form.iron,
    manganese: form.manganese,
    zinc: form.zinc,
  };
}
