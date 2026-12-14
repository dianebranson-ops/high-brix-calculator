import { describe, expect, it } from "vitest";
import {
  buildFoliarProgram,
  classifyFoliarBrix,
  foliarMethodReason,
  foliarProgramReason,
  mixApplyBasics,
  MIX_APPLY_SHARED_RECIPE_LINE,
  recipeMentionsChloride,
  soilStateFromPh,
  type FoliarProgramInput,
} from "@/lib/foliarProgram";

function base(
  overrides: Partial<FoliarProgramInput> = {},
): FoliarProgramInput {
  return {
    cropKey: "Tomatoes",
    brix: 5,
    growthStage: "pre_bloom",
    seedlingLowLeafArea: false,
    soilState: "balanced",
    mode: "generic_commercial",
    boronApplicationsThisSeason: 0,
    ...overrides,
  };
}

describe("Brix gate", () => {
  it("sends Good Brix to a maintenance root drench", () => {
    const result = buildFoliarProgram(base({ brix: 8 }));
    expect(result).not.toBeNull();
    expect(result?.kind).toBe("maintenance");
    expect(result?.method).toBe("root_drench");
    expect(result?.methodBadge).toBe("ROOT DRENCH");
    expect(result?.recipe.some((r) => r.id === "compost_tea")).toBe(true);
  });

  it("sends Poor Brix to a corrective program", () => {
    const result = buildFoliarProgram(
      base({ brix: 3, growthStage: "pre_bloom" }),
    );
    expect(result?.kind).toBe("corrective");
    expect(result?.method).toBe("foliar_spray");
    expect(result?.methodBadge).toBe("FOLIAR SPRAY");
    expect(result?.tier).toBe("poor");
    expect(result?.frequency).toMatch(/every 7 days/i);
  });

  it("keeps Brix strictly between Average and Good on the corrective program", () => {
    const classified = classifyFoliarBrix(7, {
      poor: 4,
      average: 6,
      good: 8,
      excellent: 12,
    });
    expect(classified.tier).toBe("average");
    expect(classified.betweenAverageAndGood).toBe(true);

    const result = buildFoliarProgram(
      base({ cropKey: "Tomatoes", brix: 7, growthStage: "fruiting_ripening" }),
    );
    expect(result?.kind).toBe("corrective");
    expect(result?.betweenAverageAndGood).toBe(true);
    expect(result?.frequency).toMatch(/10–14 days/);
  });

  it("does not generate a program when Brix is blank", () => {
    expect(buildFoliarProgram(base({ brix: null }))).toBeNull();
  });

  it("keeps vegetative corrective as a foliar spray unless the seedling toggle is on", () => {
    const vegetative = buildFoliarProgram(
      base({ brix: 5, growthStage: "vegetative" }),
    );
    expect(vegetative?.kind).toBe("corrective");
    expect(vegetative?.method).toBe("foliar_spray");
    expect(vegetative?.methodBadge).toBe("FOLIAR SPRAY");

    const seedling = buildFoliarProgram(
      base({
        brix: 5,
        growthStage: "vegetative",
        seedlingLowLeafArea: true,
      }),
    );
    expect(seedling?.method).toBe("root_drench");
    expect(seedling?.methodBadge).toBe("ROOT DRENCH");

    const preBloom = buildFoliarProgram(
      base({ brix: 5, growthStage: "pre_bloom" }),
    );
    expect(preBloom?.method).toBe("foliar_spray");

    const fruiting = buildFoliarProgram(
      base({ brix: 5, growthStage: "fruiting_ripening" }),
    );
    expect(fruiting?.method).toBe("foliar_spray");
  });
});

