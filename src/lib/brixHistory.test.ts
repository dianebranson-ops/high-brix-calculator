import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addBrixHistoryEntry,
  BRIX_HISTORY_MAX,
  BRIX_HISTORY_STORAGE_KEY,
  buildBrixHistoryEntry,
  clearBrixHistory,
  deleteBrixHistoryEntry,
  formatBrixHistoryCsv,
  formatBrixHistoryJson,
  parseBrixHistoryList,
  readBrixHistory,
  sameCropDelta,
  sortBrixHistoryNewestFirst,
  validateBrixHistoryEntry,
  writeBrixHistory,
} from "@/lib/brixHistory";
import { evaluateBrixGrader } from "@/lib/brixGrader";
import { brixHandoffLabelKey } from "@/lib/brixHandoff";
import {
  lookupTranslation,
  translations,
} from "@/lib/i18n/translations";

function t(lang: "en" | "es", key: string): string {
  return (
    lookupTranslation(translations[lang], key) ??
    lookupTranslation(translations.en, key) ??
    key
  );
}

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
  return store;
}

function sampleEntry(
  overrides: Partial<{
    id: string;
    cropKey: string;
    brix: number;
    lineQuality: "unsure" | "sharp" | "fuzzy";
    tag: "baseline" | "pre_foliar" | "post_foliar_24_48h";
    ts: string;
    meta?: { timeOfDay?: string; leafPosition?: string; notes?: string };
  }> = {},
) {
  return buildBrixHistoryEntry({
    id: overrides.id ?? "e1",
    cropKey: overrides.cropKey ?? "Tomatoes",
    brix: overrides.brix ?? 9,
    lineQuality: overrides.lineQuality ?? "unsure",
    tag: overrides.tag ?? "baseline",
    ts: overrides.ts ?? "2026-03-15T15:00:00.000Z",
    meta: overrides.meta,
  })!;
}

describe("validateBrixHistoryEntry", () => {
  it("accepts a valid Tomatoes entry with Phase A unsure lineQuality", () => {
    const entry = validateBrixHistoryEntry({
      id: "abc",
      cropKey: "Tomatoes",
      brix: 9,
      lineQuality: "unsure",
      tag: "baseline",
      ts: "2026-03-15T15:00:00.000Z",
    });
    expect(entry).toMatchObject({
      id: "abc",
      cropKey: "Tomatoes",
      brix: 9,
      lineQuality: "unsure",
      tag: "baseline",
    });
    expect(entry?.ts).toBe("2026-03-15T15:00:00.000Z");
  });

  it("rejects not_sure lineQuality (Phase A uses unsure)", () => {
    expect(
      validateBrixHistoryEntry({
        id: "abc",
        cropKey: "Tomatoes",
        brix: 9,
        lineQuality: "not_sure",
        tag: "baseline",
        ts: "2026-03-15T15:00:00.000Z",
      }),
    ).toBeNull();
  });

  it("rejects unknown crop, out-of-range brix, bad tag, bad ts", () => {
    expect(
      validateBrixHistoryEntry({
        id: "a",
        cropKey: "NotACrop",
        brix: 9,
        tag: "baseline",
        ts: "2026-03-15T15:00:00.000Z",
      }),
    ).toBeNull();
    expect(
      validateBrixHistoryEntry({
        id: "a",
        cropKey: "Tomatoes",
        brix: 41,
        tag: "baseline",
        ts: "2026-03-15T15:00:00.000Z",
      }),
    ).toBeNull();
    expect(
      validateBrixHistoryEntry({
        id: "a",
        cropKey: "Tomatoes",
        brix: 9,
        tag: "weird",
        ts: "2026-03-15T15:00:00.000Z",
      }),
    ).toBeNull();
    expect(
      validateBrixHistoryEntry({
        id: "a",
        cropKey: "Tomatoes",
        brix: 9,
        tag: "baseline",
        ts: "not-a-date",
      }),
    ).toBeNull();
  });

  it("canonicalizes crop case via shared crop lookup", () => {
    const entry = validateBrixHistoryEntry({
      id: "a",
      cropKey: "tomatoes",
      brix: 8,
      tag: "pre_foliar",
      ts: "2026-03-15T15:00:00.000Z",
    });
    expect(entry?.cropKey).toBe("Tomatoes");
  });
});

