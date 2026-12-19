import { describe, expect, it } from "vitest";
import {
  CROP_BRIX_TABLE,
  adviseFoliar,
  calculateSoilBalance,
  classifyBrixReading,
  classifyErgs,
  classifyErgsReading,
  convertAmendmentWeights,
  fromLbsPerAcre,
  magnesiumTarget,
  phosphateTarget,
  potashTarget,
  searchCropBrix,
  simulateAmendments,
  toLbsPerAcre,
  type SoilTestInput,
} from "./soilCalculator";

function baseInput(overrides: Partial<SoilTestInput> = {}): SoilTestInput {
  return {
    extraction: "morgan",
    unit: "lbs_per_acre",
    cropType: "row_crop",
    pH: 6.4,
    calcium: 4000,
    magnesium: 570,
    phosphateP2o5: 400,
    potashK2o: 200,
    nitrateNo3: 40,
    ammoniumNh4: 40,
    ergs: 400,
    ...overrides,
  };
}

describe("unit conversions", () => {
  it("converts ppm to lbs/acre at ×2", () => {
    expect(toLbsPerAcre(1000, "ppm")).toBe(2000);
    expect(toLbsPerAcre(2000, "lbs_per_acre")).toBe(2000);
  });

  it("converts lbs/acre to lbs/1,000 sq ft", () => {
    expect(fromLbsPerAcre(4356, "lbs_per_1000_sqft")).toBeCloseTo(100, 5);
  });

  it("converts lbs/acre to kg/ha and kg/100 m² (display-only)", () => {
    expect(fromLbsPerAcre(2000, "kg_per_ha")).toBeCloseTo(2241.7, 5);
    expect(fromLbsPerAcre(2000, "kg_per_100_m2")).toBeCloseTo(22.417, 5);
    expect(fromLbsPerAcre(2000, "lbs_per_acre")).toBe(2000);
  });
});

describe("sample case: low calcium", () => {
  it("recommends calcitic lime when pH is below 6.4 and Ca is deficient", () => {
    const result = calculateSoilBalance(
      baseInput({
        pH: 5.8,
        calcium: 800,
        magnesium: 100,
        phosphateP2o5: 400,
        potashK2o: 200,
      }),
    );

    expect(result.deficitsLbsPerAcre.calcium).toBeGreaterThan(0);
    const lime = result.amendments.find((a) =>
      a.product.includes("Calcitic Lime"),
    );
    expect(lime).toBeDefined();
    // (4000 - 800) / 0.36 ≈ 8888.9, season-capped at 2000
    expect(lime!.lbsPerAcre).toBeCloseTo((4000 - 800) / 0.36, 0);
    expect(lime!.thisSeasonLbsPerAcre).toBe(2000);
    expect(lime!.followUpLbsPerAcre).toBeGreaterThan(0);
    // Stage 2a: dolomitic lime always disallowed
    expect(result.dolomiticLimeAllowed).toBe(false);
    expect(
      result.warnings.some((w) => w.code === "dolomitic_lime_forbidden"),
    ).toBe(false);
  });

  it("uses gypsum instead of lime when pH >= 6.4", () => {
    const result = calculateSoilBalance(
      baseInput({
        pH: 6.8,
        calcium: 1500,
        magnesium: 400,
      }),
    );
    const gypsum = result.amendments.find((a) => a.product.includes("Gypsum"));
    expect(gypsum).toBeDefined();
    expect(result.amendments.some((a) => a.product.includes("Calcitic"))).toBe(
      false,
    );
    expect(result.dolomiticLimeAllowed).toBe(false);
    expect(
      result.warnings.some((w) => w.code === "dolomitic_lime_forbidden"),
    ).toBe(false);
  });
});

describe("sample case: high ERGS salt", () => {
  it("flags salt toxicity at ERGS >= 1000 and halts mineral amendments", () => {
    expect(classifyErgs(1200).zone).toBe("salt_toxicity");

    const result = calculateSoilBalance(
      baseInput({
        calcium: 500,
        phosphateP2o5: 100,
        potashK2o: 50,
        ergs: 1250,
        pH: 5.9,
      }),
    );

    expect(result.ergsZone).toBe("salt_toxicity");
    expect(result.amendments).toHaveLength(0);
    const saltWarning = result.warnings.find(
      (w) => w.code === "ergs_salt_toxicity",
    );
    expect(saltWarning).toBeDefined();
    expect(saltWarning!.severity).toBe("critical");
    expect(saltWarning!.message).toBe(
      "Salt / Fertilizer Toxicity Alert — Stop all soluble mineral/fertilizer applications immediately; flush with irrigation, humates, and microbial cover.",
    );
    expect(result.warnings.some((w) => w.code.startsWith("halt_"))).toBe(true);
  });

  it("returns no amendments when ERGS is exactly 1000", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 500,
        phosphateP2o5: 100,
        potashK2o: 50,
        ammoniumNh4: 4,
        ergs: 1000,
      }),
    );

    expect(result.amendments).toEqual([]);
    expect(
      result.warnings.some(
        (w) =>
          w.code === "ergs_salt_toxicity" &&
          w.severity === "critical" &&
          w.message ===
            "Salt / Fertilizer Toxicity Alert — Stop all soluble mineral/fertilizer applications immediately; flush with irrigation, humates, and microbial cover.",
      ),
    ).toBe(true);
  });

  it("locks out Calcium Nitrate and Epsom salts when ERGS >= 1000", () => {
    const result = calculateSoilBalance(
      baseInput({
        pH: 7.2,
        calcium: 5346,
        magnesium: 282,
        nitrateNo3: 30,
        ammoniumNh4: 4,
        ergs: 1000,
      }),
    );
    expect(result.amendments).toEqual([]);
    expect(result.warnings.some((w) => w.code === "halt_nitrate")).toBe(true);
    expect(result.warnings.some((w) => w.code === "halt_magnesium")).toBe(true);
    expect(
      result.amendments.some(
        (a) =>
          a.productId === "calciumNitrate" || a.productId === "epsomSalts",
      ),
    ).toBe(false);
  });
});

describe("sample case: forage 4:1 P:K", () => {
  it("targets 100 lbs/acre K2O for forages (4:1 vs 400 P2O5)", () => {
    expect(potashTarget("forage")).toBe(100);

    const result = calculateSoilBalance(
      baseInput({
        cropType: "forage",
        phosphateP2o5: 200,
        potashK2o: 40,
      }),
    );

    expect(result.targetsLbsPerAcre.potashK2o).toBe(100);
    expect(result.ratios.targetPToK).toBe(4);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(200);
    expect(result.deficitsLbsPerAcre.potashK2o).toBeGreaterThan(0);
    expect(result.deficitsLbsPerAcre.potashK2o).toBeLessThanOrEqual(60);

    const k = result.amendments.find((a) =>
      a.product.includes("Potassium Sulfate"),
    );
    expect(k).toBeDefined();
    expect(k!.reason).toMatch(/4:1 forage/i);
  });
});

