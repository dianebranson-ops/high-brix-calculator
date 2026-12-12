import { describe, expect, it } from "vitest";
import {
  DIY_EC_MIX_NOTE,
  DIY_SOIL_TYPE_NOTE,
  convertDiyNutrientToLbsPerAcre,
  convertLbsPerAcreToDiyNutrient,
  formatDiyNutrientFieldValue,
  fromDiy,
  normalizeEcToRbtiConductivity,
  resolveDiyErgs,
} from "./diyAdapter";
import { calculateSoilBalance } from "./soilCalculator";

describe("normalizeEcToRbtiConductivity", () => {
  it("passes µS/cm through unchanged (1 µmho/cm = 1 µS/cm)", () => {
    expect(normalizeEcToRbtiConductivity(400, "uS/cm")).toBe(400);
    expect(normalizeEcToRbtiConductivity(0, "uS/cm")).toBe(0);
  });

  it("scales mS/cm ×1000 into micromho / µS scale", () => {
    expect(normalizeEcToRbtiConductivity(0.4, "mS/cm")).toBe(400);
    expect(normalizeEcToRbtiConductivity(1, "mS/cm")).toBe(1000);
  });

  it("scales 500-scale TDS ppm ×2 into µS/cm / micromhos", () => {
    expect(normalizeEcToRbtiConductivity(200, "tds_ppm")).toBe(400);
    expect(normalizeEcToRbtiConductivity(500, "tds_ppm")).toBe(1000);
  });
});

describe("fromDiy", () => {
  it("maps DIY fields to SoilTestInput with lamotte + lbs_per_acre", () => {
    const input = fromDiy({
      diyPh: 6.2,
      diyErgsSource: "ec_pen",
      diyEc: 0.45,
      diyEcUnit: "mS/cm",
      diyMagnesium: 280,
      diyCalcium: 1800,
      diyPhosphate: 120,
      diyPotash: 90,
      diyNitrate: 40,
      diyAmmonia: 35,
      cropType: "forage",
    });

    expect(input).toEqual({
      extraction: "lamotte",
      unit: "lbs_per_acre",
      cropType: "forage",
      pH: 6.2,
      calcium: 1800,
      magnesium: 280,
      phosphateP2o5: 120,
      potashK2o: 90,
      nitrateNo3: 40,
      ammoniumNh4: 35,
      ergs: 450,
    });
  });

  it("passes µS/cm EC straight into ergs", () => {
    const input = fromDiy({
      diyPh: 6.4,
      diyErgsSource: "ec_pen",
      diyEc: 520,
      diyEcUnit: "uS/cm",
      diyMagnesium: 400,
      diyCalcium: 3000,
      diyPhosphate: 200,
      diyPotash: 150,
      diyNitrate: 40,
      diyAmmonia: 40,
      cropType: "row_crop",
    });

    expect(input.extraction).toBe("lamotte");
    expect(input.ergs).toBe(520);
  });

  it("leaves ERGS null when the source is not_measured", () => {
    const input = fromDiy({
      diyPh: 6.4,
      diyErgsSource: "not_measured",
      diyEc: null,
      diyEcUnit: "uS/cm",
      diyMagnesium: 400,
      diyCalcium: 3000,
      diyPhosphate: 200,
      diyPotash: 150,
      diyNitrate: 40,
      diyAmmonia: 40,
      cropType: "row_crop",
    });

    expect(input.ergs).toBeNull();
  });

  it("converts TDS ppm into engine ERGS units", () => {
    const input = fromDiy({
      diyPh: 6.4,
      diyErgsSource: "ec_pen",
      diyEc: 250,
      diyEcUnit: "tds_ppm",
      diyMagnesium: 400,
      diyCalcium: 3000,
      diyPhosphate: 200,
      diyPotash: 150,
      diyNitrate: 40,
      diyAmmonia: 40,
      cropType: "row_crop",
    });

    expect(input.ergs).toBe(500);
  });

  it("passes a direct ERGS reading through without unit conversion", () => {
    const input = fromDiy({
      diyPh: 6.4,
      diyErgsSource: "direct_ergs",
      diyEc: 500,
      diyEcUnit: "tds_ppm",
      diyMagnesium: 400,
      diyCalcium: 3000,
      diyPhosphate: 200,
      diyPotash: 150,
      diyNitrate: 40,
      diyAmmonia: 40,
      cropType: "row_crop",
    });

    expect(input.ergs).toBe(500);
  });
});

describe("resolveDiyErgs", () => {
  it("returns null for not_measured even if a reading is present", () => {
    expect(resolveDiyErgs("not_measured", 500, "uS/cm")).toBeNull();
  });

  it("converts 500 µS/cm from an EC pen to 500 ERGS", () => {
    expect(resolveDiyErgs("ec_pen", 500, "uS/cm")).toBe(500);
  });

  it("passes direct_ergs 500 straight to the engine", () => {
    expect(resolveDiyErgs("direct_ergs", 500, "mS/cm")).toBe(500);
    expect(resolveDiyErgs("direct_ergs", 500, "tds_ppm")).toBe(500);
  });
});

