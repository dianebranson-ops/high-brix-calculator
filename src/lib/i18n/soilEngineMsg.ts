import {
  interpolate,
  lookupTranslation,
  translations,
  type Lang,
} from "./translations";

export type SoilLang = Lang;

/** Dictionary lookup for soil engine strings with English fallback. */
export function soilEngineMsg(
  lang: SoilLang,
  key: string,
  vars?: Record<string, string>,
): string {
  const fromLang = lookupTranslation(translations[lang], key);
  const template =
    fromLang ?? lookupTranslation(translations.en, key) ?? key;
  return vars ? interpolate(template, vars) : template;
}