describe("sample case: row crop 2:1 P:K", () => {
  it("targets 200 lbs/acre K2O for row crops (2:1 vs 400 P2O5)", () => {
    expect(potashTarget("row_crop")).toBe(200);

    const result = calculateSoilBalance(
      baseInput({
        cropType: "row_crop",
        phosphateP2o5: 300,
        potashK2o: 80,
      }),
    );

    expect(result.targetsLbsPerAcre.potashK2o).toBe(200);
    expect(result.ratios.targetPToK).toBe(2);
    expect(result.deficitsLbsPerAcre.potashK2o).toBe(120);

    const k = result.amendments.find((a) =>
      a.product.includes("Potassium Sulfate"),
    );
    expect(k).toBeDefined();
    // 120 / 0.50 = 240
    expect(k!.lbsPerAcre).toBeCloseTo(240, 0);
    expect(k!.reason).toMatch(/2:1 row crop/i);
  });
});

describe("sample case: NO3 deficit → Calcium Nitrate", () => {
  it("recommends Calcium Nitrate for NO₃ deficit with Ca and NH₄ credits", () => {
    const result = calculateSoilBalance(
      baseInput({
        nitrateNo3: 30,
        ammoniumNh4: 4,
        // Keep Ca/Mg balanced so Epsom does not confound AS credit checks
        calcium: 4000,
        magnesium: 570,
      }),
    );

    expect(result.deficitsLbsPerAcre.nitrateNo3).toBe(10);
    const cn = result.amendments.find((a) => a.productId === "calciumNitrate");
    expect(cn).toBeDefined();
    // 10 / 0.145 ≈ 69.0 lbs/acre
    expect(cn!.lbsPerAcre).toBeCloseTo(10 / 0.145, 1);
    expect(cn!.product).toMatch(/15\.5-0-0/);
    expect(cn!.reason).toMatch(/reproductive|fruiting/i);

    const caCredit = (10 / 0.145) * 0.19;
    const nh4Credit = (10 / 0.145) * 0.01;
    expect(caCredit).toBeCloseTo(13.1, 1);
    expect(nh4Credit).toBeCloseTo(0.7, 1);

    // NH₄ remaining after credit: 36 - ~0.7 → AS uses credited deficit
    const remainingNh4 = 36 - nh4Credit;
    expect(result.deficitsLbsPerAcre.ammoniumNh4).toBeCloseTo(remainingNh4, 1);
    const ammoniumSulfate = result.amendments.find(
      (a) => a.productId === "ammoniumSulfate",
    );
    expect(ammoniumSulfate).toBeDefined();
    expect(ammoniumSulfate!.lbsPerAcre).toBeCloseTo(remainingNh4 / 0.21, 1);
  });

  it("scales Calcium Nitrate across output units", () => {
    const result = calculateSoilBalance(baseInput({ nitrateNo3: 30 }));
    const cn = result.amendments.find((a) => a.productId === "calciumNitrate");
    expect(cn).toBeDefined();
    const display = convertAmendmentWeights(result.amendments, "lbs_per_1000_sqft");
    const cnDisplay = display.find((a) => a.productId === "calciumNitrate");
    expect(cnDisplay!.displayAmount).toBeCloseTo(cn!.lbsPerAcre / 43.56, 1);
    const kgHa = convertAmendmentWeights(result.amendments, "kg_per_ha");
    expect(
      kgHa.find((a) => a.productId === "calciumNitrate")!.displayAmount,
    ).toBeCloseTo(cn!.lbsPerAcre * 1.12085, 1);
    const kg100 = convertAmendmentWeights(result.amendments, "kg_per_100_m2");
    expect(
      kg100.find((a) => a.productId === "calciumNitrate")!.displayAmount,
    ).toBeCloseTo((cn!.lbsPerAcre * 1.12085) / 100, 1);
  });
});

describe("sample case: Mg wide ratio → Epsom Salts", () => {
  it("recommends capped Epsom salts for Ca 5346 / Mg 282 (pH 7.2 AG Labs pattern)", () => {
    const result = calculateSoilBalance(
      baseInput({
        pH: 7.2,
        calcium: 5346,
        magnesium: 282,
        nitrateNo3: 30,
        ammoniumNh4: 40,
        phosphateP2o5: 400,
        potashK2o: 200,
      }),
    );

    // Stage 1: Mg target capped at MG_MAX (570), not uncapped Ca/7
    expect(result.targetsLbsPerAcre.magnesium).toBe(570);
    expect(result.deficitsLbsPerAcre.magnesium).toBe(288);
    expect(result.ratios.caToMg).toBeCloseTo(5346 / 282, 1);

    const epsom = result.amendments.find((a) => a.productId === "epsomSalts");
    expect(epsom).toBeDefined();
    const fullEpsom = 288 / 0.098;
    const seasonCap = 435.6 * 2;
    expect(epsom!.lbsPerAcre).toBeCloseTo(fullEpsom, 0);
    expect(epsom!.thisSeasonLbsPerAcre).toBe(seasonCap);
    expect(epsom!.followUpLbsPerAcre).toBeCloseTo(fullEpsom - seasonCap, 0);
    expect(epsom!.product).toMatch(/Epsom/i);
    expect(epsom!.reason).toMatch(/7:1|Mg deficit/i);
    expect(result.warnings.some((w) => w.code === "epsom_salts_cap")).toBe(true);

    const cn = result.amendments.find((a) => a.productId === "calciumNitrate");
    expect(cn).toBeDefined();
    expect(cn!.lbsPerAcre).toBeCloseTo(10 / 0.145, 1);
  });

  it("does not recommend Epsom when Ca:Mg < 7", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        magnesium: 800,
        pH: 6.4,
      }),
    );
    expect(result.ratios.caToMg).toBe(5);
    expect(result.deficitsLbsPerAcre.magnesium).toBe(0);
    expect(
      result.amendments.some((a) => a.productId === "epsomSalts"),
    ).toBe(false);
  });

  it("suppresses Epsom when Ca < 2000 would flip Ca:Mg below 6.5", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 1500,
        magnesium: 150,
        // ratio 10:1 wide, but Ca low — raising Mg to 428 would collapse ratio
        phosphateP2o5: 400,
        potashK2o: 200,
      }),
    );
    expect(result.ratios.caToMg).toBe(10);
    expect(result.targetsLbsPerAcre.magnesium).toBe(428);
    expect(result.deficitsLbsPerAcre.magnesium).toBe(278);
    const maxMg = 1500 / 6.5;
    const maxAdd = maxMg - 150;
    expect(maxAdd).toBeGreaterThan(0);
    const epsom = result.amendments.find((a) => a.productId === "epsomSalts");
    // Capped so projected ratio stays ≥ 6.5
    expect(epsom).toBeDefined();
    expect(epsom!.lbsPerAcre).toBeCloseTo(maxAdd / 0.098, 0);
    expect(
      result.warnings.some((w) => w.code === "epsom_capped_low_ca"),
    ).toBe(true);
  });

  it("localizes Epsom and Calcium Nitrate product names in Spanish", () => {
    const es = calculateSoilBalance(
      baseInput({
        pH: 7.2,
        calcium: 5346,
        magnesium: 282,
        nitrateNo3: 30,
      }),
      "es",
    );
    const cn = es.amendments.find((a) => a.productId === "calciumNitrate");
    const epsom = es.amendments.find((a) => a.productId === "epsomSalts");
    expect(cn!.product).toMatch(/Nitrato de calcio \(15\.5-0-0\)/);
    expect(cn!.reason).toMatch(/reproductiva|fructificación/i);
    expect(epsom!.product).toMatch(/Sal de Epsom/i);
    expect(epsom!.reason).toMatch(/déficit de Mg|Ca:Mg/i);
  });
});

