import { describe, expect, it } from "vitest";
import { formatNo3ToNh4Ratio } from "@/lib/soilRatioDisplay";

describe("formatNo3ToNh4Ratio", () => {
  it("formats a 1:1 ratio to one decimal", () => {
    expect(formatNo3ToNh4Ratio(40, 40)).toBe("1.0:1");
  });

  it("formats non-1 ratios to one decimal", () => {
    expect(formatNo3ToNh4Ratio(80, 40)).toBe("2.0:1");
    expect(formatNo3ToNh4Ratio(30, 40)).toBe("0.8:1");
  });

  it("returns an em dash when NH₄ is zero or missing", () => {
    expect(formatNo3ToNh4Ratio(40, 0)).toBe("—");
    expect(formatNo3ToNh4Ratio(40, Number.NaN)).toBe("—");
    expect(formatNo3ToNh4Ratio(40, Number.POSITIVE_INFINITY)).toBe("—");
  });

  it("returns an em dash when NO₃ is non-finite", () => {
    expect(formatNo3ToNh4Ratio(Number.NaN, 40)).toBe("—");
  });
});
