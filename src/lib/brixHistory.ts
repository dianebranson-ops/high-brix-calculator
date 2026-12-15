import type { LineQuality } from "@/lib/brixGrader";
import { BRIX_MAX, BRIX_MIN } from "@/lib/brixGrader";
import { canonicalHandoffCropKey } from "@/lib/brixHandoff";
import { getBrixTier } from "@/lib/foliarProgram";

/** Browser-only Brix history. Separate from Phase B handoff sessionStorage. */
export const BRIX_HISTORY_STORAGE_KEY = "rbti_brix_history_v1";

export const BRIX_HISTORY_MAX = 200;

export const BRIX_HISTORY_TAGS = [
  "baseline",
  "pre_foliar",
  "post_foliar_24_48h",
] as const;

export type BrixHistoryTag = (typeof BRIX_HISTORY_TAGS)[number];

/** Align with Phase A LineQuality (`unsure`, not `not_sure`). */
export type BrixHistoryLineQuality = LineQuality;

export interface BrixHistoryMeta {
  timeOfDay?: string;
  leafPosition?: string;
  notes?: string;
}

export interface BrixHistoryEntry {
  id: string;
  /** Canonical English cropKey (e.g. "Tomatoes" or "category:vegetables"). */
  cropKey: string;
  brix: number;
  lineQuality?: BrixHistoryLineQuality;
  tag: BrixHistoryTag;
  /** ISO-8601 timestamp. */
  ts: string;
  meta?: BrixHistoryMeta;
}

export interface BrixHistoryDelta {
  from: number;
  to: number;
  delta: number;
}

const LINE_QUALITIES: readonly BrixHistoryLineQuality[] = [
  "unsure",
  "sharp",
  "fuzzy",
];

function isHistoryTag(value: unknown): value is BrixHistoryTag {
  return (
    typeof value === "string" &&
    (BRIX_HISTORY_TAGS as readonly string[]).includes(value)
  );
}

function isLineQuality(value: unknown): value is BrixHistoryLineQuality {
  return (
    typeof value === "string" &&
    (LINE_QUALITIES as readonly string[]).includes(value)
  );
}

function parseMeta(raw: unknown): BrixHistoryMeta | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const meta: BrixHistoryMeta = {};
  if (typeof obj.timeOfDay === "string" && obj.timeOfDay.trim()) {
    meta.timeOfDay = obj.timeOfDay.trim();
  }
  if (typeof obj.leafPosition === "string" && obj.leafPosition.trim()) {
    meta.leafPosition = obj.leafPosition.trim();
  }
  if (typeof obj.notes === "string" && obj.notes.trim()) {
    meta.notes = obj.notes.trim();
  }
  return Object.keys(meta).length > 0 ? meta : undefined;
}