describe("sample case: NH4 deficit", () => {
  it("recommends Ammonium Sulfate when ammonium is below 40 lbs/acre", () => {
    const result = calculateSoilBalance(baseInput({ ammoniumNh4: 4 }));

    expect(result.deficitsLbsPerAcre.ammoniumNh4).toBe(36);
    const ammoniumSulfate = result.amendments.find((a) =>
      a.product.includes("Ammonium Sulfate"),
    );
    expect(ammoniumSulfate).toBeDefined();
    // 36 / 0.21 ≈ 171.4 lbs/acre, capped at 100 this application
    expect(ammoniumSulfate!.lbsPerAcre).toBeCloseTo(36 / 0.21, 1);
    expect(ammoniumSulfate!.thisSeasonLbsPerAcre).toBe(100);
    expect(ammoniumSulfate!.followUpLbsPerAcre).toBeGreaterThan(0);
    expect(ammoniumSulfate!.reason).toMatch(/21%/);
  });

  it("caps Ammonium Sulfate at 100 lbs/acre and warns to split applications", () => {
    const result = calculateSoilBalance(
      baseInput({ pH: 6.4, ammoniumNh4: 4 }),
    );
    const ammoniumSulfate = result.amendments.find((a) =>
      a.product.includes("Ammonium Sulfate"),
    );

    expect(ammoniumSulfate).toBeDefined();
    expect(36 / 0.21).toBeGreaterThan(100);
    expect(ammoniumSulfate!.thisSeasonLbsPerAcre).toBe(100);
    expect(ammoniumSulfate!.followUpLbsPerAcre).toBeCloseTo(
      36 / 0.21 - 100,
      1,
    );
    const capWarning = result.warnings.find(
      (w) => w.code === "ammonium_sulfate_cap",
    );
    expect(capWarning).toBeDefined();
    expect(capWarning!.message).toMatch(/split/i);
  });

  it("does not recommend Ammonium Sulfate below 100 lbs when the calculated rate is under the cap", () => {
    const result = calculateSoilBalance(
      baseInput({ pH: 6.4, ammoniumNh4: 25 }),
    );
    const ammoniumSulfate = result.amendments.find((a) =>
      a.product.includes("Ammonium Sulfate"),
    );
    const calculated = (40 - 25) / 0.21;

    expect(calculated).toBeLessThan(100);
    expect(ammoniumSulfate).toBeDefined();
    expect(ammoniumSulfate!.thisSeasonLbsPerAcre).toBeCloseTo(calculated, 1);
    expect(ammoniumSulfate!.followUpLbsPerAcre).toBe(0);
    expect(
      result.warnings.some((w) => w.code === "ammonium_sulfate_cap"),
    ).toBe(false);
  });

  it("recommends Calcium Nitrate instead of Ammonium Sulfate when pH is below 6.0", () => {
    const result = calculateSoilBalance(
      baseInput({ pH: 5.8, ammoniumNh4: 4 }),
    );

    expect(
      result.amendments.some((a) => a.product.includes("Ammonium Sulfate")),
    ).toBe(false);
    const calciumNitrate = result.amendments.find((a) =>
      a.product.includes("Calcium Nitrate"),
    );
    expect(calciumNitrate).toBeDefined();
    expect(calciumNitrate!.reason).toMatch(/ammonium sulfate/i);
  });
});

describe("sample case: P adequate and K excessive", () => {
  it("caps phosphate target at 400 when potash is excessive and still withholds potash", () => {
    const result = calculateSoilBalance(
      baseInput({
        phosphateP2o5: 300,
        potashK2o: 400,
      }),
    );

    // Stage 1: K2O 400 would scale to 800 uncapped; cap at P2O5_IDEAL (400).
    expect(result.targetsLbsPerAcre.phosphateP2o5).toBe(400);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(100);
    expect(result.deficitsLbsPerAcre.potashK2o).toBe(0);
    // round1(300/400) → 0.8
    expect(result.ratios.pToK).toBe(0.8);
    const pkWarning = result.warnings.find((w) => w.code === "pk_ratio_low");
    expect(pkWarning).toBeDefined();
    expect(pkWarning!.message).toMatch(/Favor phosphate before potash/);
    expect(
      result.amendments.some((a) => a.product.includes("Soft Rock Phosphate")),
    ).toBe(true);
    expect(
      result.amendments.some((a) => a.product.includes("Potassium Sulfate")),
    ).toBe(false);
  });

  it("does not add phosphate when P2O5 already meets the capped target and K2O is excessive", () => {
    const result = calculateSoilBalance(
      baseInput({
        phosphateP2o5: 900,
        potashK2o: 400,
      }),
    );

    expect(result.targetsLbsPerAcre.phosphateP2o5).toBe(400);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(0);
    expect(result.deficitsLbsPerAcre.potashK2o).toBe(0);
    expect(
      result.amendments.some((a) => a.product.includes("Soft Rock Phosphate")),
    ).toBe(false);
    expect(
      result.amendments.some((a) => a.product.includes("Potassium Sulfate")),
    ).toBe(false);
  });
});

