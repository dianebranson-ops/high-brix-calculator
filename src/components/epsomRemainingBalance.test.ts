import { describe, expect, it } from "vitest";
import { formatEpsomRemainingBalance } from "@/components/SoilPrintReport";
import { translations } from "@/lib/i18n/translations";

function tEn(key: string): string {
  const parts = key.split(".");
  let cur: unknown = translations.en;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof cur === "string" ? cur : key;
}

function tEs(key: string): string {
  const parts = key.split(".");
  let cur: unknown = translations.es;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof cur === "string" ? cur : key;
}

describe("formatEpsomRemainingBalance", () => {
  it("uses Remaining balance wording with acre and garden amounts in EN", () => {
    const text = formatEpsomRemainingBalance(4479.9, "lbs_per_acre", tEn);
    expect(text).toBe(
      "Remaining balance: 4479.9 lbs/acre (102.8 lbs/1,000 sq ft) — apply in capped doses of max 10 lbs/1,000 sq ft per application.",
    );
    expect(text).not.toMatch(/Follow-up: Apply/i);
  });

  it("uses Saldo restante wording in ES", () => {
    const text = formatEpsomRemainingBalance(4479.9, "lbs_per_acre", tEs);
    expect(text).toBe(
      "Saldo restante: 4479.9 lbs/acre (102.8 lbs/1,000 sq ft) — aplicar en dosis limitadas de máx. 10 lbs/1,000 sq ft por aplicación.",
    );
  });

  it("keeps cap text in lbs/1,000 sq ft when recommendation units are metric", () => {
    const text = formatEpsomRemainingBalance(4479.9, "kg_per_ha", tEn);
    expect(text).toMatch(/Remaining balance:/);
    expect(text).toMatch(/kg\/ha/);
    expect(text).toMatch(/max 10 lbs\/1,000 sq ft per application/);
  });
});
