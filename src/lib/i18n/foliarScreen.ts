import { interpolate } from "./translations";
import { localizeCropLabel } from "./cropNames";
import type { FoliarProgramResult } from "@/lib/foliarProgram";

export type Translate = (key: string) => string;

const RECIPE_LABEL_KEYS: Record<string, string> = {
  "Compost tea / worm castings": "foliar.recipe.compostTea",
  "Liquid kelp": "foliar.recipe.liquidKelp",
  "Humic acid": "foliar.recipe.humicAcid",
  "Compost extract": "foliar.recipe.compostExtract",
  "Blackstrap molasses": "foliar.recipe.molasses",
  "Dilute Fermented Plant Juice (FPJ)": "foliar.recipe.diluteFpj",
  "Water-soluble calcium": "foliar.recipe.waterSolubleCalcium",
  "Cold-processed fish hydrolysate": "foliar.recipe.fishHydrolysate",
  "Water-Soluble Calcium (WCA)": "foliar.recipe.wca",
  "Fermented Plant Juice (FPJ)": "foliar.recipe.fpj",
  "Liquid phosphate": "foliar.recipe.liquidPhosphate",
  "Pre-dissolved borax": "foliar.recipe.borax",
  "Water-Soluble Calcium Phosphate (WCAP)": "foliar.recipe.wcap",
  "Soluble potassium sulfate or liquid kelp": "foliar.recipe.potassiumOrKelp",
  "Unsulfured blackstrap molasses": "foliar.recipe.unsulfuredMolasses",
  "Hardwood ash tea": "foliar.recipe.ashTea",
  "Fulvic acid": "foliar.recipe.fulvicAcid",
  "Chelated trace minerals": "foliar.recipe.chelatedTraces",
  "Banana peel extract (mild organic potassium)": "foliar.recipe.bananaPeel",
};

const RECIPE_NOTE_KEYS: Record<string, string> = {
  "Use 1–2 tsp per gallon.": "foliar.recipe.noteWcaDose",
  "Dissolve borax in hot water before it enters the tank.": "foliar.recipe.noteBorax",
  "Use 1–2 tbsp per gallon. Caustic; buffer before foliage contact.":
    "foliar.recipe.noteAsh",
  "Alkaline soil state: add fulvic acid as a mineral carrier.":
    "foliar.recipe.noteFulvic",
  "Alkaline soil state: add chelated traces.": "foliar.recipe.noteTraces",
  "Use 1–2 tbsp per gallon. Mild organic potassium alternative to hardwood ash tea.":
    "foliar.recipe.noteBanana",
  "Dose halved by the dilution cap (more than 3 active inputs).":
    "foliar.recipe.noteHalved",
};