describe("dynamic Ca:Mg and P:K targets", () => {
  it("sets target Mg to 500 when Ca is 3500 and recommends Epsom when Ca:Mg is wide", () => {
    expect(magnesiumTarget(3500)).toBe(500);

    const result = calculateSoilBalance(
      baseInput({
        calcium: 3500,
        magnesium: 200,
      }),
    );

    expect(result.targetsLbsPerAcre.magnesium).toBe(500);
    expect(result.deficitsLbsPerAcre.calcium).toBeGreaterThan(0);
    expect(result.deficitsLbsPerAcre.magnesium).toBe(300);
    expect(
      result.amendments.some(
        (a) =>
          a.product.includes("Calcitic Lime") || a.product.includes("Gypsum"),
      ),
    ).toBe(true);
    expect(
      result.amendments.some((a) => a.productId === "epsomSalts"),
    ).toBe(true);
  });

  it("uses target Mg 428 when calcium is below 2000", () => {
    expect(magnesiumTarget(1800)).toBe(428);
    const result = calculateSoilBalance(
      baseInput({
        calcium: 1800,
        magnesium: 400,
      }),
    );
    expect(result.targetsLbsPerAcre.magnesium).toBe(428);
  });

  it("caps row-crop target P2O5 at 400 when K2O is 300 and recommends no potash", () => {
    expect(phosphateTarget(300, "row_crop")).toBe(400);

    const result = calculateSoilBalance(
      baseInput({
        cropType: "row_crop",
        phosphateP2o5: 300,
        potashK2o: 300,
      }),
    );

    expect(result.targetsLbsPerAcre.phosphateP2o5).toBe(400);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(100);
    expect(result.deficitsLbsPerAcre.potashK2o).toBe(0);
    expect(
      result.amendments.some((a) => a.product.includes("Potassium Sulfate")),
    ).toBe(false);
  });

  it("caps forage target P2O5 at 400 when K2O × 4 would exceed the ideal", () => {
    expect(phosphateTarget(300, "forage")).toBe(400);
    const result = calculateSoilBalance(
      baseInput({
        cropType: "forage",
        phosphateP2o5: 400,
        potashK2o: 300,
      }),
    );
    expect(result.targetsLbsPerAcre.phosphateP2o5).toBe(400);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(0);
    expect(result.deficitsLbsPerAcre.potashK2o).toBe(0);
    expect(
      result.amendments.some((a) => a.product.includes("Potassium Sulfate")),
    ).toBe(false);
  });

  it("caps magnesiumTarget at MG_MAX when Ca/7 would exceed 570", () => {
    expect(magnesiumTarget(4541)).toBe(570);
    expect(magnesiumTarget(3990)).toBe(570);
    expect(magnesiumTarget(3500)).toBe(500);
  });

  it("caps phosphateTarget at P2O5_IDEAL when dynamic scale would exceed 400", () => {
    expect(phosphateTarget(287, "row_crop")).toBe(400);
    expect(phosphateTarget(250, "row_crop")).toBe(400);
    expect(phosphateTarget(150, "row_crop")).toBe(400);
  });

  it("withholds magnesium amendments and sizes calcium to restore 7:1 when Ca:Mg is tight", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        magnesium: 800,
        pH: 6.4,
      }),
    );

    expect(result.ratios.caToMg).toBe(5);
    expect(result.dolomiticLimeAllowed).toBe(false);
    expect(result.deficitsLbsPerAcre.calcium).toBe(1600);
    const gypsum = result.amendments.find((a) => a.product.includes("Gypsum"));
    expect(gypsum).toBeDefined();
    expect(gypsum!.lbsPerAcre).toBeCloseTo(1600 / 0.22, 0);
    expect(
      result.amendments.some((a) =>
        /epsom|dolomitic|magnesium/i.test(a.product),
      ),
    ).toBe(false);
    expect(
      result.warnings.some((w) => w.code === "ca_mg_ratio_tight"),
    ).toBe(true);
  });

  it("keeps nitrate and ammonium deficits independent of each other", () => {
    const nitrateOnly = calculateSoilBalance(
      baseInput({ nitrateNo3: 10, ammoniumNh4: 40 }),
    );
    const ammoniumOnly = calculateSoilBalance(
      baseInput({ nitrateNo3: 40, ammoniumNh4: 10 }),
    );

    expect(nitrateOnly.deficitsLbsPerAcre.nitrateNo3).toBe(30);
    expect(nitrateOnly.deficitsLbsPerAcre.ammoniumNh4).toBe(0);
    expect(ammoniumOnly.deficitsLbsPerAcre.nitrateNo3).toBe(0);
    expect(ammoniumOnly.deficitsLbsPerAcre.ammoniumNh4).toBe(30);
  });
});

describe("sample case: LaMotte / ppm units", () => {
  it("accepts LaMotte extraction and converts ppm inputs to lbs/acre", () => {
    const result = calculateSoilBalance(
      baseInput({
        extraction: "lamotte",
        unit: "ppm",
        // 900 ppm Ca → 1800 lbs/acre (below ideal 4000)
        calcium: 900,
        magnesium: 150,
        phosphateP2o5: 150,
        potashK2o: 50,
        nitrateNo3: 20,
        ammoniumNh4: 20,
        pH: 6.0,
      }),
    );

    expect(result.valuesLbsPerAcre.calcium).toBe(1800);
    expect(result.valuesLbsPerAcre.phosphateP2o5).toBe(300);
    expect(result.valuesLbsPerAcre.potashK2o).toBe(100);
    expect(result.warnings.some((w) => w.code === "lamotte_note")).toBe(true);
    expect(result.extractionSupported).toBe(true);

    // Soft rock for 100 lbs P deficit → 500 lbs SRP → 100 lbs Ca credit
    // Ca deficit after credit: 4000 - 1800 - 100 = 2100 → lime at pH 6.0
    const srp = result.amendments.find((a) =>
      a.product.includes("Soft Rock Phosphate"),
    );
    expect(srp).toBeDefined();
    expect(srp!.lbsPerAcre).toBeCloseTo(500, 0);

    const lime = result.amendments.find((a) =>
      a.product.includes("Calcitic Lime"),
    );
    expect(lime).toBeDefined();
    expect(lime!.lbsPerAcre).toBeCloseTo(2100 / 0.36, 0);

    const display = convertAmendmentWeights(
      result.amendments,
      "lbs_per_1000_sqft",
    );
    expect(display[0].displayUnit).toBe("lbs_per_1000_sqft");
    expect(display[0].displayAmount).toBeCloseTo(
      result.amendments[0].lbsPerAcre / 43.56,
      5,
    );
  });

  it("warns critically on Mehlich-3 / Bray / Olsen", () => {
    for (const extraction of ["mehlich3", "bray", "olsen"] as const) {
      const result = calculateSoilBalance(baseInput({ extraction }));
      expect(result.extractionSupported).toBe(false);
      expect(
        result.warnings.some((w) => w.code === "extraction_unsupported"),
      ).toBe(true);
    }
  });
});

