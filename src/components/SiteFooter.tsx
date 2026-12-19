"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { interpolate } from "@/lib/i18n/translations";

export function SiteFooter() {
  const { t } = useLanguage();
  const year = String(new Date().getFullYear());

  return (
    <footer className="site-footer mt-auto border-t border-[var(--line)] bg-white">
      <div className="mx-auto max-w-5xl px-4 py-5 text-sm text-[var(--ink-muted)]">
        <p>{interpolate(t("footer.copyright"), { year })}</p>
      </div>
    </footer>
  );
}
