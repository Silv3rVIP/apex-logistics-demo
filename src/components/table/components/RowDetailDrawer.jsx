"use client";

import React, { useEffect, useState, useMemo } from "react";
import { X, Search, Copy, Check } from "lucide-react";
import { formatTableCellValue } from "@/lib/table-formatters";

/**
 * Univerzalni desni Slide-Over Drawer za pregled svih kolona jednog reda tabele
 * bez potrebe za horizontalnim skrolanjem kroz 30+ kolona.
 */
export function RowDetailDrawer({ row, columns = [], title = "Detalji zapisa", onClose }) {
  const [fieldFilter, setFieldFilter] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    if (!row) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [row, onClose]);

  const entries = useMemo(() => {
    if (!row) return [];
    const list = [];
    const seen = new Set();

    for (const col of columns) {
      const key = col.id || col.accessor || col.key;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const rawVal =
        typeof col.accessor === "function"
          ? col.accessor(row)
          : row[col.accessor] ?? row[col.id] ?? row[col.key];
      const formatted =
        rawVal !== undefined && rawVal !== null && rawVal !== ""
          ? formatTableCellValue(rawVal, col)
          : "—";
      list.push({
        key,
        label: col.label || col.header || key,
        value: typeof formatted === "string" || typeof formatted === "number" ? String(formatted) : String(rawVal ?? "—"),
      });
    }

    const q = fieldFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        String(item.label).toLowerCase().includes(q) ||
        String(item.value).toLowerCase().includes(q)
    );
  }, [row, columns, fieldFilter]);

  if (!row) return null;

  const handleCopy = async (key, val) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-[var(--surface-card)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col h-full animate-fadeIn">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{title}</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Prikazano {entries.length} polja
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori detalje"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pretraga polja */}
        <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              placeholder="Filtriraj polja ili vrijednosti..."
              className="w-full h-8 pl-8 pr-3 rounded-lg text-xs bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
        </div>

        {/* Lista polja */}
        <div className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-[var(--border-subtle)]">
          {entries.map((entry) => (
            <div key={entry.key} className="py-2 flex items-start justify-between gap-3 group">
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {entry.label}
                </div>
                <div className="kpi-num text-xs font-medium text-slate-900 dark:text-slate-100 mt-0.5 break-words">
                  {entry.value}
                </div>
              </div>
              {entry.value !== "—" && (
                <button
                  type="button"
                  onClick={() => handleCopy(entry.key, entry.value)}
                  aria-label={`Kopiraj ${entry.label}`}
                  title="Kopiraj vrijednost"
                  className="p-1.5 rounded text-slate-400 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:text-sky-600 dark:hover:text-sky-400 transition-opacity cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  {copiedKey === entry.key ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