describe("brix helpers", () => {
  it("includes the full 58-crop Reams set across Fruits / Vegetables / Grasses", () => {
    expect(CROP_BRIX_TABLE).toHaveLength(58);
    expect(CROP_BRIX_TABLE.filter((c) => c.category === "fruits")).toHaveLength(
      25,
    );
    expect(
      CROP_BRIX_TABLE.filter((c) => c.category === "vegetables"),
    ).toHaveLength(30);
    expect(CROP_BRIX_TABLE.filter((c) => c.category === "grasses")).toHaveLength(
      3,
    );
    expect(searchCropBrix("pepper").map((c) => c.name)).toEqual(
      expect.arrayContaining(["Bell Peppers", "Hot Peppers"]),
    );
  });

  it("classifies insect immunity at ≥12 °Brix", () => {
    const apples = classifyBrixReading("Apples", 14);
    expect(apples?.tier).toBe("good");
    expect(apples?.insectImmunity).toBe(true);

    const lettuce = classifyBrixReading("Lettuce", 5);
    expect(lettuce?.tier).toBe("poor");
    expect(lettuce?.calciumPhosphateBottleneck).toBe(true);
    expect(lettuce?.insectImmunity).toBe(false);
  });
});

describe("optional trace minerals", () => {
  const DEFER_CALCIUM =
    "Trace minerals deferred. Stabilize primary macros (Calcium) first.";
  const DEFER_PHOSPHORUS =
    "Trace minerals deferred. Stabilize primary macros (Phosphorus) first.";
  const DEFER_ERGS = "Trace minerals deferred. Stabilize ERGS first.";

  it("suppresses trace recommendations on a severe Ca deficit and returns the defer message", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 834,
        zinc: 0.5,
      }),
    );

    expect(4000 - 834).toBeGreaterThan(500);
    expect(result.deficitsLbsPerAcre.calcium).toBeGreaterThan(500);
    expect(result.traceAmendments ?? []).toHaveLength(0);
    expect(result.traceDeferredMessage).toBe(DEFER_CALCIUM);
  });

  it("defers traces with a Calcium-only message when Ca deficit exceeds 500 and ERGS is 200", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 834,
        phosphateP2o5: 400,
        ergs: 200,
        zinc: 0.5,
      }),
    );

    expect(4000 - 834).toBeGreaterThan(500);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBeLessThanOrEqual(100);
    expect(result.traceAmendments ?? []).toHaveLength(0);
    expect(result.traceDeferredMessage).toBe(DEFER_CALCIUM);
    expect(result.traceDeferredMessage).toContain("Calcium");
    expect(result.traceDeferredMessage).not.toContain("Phosphorus");
    expect(result.traceDeferredMessage).not.toMatch(/\bERGS\b/);
  });

  it("defers traces with an ERGS-only message when ERGS is at least 1000 and Ca and P are adequate", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        phosphateP2o5: 400,
        ergs: 1000,
        zinc: 0.5,
      }),
    );

    expect(result.deficitsLbsPerAcre.calcium).toBeLessThanOrEqual(500);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBeLessThanOrEqual(100);
    expect(result.traceAmendments ?? []).toHaveLength(0);
    expect(result.traceDeferredMessage).toBe(DEFER_ERGS);
    expect(result.traceDeferredMessage).toContain("ERGS");
    expect(result.traceDeferredMessage).not.toContain("Calcium");
    expect(result.traceDeferredMessage).not.toContain("Phosphorus");
    expect(result.traceDeferredMessage).not.toMatch(/primary macros/i);
  });

  it("recommends Zinc when Ca is balanced and Zinc is 0.5 ppm", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        zinc: 0.5,
      }),
    );

    expect(result.traceDeferredMessage).toBeUndefined();
    const zinc = result.traceAmendments?.find((a) => a.mineral === "zinc");
    expect(zinc).toBeDefined();
    expect(zinc!.instruction).toMatch(/Zinc Sulfate/);
  });

  it("recommends 8.3 lbs/acre of Zinc Sulfate for Zinc 0.5 ppm against a 2 ppm target", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        zinc: 0.5,
      }),
    );

    const zinc = result.traceAmendments?.find((a) => a.mineral === "zinc");
    expect(zinc).toBeDefined();
    expect(zinc!.instruction).toContain("8.3 lbs/acre of Zinc Sulfate");
    expect(zinc!.instruction).toBe(
      "Apply 8.3 lbs/acre of Zinc Sulfate (Monohydrate) to supply 3 lbs/acre of Zinc.",
    );
    expect(zinc!.productLbsPerAcre).toBe(8.3);
    expect(zinc!.deficitLbsPerAcre).toBe(3);
  });

  it("skips traces entirely when every trace field is omitted", () => {
    const result = calculateSoilBalance(baseInput());

    expect(result.traceAmendments).toBeUndefined();
    expect(result.traceDeferredMessage).toBeUndefined();
    expect(result.amendments.every((a) => !/Zinc|Boron|Copper/i.test(a.product))).toBe(
      true,
    );
  });

  it("warns on high pH and skips Iron Sulfate when Iron is 2.0 ppm at pH 7.5", () => {
    const result = calculateSoilBalance(
      baseInput({
        pH: 7.5,
        calcium: 4000,
        phosphateP2o5: 400,
        ergs: 400,
        iron: 2.0,
      }),
    );

    expect(result.traceDeferredMessage).toBeUndefined();
    expect(
      (result.traceAmendments ?? []).some(
        (a) =>
          a.mineral === "iron" ||
          /Iron Sulfate|Ferrous Sulfate/i.test(a.product),
      ),
    ).toBe(false);
    expect(
      result.warnings.some((w) =>
        w.message.includes("High pH locks up soil Iron"),
      ),
    ).toBe(true);
    expect(result.traceNotes).toEqual([
      "High pH locks up soil Iron. Do not apply Iron Sulfate to soil. Apply chelated Iron (Fe-EDDHA) as a foliar spray, or acidify the soil with elemental sulfur before applying Iron.",
    ]);
  });

  it("returns the Ferrous Sulfate calculation when Iron is 2.0 ppm at pH 6.4", () => {
    const result = calculateSoilBalance(
      baseInput({
        pH: 6.4,
        calcium: 4000,
        phosphateP2o5: 400,
        ergs: 400,
        iron: 2.0,
      }),
    );

    expect(result.traceDeferredMessage).toBeUndefined();
    const iron = result.traceAmendments?.find((a) => a.mineral === "iron");
    expect(iron).toBeDefined();
    expect(iron!.product).toMatch(/Ferrous Sulfate/);
    // Iron floor 10 ppm; deficit 8 ppm → 16 lbs/acre Fe; / 0.20 = 80 lbs/acre
    expect(iron!.productLbsPerAcre).toBe(80);
    expect(iron!.instruction).toBe(
      "Apply 80 lbs/acre of Ferrous Sulfate to supply 16 lbs/acre of Iron.",
    );
    expect(
      result.warnings.some((w) =>
        w.message.includes("High pH locks up soil Iron"),
      ),
    ).toBe(false);
    expect(result.traceNotes).toBeUndefined();
  });

  it("still defers traces on a phosphate deficit when ERGS is not measured", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        phosphateP2o5: 200,
        ergs: null,
        zinc: 0.5,
      }),
    );

    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBeGreaterThan(100);
    expect(result.traceAmendments ?? []).toHaveLength(0);
    expect(result.traceDeferredMessage).toBe(DEFER_PHOSPHORUS);
  });
});

