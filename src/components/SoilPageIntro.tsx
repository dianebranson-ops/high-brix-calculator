"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function SoilPageIntro() {
  const { t } = useLanguage();

  return (
    <>
      <p className="chip w-fit text-[var(--brand)] soil-print-hide">
        {t("soil.page.chip")}
      </p>
      <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl soil-print-hide">
        {t("soil.page.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-[var(--ink-muted)] soil-print-hide">
        {t("soil.page.subtitle")}
      </p>
    </>
  );
}
