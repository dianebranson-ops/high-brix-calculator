import { INSECT_IMMUNITY_BRIX } from "@/lib/soilCalculator";

/** Ordered pest-pressure branches for the Brix grader (Phase A). */
export type PestPressureStatus =
  | "elevated"
  | "moderate_floor_met"
  | "moderate_target_met"
  | "low_pressure";

/**
 * Evaluate Brix against crop.good and the 12 °Bx insect immunity threshold.
 * Precedence is an exact ordered if / else if chain — do not reorder.
 */
export function getPestPressureStatus(
  brix: number,
  cropGood: number,
): PestPressureStatus {
  if (brix < Math.min(cropGood, INSECT_IMMUNITY_BRIX)) {
    return "elevated";
  }
  if (brix >= INSECT_IMMUNITY_BRIX && brix < cropGood) {
    return "moderate_floor_met";
  }
  if (brix >= cropGood && brix < INSECT_IMMUNITY_BRIX) {
    return "moderate_target_met";
  }
  return "low_pressure";
}

export function pestPressureMessageKey(
  status: PestPressureStatus,
): `brix.pest.${PestPressureStatus}` {
  return `brix.pest.${status}`;
}
