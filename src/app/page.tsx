import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { TIER_PLANS } from "@/lib/stripe";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="drift pointer-events-none absolute -right-16 top-8 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(90,168,118,0.38),transparent_70%)] pulse-soft sm:h-80 sm:w-80"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,transparent,rgba(231,241,234,0.85))]"
          />
          <div className="relative mx-auto flex min-h-[78dvh] max-w-5xl flex-col justify-end px-4 pb-14 pt-16 sm:min-h-[72dvh] sm:justify-center sm:pb-20 sm:pt-20">
            <p className="fade-up chip w-fit border-[rgba(31,107,69,0.28)] text-[var(--brand)]">
              Reams / Morgan Method
            </p>
            <h1 className="display fade-up-delay mt-4 max-w-3xl text-5xl leading-[0.95] text-[var(--ink)] sm:text-7xl">
              High Brix Calc
            </h1>
            <p className="fade-up-delay-2 mt-4 max-w-xl text-base text-[var(--ink-muted)] sm:text-lg">
              Biological &amp; High-Brix Soil Balancing Calculator (Reams /
              Morgan Method) — turn Morgan or LaMotte results into amendment
              guidance, crop °Brix targets, and foliar advice.
            </p>
            <div className="fade-up-delay-2 mt-8 flex max-w-md flex-col gap-3">
              <Link href="/soil" className="btn btn-primary w-full sm:w-auto">
                Balance soil
              </Link>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <Link
                  href="/brix"
                  className="text-center text-sm font-medium text-[var(--ink-muted)] underline-offset-4 transition-colors hover:text-[var(--brand)] hover:underline sm:text-left"
                >
                  Crop Brix
                </Link>
                <Link
                  href="/foliar"
                  className="text-center text-sm font-medium text-[var(--ink-muted)] underline-offset-4 transition-colors hover:text-[var(--brand)] hover:underline sm:text-left"
                >
                  Feed the leaf
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-16">
          <h2 className="display text-2xl sm:text-3xl">Three field tools</h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">
            Works on your phone and computer. One calculator for soil balancing,
            crop °Brix targets, and foliar advice.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                href: "/soil",
                title: "Soil balancing",
                body: "Enter Morgan or LaMotte results for ratios, ERGS, and amendment rates.",
              },
              {
                href: "/brix",
                title: "Crop Brix",
                body: "Search Poor / Avg / Good / Excellent °Brix targets, with insect immunity at 12°.",
              },
              {
                href: "/foliar",
                title: "Foliar advisor",
                body: "Match growth stage, sap Brix, and soil condition for leaf-feeding guidance and safety tips.",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="panel block p-4 transition-transform hover:-translate-y-0.5"
              >
                <h3 className="display text-xl text-[var(--brand)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">
                  {item.body}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-20">
          <h2 className="display text-2xl">Plans (coming soon)</h2>
          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Saved fields and consultant tools are on the way. The calculator is
            open to use now.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {TIER_PLANS.map((plan) => (
              <div key={plan.id} className="panel p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="display text-xl">{plan.name}</h3>
                  <span className="text-[var(--brand)]">{plan.priceLabel}</span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-[var(--ink-muted)]">
                  {plan.features.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
