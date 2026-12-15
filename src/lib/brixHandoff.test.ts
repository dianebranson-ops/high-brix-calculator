import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BRIX_HANDOFF_MAX_AGE_MS,
  BRIX_HANDOFF_SOURCE,
  BRIX_HANDOFF_STORAGE_KEY,
  brixHandoffLabelKey,
  buildBrixHandoffPayload,
  canonicalHandoffCropKey,
  consumeBrixHandoff,
  validateBrixHandoffPayload,
  writeBrixHandoff,
} from "@/lib/brixHandoff";
import { evaluateBrixGrader } from "@/lib/brixGrader";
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

function installMemorySessionStorage() {
  const store = new Map<string, string>();
  const sessionStorage = {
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
  vi.stubGlobal("window", { sessionStorage });
  vi.stubGlobal("sessionStorage", sessionStorage);
  return store;
}

describe("brixHandoffLabelKey — wording branches", () => {
  const tomatoesGood = 8;

  it("Tomatoes Brix 9 (>= good 8) → maintenance key", () => {
    expect(brixHandoffLabelKey(9, tomatoesGood)).toBe(
      "brix.handoff.maintenance",
    );
  });

  it("Tomatoes Brix 5 (< good 8) → corrective key", () => {
    expect(brixHandoffLabelKey(5, tomatoesGood)).toBe(
      "brix.handoff.corrective",
    );
  });

  it("exactly at good → maintenance", () => {
    expect(brixHandoffLabelKey(8, tomatoesGood)).toBe(
      "brix.handoff.maintenance",
    );
  });

  it("grader view + label agree for Tomatoes 9 and 5", () => {
    const high = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "9" });
    expect(high.handoffEnabled).toBe(true);
    expect(high.benchmarks?.good).toBe(8);
    expect(brixHandoffLabelKey(high.value!, high.benchmarks!.good)).toBe(
      "brix.handoff.maintenance",
    );

    const low = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "5" });
    expect(low.handoffEnabled).toBe(true);
    expect(brixHandoffLabelKey(low.value!, low.benchmarks!.good)).toBe(
      "brix.handoff.corrective",
    );
  });
});

describe("EN/ES handoff button labels", () => {
  it("renders corrective and maintenance in EN and ES", () => {
    expect(t("en", "brix.handoff.corrective")).toBe(
      "Generate corrective foliar/drench program →",
    );
    expect(t("en", "brix.handoff.maintenance")).toBe(
      "Generate maintenance drench program →",
    );
    expect(t("es", "brix.handoff.corrective")).toBe(
      "Generar programa foliar/de riego correctivo →",
    );
    expect(t("es", "brix.handoff.maintenance")).toBe(
      "Generar programa de riego de mantenimiento →",
    );
  });

  it("ES labels are Spanish while payload cropKey stays English Tomatoes", () => {
    const payload = buildBrixHandoffPayload({
      cropKey: "Tomatoes",
      brix: 5,
      now: 1_700_000_000_000,
    });
    expect(payload.cropKey).toBe("Tomatoes");
    expect(t("es", brixHandoffLabelKey(5, 8))).toMatch(/correctivo/);
    expect(t("es", brixHandoffLabelKey(9, 8))).toMatch(/mantenimiento/);
  });
});

describe("buildBrixHandoffPayload", () => {
  it("Tomatoes Brix 9 → cropKey Tomatoes, brix 9, source brix_tab, ts", () => {
    const ts = 1_734_280_000_000;
    const payload = buildBrixHandoffPayload({
      cropKey: "Tomatoes",
      brix: 9,
      lineQuality: "unsure",
      now: ts,
    });
    expect(payload).toEqual({
      cropKey: "Tomatoes",
      brix: 9,
      source: BRIX_HANDOFF_SOURCE,
      ts,
    });
    expect(payload).not.toHaveProperty("lineQuality");
    expect(payload.source).toBe("brix_tab");
  });

  it("includes lineQuality only when sharp or fuzzy", () => {
    expect(
      buildBrixHandoffPayload({
        cropKey: "Tomatoes",
        brix: 5,
        lineQuality: "sharp",
        now: 1,
      }).lineQuality,
    ).toBe("sharp");
    expect(
      buildBrixHandoffPayload({
        cropKey: "Tomatoes",
        brix: 5,
        lineQuality: "fuzzy",
        now: 1,
      }).lineQuality,
    ).toBe("fuzzy");
  });
});

