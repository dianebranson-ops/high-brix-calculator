import { describe, expect, it } from "vitest";
import { CROP_BRIX_TABLE, classifyBrixReading } from "@/lib/soilCalculator";
import {
  formatFoliarSelectionLine,
  formatLocalizedCropLine,
  localizeCropCategoryLabel,
  localizeCropName,
} from "@/lib/i18n/cropNames";
import {
  lookupTranslation,
  translations,
  type Lang,
} from "@/lib/i18n/translations";

function tFor(lang: Lang): (key: string) => string {
  return (key: string) => {
    const fromCurrent = lookupTranslation(translations[lang], key);
    if (fromCurrent) {
      return fromCurrent;
    }
    return lookupTranslation(translations.en, key) ?? key;
  };
}

describe("crop display names", () => {
  it("covers every Reams crop key in en and es", () => {
    expect(CROP_BRIX_TABLE).toHaveLength(58);
    for (const crop of CROP_BRIX_TABLE) {
      expect(lookupTranslation(translations.en, `cropNames.${crop.name}`)).toBe(
        crop.name,
      );
      const es = lookupTranslation(translations.es, `cropNames.${crop.name}`);
      expect(typeof es).toBe("string");
      expect(es!.length).toBeGreaterThan(0);
    }
    expect(lookupTranslation(translations.es, "cropNames.Tomatoes")).toBe(
      "Tomates",
    );
  });

  it("returns Spanish display names while English keys still drive tier logic", () => {
    const tEs = tFor("es");
    expect(localizeCropName(tEs, "Tomatoes")).toBe("Tomates");
    expect(localizeCropName(tEs, "Apples")).toBe("Manzanas");
    expect(localizeCropName(tEs, "Lettuce")).toBe("Lechuga");

    const tEn = tFor("en");
    expect(localizeCropName(tEn, "Tomatoes")).toBe("Tomatoes");

    const tomatoes = classifyBrixReading("Tomatoes", 8);
    expect(tomatoes?.tier).toBe("good");
    expect(tomatoes?.crop.name).toBe("Tomatoes");
  });

  it("formats Foliar print crop line in Spanish and English", () => {
    const benchmarks = { poor: 4, average: 6, good: 8, excellent: 12 };
    const tEs = tFor("es");
    expect(formatLocalizedCropLine(tEs, "Tomatoes", benchmarks, "es")).toBe(
      "Tomates (Pobre 4 / Prom. 6 / Bueno 8 / Exc. 12)",
    );
    expect(formatFoliarSelectionLine(tEs, "Tomatoes", benchmarks, "es")).toBe(
      "Tomates (Pobre 4 / Prom. 6 / Bueno 8 / Exc. 12)",
    );
    const tEn = tFor("en");
    expect(formatLocalizedCropLine(tEn, "Tomatoes", benchmarks, "en")).toBe(
      "Tomatoes (Poor 4 / Avg 6 / Good 8 / Exc 12)",
    );
    expect(formatFoliarSelectionLine(tEn, "Tomatoes", benchmarks, "en")).toBe(
      "Tomatoes (Poor 4 / Avg 6 / Good 8 / Exc 12)",
    );
  });

  it("localizes General Crop Category labels in Spanish", () => {
    const tEs = tFor("es");
    expect(localizeCropCategoryLabel(tEs, "leafy_greens_brassicas")).toBe(
      "Hortalizas de hoja y crucíferas",
    );
    expect(localizeCropCategoryLabel(tEs, "fruiting_veg_melons")).toBe(
      "Hortalizas de fruto y melones",
    );
    expect(localizeCropCategoryLabel(tEs, "root_crops_tubers")).toBe(
      "Raíces y tubérculos",
    );
    expect(localizeCropCategoryLabel(tEs, "tree_fruit_berries")).toBe(
      "Frutales y bayas",
    );
    expect(localizeCropCategoryLabel(tEs, "grains_legumes")).toBe(
      "Granos y legumbres",
    );
  });
});

describe("brix tab tier labels", () => {
  it("uses Spanish tier keys when lang is es", () => {
    const tEs = tFor("es");
    expect(tEs("brix.tiers.poor")).toBe("Pobre");
    expect(tEs("brix.tiers.average")).toBe("Promedio");
    expect(tEs("brix.tiers.good")).toBe("Bueno");
    expect(tEs("brix.tiers.excellent")).toBe("Excelente");
    expect(tEs("brix.categories.fruits")).toBe("Frutas");
    expect(tEs("brix.categories.vegetables")).toBe("Hortalizas");
    expect(tEs("brix.categories.grasses")).toBe("Pastos");
    expect(tEs("brix.headers.crop")).toBe("Cultivo");
  });

  it("keeps English Brix labels when lang is en", () => {
    const tEn = tFor("en");
    expect(tEn("brix.tiers.poor")).toBe("Poor");
    expect(tEn("brix.categories.fruits")).toBe("Fruits");
    expect(tEn("brix.page.title")).toBe("Refractometer targets");
  });
});
