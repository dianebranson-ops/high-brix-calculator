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
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(247,251,248,0.82)] backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-3 sm:gap-x-3 sm:px-4">
        <Link href="/" className="display shrink-0 text-lg leading-none text-[var(--brand)] sm:text-xl">
          High Brix Calc
        </Link>
        <div className="flex min-w-0 basis-full items-center justify-between gap-1 sm:basis-auto sm:justify-end sm:gap-2">
          <nav className="flex min-w-0 flex-wrap items-center gap-0.5 text-[0.7rem] sm:gap-1 sm:text-sm" aria-label="Primary">
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-full px-1.5 py-1.5 transition-colors sm:px-3 ${
                    active
                      ? "bg-[rgba(31,107,69,0.12)] text-[var(--brand)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>
          <div
            className="flex shrink-0 items-center gap-0.5 rounded-full border border-[var(--line)] bg-white/70 px-1 py-0.5 text-[0.65rem] font-semibold tracking-wide sm:text-xs"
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
                  className={`rounded-full px-1.5 py-0.5 uppercase transition-colors ${
                    lang === code
                      ? "bg-[rgba(31,107,69,0.14)] text-[var(--brand)]"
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
