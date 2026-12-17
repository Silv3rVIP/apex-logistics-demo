"use client";

import React from "react";
import { Layers, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const COLOR_VARIANTS = {
  blue: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30",
  purple: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30",
  indigo: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  cyan: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

/**
 * Universal dismissible active filter badges bar
 * @param {Array<{ id: string, label: string, value: string, onRemove: () => void, color?: string, maxW?: string }>} filters
 * @param {() => void} [onClearAll]
 * @param {string} [className]
 */
export function ActiveFiltersBar({
  filters = [],
  onClearAll = null,
  className = "",
}) {
  const activeList = filters.filter((f) => Boolean(f && f.value));
  if (activeList.length === 0) return null;

  return (
    <div
      className={`flex items-center gap-1.5 p-1 px-2 rounded-lg bg-slate-200/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex-nowrap overflow-x-auto text-xs shrink-0 scrollbar-none animate-fadeIn ${className}`}
    >
      <span className="text-slate-500 font-medium flex items-center gap-1 text-[11px] shrink-0 select-none">
        <Layers className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
        Aktivno:
      </span>

      {activeList.map((f, idx) => {
        const colorClass = COLOR_VARIANTS[f.color] || COLOR_VARIANTS.blue;
        const maxWClass = f.maxW || "max-w-[180px] sm:max-w-[240px]";
        const fullTitle = `${f.label ? `${f.label}: ` : ""}${f.value}`;

        return (
          <div
            key={f.id || `filter_${idx}`}
            className={`inline-flex items-center h-5 rounded-full border pl-2 pr-1 text-[10px] font-semibold shrink-0 select-none ${colorClass} ${maxWClass}`}
            title={fullTitle}
          >
            <span className="truncate overflow-hidden text-ellipsis whitespace-nowrap min-w-0 flex-1">
              {f.label ? <strong className="font-bold mr-0.5">{f.label}:</strong> : null}
              {f.value}
            </span>
            {f.onRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  f.onRemove();
                }}
                className="hover:bg-slate-500/25 rounded-full p-0.5 ml-1 transition-colors cursor-pointer shrink-0 flex items-center justify-center opacity-70 hover:opacity-100"
                title={`Ukloni filter: ${fullTitle}`}
              >
                <X className="w-2.5 h-2.5 shrink-0" />
              </button>
            )}
          </div>
        );
      })}

      {onClearAll && activeList.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-[10px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline px-1 shrink-0 cursor-pointer ml-auto"
        >
          Poništi sve
        </button>
      )}
    </div>
  );
}
