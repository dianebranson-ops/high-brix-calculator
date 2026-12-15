import { describe, expect, it } from "vitest";
import {
  evaluateBrixGrader,
  parseBrixGraderInput,
} from "@/lib/brixGrader";
import { getPestPressureStatus } from "@/lib/brixPestPressure";
import {
  buildFoliarProgram,
  getBrixTier,
  resolveCropBenchmarks,
} from "@/lib/foliarProgram";
import { parseDecimalInput } from "@/lib/parseDecimal";
import {
  interpolate,
  lookupTranslation,
  translations,
} from "@/lib/i18n/translations";

describe("parseDecimalInput / comma-safe parser", () => {
  it('parses "10,5" as 10.5', () => {
    expect(parseDecimalInput("10,5")).toBe(10.5);
  });

  it("returns null for blank and never coerces to 0", () => {
    expect(parseDecimalInput("")).toBeNull();
    expect(parseDecimalInput("   ")).toBeNull();
  });

  it("returns null for unparseable input", () => {
    expect(parseDecimalInput("abc")).toBeNull();
  });
});

describe("parseBrixGraderInput", () => {
  it("treats blank as empty (not valid 0)", () => {
    expect(parseBrixGraderInput("")).toEqual({ state: "empty" });
    expect(parseBrixGraderInput("  ")).toEqual({ state: "empty" });
  });

  it("rejects NaN, negative, >40, and unparseable", () => {
    expect(parseBrixGraderInput("abc")).toEqual({ state: "invalid" });
    expect(parseBrixGraderInput("-1")).toEqual({ state: "invalid" });
    expect(parseBrixGraderInput("40.1")).toEqual({ state: "invalid" });
    expect(parseBrixGraderInput("NaN")).toEqual({ state: "invalid" });
  });

  it("accepts 0 and 40 inclusive and comma decimals", () => {
    expect(parseBrixGraderInput("0")).toEqual({ state: "valid", value: 0 });
    expect(parseBrixGraderInput("40")).toEqual({ state: "valid", value: 40 });
    expect(parseBrixGraderInput("10,5")).toEqual({
      state: "valid",
      value: 10.5,
    });
  });
});

describe("pest pressure precedence", () => {
  describe("crop.good < 12 (Tomatoes good=8)", () => {
    const good = 8;
    it("Brix 0 → elevated", () => {
      expect(getPestPressureStatus(0, good)).toBe("elevated");
    });
    it("Brix 5 → elevated", () => {
      expect(getPestPressureStatus(5, good)).toBe("elevated");
    });
    it("Brix 8 → moderate_target_met (>= good, < 12)", () => {
      expect(getPestPressureStatus(8, good)).toBe("moderate_target_met");
    });
    it("Brix 9 → moderate_target_met", () => {
      expect(getPestPressureStatus(9, good)).toBe("moderate_target_met");
    });
    it("Brix 12 → low_pressure (>= good and >= 12)", () => {
      expect(getPestPressureStatus(12, good)).toBe("low_pressure");
    });
    it("Brix 40 → low_pressure", () => {
      expect(getPestPressureStatus(40, good)).toBe("low_pressure");
    });
  });

  describe("crop.good = 12", () => {
    const good = 12;
    it("Brix 11 → elevated (< min(12,12))", () => {
      expect(getPestPressureStatus(11, good)).toBe("elevated");
    });
    it("Brix 12 → low_pressure (else branch)", () => {
      expect(getPestPressureStatus(12, good)).toBe("low_pressure");
    });
  });

  describe("crop.good > 12 (Apples good=14)", () => {
    const good = 14;
    it("Brix 12 → moderate_floor_met (>=12, < good)", () => {
      expect(getPestPressureStatus(12, good)).toBe("moderate_floor_met");
    });
    it("Brix 12.5 → moderate_floor_met", () => {
      expect(getPestPressureStatus(12.5, good)).toBe("moderate_floor_met");
    });
    it("Brix 14 → low_pressure", () => {
      expect(getPestPressureStatus(14, good)).toBe("low_pressure");
    });
    it("Brix 18 → low_pressure", () => {
      expect(getPestPressureStatus(18, good)).toBe("low_pressure");
    });
  });
});

