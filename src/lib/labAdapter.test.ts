import { describe, expect, it } from "vitest";
import {
  ELEMENTAL_K_TO_K2O,
  ELEMENTAL_P_TO_P2O5,
  PK_REPORTING_FORM_NOTE,
  cropTypePkLabel,
  displayTargetPToK,
  fromLab,
  normalizeLabPkToOxide,
} from "./labAdapter";
import { calculateSoilBalance } from "./soilCalculator";

function labForm(
  overrides: Partial<Parameters<typeof fromLab>[0]> = {},
): Parameters<typeof fromLab>[0] {
  return {
    extraction: "morgan",
    unit: "lbs_per_acre",
    cropType: "row_crop",
    pH: 6.4,
    calcium: 4000,
    magnesium: 570,
    phosphate: 400,
    potash: 200,
    nitrateNo3: 40,
    ammoniumNh4: 40,
    ergs: 400,
    ...overrides,
  };
}

describe("PK_REPORTING_FORM_NOTE", () => {
  it("tells the grower how to choose Elemental or Oxide from the lab report", () => {
    expect(PK_REPORTING_FORM_NOTE).toBe(
      "Check your lab report for the correct form. If it lists P or K, choose Elemental. If it lists P₂O₅ or K₂O, choose Oxide.",
    );
  });
});

describe("displayTargetPToK", () => {
  it("shows oxide crop targets when the lab reports Oxide", () => {
    expect(displayTargetPToK("row_crop", "oxide")).toBe(2);
    expect(displayTargetPToK("forage", "oxide")).toBe(4);
  });

  it("halves the oxide targets when the lab reports Elemental", () => {
    expect(displayTargetPToK("row_crop", "elemental")).toBe(1);
    expect(displayTargetPToK("forage", "elemental")).toBe(2);
  });

  it("defaults to oxide targets, matching DIY with no elemental toggle", () => {
    expect(displayTargetPToK("row_crop")).toBe(2);
    expect(displayTargetPToK("forage")).toBe(4);
  });

  it("keeps engine oxide targets unchanged after elemental conversion", () => {
    const engineInput = fromLab(
      labForm({
        phosphate: 175,
        potash: 80,
        cropType: "row_crop",
        pkReportingForm: "elemental",
      }),
    );
    const result = calculateSoilBalance(engineInput);
    expect(result.ratios.targetPToK).toBe(2);
    expect(displayTargetPToK("row_crop", "elemental")).toBe(1);
  });
});

describe("cropTypePkLabel", () => {
  it("names the oxide ratios for Oxide and the elemental ratios for Elemental", () => {
    expect(cropTypePkLabel("row_crop", "oxide")).toBe(
      "Row crops / veg / fruit (2:1 P:K)",
    );
    expect(cropTypePkLabel("forage", "oxide")).toBe(
      "Forage / pasture / hay (4:1 P:K)",
    );
    expect(cropTypePkLabel("row_crop", "elemental")).toBe(
      "Row crops / veg / fruit (1:1 P:K)",
    );
    expect(cropTypePkLabel("forage", "elemental")).toBe(
      "Forage / pasture / hay (2:1 P:K)",
    );
  });
});

describe("normalizeLabPkToOxide", () => {
  it("passes oxide phosphorus and potassium through unchanged", () => {
    expect(normalizeLabPkToOxide(175, 80, "oxide")).toEqual({
      phosphateP2o5: 175,
      potashK2o: 80,
    });
  });

  it("converts elemental phosphorus and potassium to oxide form", () => {
    expect(normalizeLabPkToOxide(175, 80, "elemental")).toEqual({
      phosphateP2o5: 175 * ELEMENTAL_P_TO_P2O5,
      potashK2o: 80 * ELEMENTAL_K_TO_K2O,
    });
  });
});

describe("fromLab elemental phosphorus", () => {
  it("normalizes 175 lbs elemental P to 400 lbs P₂O₅ before the engine calculates the deficit", () => {
    const elementalP = 175;
    const normalizedP2o5 = elementalP * 2.29;

    const engineInput = fromLab(
      labForm({
        phosphate: elementalP,
        potash: 200,
        pkReportingForm: "elemental",
      }),
    );

    expect(ELEMENTAL_P_TO_P2O5).toBe(2.29);
    expect(normalizedP2o5).toBe(175 * 2.29);
    expect(engineInput.phosphateP2o5).toBe(normalizedP2o5);

    const result = calculateSoilBalance(engineInput);
    expect(result.valuesLbsPerAcre.phosphateP2o5).toBe(
      Math.round(normalizedP2o5 * 10) / 10,
    );
    // Elemental K 200 becomes 241 K₂O; uncapped would be 482, Stage 1 caps at 400.
    expect(engineInput.potashK2o).toBe(200 * ELEMENTAL_K_TO_K2O);
    expect(result.targetsLbsPerAcre.phosphateP2o5).toBe(400);
    // Normalized P₂O₅ is 400.75 → no phosphate deficit against capped target.
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(0);
  });

  it("leaves oxide lab phosphorus unchanged for the engine", () => {
    const engineInput = fromLab(
      labForm({
        phosphate: 175,
        pkReportingForm: "oxide",
      }),
    );

    expect(engineInput.phosphateP2o5).toBe(175);
    const result = calculateSoilBalance(engineInput);
    expect(result.valuesLbsPerAcre.phosphateP2o5).toBe(175);
    expect(result.deficitsLbsPerAcre.phosphateP2o5).toBe(225);
  });
});
