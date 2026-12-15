"use client";

import { useEffect, useMemo, useState } from "react";
import { CROP_BRIX_TABLE } from "@/lib/soilCalculator";
import { GENERAL_CROP_CATEGORIES } from "@/lib/foliarProgram";
import {
  type LineQuality,
  parseBrixGraderInput,
} from "@/lib/brixGrader";
import {
  addBrixHistoryEntry,
  BRIX_HISTORY_TAGS,
  clearBrixHistory,
  deleteBrixHistoryEntry,
  downloadTextFile,
  formatBrixHistoryCsv,
  formatBrixHistoryJson,
  historyEntryTier,
  readBrixHistory,
  sameCropDelta,
  type BrixHistoryEntry,
  type BrixHistoryTag,
  writeBrixHistory,
} from "@/lib/brixHistory";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  formatCategoryOptionLabel,
  formatCropOptionLabel,
  localizeCropCategoryLabel,
  localizeCropName,
} from "@/lib/i18n/cropNames";
import { interpolate } from "@/lib/i18n/translations";

export interface BrixHistoryLogProps {
  /** Current grader cropKey for Quick Add prefills. */
  graderCropKey: string;
  /** Raw grader Brix field (comma-safe). */
  graderBrixRaw: string;
  graderLineQuality: LineQuality;
}

function localizeHistoryCrop(
  t: (key: string) => string,
  cropKey: string,
): string {
  if (cropKey.startsWith("category:")) {
    return localizeCropCategoryLabel(t, cropKey.slice("category:".length));
  }
  return localizeCropName(t, cropKey);
}

function formatDeltaLabel(
  t: (key: string) => string,
  from: number,
  to: number,
  delta: number,
): string {
  const sign = delta > 0 ? "+" : "";
  return interpolate(t("brix.history.delta"), {
    from: String(from),
    to: String(to),
    delta: `${sign}${delta}`,
  });
}

