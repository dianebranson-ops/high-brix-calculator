import {
  ACTIVE_SOIL_PH_STORAGE_KEY,
  parseOptionalSoilPh,
} from "@/lib/foliarProgram";

/** Persist only pH from a finished soil report. No ERGS or mineral deficits. */
export function rememberActiveSoilPh(pH: number): void {
  if (typeof window === "undefined") return;
  if (!Number.isFinite(pH)) return;
  window.sessionStorage.setItem(ACTIVE_SOIL_PH_STORAGE_KEY, String(pH));
}

export function clearActiveSoilPh(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(ACTIVE_SOIL_PH_STORAGE_KEY);
}

export function readActiveSoilPh(): number | null {
  if (typeof window === "undefined") return null;
  return parseOptionalSoilPh(
    window.sessionStorage.getItem(ACTIVE_SOIL_PH_STORAGE_KEY),
  );
}