describe("unmeasured ERGS", () => {
  it("does not treat null ERGS as zero or low energy", () => {
    const unmeasured = classifyErgsReading(null);
    expect(unmeasured.zone).toBe("not_measured");
    expect(unmeasured.message).toBe("Not Measured");
    expect(classifyErgs(0).zone).toBe("low_energy");

    const result = calculateSoilBalance(baseInput({ ergs: null }));
    expect(result.ergsZone).toBe("not_measured");
    expect(result.ergsMessage).toBe("Not Measured");
    expect(result.warnings.some((w) => w.code === "ergs_low")).toBe(false);
  });

  it("does not trigger the ERGS >= 1000 lockout when ERGS is null", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 500,
        phosphateP2o5: 100,
        potashK2o: 50,
        ammoniumNh4: 4,
        ergs: null,
        pH: 5.9,
      }),
    );

    expect(result.ergsZone).toBe("not_measured");
    expect(result.amendments.length).toBeGreaterThan(0);
    expect(result.warnings.some((w) => w.code === "ergs_salt_toxicity")).toBe(
      false,
    );
    expect(result.warnings.some((w) => w.code.startsWith("halt_"))).toBe(false);
  });

  it("cuts soluble fertilizer rates by 50% and leaves mineral rates unchanged", () => {
    const measured = calculateSoilBalance(
      baseInput({
        pH: 5.8,
        calcium: 1800,
        magnesium: 200,
        phosphateP2o5: 200,
        potashK2o: 80,
        ammoniumNh4: 25,
        ergs: 400,
      }),
    );
    const unmeasured = calculateSoilBalance(
      baseInput({
        pH: 5.8,
        calcium: 1800,
        magnesium: 200,
        phosphateP2o5: 200,
        potashK2o: 80,
        ammoniumNh4: 25,
        ergs: null,
      }),
    );

    const measuredSrp = measured.amendments.find((a) =>
      a.product.includes("Soft Rock Phosphate"),
    );
    const unmeasuredSrp = unmeasured.amendments.find((a) =>
      a.product.includes("Soft Rock Phosphate"),
    );
    const measuredLime = measured.amendments.find((a) =>
      a.product.includes("Calcitic Lime"),
    );
    const unmeasuredLime = unmeasured.amendments.find((a) =>
      a.product.includes("Calcitic Lime"),
    );
    const measuredK = measured.amendments.find((a) =>
      a.product.includes("Potassium Sulfate"),
    );
    const unmeasuredK = unmeasured.amendments.find((a) =>
      a.product.includes("Potassium Sulfate"),
    );
    const measuredCn = measured.amendments.find((a) =>
      a.product.includes("Calcium Nitrate"),
    );
    const unmeasuredCn = unmeasured.amendments.find((a) =>
      a.product.includes("Calcium Nitrate"),
    );

    expect(measuredSrp).toBeDefined();
    expect(unmeasuredSrp!.lbsPerAcre).toBe(measuredSrp!.lbsPerAcre);
    expect(measuredLime).toBeDefined();
    expect(unmeasuredLime!.lbsPerAcre).toBe(measuredLime!.lbsPerAcre);
    expect(measuredK).toBeDefined();
    expect(unmeasuredK!.lbsPerAcre).toBeCloseTo(measuredK!.lbsPerAcre * 0.5, 1);
    expect(measuredCn).toBeDefined();
    expect(unmeasuredCn!.lbsPerAcre).toBeCloseTo(measuredCn!.lbsPerAcre * 0.5, 1);
  });

  it("halves ammonium sulfate and still applies the 100 lbs/acre cap", () => {
    const measured = calculateSoilBalance(
      baseInput({ pH: 6.4, ammoniumNh4: 4, ergs: 400 }),
    );
    const unmeasured = calculateSoilBalance(
      baseInput({ pH: 6.4, ammoniumNh4: 4, ergs: null }),
    );
    const measuredAs = measured.amendments.find((a) =>
      a.product.includes("Ammonium Sulfate"),
    );
    const unmeasuredAs = unmeasured.amendments.find((a) =>
      a.product.includes("Ammonium Sulfate"),
    );

    expect(measuredAs).toBeDefined();
    expect(unmeasuredAs).toBeDefined();
    expect(unmeasuredAs!.lbsPerAcre).toBeCloseTo(measuredAs!.lbsPerAcre * 0.5, 1);
    expect(unmeasuredAs!.thisSeasonLbsPerAcre).toBeLessThanOrEqual(100);
  });

  it("recommends traces when ERGS is null if Ca and P gates pass", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        phosphateP2o5: 400,
        ergs: null,
        zinc: 0.5,
      }),
    );

    expect(result.traceDeferredMessage).toBeUndefined();
    const zinc = result.traceAmendments?.find((a) => a.mineral === "zinc");
    expect(zinc).toBeDefined();
    expect(zinc!.productLbsPerAcre).toBeCloseTo(8.3 * 0.5, 1);
  });

  it("still defers traces on a calcium deficit when ERGS is null", () => {
    const result = calculateSoilBalance(
      baseInput({
        calcium: 834,
        ergs: null,
        zinc: 0.5,
      }),
    );

    expect(result.traceAmendments ?? []).toHaveLength(0);
    expect(result.traceDeferredMessage).toBe(
      "Trace minerals deferred. Stabilize primary macros (Calcium) first.",
    );
  });
});