describe("parseBrixHistoryList — hydration / corrupt JSON", () => {
  it("returns [] for corrupt JSON", () => {
    expect(parseBrixHistoryList("{not json")).toEqual([]);
    expect(parseBrixHistoryList(null)).toEqual([]);
    expect(parseBrixHistoryList({})).toEqual([]);
  });

  it("drops invalid entries silently and sorts newest-first", () => {
    const list = parseBrixHistoryList([
      {
        id: "old",
        cropKey: "Tomatoes",
        brix: 7,
        tag: "baseline",
        ts: "2026-03-01T12:00:00.000Z",
      },
      { id: "bad", cropKey: "Nope", brix: 9, tag: "baseline", ts: "x" },
      {
        id: "new",
        cropKey: "Tomatoes",
        brix: 10,
        tag: "post_foliar_24_48h",
        ts: "2026-03-10T12:00:00.000Z",
      },
    ]);
    expect(list.map((e) => e.id)).toEqual(["new", "old"]);
  });
});

describe("localStorage CRUD + cap 200 FIFO", () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = installMemoryLocalStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("read empty / write / read round-trip under rbti_brix_history_v1", () => {
    expect(readBrixHistory()).toEqual([]);
    const entry = sampleEntry({ id: "r1" });
    expect(writeBrixHistory([entry])).toBe(true);
    expect(store.has(BRIX_HISTORY_STORAGE_KEY)).toBe(true);
    expect(readBrixHistory()).toEqual([entry]);
  });

  it("add / delete / clear", () => {
    let list = addBrixHistoryEntry([], {
      cropKey: "Tomatoes",
      brix: 9,
      tag: "baseline",
      lineQuality: "sharp",
      ts: "2026-03-15T15:00:00.000Z",
      id: "a",
    });
    expect(list).toHaveLength(1);
    list = addBrixHistoryEntry(list, {
      cropKey: "Tomatoes",
      brix: 11,
      tag: "pre_foliar",
      ts: "2026-03-16T15:00:00.000Z",
      id: "b",
    });
    expect(list.map((e) => e.id)).toEqual(["b", "a"]);
    list = deleteBrixHistoryEntry(list, "b");
    expect(list.map((e) => e.id)).toEqual(["a"]);
    expect(clearBrixHistory()).toEqual([]);
    expect(readBrixHistory()).toEqual([]);
  });

  it("caps at 200 FIFO (drops oldest)", () => {
    const many = Array.from({ length: BRIX_HISTORY_MAX }, (_, i) =>
      sampleEntry({
        id: `id-${i}`,
        brix: 5,
        ts: new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString(),
      }),
    );
    writeBrixHistory(many);
    const next = addBrixHistoryEntry(many, {
      cropKey: "Tomatoes",
      brix: 12,
      tag: "baseline",
      id: "newest",
      ts: "2026-12-01T00:00:00.000Z",
    });
    expect(next).toHaveLength(BRIX_HISTORY_MAX);
    expect(next[0]?.id).toBe("newest");
    expect(next.some((e) => e.id === "id-0")).toBe(false);
  });

  it("corrupt stored JSON yields empty list without throw", () => {
    store.set(BRIX_HISTORY_STORAGE_KEY, "@@@");
    expect(readBrixHistory()).toEqual([]);
  });
});

describe("sameCropDelta — same crop only", () => {
  it("compares against most recent earlier same-crop entry", () => {
    const entries = sortBrixHistoryNewestFirst([
      sampleEntry({
        id: "t-new",
        cropKey: "Tomatoes",
        brix: 11,
        ts: "2026-03-20T12:00:00.000Z",
      }),
      sampleEntry({
        id: "a-mid",
        cropKey: "Apples",
        brix: 14,
        ts: "2026-03-18T12:00:00.000Z",
      }),
      sampleEntry({
        id: "t-old",
        cropKey: "Tomatoes",
        brix: 8,
        ts: "2026-03-10T12:00:00.000Z",
      }),
    ]);
    expect(sameCropDelta(entries, 0)).toEqual({
      from: 8,
      to: 11,
      delta: 3,
    });
    // Apples has no earlier same-crop entry
    expect(sameCropDelta(entries, 1)).toBeNull();
    expect(sameCropDelta(entries, 2)).toBeNull();
  });

  it("never cross-crops when only other crops exist earlier", () => {
    const entries = [
      sampleEntry({
        id: "t",
        cropKey: "Tomatoes",
        brix: 9,
        ts: "2026-03-20T12:00:00.000Z",
      }),
      sampleEntry({
        id: "a",
        cropKey: "Apples",
        brix: 6,
        ts: "2026-03-10T12:00:00.000Z",
      }),
    ];
    expect(sameCropDelta(entries, 0)).toBeNull();
  });
});