const LINE_KEYS: Record<string, string> = {
  "FOLIAR SPRAY": "foliar.result.badgeFoliar",
  "ROOT DRENCH": "foliar.result.badgeDrench",
  "Same 1-gallon recipe for Foliar Spray and Root Drench. Only the delivery method and coverage change.":
    "foliar.recipe.shared",
  "Use non-chlorinated water.": "foliar.mix.nonChlorinated",
  "Add inputs one by one.": "foliar.mix.oneByOne",
  "Target tank pH 5.5–6.2.": "foliar.mix.tankPh",
  "Follow the safety guardrails.": "foliar.mix.guardrails",
  "Spray early morning or evening, below 80°F / 27°C.": "foliar.mix.sprayTiming",
  "Mist leaves to drip, including the undersides.": "foliar.mix.mist",
  "1 gallon covers 500–1,000 sq ft.": "foliar.mix.foliarCover",
  "Pour at the base / feeder root zone.": "foliar.mix.pourBase",
  "1 gallon covers 50–100 sq ft, or 1 cup per plant.": "foliar.mix.drenchCover",
  "If the soil is bone dry, water lightly before drenching.": "foliar.mix.drySoil",
  "Nitrogen cutoff: do not add fish hydrolysate or FPJ at pre-bloom or fruiting / ripening.":
    "foliar.warn.nitrogenRemoved",
  "Nitrogen cutoff: no ammoniacal or nitrate nitrogen (including fish hydrolysate and FPJ) at pre-bloom or fruiting.":
    "foliar.warn.nitrogenNone",
  "Alkaline soil: hardwood ash tea is blocked. Use fulvic acid and chelated trace minerals.":
    "foliar.warn.alkalineAsh",
  "Acid/base lock: never combine hardwood ash tea with vinegar extracts (WCA / WCAP).":
    "foliar.warn.acidBase",
  "Boron cap: maximum 2 borax applications per season. Pre-dissolve borax in hot water.":
    "foliar.warn.boronCap",
  "Dilution cap: if more than 3 active concentrate inputs are used, halve doses so total concentrate stays at or below 1.5–2 tbsp per gallon.":
    "foliar.warn.dilution",
  "Chloride ban: do not use potassium chloride (muriate of potash) or chlorinated water.":
    "foliar.warn.chloride",
  "Tank pH adjust: use vinegar or citric acid only. Do not use phosphoric or sulfuric acid in calcium mixes.":
    "foliar.warn.tankPh",
  "Calcium and phosphate: dilute calcium first in half the water, fill to 90%, then add phosphate.":
    "foliar.warn.calciumPhosphate",
  "Hardwood ash tea is caustic. Buffer the mix and keep it off foliage until diluted; do not combine with vinegar extracts.":
    "foliar.warn.ashCaustic",
  "Banana peel extract is a mild organic potassium alternative to hardwood ash tea.":
    "foliar.warn.bananaMild",
  "Pre-dissolve borax in hot water before adding it to the spray tank.":
    "foliar.warn.boraxHot",
  "Nitrogen cutoff: ammoniacal/nitrate nitrogen sources (fish hydrolysate, FPJ) are withheld at pre-bloom and fruiting.":
    "foliar.blocked.nitrogen",
  "Hardwood ash tea is blocked on alkaline soil.": "foliar.blocked.ashAlkaline",
  "Acid/base lock fired: vinegar extracts removed from a hardwood ash tea tank.":
    "foliar.blocked.acidBaseFired",
  "Boron season cap reached (2 applications). Borax is omitted and the corrective boron spray is not scheduled.":
    "foliar.blocked.boronCap",
  "Ca + P tank order: dilute calcium in 50% water first, fill to 90%, then add phosphate.":
    "foliar.tank.calciumFirst",
  "WCAP already pairs calcium and phosphate in one extract; still fill the tank 50% first and add the extract slowly.":
    "foliar.tank.wcap",
  "Brix gate: readings at or above Good use the maintenance biological drench. Readings at or below Average use the corrective program. Readings strictly between Average and Good are still below Good, so they stay on the corrective program with the Average 10–14 day schedule.":
    "foliar.note.brixGate",
  "Acid/base lock: water-soluble calcium / vinegar extracts are kept out of the hardwood ash tea tank. Apply calcium as a separate mix.":
    "foliar.note.ashLock",
  "Acidic soil state: include or maintain water-soluble calcium in the program.":
    "foliar.note.acidicCalcium",
  "Alkaline DIY fruiting: banana peel extract replaces hardwood ash tea.":
    "foliar.note.alkalineBanana",
  "Calcium priority: Poor Brix on acidic soil forces water-soluble calcium regardless of growth stage.":
    "foliar.note.calciumPriority",
  "Boron cap overrides the corrective spray schedule until the next season.":
    "foliar.note.boronOverride",
  "If Brix fails to rise after 2-3 weekly applications, check soil moisture and address underlying dry soil mineral deficits.":
    "foliar.note.poorFollowup",
  "12°+ Brix reaches the insect immunity threshold. This note is informational only. Crop-specific Good still decides maintenance versus corrective.":
    "foliar.note.twelvePlus",
  "Seedling / low leaf area: root drench is forced while leaf area is too small for an efficient foliar spray.":
    "foliar.note.seedlingVeg",
  "Seedling / low leaf area forces a root drench only in the vegetative stage. Pre-bloom and fruiting corrective programs stay foliar sprays.":
    "foliar.note.seedlingOther",
  "Foliar: 1 gallon covers 500–1,000 sq ft. Mist leaves to drip.":
    "foliar.coverage.foliar",
  "Root drench: 1 gallon covers 50–100 sq ft, or 1 cup per plant, at the same 1× per-gallon concentration.":
    "foliar.coverage.drench",
  "Maintenance drench every 14–21 days, or after heavy rain.":
    "foliar.schedule.maintenance",
  "Corrective schedule paused for boron: season cap of 2 applications is reached. Re-test Brix and continue the rest of the corrective mix without borax.":
    "foliar.schedule.boronPaused",
  "Poor Brix: apply every 7 days for up to 3 weeks. Re-test 24–48 hours after each application.":
    "foliar.schedule.poor",
  "Average Brix (including readings strictly between Average and Good): apply every 10–14 days. Re-test 24–48 hours after spray. Switch to the maintenance drench when Brix reaches Good.":
    "foliar.schedule.average",
  "Application method: ROOT DRENCH (maintenance)": "foliar.reason.methodMaintenance",
  "Application method: ROOT DRENCH (seedling/low leaf area)":
    "foliar.reason.methodSeedling",
  "Application method: FOLIAR SPRAY (corrective, established leaf area)":
    "foliar.reason.methodFoliar",
};