function formatTimestamp(ts: string, lang: string): string {
  const d = new Date(ts);
  if (!Number.isFinite(d.getTime())) return ts;
  try {
    return new Intl.DateTimeFormat(lang === "es" ? "es" : "en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

function lineQualityLabelKey(q: LineQuality): string {
  switch (q) {
    case "sharp":
      return "brix.lineQuality.optionSharp";
    case "fuzzy":
      return "brix.lineQuality.optionFuzzy";
    default:
      return "brix.lineQuality.optionUnsure";
  }
}

export function BrixHistoryLog({
  graderCropKey,
  graderBrixRaw,
  graderLineQuality,
}: BrixHistoryLogProps) {
  const { t, lang } = useLanguage();
  const [hydrated, setHydrated] = useState(false);
  const [entries, setEntries] = useState<BrixHistoryEntry[]>([]);

  const [cropKey, setCropKey] = useState(graderCropKey);
  const [brixRaw, setBrixRaw] = useState(graderBrixRaw);
  const [lineQuality, setLineQuality] =
    useState<LineQuality>(graderLineQuality);
  const [tag, setTag] = useState<BrixHistoryTag>("baseline");
  const [timeOfDay, setTimeOfDay] = useState("");
  const [leafPosition, setLeafPosition] = useState("");
  const [notes, setNotes] = useState("");

  // Hydration-safe: localStorage only in useEffect.
  useEffect(() => {
    const loaded = readBrixHistory();
    setEntries(loaded);
    setHydrated(true);
  }, []);

  // Prefill Quick Add from grader when grader values change and are valid.
  useEffect(() => {
    setCropKey(graderCropKey);
    setLineQuality(graderLineQuality);
    const parsed = parseBrixGraderInput(graderBrixRaw);
    if (parsed.state === "valid" && parsed.value !== undefined) {
      setBrixRaw(graderBrixRaw);
    }
  }, [graderCropKey, graderBrixRaw, graderLineQuality]);

  const parsedBrix = useMemo(
    () => parseBrixGraderInput(brixRaw),
    [brixRaw],
  );

  const canSave =
    hydrated &&
    parsedBrix.state === "valid" &&
    parsedBrix.value !== undefined &&
    Boolean(cropKey.trim());

  function persist(next: BrixHistoryEntry[]) {
    setEntries(next);
    writeBrixHistory(next);
  }

  function handleSave() {
    if (!canSave || parsedBrix.value === undefined) return;
    const meta = {
      ...(timeOfDay.trim() ? { timeOfDay: timeOfDay.trim() } : {}),
      ...(leafPosition.trim() ? { leafPosition: leafPosition.trim() } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };
    const next = addBrixHistoryEntry(entries, {
      cropKey,
      brix: parsedBrix.value,
      tag,
      lineQuality,
      meta: Object.keys(meta).length > 0 ? meta : undefined,
    });
    setEntries(next);
    setNotes("");
  }

  function handleDelete(id: string) {
    persist(deleteBrixHistoryEntry(entries, id));
  }

  function handleClearAll() {
    if (!window.confirm(t("brix.history.clearConfirm"))) return;
    clearBrixHistory();
    setEntries([]);
  }

  function handleExportJson() {
    downloadTextFile(
      "brix-history.json",
      formatBrixHistoryJson(entries),
      "application/json",
    );
  }

  function handleExportCsv() {
    downloadTextFile(
      "brix-history.csv",
      formatBrixHistoryCsv(entries),
      "text/csv",
    );
  }

  const countLabel =
    hydrated && entries.length > 0 ? ` (${entries.length})` : "";

  return (
    <details
      className="panel p-4 sm:p-5"
      data-testid="brix-history-log"
    >
      <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        <span data-testid="brix-history-title">
          {t("brix.history.title")}
          {countLabel}
        </span>
      </summary>

      <div className="mt-3 space-y-4">
        <p
          className="text-xs text-[var(--ink-muted)]"
          data-testid="brix-history-badge"
        >
          {t("brix.history.localBadge")}
        </p>

        <fieldset className="space-y-3 rounded-xl border border-[var(--line)] bg-[rgba(255,255,255,0.45)] p-3">
          <legend className="px-1 text-sm font-semibold text-[var(--ink)]">
            {t("brix.history.quickAdd")}
          </legend>

          <label>
            <span className="label">{t("brix.history.crop")}</span>
            <select
              className="field"
              value={cropKey}
              onChange={(e) => setCropKey(e.target.value)}
              data-testid="brix-history-crop"
            >
              <optgroup label={t("brix.grader.cropCategoryGroup")}>
                {GENERAL_CROP_CATEGORIES.map((category) => (
                  <option
                    key={category.id}
                    value={`category:${category.id}`}
                  >
                    {formatCategoryOptionLabel(
                      t,
                      category.id,
                      category.benchmarks,
                    )}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t("brix.grader.cropTableGroup")}>
                {CROP_BRIX_TABLE.map((c) => (
                  <option key={c.name} value={c.name}>
                    {formatCropOptionLabel(t, c.name, c)}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label>
            <span className="label">{t("brix.history.brix")}</span>
            <input
              className="field"
              inputMode="decimal"
              value={brixRaw}
              onChange={(e) => setBrixRaw(e.target.value)}
              autoComplete="off"
              aria-invalid={
                parsedBrix.state === "invalid" ? true : undefined
              }
              data-testid="brix-history-brix"
            />
            <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">
              {t("brix.history.brixHint")}
            </span>
          </label>

          {parsedBrix.state === "invalid" && (
            <p
              className="text-sm font-medium text-[#8b2e1f]"
              role="alert"
              data-testid="brix-history-brix-error"
            >
              {t("brix.history.invalidBrix")}
            </p>
          )}

          <label>
            <span className="label">{t("brix.history.lineQuality")}</span>
            <select
              className="field"
              value={lineQuality}
              onChange={(e) =>
                setLineQuality(e.target.value as LineQuality)
              }
              data-testid="brix-history-line-quality"
            >
              <option value="unsure">
                {t("brix.lineQuality.optionUnsure")}
              </option>
              <option value="sharp">
                {t("brix.lineQuality.optionSharp")}
              </option>
              <option value="fuzzy">
                {t("brix.lineQuality.optionFuzzy")}
              </option>
            </select>
          </label>

          <label>
            <span className="label">{t("brix.history.tag")}</span>
            <select
              className="field"
              value={tag}
              onChange={(e) => setTag(e.target.value as BrixHistoryTag)}
              data-testid="brix-history-tag"
            >
              {BRIX_HISTORY_TAGS.map((tagId) => (
                <option key={tagId} value={tagId}>
                  {t(`brix.history.tags.${tagId}`)}
                </option>
              ))}
            </select>
          </label>

          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {t("brix.history.optionalMeta")}
          </p>

          <label>
            <span className="label">{t("brix.history.meta.timeOfDay")}</span>
            <input
              className="field"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              autoComplete="off"
              data-testid="brix-history-time-of-day"
            />
          </label>

          <label>
            <span className="label">
              {t("brix.history.meta.leafPosition")}
            </span>
            <input
              className="field"
              value={leafPosition}
              onChange={(e) => setLeafPosition(e.target.value)}
              autoComplete="off"
              data-testid="brix-history-leaf-position"
            />
          </label>

          <label>
            <span className="label">{t("brix.history.meta.notes")}</span>
            <textarea
              className="field min-h-[4.5rem]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-testid="brix-history-notes"
            />
          </label>

          <button
            type="button"
            className="btn btn-primary w-full sm:w-auto"
            disabled={!canSave}
            onClick={handleSave}
            data-testid="brix-history-save"
          >
            {t("brix.history.save")}
          </button>
        </fieldset>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-ghost text-sm"
            onClick={handleExportJson}
            disabled={!hydrated || entries.length === 0}
            data-testid="brix-history-export-json"
          >
            {t("brix.history.exportJson")}
          </button>
          <button
            type="button"
            className="btn btn-ghost text-sm"
            onClick={handleExportCsv}
            disabled={!hydrated || entries.length === 0}
            data-testid="brix-history-export-csv"
          >
            {t("brix.history.exportCsv")}
          </button>
          <button
            type="button"
            className="btn btn-ghost text-sm"
            onClick={handleClearAll}
            disabled={!hydrated || entries.length === 0}
            data-testid="brix-history-clear-all"
          >
            {t("brix.history.clearAll")}
          </button>
        </div>

        {!hydrated ? null : entries.length === 0 ? (
          <p
            className="text-sm text-[var(--ink-muted)]"
            data-testid="brix-history-empty"
          >
            {t("brix.history.empty")}
          </p>
        ) : (
          <ul
            className="max-h-80 space-y-3 overflow-y-auto pr-1"
            data-testid="brix-history-list"
          >
            {entries.map((entry, index) => {
              const delta = sameCropDelta(entries, index);
              const tier = historyEntryTier(entry);
              return (
                <li
                  key={entry.id}
                  className="rounded-xl border border-[var(--line)] bg-[rgba(255,255,255,0.55)] p-3 text-sm"
                  data-testid="brix-history-row"
                  data-entry-id={entry.id}
                  data-tag={entry.tag}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="font-semibold text-[var(--ink)]">
                        {localizeHistoryCrop(t, entry.cropKey)} ·{" "}
                        <span className="tabular-nums">{entry.brix} °Bx</span>
                        {tier ? (
                          <span className="ml-2 text-xs font-medium text-[var(--ink-muted)]">
                            {t(`brix.tiers.${tier}`)}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {formatTimestamp(entry.ts, lang)}
                      </p>
                      <p className="text-xs text-[var(--ink)]">
                        {t(`brix.history.tags.${entry.tag}`)}
                        {entry.lineQuality ? (
                          <>
                            {" · "}
                            {t(lineQualityLabelKey(entry.lineQuality))}
                          </>
                        ) : null}
                      </p>
                      {entry.meta?.timeOfDay ||
                      entry.meta?.leafPosition ||
                      entry.meta?.notes ? (
                        <p className="text-xs text-[var(--ink-muted)]">
                          {[
                            entry.meta.timeOfDay,
                            entry.meta.leafPosition,
                            entry.meta.notes,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : null}
                      {delta ? (
                        <p
                          className="text-xs font-medium text-[var(--ink)]"
                          data-testid="brix-history-delta"
                        >
                          {formatDeltaLabel(
                            t,
                            delta.from,
                            delta.to,
                            delta.delta,
                          )}
                        </p>
                      ) : null}
                      {entry.tag === "pre_foliar" ? (
                        <p
                          className="text-xs font-semibold text-[var(--brand)]"
                          data-testid="brix-history-reminder"
                        >
                          {t("brix.history.reminder")}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost text-xs"
                      onClick={() => handleDelete(entry.id)}
                      data-testid="brix-history-delete"
                    >
                      {t("brix.history.delete")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </details>
  );
}
