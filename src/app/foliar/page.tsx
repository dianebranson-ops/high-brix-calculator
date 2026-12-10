import { SiteHeader } from "@/components/SiteHeader";
import { FoliarAdvisor } from "@/components/FoliarAdvisor";

export const metadata = {
  title: "Foliar & Brix Advisor | High Brix Calc",
  description:
    "RBTI foliar spray guidance from growth stage, sap Brix, and leaf/soil pH.",
};

export default function FoliarPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <p className="chip w-fit text-[var(--brand)]">Foliar &amp; Brix advisor</p>
        <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl">
          Feed the leaf
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--ink-muted)]">
          High Brix Calc helps you match growth-stage energy, classify sap °Brix
          against the Reams crop table, and stay inside RBTI foliar safety
          guardrails.
        </p>

        <details className="mt-6 group">
          <summary className="cursor-pointer list-none text-sm font-medium text-[var(--brand)] underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
            How to use Feed the Leaf
            <span className="ml-1 text-[var(--ink-muted)] no-underline group-open:hidden">
              ›
            </span>
            <span className="ml-1 hidden text-[var(--ink-muted)] no-underline group-open:inline">
              ˅
            </span>
          </summary>
          <div className="panel mt-3 space-y-4 p-4 text-sm sm:p-5">
            <div>
              <h3 className="font-semibold text-[var(--ink)]">What you need</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[var(--ink-muted)]">
                <li>
                  <strong className="text-[var(--ink)]">Crop</strong> — pick the
                  plant you are reading so °Brix can be scored against Reams
                  Poor / Average / Good / Excellent.
                </li>
                <li>
                  <strong className="text-[var(--ink)]">Sap °Brix</strong> — juice
                  a fresh leaf (or fruit when that is the crop) and read a
                  refractometer; enter that number.
                </li>
                <li>
                  <strong className="text-[var(--ink)]">Growth stage</strong> —
                  vegetative, transition / pre-bloom, or fruiting / grain-fill /
                  ripening.
                </li>
                <li>
                  <strong className="text-[var(--ink)]">
                    Leaf or soil pH condition
                  </strong>{" "}
                  — acidic, balanced, or alkaline, as a quick field check.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-[var(--ink)]">What you get</h3>
              <p className="mt-2 text-[var(--ink-muted)]">
                Stage-matched foliar focus inputs, what to avoid, a Brix tier
                (and insect-immunity note at ≥12 °Brix), plus water quality,
                timing, and salt-safety reminders.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[var(--ink)]">
                Not a soil-test substitute
              </h3>
              <p className="mt-2 text-[var(--ink-muted)]">
                This advisor guides leaf feeding from sap readings. For lime,
                gypsum, soft rock phosphate, and potash rates, use the Soil
                Balancing tool with Morgan or LaMotte results.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[var(--ink)]">
                Timing &amp; safety
              </h3>
              <p className="mt-2 text-[var(--ink-muted)]">
                Spray when stomata are open (early morning or late afternoon),
                never in midday heat above 85°F / 29°C, with soft or rain water —
                and never muriate of potash on foliage.
              </p>
            </div>
          </div>
        </details>

        <div className="mt-6">
          <FoliarAdvisor />
        </div>
      </main>
    </>
  );
}
