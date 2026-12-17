"use client";

import React from "react";
import { SearchX, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Standardizovano prazno stanje (Empty State) za tabele
 */
export function EmptyTableState({
  icon: Icon = SearchX,
  title = "Nema pronađenih podataka",
  description = "Pokušajte prilagoditi kriterije pretrage ili poništiti aktivne filtere.",
  onResetFilters = null,
  resetLabel = "Poništi filtere",
  className = "",
}) {
  return (
    <div
      className={`py-12 sm:py-16 px-4 flex flex-col items-center justify-center text-center select-none ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-3 shadow-inner">
        <Icon className="w-6 h-6" />
      </div>

      <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight">
        {title}
      </h4>

      {description && (
        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          {description}
        </p>
      )}

      {onResetFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={onResetFilters}
          className="mt-3.5 h-7 text-xs font-semibold flex items-center gap-1.5 cursor-pointer text-cyan-600 dark:text-cyan-400 border-cyan-500/30 hover:bg-cyan-50 dark:hover:bg-cyan-950/30"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{resetLabel}</span>
        </Button>
      )}
    </div>
  );
}
