"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";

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

export function HomePageContent() {
  const { t } = useLanguage();

  return (
    <main>
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-16 sm:pb-20 sm:pt-24">
        <p className="fade-up chip w-fit text-[var(--brand)]">
          {t("home.chip")}
        </p>
        <h1 className="display fade-up-delay mt-6 max-w-3xl text-5xl leading-[1.05] text-[var(--ink)] sm:text-6xl">
          {t("home.title")}
        </h1>
        <p className="fade-up-delay-2 mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
          {t("home.subtitle")}
        </p>
        <div className="fade-up-delay-2 mt-10 flex max-w-lg flex-col gap-3 sm:max-w-none sm:flex-row sm:gap-4">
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
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:pb-28">
        <h2 className="display text-3xl sm:text-4xl">{t("home.toolsTitle")}</h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)]">
          {t("home.toolsSubtitle")}
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {TOOL_CARDS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="panel block p-6 transition-colors hover:border-[var(--brand)]"
            >
              <h3 className="display text-2xl text-[var(--brand)]">
                {t(item.titleKey)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                {t(item.bodyKey)}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
