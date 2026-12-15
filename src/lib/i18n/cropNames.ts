import { GENERAL_CROP_CATEGORIES } from "@/lib/foliarProgram";
import {
  interpolate,
  lookupTranslation,
  translations,
  type Lang,
} from "./translations";

export type Translate = (key: string) => string;

/** Display-only. Internal crop keys stay English for lookup / logic. */
export function localizeCropName(
  t: Translate,
  englishName: string,
  lang?: Lang,
): string {
  if (lang) {
    const direct = lookupTranslation(
      translations[lang],
      `cropNames.${englishName}`,
    );
    if (direct) {
      return direct;
    }
  }
  const key = `cropNames.${englishName}`;
  const value = t(key);
  return value === key ? englishName : value;
}

/** Display-only General Crop Category label. */
export function localizeCropCategoryLabel(
  t: Translate,
  categoryId: string,
): string {
  const key = `foliar.form.cropCategories.${categoryId}`;
  const value = t(key);
  if (value !== key) {
    return value;
  }
  const fallback = GENERAL_CROP_CATEGORIES.find((c) => c.id === categoryId);
  return fallback?.label ?? categoryId;
}

/**
 * Localize a Foliar cropLabel (named crop or general category English label).
 * Does not change cropKey / tier lookup.
 */
export function localizeCropLabel(
  t: Translate,
  englishLabel: string,
  lang?: Lang,
): string {
  const fromCrop = localizeCropName(t, englishLabel, lang);
  if (fromCrop !== englishLabel) {
    return fromCrop;
  }
  // EN maps English→English; still treat a present cropNames entry as a hit.
  if (lang) {
    const direct = lookupTranslation(
      translations[lang],
      `cropNames.${englishLabel}`,
    );
    if (direct) {
      return direct;
    }
  } else {
    const cropKey = `cropNames.${englishLabel}`;
    const cropVal = t(cropKey);
    if (cropVal !== cropKey) {
      return cropVal;
    }
  }

  const category = GENERAL_CROP_CATEGORIES.find((c) => c.label === englishLabel);
  if (category) {
    return localizeCropCategoryLabel(t, category.id);
  }

  return englishLabel;
}

/** Localized crop/category name plus Poor/Avg/Good/Exc benchmarks (screen + print). */
export function formatLocalizedCropLine(
  t: Translate,
  englishLabel: string,
  benchmarks: {
    poor: number;
    average: number;
    good: number;
    excellent: number;
  },
  lang?: Lang,
): string {
  const name = localizeCropLabel(t, englishLabel, lang);
  const tiers = interpolate(t("foliar.print.cropBenchmarks"), {
    poor: String(benchmarks.poor),
    average: String(benchmarks.average),
    good: String(benchmarks.good),
    excellent: String(benchmarks.excellent),
  });
  return `${name} ${tiers}`;
}

/** Dropdown / print line: localized name plus Poor/Avg/Good/Exc benchmarks. */
export function formatCropOptionLabel(
  t: Translate,
  englishName: string,
  benchmarks: {
    poor: number;
    average: number;
    good: number;
    excellent: number;
  },
  lang?: Lang,
): string {
  return formatLocalizedCropLine(t, englishName, benchmarks, lang);
}

export function formatCategoryOptionLabel(
  t: Translate,
  categoryId: string,
  benchmarks: {
    poor: number;
    average: number;
    good: number;
    excellent: number;
  },
): string {
  const name = localizeCropCategoryLabel(t, categoryId);
  const tiers = interpolate(t("foliar.print.cropBenchmarks"), {
    poor: String(benchmarks.poor),
    average: String(benchmarks.average),
    good: String(benchmarks.good),
    excellent: String(benchmarks.excellent),
  });
  return `${name} ${tiers}`;
}