describe("evaluateBrixGrader empty / invalid / valid", () => {
  it("empty input hides results and disables handoff", () => {
    const view = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "" });
    expect(view.inputState).toBe("empty");
    expect(view.showResults).toBe(false);
    expect(view.tier).toBeUndefined();
    expect(view.pestStatus).toBeUndefined();
    expect(view.handoffEnabled).toBe(false);
  });

  it("invalid input shows localized error key and hides results", () => {
    for (const raw of ["abc", "-1", "41", "NaN"]) {
      const view = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: raw });
      expect(view.inputState).toBe("invalid");
      expect(view.errorKey).toBe("brix.grader.invalid");
      expect(view.showResults).toBe(false);
      expect(view.handoffEnabled).toBe(false);
    }
  });

  it("clearing after valid input does not keep stale results", () => {
    const valid = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "9" });
    expect(valid.showResults).toBe(true);
    expect(valid.pestStatus).toBe("moderate_target_met");

    const cleared = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "" });
    expect(cleared.showResults).toBe(false);
    expect(cleared.tier).toBeUndefined();
    expect(cleared.pestStatus).toBeUndefined();
  });

  it("Tomatoes Brix 9 → moderate_target_met with good tier", () => {
    const view = evaluateBrixGrader({ cropKey: "Tomatoes", brixRaw: "9" });
    expect(view.showResults).toBe(true);
    expect(view.handoffEnabled).toBe(true);
    expect(view.tier).toBe("good");
    expect(view.pestStatus).toBe("moderate_target_met");
    expect(view.benchmarks?.good).toBe(8);
  });

  it("line quality does not change tier or pest status", () => {
    const unsure = evaluateBrixGrader({
      cropKey: "Tomatoes",
      brixRaw: "9",
      lineQuality: "unsure",
    });
    const sharp = evaluateBrixGrader({
      cropKey: "Tomatoes",
      brixRaw: "9",
      lineQuality: "sharp",
    });
    const fuzzy = evaluateBrixGrader({
      cropKey: "Tomatoes",
      brixRaw: "9",
      lineQuality: "fuzzy",
    });
    expect(sharp.tier).toBe(unsure.tier);
    expect(fuzzy.tier).toBe(unsure.tier);
    expect(sharp.pestStatus).toBe(unsure.pestStatus);
    expect(fuzzy.pestStatus).toBe(unsure.pestStatus);
  });
});

describe("getBrixTier parity — Brix tab vs Foliar tab", () => {
  const cases: Array<{ cropKey: string; brix: number }> = [
    { cropKey: "Tomatoes", brix: 0 },
    { cropKey: "Tomatoes", brix: 8 }, // exactly crop.good
    { cropKey: "Tomatoes", brix: 12 },
    { cropKey: "Tomatoes", brix: 40 },
    { cropKey: "Apples", brix: 12 },
    { cropKey: "Apples", brix: 12.5 },
    { cropKey: "Apples", brix: 14 }, // crop.good > 12
  ];

  for (const { cropKey, brix } of cases) {
    it(`${cropKey} @ ${brix}: getBrixTier matches Foliar program tier`, () => {
      const shared = getBrixTier(cropKey, brix);
      const foliar = buildFoliarProgram({
        cropKey,
        brix,
        growthStage: "vegetative",
        seedlingLowLeafArea: false,
        soilState: "balanced",
        mode: "generic_commercial",
      });
      expect(shared).not.toBeNull();
      expect(foliar?.tier).toBe(shared);
      // Brix grader view model uses the same getBrixTier export
      const grader = evaluateBrixGrader({
        cropKey,
        brixRaw: String(brix),
      });
      expect(grader.tier).toBe(shared);
    });
  }

  it("resolves fallback category keys the same way", () => {
    const key = "category:tree_fruit_berries";
    const benchmarks = resolveCropBenchmarks(key);
    expect(benchmarks?.benchmarks.good).toBe(14);
    expect(getBrixTier(key, 14)).toBe("good");
    expect(
      buildFoliarProgram({
        cropKey: key,
        brix: 14,
        growthStage: "vegetative",
        seedlingLowLeafArea: false,
        soilState: "balanced",
        mode: "generic_commercial",
      })?.tier,
    ).toBe("good");
  });
});

