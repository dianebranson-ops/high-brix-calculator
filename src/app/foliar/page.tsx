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

        <div className="mt-6">
          <FoliarAdvisor />
        </div>
      </main>
    </>
  );
}
