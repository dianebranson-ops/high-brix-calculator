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

type CropCategory = CropBrixEntry["category"];

/** Mobile / canonical reading order. */
const CATEGORY_ORDER: CropCategory[] = ["fruits", "vegetables", "grasses"];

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

function CategorySection({
  category,
  crops,
  insectNote,
  showSectionLegend,
  t,
}: {
  category: CropCategory;
  crops: CropBrixEntry[];
  insectNote: string;
  showSectionLegend: boolean;
  t: (key: string) => string;
}) {
  return (
    <section className="min-w-0 space-y-2">
      <div>
        <h2 className="display text-xl sm:text-2xl">
          {t(`brix.categories.${category}`)}
        </h2>
        {showSectionLegend && categoryHasImmunityThreshold(crops) && (
          <p className="mt-0.5 text-xs text-[var(--leaf-bright)] lg:hidden">
            {insectNote}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        {crops.map((crop, index) => (
          <CropCard key={crop.name} crop={crop} index={index} t={t} />
        ))}
      </div>
    </section>
  );
}

/**
 * md+: put Grasses under the shorter of Fruits / Vegetables (default Fruits
 * when tied or when the other side is empty).
 */
function grassesAnchor(
  fruitsCount: number,
  vegetablesCount: number,
): "fruits" | "vegetables" | null {
  if (fruitsCount === 0 && vegetablesCount === 0) return null;
  if (fruitsCount === 0) return "vegetables";
  if (vegetablesCount === 0) return "fruits";
  return fruitsCount <= vegetablesCount ? "fruits" : "vegetables";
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

  const byCategory = useMemo(() => {
    const map: Record<CropCategory, CropBrixEntry[]> = {
      fruits: [],
      vegetables: [],
      grasses: [],
    };
    for (const crop of crops) {
      map[crop.category].push(crop);
    }
    return map;
  }, [crops]);

  const mobileSections = useMemo(
    () =>
      CATEGORY_ORDER.filter((category) => byCategory[category].length > 0).map(
        (category) => ({
          category,
          crops: byCategory[category],
        }),
      ),
    [byCategory],
  );

  const desktopColumns = useMemo(() => {
    const fruits = byCategory.fruits;
    const vegetables = byCategory.vegetables;
    const grasses = byCategory.grasses;
    const anchor = grassesAnchor(fruits.length, vegetables.length);

    const left: CropCategory[] = [];
    const right: CropCategory[] = [];

    if (fruits.length > 0) left.push("fruits");
    if (vegetables.length > 0) right.push("vegetables");

    if (grasses.length > 0) {
      if (anchor === "fruits") left.push("grasses");
      else if (anchor === "vegetables") right.push("grasses");
      else left.push("grasses"); // search matched grasses only
    }

    // Drop empty side so filtered results never stretch a blank column.
    return [left, right]
      .map((cats) =>
        cats.map((category) => ({
          category,
          crops: byCategory[category],
        })),
      )
      .filter((col) => col.length > 0);
  }, [byCategory]);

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

          {/* Mobile: Fruits → Vegetables → Grasses */}
          <div className="space-y-4 md:hidden">
            {mobileSections.map((group) => (
              <CategorySection
                key={group.category}
                category={group.category}
                crops={group.crops}
                insectNote={insectNote}
                showSectionLegend
                t={t}
              />
            ))}
          </div>

          {/* md+: 2 cols — Grasses under shorter of Fruits/Vegetables */}
          <div
            className={`hidden gap-4 md:grid ${
              desktopColumns.length > 1 ? "md:grid-cols-2" : "md:grid-cols-1"
            }`}
          >
            {desktopColumns.map((column, colIndex) => (
              <div key={colIndex} className="min-w-0 space-y-6">
                {column.map((group) => (
                  <CategorySection
                    key={group.category}
                    category={group.category}
                    crops={group.crops}
                    insectNote={insectNote}
                    showSectionLegend
                    t={t}
                  />
                ))}
              </div>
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
