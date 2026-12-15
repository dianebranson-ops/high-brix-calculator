import {
  formatFoliarSelectionLine,
  type Translate,
} from "@/lib/i18n/cropNames";
import type { Lang } from "@/lib/i18n/translations";

export type FoliarPrintBenchmarks = {
  poor: number;
  average: number;
  good: number;
  excellent: number;
};

/**
 * CULTIVO / Crop block as the Foliar print report shows it.
 * Label is uppercased to match `.print-report-meta dt { text-transform: uppercase }`.
 * Line uses the same helper as the Cultivo dropdown (`formatFoliarSelectionLine`).
 */
export function buildFoliarPrintCultivo(
  t: Translate,
  cropKey: string,
  benchmarks: FoliarPrintBenchmarks,
  lang: Lang,
): { label: string; line: string; block: string } {
  const label = t("foliar.form.crop").toLocaleUpperCase("en-US");
  const line = formatFoliarSelectionLine(t, cropKey, benchmarks, lang);
  return {
    label,
    line,
    block: `${label}\n${line}`,
  };
}
