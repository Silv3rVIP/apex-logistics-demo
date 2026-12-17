"use client";

import React from "react";
import { TableActions } from "@/components/shared";
import { Button } from "@/components/ui/button";

const CATEGORY_FILTERS = [
  { id: "all", label: "Sve zalihe" },
  { id: "dead90", label: "90+ dana (Mrtve)", color: "text-rose-600" },
  { id: "slow60", label: "60-90 dana (Usporene)", color: "text-amber-600" },
  { id: "active", label: "Aktivne zalihe", color: "text-emerald-600" },
];

const MIN_CAPITAL_FILTERS = [
  { val: "", label: "Sve" },
  { val: "1000", label: "≥ 1k KM" },
  { val: "5000", label: "≥ 5k KM" },
  { val: "10000", label: "≥ 10k KM" },
];

const WAREHOUSE_FILTERS = [
  { id: "all", label: "Sva skladišta" },
  { id: "1003", label: "1003 Tuzla" },
  { id: "1050", label: "1050 Tuzla Prehrana" },
  { id: "1024", label: "1024 Sarajevo" },
  { id: "1023", label: "1023 Mostar" },
  { id: "1009", label: "1009 K. Dubica" },
];

export function DeadStockToolbar({
  state,
  columns,
  syncToUrl,
  presets,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  currentFilters,
}) {
  return (
    <TableActions
      search={true}
      searchQuery={state.searchQuery}
      onSearchChange={state.setSearchQuery}
      searchPlaceholder="Pretraži šifru artikla, naziv, grupu, dobavljača..."
      hasActiveFilters={state.hasActiveFilters}
      onResetFilters={state.handleResetFilters}
      columnPicker={true}
      columns={columns}
      hiddenColumnKeys={state.hiddenColumns}
      onToggleColumn={state.toggleColumn}
      onResetColumns={() => state.setHiddenColumns(new Set())}
      presetsEnabled={true}
      presets={presets}
      onApplyPreset={onApplyPreset}
      onSavePreset={onSavePreset}
      onDeletePreset={onDeletePreset}
      currentFilters={currentFilters}
      excel={true}
      onExportExcel={state.handleExportExcel}
      share={true}
      onShare={state.handleShare}
      copied={state.isCopied}
      refresh={true}
      onRefresh={state.fetchData}
      isRefreshing={state.isLoading}
      fullscreen={true}
      isFullscreen={state.isFullscreen}
      onToggleFullscreen={state.toggleFullscreen}
    >
      <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto whitespace-nowrap py-0.5">
        {/* A. Brzi filteri Aging kategorije */}
        <div className="flex items-center gap-1 shrink-0">
          {CATEGORY_FILTERS.map((cat) => (
            <Button
              key={cat.id}
              variant={state.category === cat.id ? "default" : "outline"}
              size="sm"
              onClick={() => {
                state.setCategory(cat.id);
                syncToUrl({ category: cat.id === "all" ? null : cat.id });
              }}
              className={`h-7 px-2 text-[10px] font-medium rounded-lg transition-all ${
                state.category === cat.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : `${cat.color || "text-slate-600 dark:text-slate-300"} hover:bg-slate-100 dark:hover:bg-slate-800`
              }`}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 shrink-0" />

        {/* B. Filter minimalnog vezanog kapitala KM */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-[10px] font-semibold text-slate-500 uppercase">Min KM:</span>
          {MIN_CAPITAL_FILTERS.map((mc) => (
            <Button
              key={mc.val || "all_cap"}
              variant={state.minCapital === mc.val ? "default" : "outline"}
              size="sm"
              onClick={() => {
                state.setMinCapital(mc.val);
                syncToUrl({ minCapital: mc.val || null });
              }}
              className={`h-7 px-2 text-[10px] font-medium rounded-lg transition-all ${
                state.minCapital === mc.val
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {mc.label}
            </Button>
          ))}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 shrink-0" />

        {/* C. Filter skladišta VPJ */}
        <div className="flex items-center gap-1 shrink-0">
          {WAREHOUSE_FILTERS.map((wh) => (
            <Button
              key={wh.id}
              variant={state.warehouse === wh.id ? "default" : "outline"}
              size="sm"
              onClick={() => {
                state.setWarehouse(wh.id);
                syncToUrl({ vpj: wh.id === "all" ? null : wh.id });
              }}
              className={`h-7 px-2 text-[10px] font-medium rounded-lg transition-all ${
                state.warehouse === wh.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {wh.label}
            </Button>
          ))}
        </div>
      </div>
    </TableActions>
  );
}
