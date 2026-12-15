import { resolveCropBenchmarks } from "@/lib/foliarProgram";
import { CROP_BRIX_TABLE } from "@/lib/soilCalculator";
import type { LineQuality } from "@/lib/brixGrader";
import { BRIX_MAX, BRIX_MIN } from "@/lib/brixGrader";

/** Cross-tab handoff from Brix grader → Foliar & Drench. Separate from Soil pH key. */
export const BRIX_HANDOFF_STORAGE_KEY = "rbti_brix_handoff_v1";

export const BRIX_HANDOFF_MAX_AGE_MS = 60_000;

export const BRIX_HANDOFF_SOURCE = "brix_tab" as const;

export type BrixHandoffLabelKey =
  | "brix.handoff.corrective"
  | "brix.handoff.maintenance";

export interface BrixHandoffPayload {
  cropKey: string;
  brix: number;
  /** Included only when not the default "unsure". */
  lineQuality?: Exclude<LineQuality, "unsure">;
  source: typeof BRIX_HANDOFF_SOURCE;
  ts: number;
}

export interface BrixHandoffPrefill {
  cropKey: string;
  brix: number;
}

/** Dynamic CTA key: below crop.good → corrective; at/above → maintenance. */
export function brixHandoffLabelKey(
  brix: number,
  good: number,
): BrixHandoffLabelKey {
  return brix < good
    ? "brix.handoff.corrective"
    : "brix.handoff.maintenance";
}

/**
 * Build payload for sessionStorage. Omits lineQuality when "unsure".
 * cropKey must be the canonical English select value (e.g. "Tomatoes").
 */
export function buildBrixHandoffPayload(input: {
  cropKey: string;
  brix: number;
  lineQuality?: LineQuality;
  now?: number;
}): BrixHandoffPayload {
  const payload: BrixHandoffPayload = {
    cropKey: input.cropKey,
    brix: input.brix,
    source: BRIX_HANDOFF_SOURCE,
    ts: input.now ?? Date.now(),
  };
  if (input.lineQuality === "sharp" || input.lineQuality === "fuzzy") {
    payload.lineQuality = input.lineQuality;
  }
  return payload;
}

/** Map a validated cropKey to the exact <select> option value. */
export function canonicalHandoffCropKey(cropKey: string): string | null {
  if (typeof cropKey !== "string") return null;
  const trimmed = cropKey.trim();
  if (!trimmed) return null;
  if (!resolveCropBenchmarks(trimmed)) return null;
  if (trimmed.startsWith("category:")) return trimmed;
  const crop = CROP_BRIX_TABLE.find(
    (c) => c.name.toLowerCase() === trimmed.toLowerCase(),
  );
  return crop?.name ?? null;
}

export function validateBrixHandoffPayload(
  raw: unknown,
  now: number = Date.now(),
): BrixHandoffPrefill | null {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;

  if (obj.source !== BRIX_HANDOFF_SOURCE) return null;
  if (typeof obj.ts !== "number" || !Number.isFinite(obj.ts)) return null;
  if (now - obj.ts > BRIX_HANDOFF_MAX_AGE_MS || now - obj.ts < 0) return null;

  if (typeof obj.brix !== "number" || !Number.isFinite(obj.brix)) return null;
  if (obj.brix < BRIX_MIN || obj.brix > BRIX_MAX) return null;

  if (typeof obj.cropKey !== "string") return null;
  const cropKey = canonicalHandoffCropKey(obj.cropKey);
  if (!cropKey) return null;

  return { cropKey, brix: obj.brix };
}

/** Persist handoff. Failures are swallowed so navigation can still proceed. */
export function writeBrixHandoff(payload: BrixHandoffPayload): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(
      BRIX_HANDOFF_STORAGE_KEY,
      JSON.stringify(payload),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Read + delete handoff key (delete-on-read). Returns prefill when valid.
 * Missing / invalid / stale → null (no crash). Strict Mode: second call no-ops.
 */
export function consumeBrixHandoff(
  now: number = Date.now(),
): BrixHandoffPrefill | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(BRIX_HANDOFF_STORAGE_KEY);
    if (raw === null) return null;
    window.sessionStorage.removeItem(BRIX_HANDOFF_STORAGE_KEY);
  } catch {
    return null;
  }
  return validateBrixHandoffPayload(raw, now);
}
