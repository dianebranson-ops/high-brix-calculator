"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/soil", label: "Soil" },
  { href: "/brix", label: "Brix" },
  { href: "/foliar", label: "Foliar & Drench" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(247,251,248,0.82)] backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4">
        <Link href="/" className="display shrink-0 text-lg leading-none text-[var(--brand)] sm:text-xl">
          High Brix Calc
        </Link>
        <nav className="flex min-w-0 items-center gap-0.5 text-xs sm:gap-1 sm:text-sm" aria-label="Primary">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-2 py-1.5 transition-colors sm:px-3 ${
                  active
                    ? "bg-[rgba(31,107,69,0.12)] text-[var(--brand)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
