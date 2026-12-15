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
  const immuneAtGood = crop.good >= INSECT_IMMUNITY_BRIX;
  return (
    <article
      className="panel fade-up p-4"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="display text-xl">{localizeCropName(t, crop.name)}</h2>
        <span className="chip">{t(`brix.categories.${crop.category}`)}</span>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center text-sm">
        {(
          [
            ["brix.tiers.poor", crop.poor],
            ["brix.tiers.avgShort", crop.average],
            ["brix.tiers.good", crop.good],
            ["brix.tiers.excShort", crop.excellent],
          ] as const
        ).map(([labelKey, value]) => (
          <div key={labelKey}>
            <div className="text-[var(--ink-muted)]">{t(labelKey)}</div>
            <div
              className={`text-lg font-semibold ${
                value >= INSECT_IMMUNITY_BRIX ? "text-[var(--leaf-bright)]" : ""
              }`}
            >
              {value}
            </div>
          </div>
        ))}
      </div>
      {(immuneAtGood || crop.excellent >= INSECT_IMMUNITY_BRIX) && (
        <p className="mt-3 text-xs text-[var(--leaf-bright)]">
          {interpolate(t("brix.insectNote"), {
            threshold: String(INSECT_IMMUNITY_BRIX),
          })}
        </p>
      )}
    </article>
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
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.category} className="space-y-2">
              <h2 className="display text-2xl">
                {t(`brix.categories.${group.category}`)}
              </h2>
              {group.crops.map((crop, index) => (
                <CropCard key={crop.name} crop={crop} index={index} t={t} />
              ))}
            </section>
          ))}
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
