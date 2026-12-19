"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage, type Lang } from "@/lib/i18n/LanguageContext";

const NAV = [
  { href: "/", key: "nav.home" },
  { href: "/soil", key: "nav.soil" },
  { href: "/brix", key: "nav.brix" },
  { href: "/foliar", key: "nav.foliar" },
] as const;

const LANGS: Lang[] = ["en", "es"];

export function SiteHeader() {
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:py-5">
        <Link href="/" className="display shrink-0 text-2xl leading-none text-[var(--ink)]">
          High Brix Calc
        </Link>
        <div className="flex min-w-0 basis-full items-center justify-between gap-3 sm:basis-auto sm:justify-end">
          <nav className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-label="Primary">
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const label =
                item.href === "/" && !active ? t("nav.backHome") : t(item.key);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap transition-colors ${
                    active
                      ? "font-bold text-[var(--brand)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--brand)]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div
            className="flex shrink-0 items-center gap-0.5 rounded-[4px] border border-[var(--line)] bg-white px-1 py-0.5 text-xs font-bold tracking-wide"
            role="group"
            aria-label="Language"
          >
            {LANGS.map((code, index) => (
              <span key={code} className="flex items-center">
                {index > 0 ? (
                  <span className="px-0.5 text-[var(--ink-muted)]" aria-hidden>
                    |
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`rounded-[4px] px-1.5 py-0.5 uppercase transition-colors ${
                    lang === code
                      ? "text-[var(--brand)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {code}
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
