import { SiteHeader } from "@/components/SiteHeader";
import { BrixPageIntro } from "@/components/BrixPageIntro";
import { BrixGrader } from "@/components/BrixGrader";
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
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <BrixPageIntro />
        <div className="mt-6">
          <BrixGrader />
        </div>
        <div className="mt-8">
          <BrixReference />
        </div>
      </main>
    </>
  );
}