describe("simulateAmendments", () => {
  it("returns the current Ca:Mg and P:K when no amendment is applied", () => {
    const input = baseInput({
      calcium: 2000,
      magnesium: 400,
      phosphateP2o5: 200,
      potashK2o: 100,
    });

    expect(simulateAmendments(input, {})).toEqual({
      caToMg: 5,
      pToK: 2,
    });
  });

  it("adds calcium from calcitic lime at 36% and leaves P:K unchanged", () => {
    const input = baseInput({
      calcium: 2000,
      magnesium: 400,
      phosphateP2o5: 200,
      potashK2o: 100,
    });

    // 1,000 lbs calcitic lime × 0.36 Ca = 360 lbs Ca → (2000 + 360) / 400 = 5.9
    expect(
      simulateAmendments(input, { calciticLime: 1000 }),
    ).toEqual({
      caToMg: 5.9,
      pToK: 2,
    });
  });

  it("adds gypsum calcium at 22% and soft rock phosphate nutrients at 20% P2O5 plus 20% Ca", () => {
    const input = baseInput({
      calcium: 2000,
      magnesium: 400,
      phosphateP2o5: 200,
      potashK2o: 100,
    });

    // 1,000 lbs gypsum × 0.22 Ca = 220 → (2000 + 220) / 400 = 5.6
    expect(simulateAmendments(input, { gypsum: 1000 })).toEqual({
      caToMg: 5.6,
      pToK: 2,
    });

    // 500 lbs SRP × 0.20 P2O5 = 100 P; × 0.20 Ca = 100 Ca
    // Ca:Mg = 2100 / 400 = 5.3; P:K = 300 / 100 = 3
    expect(simulateAmendments(input, { softRockPhosphate: 500 })).toEqual({
      caToMg: 5.3,
      pToK: 3,
    });
  });

  it("adds potassium sulfate K2O at 50% and lowers P:K", () => {
    const input = baseInput({
      calcium: 2000,
      magnesium: 400,
      phosphateP2o5: 200,
      potashK2o: 100,
    });

    // 200 lbs K sulfate × 0.50 = 100 K2O → 200 / 200 = 1
    expect(simulateAmendments(input, { potassiumSulfate: 200 })).toEqual({
      caToMg: 5,
      pToK: 1,
    });
  });

  it("converts ppm base inputs before adding amendment nutrients", () => {
    const input = baseInput({
      unit: "ppm",
      calcium: 1000,
      magnesium: 200,
      phosphateP2o5: 100,
      potashK2o: 50,
    });

    expect(simulateAmendments(input, { calciticLime: 1000 })).toEqual({
      caToMg: 5.9,
      pToK: 2,
    });
  });

  it("honors custom product purities already used by the engine", () => {
    const input = baseInput({
      calcium: 2000,
      magnesium: 400,
      phosphateP2o5: 200,
      potashK2o: 100,
      purities: {
        calciticLimeCa: 0.4,
        gypsumCa: 0.25,
        softRockPhosphateP2o5: 0.3,
        softRockPhosphateCa: 0.1,
        potassiumSulfateK2o: 0.4,
      },
    });

    // 500 lime × 0.40 = 200 Ca → 2200 / 400 = 5.5
    expect(simulateAmendments(input, { calciticLime: 500 })).toEqual({
      caToMg: 5.5,
      pToK: 2,
    });
    // 500 SRP × 0.30 P2O5 = 150; × 0.10 Ca = 50
    // Ca:Mg = 2050 / 400 = 5.1; P:K = 350 / 100 = 3.5
    expect(simulateAmendments(input, { softRockPhosphate: 500 })).toEqual({
      caToMg: 5.1,
      pToK: 3.5,
    });
  });

  it("does not mutate the original report ratios", () => {
    const input = baseInput({
      pH: 5.8,
      calcium: 800,
      magnesium: 100,
      phosphateP2o5: 200,
      potashK2o: 200,
    });
    const before = calculateSoilBalance(input);
    simulateAmendments(input, {
      calciticLime: 3000,
      softRockPhosphate: 1500,
      potassiumSulfate: 400,
    });
    const after = calculateSoilBalance(input);

    expect(after.ratios).toEqual(before.ratios);
    expect(after.amendments).toEqual(before.amendments);
    expect(after.warnings).toEqual(before.warnings);
  });
});

describe("foliar pH condition", () => {
  const base = {
    growthStage: "vegetative" as const,
    sapBrix: 12,
    cropName: "Tomatoes",
  };

  it("makes acidic vs alkaline advice differ in tip, focus, and avoid", () => {
    const acidic = adviseFoliar({ ...base, leafOrSoilPh: "acidic" });
    const alkaline = adviseFoliar({ ...base, leafOrSoilPh: "alkaline" });
    const balanced = adviseFoliar({ ...base, leafOrSoilPh: "balanced" });

    expect(acidic.phTip).not.toEqual(alkaline.phTip);
    expect(acidic.phTip).toMatch(/calcium-forward/i);
    expect(alkaline.phTip).toMatch(/liming|phosphate|humic/i);
    expect(balanced.phTip).toMatch(/balanced/i);

    expect(acidic.focusInputs.join(" ")).toMatch(/calcium/i);
    expect(alkaline.focusInputs.join(" ")).toMatch(/phosphate|humic/i);
    expect(acidic.focusInputs).not.toEqual(alkaline.focusInputs);

    expect(acidic.avoid.join(" ")).toMatch(/calcium/i);
    expect(alkaline.avoid.join(" ")).toMatch(/liming/i);
    expect(acidic.avoid).not.toEqual(alkaline.avoid);
  });

  it("supports Not sure without inventing liming or acidifying bias", () => {
    const unsure = adviseFoliar({ ...base, leafOrSoilPh: "not_sure" });
    expect(unsure.phTip).toMatch(/not sure|morgan\/lamotte/i);
    expect(unsure.focusInputs.join(" ")).not.toMatch(/liming foliar/i);
  });
});

describe("soil engine Spanish messages", () => {
  it("emits Spanish ERGS, alerts, amendments, and product ids when lang is es", () => {
    const en = calculateSoilBalance(
      baseInput({
        calcium: 800,
        magnesium: 200,
        phosphateP2o5: 150,
        potashK2o: 80,
        ammoniumNh4: 4,
        pH: 6.0,
        ergs: 250,
      }),
    );
    const es = calculateSoilBalance(
      baseInput({
        calcium: 800,
        magnesium: 200,
        phosphateP2o5: 150,
        potashK2o: 80,
        ammoniumNh4: 4,
        pH: 6.0,
        ergs: 250,
      }),
      "es",
    );

    expect(es.ergsMessage).toBe(
      "Zona RBTI óptima — liberación ideal de energía electromagnética.",
    );
    expect(es.ergsMessage).not.toBe(en.ergsMessage);

    const muriate = es.warnings.find((w) => w.code === "no_muriate");
    expect(muriate?.message).toMatch(/muriato/i);
    expect(muriate?.message).not.toMatch(/Never apply/i);

    const lime = es.amendments.find((a) => a.productId === "calciticLime");
    expect(lime).toBeDefined();
    expect(lime!.product).toMatch(/cal calcítica/i);
    expect(lime!.reason).toMatch(/cal calcítica|Eleva el calcio/i);

    const enLime = en.amendments.find((a) => a.productId === "calciticLime");
    expect(enLime!.product).toMatch(/Calcitic Lime/);
    expect(lime!.lbsPerAcre).toBe(enLime!.lbsPerAcre);
  });

  it("localizes ERGS salt toxicity and not-measured messages", () => {
    const salt = classifyErgs(1200, "es");
    expect(salt.zone).toBe("salt_toxicity");
    expect(salt.message).toMatch(/toxicidad por sales/i);

    const unmeasured = classifyErgsReading(null, "es");
    expect(unmeasured.zone).toBe("not_measured");
    expect(unmeasured.message).toBe("No medido");

    const result = calculateSoilBalance(baseInput({ ergs: null }), "es");
    const note = result.warnings.find((w) => w.code === "ergs_not_measured");
    expect(note?.message).toMatch(/ERGS no medido/i);
  });

  it("localizes trace deferral macros and zinc instruction", () => {
    const deferred = calculateSoilBalance(
      baseInput({
        calcium: 834,
        zinc: 0.5,
      }),
      "es",
    );
    expect(deferred.traceDeferredMessage).toBe(
      "Minerales traza diferidos. Estabiliza primero los macros primarios (Calcio).",
    );

    const zinc = calculateSoilBalance(
      baseInput({
        calcium: 4000,
        zinc: 0.5,
      }),
      "es",
    );
    const zincAmd = zinc.traceAmendments?.find((a) => a.mineral === "zinc");
    expect(zincAmd?.instruction).toBe(
      "Aplica 8.3 lbs/acre de Sulfato de zinc (monohidrato) para aportar 3 lbs/acre de Zinc.",
    );
  });

  it("keeps English output when lang defaults to en", () => {
    const result = calculateSoilBalance(
      baseInput({ calcium: 4000, zinc: 0.5 }),
    );
    const zinc = result.traceAmendments?.find((a) => a.mineral === "zinc");
    expect(zinc?.instruction).toBe(
      "Apply 8.3 lbs/acre of Zinc Sulfate (Monohydrate) to supply 3 lbs/acre of Zinc.",
    );
  });
});

