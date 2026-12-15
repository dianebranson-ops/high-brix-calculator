"use client";

import { useMemo, useState } from "react";
import {
  CROP_BRIX_TABLE,
  INSECT_IMMUNITY_BRIX,
  type CropBrixEntry,
} from "@/lib/soilCalculator";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { localizeCropName } from "@/lib/i18n/cropNames";
import { interpolate } from "@/lib/i18n/translations";

const CATEGORY_ORDER: Array<CropBrixEntry["category"]> = [
  "fruits",
  "vegetables",
  "grasses",
];

function CropCard({
  crop,
  index,
  t,
}: {
  crop: CropBrixEntry;
  index: number;
  t: (key: string) => string;
}) {
  return (
    <article
      className="panel fade-up px-3 py-2.5"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <h3 className="display text-base leading-tight">
        {localizeCropName(t, crop.name)}
      </h3>
      <div className="mt-1.5 grid grid-cols-4 gap-1 text-center text-xs">
        {(
          [
            ["brix.tiers.poor", crop.poor],
            ["brix.tiers.avgShort", crop.average],
            ["brix.tiers.good", crop.good],
            ["brix.tiers.excShort", crop.excellent],
          ] as const
        ).map(([labelKey, value]) => (
          <div key={labelKey} className="min-w-0">
            <div className="truncate text-[0.65rem] leading-tight text-[var(--ink-muted)]">
              {t(labelKey)}
            </div>
            <div
              className={`text-base font-semibold leading-tight ${
                value >= INSECT_IMMUNITY_BRIX ? "text-[var(--leaf-bright)]" : ""
              }`}
            >
              {value}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function categoryHasImmunityThreshold(crops: CropBrixEntry[]): boolean {
  return crops.some(
    (crop) =>
      crop.good >= INSECT_IMMUNITY_BRIX ||
      crop.excellent >= INSECT_IMMUNITY_BRIX,
  );
}

export function BrixReference() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");

  const crops = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [...CROP_BRIX_TABLE];
    }
    return CROP_BRIX_TABLE.filter((crop) => {
      const displayName = localizeCropName(t, crop.name).toLowerCase();
      const categoryLabel = t(`brix.categories.${crop.category}`).toLowerCase();
      return (
        crop.name.toLowerCase().includes(q) ||
        displayName.includes(q) ||
        crop.category.toLowerCase().includes(q) ||
        categoryLabel.includes(q)
      );
    });
  }, [query, t]);

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      crops: crops.filter((c) => c.category === category),
    })).filter((g) => g.crops.length > 0);
  }, [crops]);

  const showImmunityLegend = categoryHasImmunityThreshold(crops);
  const insectNote = interpolate(t("brix.insectNote"), {
    threshold: String(INSECT_IMMUNITY_BRIX),
  });

  return (
    <div className="space-y-4">
      <div className="panel p-4 sm:p-5">
        <label>
          <span className="label">{t("brix.searchLabel")}</span>
          <input
            className="field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("brix.searchPlaceholder")}
            autoComplete="off"
          />
        </label>
        <p className="mt-3 text-sm text-[var(--ink-muted)]">
          {(() => {
            const text = interpolate(t("brix.intro"), {
              threshold: String(INSECT_IMMUNITY_BRIX),
            });
            const token = `${INSECT_IMMUNITY_BRIX} °Brix`;
            const at = text.indexOf(token);
            if (at < 0) {
              return text;
            }
            return (
              <>
                {text.slice(0, at)}
                <strong className="text-[var(--brand)]">{token}</strong>
                {text.slice(at + token.length)}
              </>
            );
          })()}
        </p>
      </div>

      {crops.length === 0 ? (
        <p className="text-sm text-[var(--ink-muted)]">{t("brix.noMatch")}</p>
      ) : (
        <div className="space-y-3">
          {showImmunityLegend && (
            <p className="hidden text-xs text-[var(--leaf-bright)] lg:block">
              {insectNote}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {grouped.map((group) => (
              <section key={group.category} className="min-w-0 space-y-2">
                <div>
                  <h2 className="display text-xl sm:text-2xl">
                    {t(`brix.categories.${group.category}`)}
                  </h2>
                  {categoryHasImmunityThreshold(group.crops) && (
                    <p className="mt-0.5 text-xs text-[var(--leaf-bright)] lg:hidden">
                      {insectNote}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  {group.crops.map((crop, index) => (
                    <CropCard key={crop.name} crop={crop} index={index} t={t} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
      <p className="text-xs text-[var(--ink-muted)]">
        {interpolate(t("brix.showing"), {
          shown: String(crops.length),
          total: String(CROP_BRIX_TABLE.length),
        })}
      </p>
    </div>
  );
}