describe("DIY_EC_MIX_NOTE", () => {
  it("matches the required pocket-pen mix instruction", () => {
    expect(DIY_EC_MIX_NOTE).toBe(
      "Mix 1 part dry soil + 2 parts distilled water, settle 15 min, and test the clear liquid.",
    );
  });
});

describe("DIY soil type bulk-density conversion", () => {
  const ppmForm = {
    diyPh: 6.4,
    diyErgsSource: "ec_pen" as const,
    diyEc: 250,
    diyEcUnit: "tds_ppm" as const,
    diyMagnesium: 50,
    diyCalcium: 100,
    diyPhosphate: 80,
    diyPotash: 40,
    diyNitrate: 20,
    diyAmmonia: 20,
    cropType: "row_crop" as const,
    diyNutrientUnit: "ppm" as const,
    copper: 1.5,
    iron: 8,
    manganese: 4,
  };

  it("keeps the standard ppm × 2 conversion: 100 ppm calcium → 200 lbs/acre", () => {
    expect(convertDiyNutrientToLbsPerAcre(100, "ppm", "standard")).toBe(200);
    const input = fromDiy({ ...ppmForm, soilType: "standard" });
    expect(input.calcium).toBe(200);
    expect(input.unit).toBe("lbs_per_acre");
    expect(calculateSoilBalance(input).valuesLbsPerAcre.calcium).toBe(200);
  });

  it("multiplies volcanic ppm calcium by 1.2: 100 ppm → 240 lbs/acre", () => {
    expect(convertDiyNutrientToLbsPerAcre(100, "ppm", "volcanic")).toBe(240);
    const input = fromDiy({ ...ppmForm, soilType: "volcanic" });
    expect(input.calcium).toBe(240);
    expect(input.magnesium).toBe(120);
    expect(input.phosphateP2o5).toBe(192);
    expect(calculateSoilBalance(input).valuesLbsPerAcre.calcium).toBe(240);
  });

  it("does not apply the volcanic factor to DIY lbs/acre readings", () => {
    const input = fromDiy({
      ...ppmForm,
      diyNutrientUnit: "lbs_per_acre",
      soilType: "volcanic",
      diyCalcium: 100,
    });
    expect(input.calcium).toBe(100);
    expect(convertDiyNutrientToLbsPerAcre(100, "lbs_per_acre", "volcanic")).toBe(
      100,
    );
  });

  it("leaves ERGS TDS conversion and trace ppm readings unchanged", () => {
    const input = fromDiy({ ...ppmForm, soilType: "volcanic" });
    expect(input.ergs).toBe(500);
    expect(input.copper).toBe(1.5);
    expect(input.iron).toBe(8);
    expect(input.manganese).toBe(4);
    expect(normalizeEcToRbtiConductivity(250, "tds_ppm")).toBe(500);
    expect(resolveDiyErgs("ec_pen", 250, "tds_ppm")).toBe(500);
  });

  it("does not change lab ppm × 2 conversion", () => {
    const lab = calculateSoilBalance({
      extraction: "morgan",
      unit: "ppm",
      cropType: "row_crop",
      pH: 6.4,
      calcium: 100,
      magnesium: 50,
      phosphateP2o5: 80,
      potashK2o: 40,
      nitrateNo3: 20,
      ammoniumNh4: 20,
      ergs: 400,
    });
    expect(lab.valuesLbsPerAcre.calcium).toBe(200);
  });

  it("matches the required volcanic soil helper note", () => {
    expect(DIY_SOIL_TYPE_NOTE).toBe(
      "Volcanic soils are lighter, so LaMotte ppm readings represent more lbs/acre than standard charts show.",
    );
  });
});

describe("DIY chip lbs/acre → field unit conversion", () => {
  it("keeps a 40 lbs/acre nitrate chip as 40 when DIY units are lbs/acre", () => {
    expect(convertLbsPerAcreToDiyNutrient(40, "lbs_per_acre", "standard")).toBe(
      40,
    );
    const field = formatDiyNutrientFieldValue(40, "lbs_per_acre", "standard", 40);
    expect(field).toBe("40");
    expect(
      convertDiyNutrientToLbsPerAcre(Number(field), "lbs_per_acre", "standard"),
    ).toBe(40);
  });

  it("fills a 40 lbs/acre nitrate chip as 20 ppm on standard soil", () => {
    expect(convertLbsPerAcreToDiyNutrient(40, "ppm", "standard")).toBe(20);
    const field = formatDiyNutrientFieldValue(20, "ppm", "standard", 40);
    expect(field).toBe("20");
    expect(
      convertDiyNutrientToLbsPerAcre(Number(field), "ppm", "standard"),
    ).toBe(40);
  });

  it("divides by 2.4 for volcanic ppm so the engine still receives 40 lbs/acre", () => {
    const ppm = convertLbsPerAcreToDiyNutrient(40, "ppm", "volcanic");
    const field = formatDiyNutrientFieldValue(ppm, "ppm", "volcanic", 40);
    expect(Number(field)).toBeCloseTo(40 / 2.4, 10);
    expect(convertDiyNutrientToLbsPerAcre(Number(field), "ppm", "volcanic")).toBe(
      40,
    );
  });
});
