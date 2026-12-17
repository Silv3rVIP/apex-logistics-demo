"use client";

import React from "react";
import { TableActions } from "@/components/shared";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { Button } from "@/components/ui/button";
import { useFilterPresets } from "@/lib/use-filter-presets";
import { PULSE_TABS, PULSE_LDC_FILTERS } from "./useDailyPulseState";

export function DailyPulseToolbar({
  activeTab,
  setActiveTab,
  ldcFilter,
  setLdcFilter,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  tabCounts = {},
  searchQuery,
  setSearchQuery,
  hasActiveFilters,
  onResetFilters,
  columns = [],
  hiddenColumnKeys,
  onToggleColumn,
  onResetColumns,
  onExpandDepth,
  loading = false,
  onRefresh,
  onExportExcel,
  onShare,
  isCopied = false,
  isFullscreen,
  onToggleFullscreen,
}) {
  const activeTabMeta = PULSE_TABS.find((t) => t.id === activeTab);
  const { presets, savePreset, deletePreset } = useFilterPresets("prodaja_pulse");

  const currentFilters = { activeTab, ldcFilter, dateFrom, dateTo, searchQuery };
  const handleApplyPreset = (preset) => {
    const f = preset?.filters || {};
    if (f.activeTab) setActiveTab(f.activeTab);
    if (f.ldcFilter !== undefined) setLdcFilter(f.ldcFilter);
    if (f.dateFrom !== undefined) setDateFrom(f.dateFrom);
    if (f.dateTo !== undefined) setDateTo(f.dateTo);
    if (f.searchQuery !== undefined) setSearchQuery(f.searchQuery);
  };

  return (
    <TableActions
      search={true}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Pretraži VPJ, šifru artikla, MPJ..."
      hasActiveFilters={hasActiveFilters}
      onResetFilters={onResetFilters}
      resetFiltersTitle="Poništi sve filtere i vrati na Praznu Policu"
      columnPicker={true}
      columns={columns}
      hiddenColumnKeys={hiddenColumnKeys}
      onToggleColumn={onToggleColumn}
      onResetColumns={onResetColumns}
      presetsEnabled={true}
      presets={presets}
      onApplyPreset={handleApplyPreset}
      onSavePreset={savePreset}
      onDeletePreset={deletePreset}
      currentFilters={currentFilters}
      refresh={true}
      onRefresh={onRefresh}
      isRefreshing={loading}
      excel={true}
      onExportExcel={onExportExcel}
      excelLabel="Excel"
      share={true}
      onShare={onShare}
      copied={isCopied}
      fullscreen={true}
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
    >
      <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto whitespace-nowrap py-0.5">
        {/* 1. Datumi Od - Do (obavezno prvi po kanonskom šablonu) */}
        <div className="flex items-center gap-1 shrink-0 flex-nowrap">
          <DateInputEU label="Od:" value={dateFrom} onChange={(v) => setDateFrom(v || "")} />
          <DateInputEU label="Do:" value={dateTo} onChange={(v) => setDateTo(v || "")} />
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />

        {/* 2. Brzi tab dugmići */}
        <div className="flex items-center gap-1 shrink-0">
          {PULSE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const count = tabCounts[tab.id];
            return (
              <Button
                key={tab.id}
                size="sm"
                variant={isActive ? "default" : "outline"}
                className={`h-6 text-[10px] px-2 font-medium cursor-pointer transition-colors ${
                  isActive
                    ? tab.id === "oos"
                      ? "bg-amber-600 hover:bg-amber-700 text-white border-amber-600"
                      : "bg-cyan-600 hover:bg-cyan-700 text-white border-cyan-600"
                    : "bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`ml-1 px-1 rounded-full text-[9px] font-mono font-bold ${
                      isActive
                        ? "bg-white/25 text-white"
                        : tab.id === "oos"
                        ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </Button>
            );
          })}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />

        {/* 3. Filter LDC centra */}
        <div className="flex items-center gap-1 shrink-0">
          {PULSE_LDC_FILTERS.map((ldc) => (
            <Button
              key={ldc.id}
              size="sm"
              variant={ldcFilter === ldc.id ? "default" : "outline"}
              onClick={() => setLdcFilter(ldc.id)}
              className={`h-6 text-[10px] px-2 font-medium cursor-pointer ${
                ldcFilter === ldc.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {ldc.label}
            </Button>
          ))}
        </div>

        {/* 4. Kontrola dubine hijerarhije (LDC/VPJ -> Artikal -> MPJ) */}
        {activeTabMeta?.isTree && (
          <>
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />
            <div className="flex items-center gap-1 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onExpandDepth(0)}
                className="h-6 text-[10px] px-2 font-medium cursor-pointer"
                title="Skupi na nivo LDC / VPJ"
              >
                Skupi (VPJ)
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onExpandDepth(1)}
                className="h-6 text-[10px] px-2 font-medium cursor-pointer"
                title="Prikaži sve artikle unutar VPJ"
              >
                + Artikli
              </Button>
              {activeTab === "oos" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onExpandDepth(2)}
                  className="h-6 text-[10px] px-2 font-medium cursor-pointer"
                  title="Proširi sve do nivoa MPJ prodavnica"
                >
                  Sve (MPJ)
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </TableActions>
  );
}
