import {
  getBrixTier,
  resolveCropBenchmarks,
  type BrixBenchmarks,
  type FoliarBrixTier,
} from "@/lib/foliarProgram";
import {
  getPestPressureStatus,
  type PestPressureStatus,
} from "@/lib/brixPestPressure";
import { parseDecimalInput } from "@/lib/parseDecimal";

export type LineQuality = "unsure" | "sharp" | "fuzzy";

export type BrixGraderInputState = "empty" | "invalid" | "valid";

export interface BrixGraderViewModel {
  inputState: BrixGraderInputState;
  /** Present when inputState === "invalid". */
  errorKey?: "brix.grader.invalid";
  value?: number;
  tier?: FoliarBrixTier;
  pestStatus?: PestPressureStatus;
  benchmarks?: BrixBenchmarks;
  /** Results (badge / progress / pest) visible only for valid input. */
  showResults: boolean;
  /** Phase B: handoff CTA enabled whenever results are shown. */
  handoffEnabled: boolean;
  lineQuality: LineQuality;
}

const BRIX_MIN = 0;
const BRIX_MAX = 40;

/**
 * Parse grader Brix field. Blank stays empty (never 0).
 * Invalid: NaN / unparseable / out of 0–40 °Bx range.
 */
export function parseBrixGraderInput(raw: string): {
  state: BrixGraderInputState;
  value?: number;
} {
  if (raw.trim() === "") {
    return { state: "empty" };
  }
  const n = parseDecimalInput(raw);
  if (n === null || n < BRIX_MIN || n > BRIX_MAX) {
    return { state: "invalid" };
  }
  return { state: "valid", value: n };
}

export function evaluateBrixGrader(input: {
  cropKey: string;
  brixRaw: string;
  lineQuality?: LineQuality;
}): BrixGraderViewModel {
  const lineQuality = input.lineQuality ?? "unsure";
  const parsed = parseBrixGraderInput(input.brixRaw);

  if (parsed.state === "empty") {
    return {
      inputState: "empty",
      showResults: false,
      handoffEnabled: false,
      lineQuality,
    };
  }

  if (parsed.state === "invalid" || parsed.value === undefined) {
    return {
      inputState: "invalid",
      errorKey: "brix.grader.invalid",
      showResults: false,
      handoffEnabled: false,
      lineQuality,
    };
  }

  const benchmarks = resolveCropBenchmarks(input.cropKey)?.benchmarks;
  const tier = getBrixTier(input.cropKey, parsed.value);
  if (!benchmarks || tier === null) {
    return {
      inputState: "invalid",
      errorKey: "brix.grader.invalid",
      showResults: false,
      handoffEnabled: false,
      lineQuality,
    };
  }

  return {
    inputState: "valid",
    value: parsed.value,
    tier,
    pestStatus: getPestPressureStatus(parsed.value, benchmarks.good),
    benchmarks,
    showResults: true,
    handoffEnabled: true,
    lineQuality,
  };
}

export { getBrixTier, BRIX_MIN, BRIX_MAX };