describe("EN/ES copy — tiers, pest, line quality, checklist", () => {
  function t(lang: "en" | "es", key: string): string {
    return (
      lookupTranslation(translations[lang], key) ??
      lookupTranslation(translations.en, key) ??
      key
    );
  }

  it("renders tier labels in EN and ES", () => {
    for (const tier of ["poor", "average", "good", "excellent"] as const) {
      expect(t("en", `brix.tiers.${tier}`)).toBeTruthy();
      expect(t("es", `brix.tiers.${tier}`)).toBeTruthy();
      expect(t("es", `brix.tiers.${tier}`)).not.toBe(`brix.tiers.${tier}`);
    }
    expect(t("en", "brix.tiers.poor")).toBe("Poor");
    expect(t("es", "brix.tiers.poor")).toBe("Pobre");
  });

  it("renders all 4 pest messages with {good} in EN and ES", () => {
    const statuses = [
      "elevated",
      "moderate_floor_met",
      "moderate_target_met",
      "low_pressure",
    ] as const;
    for (const status of statuses) {
      const en = interpolate(t("en", `brix.pest.${status}`), { good: "8" });
      const es = interpolate(t("es", `brix.pest.${status}`), { good: "8" });
      expect(en).toContain("8 °Bx");
      expect(en).toContain("12 °Bx insect immunity threshold");
      expect(es).toContain("8 °Bx");
      expect(es).toContain("12 °Bx");
      expect(es).not.toContain("{good}");
    }
    const tomatoes9 = interpolate(t("en", "brix.pest.moderate_target_met"), {
      good: "8",
    });
    expect(tomatoes9).toMatch(/At\/above crop target \(8 °Bx\)/);
  });

  it("renders line-quality copy in EN and ES", () => {
    for (const key of [
      "brix.lineQuality.unsure",
      "brix.lineQuality.sharp",
      "brix.lineQuality.fuzzy",
      "brix.lineQuality.caveat",
    ] as const) {
      expect(t("en", key).length).toBeGreaterThan(10);
      expect(t("es", key).length).toBeGreaterThan(10);
      expect(t("es", key)).not.toBe(key);
    }
    expect(t("en", "brix.lineQuality.unsure")).toMatch(/Not sure/);
    expect(t("es", "brix.lineQuality.unsure")).toMatch(/No estoy seguro/);
  });

  it("renders checklist items in EN and ES", () => {
    const keys = [
      "brix.checklist.calibrate",
      "brix.checklist.clean",
      "brix.checklist.sample",
      "brix.checklist.sameTime",
      "brix.checklist.avoidRain",
      "brix.checklist.median",
    ] as const;
    for (const key of keys) {
      expect(t("en", key).length).toBeGreaterThan(5);
      expect(t("es", key).length).toBeGreaterThan(5);
      expect(t("es", key)).not.toBe(key);
    }
    expect(t("en", "brix.checklist.calibrate")).toBe(
      "Calibrate to 0 with distilled water.",
    );
    expect(t("es", "brix.checklist.calibrate")).toBe(
      "Calibra a 0 con agua destilada.",
    );
  });

  it("localizes fallback crop category labels used in the grader dropdown", () => {
    const ids = [
      "leafy_greens_brassicas",
      "fruiting_veg_melons",
      "root_crops_tubers",
      "tree_fruit_berries",
      "grains_legumes",
    ];
    for (const id of ids) {
      const key = `foliar.form.cropCategories.${id}`;
      expect(t("es", key)).not.toBe(key);
      expect(t("en", key).length).toBeGreaterThan(3);
    }
  });
});
