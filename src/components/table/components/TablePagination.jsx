"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Standardizovana komponenta za paginaciju tabela
 */
export function TablePagination({
  currentPage = 1,
  pageSize = 25,
  totalItems = 0,
  pageSizeOptions = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
  className = "",
  showPageSizeSelector = true,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  return (
    <nav
      role="navigation"
      aria-label="Paginacija tabele"
      className={`flex flex-wrap items-center justify-between gap-3 px-3 py-2 bg-slate-50/80 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 select-none ${className}`}
    >
      {/* Lijeva strana: Informacija o broju stavki i odabir veličine stranice */}
      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          Prikazano <strong className="text-slate-900 dark:text-white font-bold">{startItem}</strong> -{" "}
          <strong className="text-slate-900 dark:text-white font-bold">{endItem}</strong> od{" "}
          <strong className="text-slate-900 dark:text-white font-bold">{totalItems.toLocaleString("bs-BA")}</strong> stavki
        </span>

        {showPageSizeSelector && onPageSizeChange && (
          <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-700">
            <span className="text-[11px]">Po stranici:</span>
            <select
              value={pageSize}
              aria-label="Odabir broja stavki po stranici"
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                if (onPageChange) onPageChange(1);
              }}
              className="h-6 px-1.5 text-[11px] font-mono font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Desna strana: Dugmad za navigaciju kroz stranice */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] font-mono mr-2 hidden sm:inline">
          Stranica <strong>{safePage}</strong> od <strong>{totalPages}</strong>
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange && onPageChange(1)}
          disabled={safePage <= 1}
          aria-label="Idi na prvu stranicu"
          className="h-7 w-7 p-0 rounded-md cursor-pointer border-slate-200 dark:border-slate-700"
          title="Prva stranica"
        >
          <ChevronsLeft className="w-3.5 h-3.5" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange && onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Idi na prethodnu stranicu"
          className="h-7 w-7 p-0 rounded-md cursor-pointer border-slate-200 dark:border-slate-700"
          title="Prethodna stranica"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </Button>

        {/* Trenutna stranica indikator */}
        <span
          aria-current="page"
          aria-label={`Trenutna stranica ${safePage}`}
          className="px-2 py-0.5 text-xs font-mono font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-sm"
        >
          {safePage}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange && onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Idi na narednu stranicu"
          className="h-7 w-7 p-0 rounded-md cursor-pointer border-slate-200 dark:border-slate-700"
          title="Naredna stranica"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange && onPageChange(totalPages)}
          disabled={safePage >= totalPages}
          aria-label="Idi na zadnju stranicu"
          className="h-7 w-7 p-0 rounded-md cursor-pointer border-slate-200 dark:border-slate-700"
          title="Zadnja stranica"
        >
          <ChevronsRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </nav>
  );
}
