import { mkdirSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildFoliarProgram } from "@/lib/foliarProgram";
import { buildFoliarPrintCultivo } from "@/lib/i18n/foliarPrintCultivo";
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

const PRINT_CASE = {
  cropKey: "Tomatoes",
  brix: 5,
  growthStage: "vegetative" as const,
  seedlingLowLeafArea: false,
  soilState: "unknown" as const,
  mode: "generic_commercial" as const,
};

describe("Foliar print CULTIVO line", () => {
  it("renders Spanish CULTIVO with Tomates, not Tomatoes", () => {
    const program = buildFoliarProgram(PRINT_CASE);
    expect(program).not.toBeNull();
    expect(program!.cropLabel).toBe("Tomatoes"); // engine key stays English

    const cultivo = buildFoliarPrintCultivo(
      tFor("es"),
      PRINT_CASE.cropKey,
      program!.benchmarks,
      "es",
    );

    // Exact Spanish print line Diane needs to see:
    console.log(`ES_CULTIVO_LINE=${cultivo.line}`);

    expect(cultivo.label).toBe("CULTIVO");
    expect(cultivo.line).toBe(
      "Tomates (Pobre 4 / Prom. 6 / Bueno 8 / Exc. 12)",
    );
    expect(cultivo.block).toContain("CULTIVO");
    expect(cultivo.block).toContain(
      "Tomates (Pobre 4 / Prom. 6 / Bueno 8 / Exc. 12)",
    );
    expect(cultivo.block).not.toContain("Tomatoes");

    const outDir =
      "/cursor/stores/bc-c806d5fc-7d1f-44ba-8eee-49addb4026b2/media/brix-spanish-phase6";
    mkdirSync(outDir, { recursive: true });
    writeFileSync(`${outDir}/cultivo-es-test-line.txt`, `${cultivo.line}\n`);
  });

  it("renders English CROP with Tomatoes tier line unchanged", () => {
    const program = buildFoliarProgram(PRINT_CASE);
    expect(program).not.toBeNull();

    const cultivo = buildFoliarPrintCultivo(
      tFor("en"),
      PRINT_CASE.cropKey,
      program!.benchmarks,
      "en",
    );

    console.log(`EN_CROP_LINE=${cultivo.line}`);

    expect(cultivo.label).toBe("CROP");
    expect(cultivo.line).toBe(
      "Tomatoes (Poor 4 / Avg 6 / Good 8 / Exc 12)",
    );
    expect(cultivo.block).toContain("CROP");
    expect(cultivo.block).toContain(
      "Tomatoes (Poor 4 / Avg 6 / Good 8 / Exc 12)",
    );
  });
});
