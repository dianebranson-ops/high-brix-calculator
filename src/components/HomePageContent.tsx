"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { TIER_PLANS } from "@/lib/stripe";

const TOOL_CARDS = [
  {
    href: "/soil",
    titleKey: "home.soilTitle",
    bodyKey: "home.soilBody",
  },
  {
    href: "/brix",
    titleKey: "home.brixTitle",
    bodyKey: "home.brixBody",
  },
  {
    href: "/foliar",
    titleKey: "home.foliarTitle",
    bodyKey: "home.foliarBody",
  },
] as const;

const PLAN_COPY = {
  free: {
    nameKey: "home.planFree",
    featureKeys: [
      "home.freeFeatureSoil",
      "home.freeFeatureBrix",
      "home.freeFeatureFoliar",
    ],
  },
  grower_pro: {
    nameKey: "home.planGrowerPro",
    featureKeys: [
      "home.growerFeatureSaved",
      "home.growerFeaturePurity",
      "home.growerFeatureExport",
    ],
  },
  consultant: {
    nameKey: "home.planConsultant",
    featureKeys: [
      "home.consultantFeatureClients",
      "home.consultantFeatureReports",
      "home.consultantFeaturePresets",
    ],
  },
} as const;

export function HomePageContent() {
  const { t } = useLanguage();

  return (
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
            {t("home.chip")}
          </p>
          <h1 className="display fade-up-delay mt-4 max-w-3xl text-5xl leading-[0.95] text-[var(--ink)] sm:text-7xl">
            {t("home.title")}
          </h1>
          <p className="fade-up-delay-2 mt-4 max-w-xl text-base text-[var(--ink-muted)] sm:text-lg">
            {t("home.subtitle")}
          </p>
          <div className="fade-up-delay-2 mt-8 flex max-w-lg flex-col gap-3 sm:max-w-none sm:flex-row sm:gap-4">
            <Link href="/soil" className="btn btn-primary w-full sm:w-auto sm:min-w-[10.5rem]">
              {t("home.ctaSoil")}
            </Link>
            <Link href="/brix" className="btn btn-primary w-full sm:w-auto sm:min-w-[10.5rem]">
              {t("home.ctaBrix")}
            </Link>
            <Link href="/foliar" className="btn btn-primary w-full sm:w-auto sm:min-w-[10.5rem]">
              {t("home.ctaFoliar")}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <h2 className="display text-2xl sm:text-3xl">{t("home.toolsTitle")}</h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">
          {t("home.toolsSubtitle")}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {TOOL_CARDS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="panel block p-4 transition-transform hover:-translate-y-0.5"
            >
              <h3 className="display text-xl text-[var(--brand)]">
                {t(item.titleKey)}
              </h3>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">
                {t(item.bodyKey)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20">
        <h2 className="display text-2xl">{t("home.plansTitle")}</h2>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">
          {t("home.plansSubtitle")}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {TIER_PLANS.map((plan) => {
            const copy = PLAN_COPY[plan.id];
            return (
              <div key={plan.id} className="panel p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="display text-xl">{t(copy.nameKey)}</h3>
                  <span className="text-[var(--brand)]">{plan.priceLabel}</span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-[var(--ink-muted)]">
                  {copy.featureKeys.map((key) => (
                    <li key={key}>· {t(key)}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
