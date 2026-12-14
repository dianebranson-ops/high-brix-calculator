"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function FoliarPageIntro() {
  const { t } = useLanguage();

  return (
    <>
      <p className="chip w-fit text-[var(--brand)] foliar-print-hide">
        {t("foliar.page.chip")}
      </p>
      <h1 className="display mt-3 text-4xl leading-tight sm:text-5xl foliar-print-hide">
        {t("foliar.page.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-[var(--ink-muted)] foliar-print-hide">
        {t("foliar.page.subtitle")}
      </p>
    </>
  );
}
