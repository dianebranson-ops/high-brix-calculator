import { describe, expect, it } from "vitest";
import { CROP_BRIX_TABLE, classifyBrixReading } from "@/lib/soilCalculator";
import {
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
