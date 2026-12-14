export const translations = {
  en: {
    nav: {
      home: "Home",
      soil: "Soil",
      brix: "Brix",
      foliar: "Foliar & Drench",
    },
  },
  es: {
    nav: {
      home: "Inicio",
      soil: "Suelo",
      brix: "Brix",
      foliar: "Foliar y Riego",
    },
  },
} as const;

export type Lang = keyof typeof translations;

type NestedDict = { readonly [key: string]: string | NestedDict };

export function lookupTranslation(dict: NestedDict, key: string): string | undefined {
  const parts = key.split(".");
  let current: string | NestedDict | undefined = dict;

  for (const part of parts) {
    if (current == null || typeof current === "string") {
      return undefined;
    }
    current = current[part];
  }

  return typeof current === "string" ? current : undefined;
}