describe("safety guardrails", () => {
  it("cuts fish hydrolysate and FPJ at pre-bloom and fruiting", () => {
    const veg = buildFoliarProgram(
      base({ brix: 5, growthStage: "vegetative", mode: "generic_commercial" }),
    );
    expect(veg?.recipe.some((r) => r.id === "fish_hydrolysate")).toBe(true);

    const pre = buildFoliarProgram(
      base({ brix: 5, growthStage: "pre_bloom", mode: "generic_commercial" }),
    );
    expect(pre?.recipe.some((r) => r.id === "fish_hydrolysate")).toBe(false);
    expect(pre?.recipe.some((r) => r.id === "fpj")).toBe(false);

    const fruitDiy = buildFoliarProgram(
      base({
        brix: 5,
        growthStage: "fruiting_ripening",
        mode: "homemade_diy",
      }),
    );
    expect(fruitDiy?.recipe.some((r) => r.id === "fpj")).toBe(false);
    expect(fruitDiy?.recipe.some((r) => r.id === "fish_hydrolysate")).toBe(
      false,
    );
  });

  it("never puts chloride products in the recipe and warns against KCl and chlorinated water", () => {
    const result = buildFoliarProgram(
      base({ brix: 5, growthStage: "fruiting_ripening" }),
    );
    expect(result).not.toBeNull();
    if (!result) return;
    expect(recipeMentionsChloride(result.recipe)).toBe(false);
    expect(result.warnings.join(" ")).toMatch(/chloride ban/i);
    expect(result.warnings.join(" ")).toMatch(/chlorinated water/i);
    expect(result.recipe.map((r) => r.label).join(" ")).not.toMatch(
      /muriate|KCl|potassium chloride/i,
    );
  });

  it("never combines hardwood ash tea with vinegar extracts", () => {
    const result = buildFoliarProgram(
      base({
        brix: 3,
        growthStage: "fruiting_ripening",
        mode: "homemade_diy",
        soilState: "acidic",
      }),
    );
    expect(result).not.toBeNull();
    if (!result) return;
    const ids = result.recipe.map((r) => r.id);
    expect(ids.includes("ash_tea")).toBe(true);
    expect(ids.includes("wca") || ids.includes("wcap")).toBe(false);
    expect(result.warnings.join(" ")).toMatch(/acid\/base lock/i);
  });

  it("halves doses when more than 3 active concentrate inputs are present", () => {
    const result = buildFoliarProgram(
      base({
        brix: 5,
        growthStage: "pre_bloom",
        soilState: "alkaline",
        mode: "generic_commercial",
      }),
    );
    expect(result?.dilutionHalved).toBe(true);
    const phosphate = result?.recipe.find((r) => r.id === "liquid_phosphate");
    expect(phosphate?.amountValue).toBe(0.75);
    expect(result?.notes.join(" ")).toMatch(/dilution cap/i);
  });

  it("lets the boron season cap override the corrective boron schedule", () => {
    const open = buildFoliarProgram(
      base({
        brix: 5,
        growthStage: "pre_bloom",
        boronApplicationsThisSeason: 1,
      }),
    );
    expect(open?.recipe.some((r) => r.id === "borax")).toBe(true);
    expect(open?.boronCapped).toBe(false);

    const capped = buildFoliarProgram(
      base({
        brix: 5,
        growthStage: "pre_bloom",
        boronApplicationsThisSeason: 2,
      }),
    );
    expect(capped?.recipe.some((r) => r.id === "borax")).toBe(false);
    expect(capped?.boronCapped).toBe(true);
    expect(capped?.frequency).toMatch(/boron/i);
    expect(capped?.warnings.join(" ")).toMatch(/maximum 2/i);
  });

  it("requires calcium-first tank order when calcium and phosphate share a mix", () => {
    const result = buildFoliarProgram(
      base({ brix: 5, growthStage: "pre_bloom", mode: "generic_commercial" }),
    );
    expect(result?.tankOrder.join(" ")).toMatch(/dilute calcium/i);
    expect(result?.tankOrder.join(" ")).toMatch(/then add phosphate/i);
    expect(result?.warnings.join(" ")).toMatch(/fill to 90%/i);
  });
});

describe("soil_state auto-fill from soil pH", () => {
  it("maps pH below 6.2 to acidic, 6.2–6.8 to balanced, and above 6.8 to alkaline", () => {
    expect(soilStateFromPh(6.1)).toBe("acidic");
    expect(soilStateFromPh(6.2)).toBe("balanced");
    expect(soilStateFromPh(6.8)).toBe("balanced");
    expect(soilStateFromPh(6.9)).toBe("alkaline");
  });

  it("uses auto-filled acidic state to keep water-soluble calcium on Poor Brix", () => {
    const soilState = soilStateFromPh(5.8);
    const result = buildFoliarProgram(
      base({
        brix: 3,
        growthStage: "fruiting_ripening",
        soilState,
        mode: "generic_commercial",
      }),
    );
    expect(soilState).toBe("acidic");
    expect(result?.recipe.some((r) => r.id === "water_soluble_calcium")).toBe(
      true,
    );
  });
});

describe("insect immunity note", () => {
  it("keeps 12°+ Brix informational and still uses crop Good for the gate", () => {
    const apples = buildFoliarProgram(
      base({ cropKey: "Apples", brix: 12, growthStage: "fruiting_ripening" }),
    );
    expect(apples?.kind).toBe("corrective");
    expect(apples?.method).toBe("foliar_spray");
    expect(apples?.notes.join(" ")).toMatch(/12°\+ Brix reaches the insect immunity threshold/i);
    expect(apples?.notes.join(" ")).toMatch(/informational only/i);
    expect(apples?.notes.join(" ")).toMatch(/Good still decides/i);
    expect(apples?.frequency).toMatch(/10–14 days/);

    const tomatoes = buildFoliarProgram(
      base({ cropKey: "Tomatoes", brix: 12, growthStage: "vegetative" }),
    );
    expect(tomatoes?.kind).toBe("maintenance");
    expect(tomatoes?.method).toBe("root_drench");
    expect(tomatoes?.notes.join(" ")).toMatch(/insect immunity threshold/i);
  });
});