describe("validateBrixHandoffPayload / canonical crop", () => {
  const now = 1_000_000;

  it("accepts named crop and category fallback keys", () => {
    expect(
      validateBrixHandoffPayload(
        {
          cropKey: "Tomatoes",
          brix: 9,
          source: "brix_tab",
          ts: now,
        },
        now,
      ),
    ).toEqual({ cropKey: "Tomatoes", brix: 9 });

    expect(
      validateBrixHandoffPayload(
        {
          cropKey: "category:fruiting_veg_melons",
          brix: 10,
          source: "brix_tab",
          ts: now,
        },
        now,
      ),
    ).toEqual({ cropKey: "category:fruiting_veg_melons", brix: 10 });
  });

  it("normalizes lowercase crop name to canonical English select value", () => {
    expect(canonicalHandoffCropKey("tomatoes")).toBe("Tomatoes");
    expect(
      validateBrixHandoffPayload(
        {
          cropKey: "tomatoes",
          brix: 9,
          source: "brix_tab",
          ts: now,
        },
        now,
      )?.cropKey,
    ).toBe("Tomatoes");
  });

  it("rejects missing, invalid crop, out-of-range brix, bad source, stale ts", () => {
    expect(validateBrixHandoffPayload(null, now)).toBeNull();
    expect(validateBrixHandoffPayload("not-json", now)).toBeNull();
    expect(
      validateBrixHandoffPayload(
        { cropKey: "NotACrop", brix: 9, source: "brix_tab", ts: now },
        now,
      ),
    ).toBeNull();
    expect(
      validateBrixHandoffPayload(
        { cropKey: "Tomatoes", brix: 41, source: "brix_tab", ts: now },
        now,
      ),
    ).toBeNull();
    expect(
      validateBrixHandoffPayload(
        { cropKey: "Tomatoes", brix: -1, source: "brix_tab", ts: now },
        now,
      ),
    ).toBeNull();
    expect(
      validateBrixHandoffPayload(
        { cropKey: "Tomatoes", brix: 9, source: "other", ts: now },
        now,
      ),
    ).toBeNull();
    expect(
      validateBrixHandoffPayload(
        {
          cropKey: "Tomatoes",
          brix: 9,
          source: "brix_tab",
          ts: now - BRIX_HANDOFF_MAX_AGE_MS - 1,
        },
        now,
      ),
    ).toBeNull();
  });
});

describe("write / consume sessionStorage (delete-on-read)", () => {
  beforeEach(() => {
    installMemorySessionStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("writes under rbti_brix_handoff_v1 and consume prefills then deletes", () => {
    const now = Date.now();
    const payload = buildBrixHandoffPayload({
      cropKey: "Tomatoes",
      brix: 9,
      now,
    });
    expect(writeBrixHandoff(payload)).toBe(true);
    expect(sessionStorage.getItem(BRIX_HANDOFF_STORAGE_KEY)).toBeTruthy();

    const first = consumeBrixHandoff(now);
    expect(first).toEqual({ cropKey: "Tomatoes", brix: 9 });
    expect(sessionStorage.getItem(BRIX_HANDOFF_STORAGE_KEY)).toBeNull();

    // Strict Mode / after consume → no-op
    expect(consumeBrixHandoff(now)).toBeNull();
  });

  it("no payload → null; invalid payload deleted and returns null", () => {
    expect(consumeBrixHandoff()).toBeNull();

    sessionStorage.setItem(
      BRIX_HANDOFF_STORAGE_KEY,
      JSON.stringify({
        cropKey: "Tomatoes",
        brix: 99,
        source: "brix_tab",
        ts: Date.now(),
      }),
    );
    expect(consumeBrixHandoff()).toBeNull();
    expect(sessionStorage.getItem(BRIX_HANDOFF_STORAGE_KEY)).toBeNull();
  });

  it("stale payload → null after delete-on-read", () => {
    const now = 2_000_000;
    sessionStorage.setItem(
      BRIX_HANDOFF_STORAGE_KEY,
      JSON.stringify({
        cropKey: "Tomatoes",
        brix: 5,
        source: "brix_tab",
        ts: now - BRIX_HANDOFF_MAX_AGE_MS - 5,
      }),
    );
    expect(consumeBrixHandoff(now)).toBeNull();
    expect(sessionStorage.getItem(BRIX_HANDOFF_STORAGE_KEY)).toBeNull();
  });

  it("does not touch Soil pH storage key", () => {
    const soilKey = "hbc-active-soil-report-ph";
    sessionStorage.setItem(soilKey, "6.4");
    writeBrixHandoff(
      buildBrixHandoffPayload({ cropKey: "Tomatoes", brix: 5, now: 1 }),
    );
    consumeBrixHandoff(1);
    expect(sessionStorage.getItem(soilKey)).toBe("6.4");
  });
});