describe("Stage 1: cap dynamic targets at RBTI levels", () => {
  it("matches Diane Morgan row-crop case with Mg/P caps, SRP season split, and Epsom 2× app cap", () => {
    const result = calculateSoilBalance(
      baseInput({
        extraction: "morgan",
        cropType: "row_crop",
        pH: 7.2,
        calcium: 4541,
        magnesium: 297,
        phosphateP2o5: 112,
        potashK2o: 287,
        nitrateNo3: 40,
        ammoniumNh4: 4,
        ergs: 124,
      }),
    );

    expect(result.targetsLbsPerAcre.calcium).toBe(4000);
    expect(result.targetsLbsPerAcre.magnesium).toBe(570);
    expect(result.targetsLbsPerAcre.phosphateP2o5).toBe(400);
    expect(result.targetsLbsPerAcre.potashK2o).toBe(200);
    expect(result.targetsLbsPerAcre.nitrateNo3).toBe(40);
    expect(result.targetsLbsPerAcre.ammoniumNh4).toBe(40);
    expect(result.targetsLbsPerAcre.pH).toBe(6.4);

    expect(result.deficitsLbsPerAcre.calcium).toBe(0);
    expect(result.deficitsLbsPerAcre.magnesium).toBe(273);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(288);
    expect(result.deficitsLbsPerAcre.potashK2o).toBe(0);
    expect(result.deficitsLbsPerAcre.nitrateNo3).toBe(0);
    expect(result.deficitsLbsPerAcre.ammoniumNh4).toBe(36);

    const srp = result.amendments.find((a) => a.productId === "softRockPhosphate");
    expect(srp).toBeDefined();
    expect(srp!.lbsPerAcre).toBe(1440);
    expect(srp!.thisSeasonLbsPerAcre).toBe(1440);
    expect(srp!.followUpLbsPerAcre).toBe(0);

    const as = result.amendments.find((a) => a.productId === "ammoniumSulfate");
    expect(as).toBeDefined();
    expect(as!.lbsPerAcre).toBeCloseTo(171.4, 1);
    expect(as!.thisSeasonLbsPerAcre).toBe(100);
    expect(as!.followUpLbsPerAcre).toBeCloseTo(71.4, 1);
    expect(as!.reason).toMatch(/100/);
    expect(as!.reason).toMatch(/71\.4/);

    const epsom = result.amendments.find((a) => a.productId === "epsomSalts");
    expect(epsom).toBeDefined();
    const fullEpsom = 273 / 0.098;
    const seasonCap = 435.6 * 2;
    expect(epsom!.lbsPerAcre).toBeCloseTo(fullEpsom, 1);
    expect(epsom!.thisSeasonLbsPerAcre).toBe(seasonCap);
    // Diane: remainder ~1915 next season (2785.7 − 871.2 = 1914.5)
    expect(epsom!.followUpLbsPerAcre).toBeCloseTo(fullEpsom - seasonCap, 1);
    expect(epsom!.followUpLbsPerAcre).toBeCloseTo(1914.5, 1);
    expect(epsom!.reason).toContain("2");
    expect(epsom!.reason).toMatch(/next season/i);

    const epsomCap = result.warnings.find((w) => w.code === "epsom_salts_cap");
    expect(epsomCap).toBeDefined();
    expect(epsomCap!.message).toContain("871.2");
    expect(epsomCap!.message).toContain("10");

    expect(result.dolomiticLimeAllowed).toBe(false);
    expect(
      result.warnings.some((w) => w.code === "dolomitic_lime_forbidden"),
    ).toBe(false);

    expect(
      result.amendments.some(
        (a) =>
          a.productId === "calciticLime" ||
          a.productId === "gypsum" ||
          a.productId === "potassiumSulfate" ||
          a.productId === "calciumNitrate",
      ),
    ).toBe(false);
  });

  it("warns and instructs when soft rock phosphate exceeds 2000 lbs/acre/season", () => {
    const result = calculateSoilBalance(
      baseInput({
        phosphateP2o5: 0,
        potashK2o: 200,
      }),
    );
    // P deficit 400 → SRP 2000 exactly (no follow-up)
    const srpExact = result.amendments.find(
      (a) => a.productId === "softRockPhosphate",
    );
    expect(srpExact!.lbsPerAcre).toBe(2000);
    expect(srpExact!.thisSeasonLbsPerAcre).toBe(2000);
    expect(srpExact!.followUpLbsPerAcre).toBe(0);

    const over = calculateSoilBalance(
      baseInput({
        // Stage 1 P target stays 400; lower purity drives SRP above the 2000 season cap.
        phosphateP2o5: 0,
        potashK2o: 200,
        purities: {
          softRockPhosphateP2o5: 0.1,
          softRockPhosphateCa: 0.1,
        },
      }),
    );
    // 400 / 0.1 = 4000 SRP → 2000 this season, 2000 follow-up; soft_rock_cap warning
    const srpOver = over.amendments.find(
      (a) => a.productId === "softRockPhosphate",
    );
    expect(srpOver!.lbsPerAcre).toBe(4000);
    expect(srpOver!.thisSeasonLbsPerAcre).toBe(2000);
    expect(srpOver!.followUpLbsPerAcre).toBe(2000);
    expect(over.warnings.some((w) => w.code === "soft_rock_cap")).toBe(true);
    // followUpSeasons(2000, 2000) = 1
    expect(srpOver!.reason).toMatch(/over 1 subsequent season/);
  });
});
