import { SiteHeader } from "@/components/SiteHeader";
import { FoliarAdvisor } from "@/components/FoliarAdvisor";
import { FoliarPageIntro } from "@/components/FoliarPageIntro";

export const metadata = {
  title: "Foliar & Drench Program | High Brix Calc",
  description:
    "RBTI foliar spray and root drench program from crop Brix, growth stage, soil state, and Ready-made or DIY inputs.",
};

export default function FoliarPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <FoliarPageIntro />

        <div className="mt-6">
          <FoliarAdvisor />
        </div>
      </main>
    </>
  );
}
