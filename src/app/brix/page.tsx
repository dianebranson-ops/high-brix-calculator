import { SiteHeader } from "@/components/SiteHeader";
import { BrixReference } from "@/components/BrixReference";

export const metadata = {
  title: "Crop Brix Reference | High Brix Calc",
  description:
    "Searchable Carey Reams °Brix benchmarks with insect immunity at 12° Brix.",
};

export default function BrixPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <p className="chip w-fit text-[var(--brand)]">Crop Brix reference</p>
        <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl">
          Refractometer targets
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--ink-muted)]">
          Full Carey Reams 58-crop Poor / Average / Good / Excellent sap
          readings. Flag anything at or above 12 °Brix as the insect immunity
          threshold.
        </p>
        <div className="mt-6">
          <BrixReference />
        </div>
      </main>
    </>
  );
}