describe("maintenance soil-state modifiers", () => {
  it("adds calcium on acidic maintenance and fulvic plus traces on alkaline maintenance", () => {
    const acidic = buildFoliarProgram(
      base({ brix: 8, growthStage: "vegetative", soilState: "acidic" }),
    );
    expect(acidic?.kind).toBe("maintenance");
    expect(acidic?.method).toBe("root_drench");
    expect(acidic?.recipe.some((r) => r.id === "water_soluble_calcium")).toBe(
      true,
    );

    const alkaline = buildFoliarProgram(
      base({ brix: 8, growthStage: "vegetative", soilState: "alkaline" }),
    );
    expect(alkaline?.kind).toBe("maintenance");
    expect(alkaline?.recipe.some((r) => r.id === "fulvic_acid")).toBe(true);
    expect(alkaline?.recipe.some((r) => r.id === "chelated_traces")).toBe(true);
    expect(alkaline?.warnings.join(" ")).toMatch(/alkaline soil/i);
  });
});

describe("alkaline DIY fruiting potassium", () => {
  it("blocks ash tea and substitutes banana peel extract", () => {
    const result = buildFoliarProgram(
      base({
        brix: 5,
        growthStage: "fruiting_ripening",
        mode: "homemade_diy",
        soilState: "alkaline",
      }),
    );
    expect(result?.recipe.some((r) => r.id === "ash_tea")).toBe(false);
    expect(result?.recipe.some((r) => r.id === "banana_peel")).toBe(true);
    expect(result?.warnings.join(" ")).toMatch(/mild organic potassium/i);
  });
});

describe("display notes stay unique for list keys", () => {
  it("adds the acidic DIY ash-lock calcium note only once", () => {
    const result = buildFoliarProgram(
      base({
        cropKey: "Cucumbers",
        brix: 5,
        growthStage: "fruiting_ripening",
        mode: "homemade_diy",
        soilState: "acidic",
      }),
    );
    const ashLock =
      "Acid/base lock: water-soluble calcium / vinegar extracts are kept out of the hardwood ash tea tank. Apply calcium as a separate mix.";
    expect(result?.notes.filter((line) => line === ashLock)).toHaveLength(1);
  });
});

describe("plain-language result reasons (display only)", () => {
  it("explains Cucumbers Brix 8 as maintenance root drench", () => {
    const result = buildFoliarProgram(
      base({
        cropKey: "Cucumbers",
        brix: 8,
        growthStage: "fruiting_ripening",
        soilState: "acidic",
      }),
    );
    expect(result?.kind).toBe("maintenance");
    expect(result?.method).toBe("root_drench");
    expect(result?.programReason).toBe(
      "Brix 8 meets or exceeds Good (8) for Cucumbers → Maintenance Biological Drench (Root Drench).",
    );
    expect(result?.methodReason).toBe(
      "Application method: ROOT DRENCH (maintenance)",
    );
    expect(result?.recipe.some((r) => r.id === "water_soluble_calcium")).toBe(
      true,
    );
  });

  it("explains Average-band Brix as corrective on the 10–14 day schedule", () => {
    expect(
      foliarProgramReason(7, "Tomatoes", 8, 6, "corrective"),
    ).toBe(
      "Brix 7 is below Good (8) for Tomatoes → Corrective program (10–14 day schedule).",
    );
  });

  it("explains Poor Brix as corrective on the 7-day schedule", () => {
    expect(foliarProgramReason(3, "Tomatoes", 8, 6, "corrective")).toBe(
      "Brix 3 is at/below Average → Corrective program (7 day schedule up to 3 weeks).",
    );
  });

  it("names foliar spray and seedling drench methods without changing the gate", () => {
    const foliar = buildFoliarProgram(
      base({ cropKey: "Cucumbers", brix: 5, growthStage: "vegetative" }),
    );
    expect(foliar?.method).toBe("foliar_spray");
    expect(foliar?.methodReason).toBe(
      "Application method: FOLIAR SPRAY (corrective, established leaf area)",
    );

    const seedling = buildFoliarProgram(
      base({
        cropKey: "Cucumbers",
        brix: 5,
        growthStage: "vegetative",
        seedlingLowLeafArea: true,
      }),
    );
    expect(seedling?.method).toBe("root_drench");
    expect(seedling?.methodReason).toBe(
      "Application method: ROOT DRENCH (seedling/low leaf area)",
    );

    expect(foliarMethodReason("corrective", "foliar_spray")).toBe(
      "Application method: FOLIAR SPRAY (corrective, established leaf area)",
    );
  });

  it("adapts mix-and-apply bullets to foliar spray versus root drench", () => {
    const foliar = mixApplyBasics("foliar_spray");
    const drench = mixApplyBasics("root_drench");
    expect(foliar.sharedRecipeLine).toBe(MIX_APPLY_SHARED_RECIPE_LINE);
    expect(drench.sharedRecipeLine).toBe(MIX_APPLY_SHARED_RECIPE_LINE);
    expect(foliar.always).toEqual(drench.always);
    expect(foliar.methodSteps.join(" ")).toMatch(/early morning/i);
    expect(foliar.methodSteps.join(" ")).toMatch(/undersides/i);
    expect(drench.methodSteps.join(" ")).toMatch(/feeder root zone/i);
    expect(drench.methodSteps.join(" ")).toMatch(/bone dry/i);
    expect(drench.methodSteps.join(" ")).not.toMatch(/Mist leaves/i);
  });
});
