/**
 * Accept comma decimals ("10,5" → 10.5) used by some locales/keyboards.
 * Blank → null. Invalid / non-finite → null. Never coerces blank to 0.
 */
export function parseDecimalInput(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}
