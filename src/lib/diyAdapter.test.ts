import { describe, expect, it } from "vitest";
import {
  DIY_EC_MIX_NOTE,
  fromDiy,
  normalizeEcToRbtiConductivity,
  resolveDiyErgs,
} from "./diyAdapter";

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
