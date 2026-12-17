"use client";

import React from "react";
import { TableActions } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Layers, Users, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

export function WmsToolbar({
  source,
  setSource,
  activeTab,
  setActiveTab,
  selectedWarehouse,
  setSelectedWarehouse,
  searchQuery,
  setSearchQuery,
  hasActiveFilters,
  onResetFilters,
  loading = false,
  onRefresh,
  onExportExcel,
  onShare,
  isFullscreen,
  onToggleFullscreen,
}) {
  return (
    <TableActions
      search={true}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Pretraži zonu, rutu, radnika..."
      hasActiveFilters={hasActiveFilters}
      onResetFilters={onResetFilters}
      resetFiltersTitle="Poništi sve WMS filtere i pretragu"
      refresh={true}
      onRefresh={onRefresh}
      isRefreshing={loading}
      excel={true}
      onExportExcel={onExportExcel}
      excelLabel="Excel"
      share={true}
      onShare={onShare}
      fullscreen={true}
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
    >
      <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap py-0.5">
        {/* 1. Switcher Toka: IZLAZ vs ULAZ (Kao na VP-MP) */}
        <div className="flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shrink-0">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setSource("izlaz")}
            className={`h-6 sm:h-6 px-2 text-[10px] sm:text-[11px] font-bold rounded-md transition-all cursor-pointer ${
              source === "izlaz"
                ? "bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ArrowUpFromLine className="w-3 h-3 mr-1 text-cyan-600" />
            <span>IZLAZ (Komisioniranje)</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setSource("ulaz")}
            className={`h-6 sm:h-6 px-2 text-[10px] sm:text-[11px] font-bold rounded-md transition-all cursor-pointer ${
              source === "ulaz"
                ? "bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ArrowDownToLine className="w-3 h-3 mr-1 text-blue-600" />
            <span>ULAZ (Prijem)</span>
          </Button>
        </div>

        {/* 2. Tab Switcher unutar IZLAZA: Matrica vs Norme Komisionara */}
        {source === "izlaz" && (
          <div className="flex items-center p-0.5 rounded-lg bg-slate-200/60 dark:bg-slate-800/60 border border-slate-300/60 dark:border-slate-700/60 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setActiveTab("matrix")}
              className={`h-6 sm:h-6 px-2 text-[10px] sm:text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                activeTab === "matrix"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3 h-3 mr-1 text-indigo-500" />
              <span>4-Kvadrantna Matrica</span>
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setActiveTab("performance")}
              className={`h-6 sm:h-6 px-2 text-[10px] sm:text-[11px] font-medium rounded-md transition-all cursor-pointer ${
                activeTab === "performance"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Users className="w-3 h-3 mr-1 text-emerald-500" />
              <span>Norme Komisionara</span>
            </Button>
          </div>
        )}

        {/* 3. Brzi filter Skladišta: Sva skladišta / LDC Sarajevo / LDC Tuzla */}
        <div className="flex items-center gap-1 shrink-0">
          {[
            { id: "all", label: "Sva skladišta" },
            { id: "4 - LDC Sarajevo", label: "LDC Sarajevo" },
            { id: "8 - LDC Tuzla", label: "LDC Tuzla" },
          ].map((wh) => (
            <Button
              key={wh.id}
              type="button"
              size="sm"
              variant={selectedWarehouse === wh.id ? "default" : "outline"}
              className={`h-6 sm:h-6 text-[10px] px-2 font-medium cursor-pointer ${
                selectedWarehouse === wh.id
                  ? "bg-slate-800 dark:bg-slate-700 text-white"
                  : "bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              }`}
              onClick={() => setSelectedWarehouse(wh.id)}
            >
              {wh.label}
            </Button>
          ))}
        </div>
      </div>
    </TableActions>
  );
}
