import { SiteHeader } from "@/components/SiteHeader";
import { SoilBalancer } from "@/components/SoilBalancer";

export const metadata = {
  title: "Soil Balancing | High Brix Calc",
  description:
    "Morgan / LaMotte soil balancing with Reams targets, ERGS, ratios, and amendments.",
};

export default function SoilPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <p className="chip w-fit text-[var(--brand)] soil-print-hide">Soil balancing</p>
        <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl soil-print-hide">
          Balance the furrow
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--ink-muted)] soil-print-hide">
          Enter a lab report (Morgan or LaMotte) or a LaMotte DIY kit reading.
          The engine converts units, checks extraction, ERGS, Ca:Mg and P:K,
          then recommends calcitic lime or gypsum, soft rock phosphate, and
          potassium sulfate — never muriate.
        </p>
        <div className="mt-6">
          <SoilBalancer />
        </div>
      </main>
    </>
  );
}
