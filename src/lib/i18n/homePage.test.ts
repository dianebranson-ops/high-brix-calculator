import { describe, expect, it } from "vitest";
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

/** Strings the Home body renders via t('home....'). */
function renderHomeBody(lang: Lang) {
  const t = tFor(lang);
  return {
    chip: t("home.chip"),
    title: t("home.title"),
    subtitle: t("home.subtitle"),
    ctaSoil: t("home.ctaSoil"),
    ctaBrix: t("home.ctaBrix"),
    ctaFoliar: t("home.ctaFoliar"),
    toolsTitle: t("home.toolsTitle"),
    toolsSubtitle: t("home.toolsSubtitle"),
    soilTitle: t("home.soilTitle"),
    soilBody: t("home.soilBody"),
    brixTitle: t("home.brixTitle"),
    brixBody: t("home.brixBody"),
    foliarTitle: t("home.foliarTitle"),
    foliarBody: t("home.foliarBody"),
    plansTitle: t("home.plansTitle"),
    plansSubtitle: t("home.plansSubtitle"),
    planFree: t("home.planFree"),
    freeFeatureSoil: t("home.freeFeatureSoil"),
  };
}

describe("Home page body i18n", () => {
  it("shows Spanish strings when lang='es'", () => {
    const home = renderHomeBody("es");

    expect(home.chip).toBe("Método Reams / Morgan");
    expect(home.title).toBe("High Brix Calc");
    expect(home.subtitle).toContain("Morgan");
    expect(home.subtitle).toContain("LaMotte");
    expect(home.subtitle).toContain("°Brix");
    expect(home.subtitle).toContain("consejo foliar y de riego");
    expect(home.ctaSoil).toBe("Equilibrar suelo");
    expect(home.ctaBrix).toBe("Brix de la planta");
    expect(home.ctaFoliar).toBe("Foliar y riego");
    expect(home.toolsTitle).toBe("Tres herramientas de campo");
    expect(home.toolsSubtitle).toContain("consejo foliar y de riego");
    expect(home.soilTitle).toBe("Equilibrio del suelo");
    expect(home.soilBody).toContain("ERGS");
    expect(home.soilBody).toContain("Morgan");
    expect(home.soilBody).toContain("LaMotte");
    expect(home.brixTitle).toBe("Brix de la planta");
    expect(home.foliarTitle).toBe("Foliar y riego");
    expect(home.foliarBody).toMatch(/riego|foliar/i);
    expect(home.plansTitle).toBe("Planes (próximamente)");
    expect(home.planFree).toBe("Gratis");
    expect(home.freeFeatureSoil).toBe("Calculadora de equilibrio de suelo");

    // Must not fall back to English body copy.
    expect(home.ctaSoil).not.toBe("Balance soil");
    expect(home.toolsTitle).not.toBe("Three field tools");
    expect(home.soilTitle).not.toBe("Soil balancing");
  });

  it("keeps English Home body when lang='en'", () => {
    const home = renderHomeBody("en");

    expect(home.chip).toBe("Reams / Morgan Method");
    expect(home.ctaSoil).toBe("Balance soil");
    expect(home.ctaBrix).toBe("Plant Brix");
    expect(home.ctaFoliar).toBe("Foliar & Drench");
    expect(home.subtitle).toContain("foliar & drench advice");
    expect(home.toolsTitle).toBe("Three field tools");
    expect(home.toolsSubtitle).toContain("foliar & drench advice");
    expect(home.soilTitle).toBe("Soil balancing");
    expect(home.brixTitle).toBe("Plant Brix");
    expect(home.foliarTitle).toBe("Foliar & Drench");
    expect(home.foliarBody).toMatch(/drench|foliar/i);
    expect(home.plansTitle).toBe("Plans (coming soon)");
  });

  it("preserves technical tokens in both languages", () => {
    for (const lang of ["en", "es"] as const) {
      const home = renderHomeBody(lang);
      expect(home.soilBody).toContain("ERGS");
      expect(home.soilBody).toContain("Morgan");
      expect(home.soilBody).toContain("LaMotte");
      expect(home.subtitle).toContain("Morgan");
      expect(home.subtitle).toContain("LaMotte");
      expect(home.brixBody).toMatch(/°Brix|12°/);
      expect(home.title).toBe("High Brix Calc");
    }
  });
});
