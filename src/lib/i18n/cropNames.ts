import { GENERAL_CROP_CATEGORIES } from "@/lib/foliarProgram";
import { interpolate } from "./translations";

export type Translate = (key: string) => string;

/** Display-only. Internal crop keys stay English for lookup / logic. */
export function localizeCropName(t: Translate, englishName: string): string {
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
export function localizeCropLabel(t: Translate, englishLabel: string): string {
  const cropKey = `cropNames.${englishLabel}`;
  const cropVal = t(cropKey);
  if (cropVal !== cropKey) {
    return cropVal;
  }

  const category = GENERAL_CROP_CATEGORIES.find((c) => c.label === englishLabel);
  if (category) {
    return localizeCropCategoryLabel(t, category.id);
  }

  return englishLabel;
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
): string {
  const name = localizeCropName(t, englishName);
  const tiers = interpolate(t("foliar.print.cropBenchmarks"), {
    poor: String(benchmarks.poor),
    average: String(benchmarks.average),
    good: String(benchmarks.good),
    excellent: String(benchmarks.excellent),
  });
  return `${name} ${tiers}`;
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