function newEntryId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `bh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/** Validate a single entry; returns null when invalid (caller drops silently). */
export function validateBrixHistoryEntry(
  raw: unknown,
): BrixHistoryEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.id !== "string" || !obj.id.trim()) return null;

  if (typeof obj.cropKey !== "string") return null;
  const cropKey = canonicalHandoffCropKey(obj.cropKey);
  if (!cropKey) return null;

  if (typeof obj.brix !== "number" || !Number.isFinite(obj.brix)) return null;
  if (obj.brix < BRIX_MIN || obj.brix > BRIX_MAX) return null;

  if (!isHistoryTag(obj.tag)) return null;

  if (typeof obj.ts !== "string" || !obj.ts.trim()) return null;
  const parsedTs = Date.parse(obj.ts);
  if (!Number.isFinite(parsedTs)) return null;

  const entry: BrixHistoryEntry = {
    id: obj.id.trim(),
    cropKey,
    brix: obj.brix,
    tag: obj.tag,
    ts: new Date(parsedTs).toISOString(),
  };

  if (obj.lineQuality !== undefined) {
    if (!isLineQuality(obj.lineQuality)) return null;
    entry.lineQuality = obj.lineQuality;
  }

  const meta = parseMeta(obj.meta);
  if (meta) entry.meta = meta;

  return entry;
}

/** Sort newest-first by timestamp (stable by id when equal). */
export function sortBrixHistoryNewestFirst(
  entries: readonly BrixHistoryEntry[],
): BrixHistoryEntry[] {
  return [...entries].sort((a, b) => {
    const diff = Date.parse(b.ts) - Date.parse(a.ts);
    if (diff !== 0) return diff;
    return b.id.localeCompare(a.id);
  });
}

/**
 * Parse a JSON string or array into a validated, newest-first list.
 * Corrupt JSON / non-array → empty. Invalid entries dropped silently.
 */
export function parseBrixHistoryList(raw: unknown): BrixHistoryEntry[] {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(data)) return [];
  const validated: BrixHistoryEntry[] = [];
  for (const item of data) {
    const entry = validateBrixHistoryEntry(item);
    if (entry) validated.push(entry);
  }
  return sortBrixHistoryNewestFirst(validated).slice(0, BRIX_HISTORY_MAX);
}

/** Read + validate from localStorage. SSR / missing window → []. */
export function readBrixHistory(): BrixHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BRIX_HISTORY_STORAGE_KEY);
    if (raw === null) return [];
    return parseBrixHistoryList(raw);
  } catch {
    return [];
  }
}

/** Persist newest-first list (capped). Failures swallowed. */
export function writeBrixHistory(entries: readonly BrixHistoryEntry[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    const capped = sortBrixHistoryNewestFirst(entries).slice(
      0,
      BRIX_HISTORY_MAX,
    );
    window.localStorage.setItem(
      BRIX_HISTORY_STORAGE_KEY,
      JSON.stringify(capped),
    );
    return true;
  } catch {
    return false;
  }
}

export function buildBrixHistoryEntry(input: {
  cropKey: string;
  brix: number;
  tag: BrixHistoryTag;
  lineQuality?: BrixHistoryLineQuality;
  meta?: BrixHistoryMeta;
  ts?: string;
  id?: string;
}): BrixHistoryEntry | null {
  const cropKey = canonicalHandoffCropKey(input.cropKey);
  if (!cropKey) return null;
  if (!Number.isFinite(input.brix)) return null;
  if (input.brix < BRIX_MIN || input.brix > BRIX_MAX) return null;
  if (!isHistoryTag(input.tag)) return null;

  const tsRaw = input.ts ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(tsRaw))) return null;

  const entry: BrixHistoryEntry = {
    id: input.id?.trim() || newEntryId(),
    cropKey,
    brix: input.brix,
    tag: input.tag,
    ts: new Date(Date.parse(tsRaw)).toISOString(),
  };

  if (input.lineQuality !== undefined) {
    if (!isLineQuality(input.lineQuality)) return null;
    entry.lineQuality = input.lineQuality;
  }

  const meta = parseMeta(input.meta);
  if (meta) entry.meta = meta;

  return entry;
}

/**
 * Prepend a new entry (newest-first). Cap at 200 FIFO (drop oldest).
 * Returns the updated list (also written when window is available).
 */
export function addBrixHistoryEntry(
  current: readonly BrixHistoryEntry[],
  input: {
    cropKey: string;
    brix: number;
    tag: BrixHistoryTag;
    lineQuality?: BrixHistoryLineQuality;
    meta?: BrixHistoryMeta;
    ts?: string;
    id?: string;
  },
): BrixHistoryEntry[] {
  const entry = buildBrixHistoryEntry(input);
  if (!entry) return sortBrixHistoryNewestFirst(current).slice(0, BRIX_HISTORY_MAX);
  const next = sortBrixHistoryNewestFirst([entry, ...current]).slice(
    0,
    BRIX_HISTORY_MAX,
  );
  writeBrixHistory(next);
  return next;
}

export function deleteBrixHistoryEntry(
  current: readonly BrixHistoryEntry[],
  id: string,
): BrixHistoryEntry[] {
  const next = sortBrixHistoryNewestFirst(
    current.filter((e) => e.id !== id),
  );
  writeBrixHistory(next);
  return next;
}

export function clearBrixHistory(): BrixHistoryEntry[] {
  writeBrixHistory([]);
  return [];
}

/**
 * Same-crop-only trend vs the most recent *earlier* entry with the same cropKey.
 * `entries` must be newest-first; `index` is the row being displayed.
 */
export function sameCropDelta(
  entries: readonly BrixHistoryEntry[],
  index: number,
): BrixHistoryDelta | null {
  const current = entries[index];
  if (!current) return null;
  for (let i = index + 1; i < entries.length; i++) {
    const earlier = entries[i];
    if (earlier && earlier.cropKey === current.cropKey) {
      return {
        from: earlier.brix,
        to: current.brix,
        delta: current.brix - earlier.brix,
      };
    }
  }
  return null;
}

export function historyEntryTier(entry: BrixHistoryEntry) {
  return getBrixTier(entry.cropKey, entry.brix);
}

export function formatBrixHistoryJson(
  entries: readonly BrixHistoryEntry[],
): string {
  return JSON.stringify(
    sortBrixHistoryNewestFirst(entries).slice(0, BRIX_HISTORY_MAX),
    null,
    2,
  );
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Hand-rolled CSV with escaping. Newest-first. */
export function formatBrixHistoryCsv(
  entries: readonly BrixHistoryEntry[],
): string {
  const header = [
    "id",
    "cropKey",
    "brix",
    "lineQuality",
    "tag",
    "ts",
    "timeOfDay",
    "leafPosition",
    "notes",
  ];
  const rows = sortBrixHistoryNewestFirst(entries).map((e) =>
    [
      e.id,
      e.cropKey,
      String(e.brix),
      e.lineQuality ?? "",
      e.tag,
      e.ts,
      e.meta?.timeOfDay ?? "",
      e.meta?.leafPosition ?? "",
      e.meta?.notes ?? "",
    ]
      .map(csvEscape)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}

export function downloadTextFile(
  filename: string,
  contents: string,
  mime: string,
): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
