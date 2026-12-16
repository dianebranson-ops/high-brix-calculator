/**
 * Display helpers for Soil Energy & ratios badges.
 * Pure formatting only — does not change engine math or targets.
 */

/**
 * Format NO₃:NH₄ as "X.X:1" from lbs/acre (or ppm-converted) nutrient values.
 * Returns "—" when NH₄ is missing, non-finite, or zero.
 */
export function formatNo3ToNh4Ratio(
  nitrateNo3: number,
  ammoniumNh4: number,
): string {
  if (!Number.isFinite(ammoniumNh4) || ammoniumNh4 === 0) {
    return "—";
  }
  if (!Number.isFinite(nitrateNo3)) {
    return "—";
  }
  return `${(nitrateNo3 / ammoniumNh4).toFixed(1)}:1`;
}