describe("pre_foliar reminder + export", () => {
  it("tags include pre_foliar for reminder UI", () => {
    const entry = sampleEntry({ tag: "pre_foliar" });
    expect(entry.tag).toBe("pre_foliar");
    expect(t("en", "brix.history.reminder")).toBe("Re-test in 24–48h");
    expect(t("es", "brix.history.reminder")).toMatch(/24–48/);
  });

  it("export JSON is newest-first valid array", () => {
    const json = formatBrixHistoryJson([
      sampleEntry({
        id: "old",
        brix: 7,
        ts: "2026-03-01T00:00:00.000Z",
      }),
      sampleEntry({
        id: "new",
        brix: 10,
        ts: "2026-03-10T00:00:00.000Z",
      }),
    ]);
    const parsed = JSON.parse(json) as { id: string }[];
    expect(parsed.map((e) => e.id)).toEqual(["new", "old"]);
  });

  it("export CSV hand-rolls escaping for commas and quotes", () => {
    const csv = formatBrixHistoryCsv([
      sampleEntry({
        id: "q",
        meta: { notes: 'Said "hi", then left' },
      }),
    ]);
    expect(csv.split("\n")[0]).toContain("cropKey");
    expect(csv).toContain('"Said ""hi"", then left"');
  });
});

describe("EN/ES history labels", () => {
  const keys = [
    "brix.history.title",
    "brix.history.localBadge",
    "brix.history.empty",
    "brix.history.quickAdd",
    "brix.history.save",
    "brix.history.clearAll",
    "brix.history.clearConfirm",
    "brix.history.exportJson",
    "brix.history.exportCsv",
    "brix.history.reminder",
    "brix.history.delta",
    "brix.history.tags.baseline",
    "brix.history.tags.pre_foliar",
    "brix.history.tags.post_foliar_24_48h",
  ] as const;

  it("has EN + ES strings for all history keys", () => {
    for (const key of keys) {
      const en = t("en", key);
      const es = t("es", key);
      expect(en).not.toBe(key);
      expect(es).not.toBe(key);
      expect(en.length).toBeGreaterThan(0);
      expect(es.length).toBeGreaterThan(0);
    }
  });

  it("title and badge match Diane wording", () => {
    expect(t("en", "brix.history.title")).toBe(
      "Brix History Log (Browser Only)",
    );
    expect(t("es", "brix.history.title")).toBe(
      "Historial de Brix (solo en este navegador)",
    );
    expect(t("en", "brix.history.localBadge")).toBe(
      "Stored locally in this browser only.",
    );
    expect(t("es", "brix.history.localBadge")).toBe(
      "Se guarda solo en este navegador.",
    );
  });
});

describe("Phase A/B regressions (history module must not break)", () => {
  it("Phase A grader still grades Tomatoes 9", () => {
    const view = evaluateBrixGrader({
      cropKey: "Tomatoes",
      brixRaw: "9",
      lineQuality: "unsure",
    });
    expect(view.showResults).toBe(true);
    expect(view.tier).toBe("good");
    expect(view.handoffEnabled).toBe(true);
  });

  it("Phase B handoff label branches still agree", () => {
    const high = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "9" });
    expect(brixHandoffLabelKey(high.value!, high.benchmarks!.good)).toBe(
      "brix.handoff.maintenance",
    );
    const low = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "5" });
    expect(brixHandoffLabelKey(low.value!, low.benchmarks!.good)).toBe(
      "brix.handoff.corrective",
    );
  });
});
