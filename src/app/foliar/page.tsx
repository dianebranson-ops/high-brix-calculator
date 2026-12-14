import { SiteHeader } from "@/components/SiteHeader";
import { FoliarAdvisor } from "@/components/FoliarAdvisor";

export const metadata = {
  title: "Foliar & Drench Program | High Brix Calc",
  description:
    "RBTI foliar spray and root drench program from crop Brix, growth stage, soil state, and Ready-made or DIY inputs.",
};

export default function FoliarPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <p className="chip w-fit text-[var(--brand)] foliar-print-hide">
          Foliar &amp; Drench Program
        </p>
        <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl foliar-print-hide">
          Foliar &amp; Drench Program
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--ink-muted)] foliar-print-hide">
          Match sap °Brix to the Reams crop table or a general crop category,
          then follow a maintenance root drench or a corrective foliar or drench
          mix with RBTI safety guardrails. Uses standard ready-made or homemade DIY inputs — no proprietary brands.
        </p>

        <div className="mt-6">
          <FoliarAdvisor />
        </div>
      </main>
    </>
  );
}