function tLine(t: Translate, key: string, fallback: string): string {
  const value = t(key);
  return value === key ? fallback : value;
}

export function localizeFoliarLine(t: Translate, english: string): string {
  const key = LINE_KEYS[english] ?? RECIPE_LABEL_KEYS[english] ?? RECIPE_NOTE_KEYS[english];
  if (key) {
    return tLine(t, key, english);
  }

  const boronUsed = english.match(
    /^Boron applications used this season: (\d+) of (\d+)\.$/,
  );
  if (boronUsed) {
    return interpolate(tLine(t, "foliar.note.boronUsed", english), {
      count: boronUsed[1],
      cap: boronUsed[2],
    });
  }

  const dilution = english.match(
    /^Dilution cap: (\d+) active inputs\. Doses halved\. Concentrate total after halving is about ([\d.]+) tbsp per gallon \(target ≤ 1\.5–2 tbsp\)\.$/,
  );
  if (dilution) {
    return interpolate(tLine(t, "foliar.note.dilution", english), {
      count: dilution[1],
      total: dilution[2],
    });
  }

  return english;
}

export function localizeFoliarAmount(amount: string, lang: string): string {
  if (lang !== "es") {
    return amount;
  }
  return amount.replace(/\btbsp\b/g, "cda").replace(/\btsp\b/g, "cdta").replace(/\bcup\b/g, "taza");
}

export function localizeProgramReason(
  t: Translate,
  program: FoliarProgramResult,
): string {
  const crop = localizeCropLabel(t, program.cropLabel);
  if (program.kind === "maintenance") {
    return interpolate(tLine(t, "foliar.reason.maintenance", program.programReason), {
      reading: String(program.brix),
      good: String(program.benchmarks.good),
      crop,
    });
  }
  if (program.brix >= program.benchmarks.average) {
    return interpolate(tLine(t, "foliar.reason.belowGood", program.programReason), {
      reading: String(program.brix),
      good: String(program.benchmarks.good),
      crop,
    });
  }
  return interpolate(
    tLine(t, "foliar.reason.atOrBelowAverage", program.programReason),
    { reading: String(program.brix) },
  );
}

export function localizeTierLabel(
  t: Translate,
  tier: FoliarProgramResult["tier"],
): string {
  return tLine(t, `foliar.result.${tier}`, tier);
}
