import { SiteHeader } from "@/components/SiteHeader";
import { SoilBalancer } from "@/components/SoilBalancer";
import { SoilPageIntro } from "@/components/SoilPageIntro";

export const metadata = {
  title: "Soil Balancing | High Brix Calc",
  description:
    "Morgan / LaMotte soil balancing with Reams targets, ERGS, ratios, and amendments.",
};

export default function SoilPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <SoilPageIntro />
        <div className="mt-6">
          <SoilBalancer />
        </div>
      </main>
    </>
  );
}
