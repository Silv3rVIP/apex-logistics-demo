"use client";

import React from "react";
import { Calendar, RotateCcw, BarChart3 } from "lucide-react";
import { TableActions, DateRangeFilterGroup } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { WmsZoneFilterControl } from "@/components/cdis/WmsZoneFilterControl";

/**
 * Modularna traka akcija i filtera za CDIS analitiku (/cdis).
 * Izdvojena radi rasterećenja CdisPage.jsx i lakšeg AI održavanja.
 */
export function CdisToolbar({
  searchTerm,
  setSearchTerm,
  allCdisColumns,
  hiddenCdisColumnKeys,
  handleToggleCdisColumn,
  handleResetCdisColumns,
  handleExpandAll,
  handleCollapseAll,
  onExportExcel,
  onExportPdf,
  onShare,
  loadData,
  isLoading,
  hasActiveFilters,
  handleResetAllFilters,
  isFullscreen,
  toggleFullscreen,
  dateFrom,
  dateTo,
  handleCustomDateChange,
  handlePresetChange,
  activePreset,
  showCharts,
  setShowCharts,
  selectedZones,
  setSelectedZones,
  mobileTab,
  setMobileTab,
}) {
  return (
    <TableActions
      searchQuery={searchTerm}
      onSearchChange={setSearchTerm}
      searchPlaceholder="Pretraži dobavljače, artikle..."
      columnPicker={true}
      columns={allCdisColumns}
      hiddenColumnKeys={hiddenCdisColumnKeys}
      onToggleColumn={handleToggleCdisColumn}
      onResetColumns={handleResetCdisColumns}
      expandCollapse={true}
      onExpandAll={handleExpandAll}
      onCollapseAll={handleCollapseAll}
      onExportExcel={onExportExcel}
      pdf={true}
      onExportPdf={onExportPdf}
      share={true}
      onShare={onShare}
      refresh={true}
      onRefresh={() => loadData(false)}
      isRefreshing={isLoading}
      liveSync={true}
      hasActiveFilters={hasActiveFilters}
      onResetFilters={handleResetAllFilters}
      fullscreen={true}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
    >
      {/* Date Range Inputs (Od - Do) - Standard position #1 */}
      <div className="flex items-center gap-1.5 flex-nowrap">
        <DateRangeFilterGroup
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateChange={({ from, to }) => handleCustomDateChange(from, to)}
        />

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePresetChange("2026")}
          className="h-6 px-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer"
          title="Resetuj period"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </Button>

        {/* Toggle 3 Visual Charts Panel */}
        <button
          onClick={() => setShowCharts((prev) => !prev)}
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg transition-all flex items-center gap-1 border cursor-pointer ${
            showCharts
              ? "bg-purple-600 text-white border-purple-600 shadow-sm"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
          title={showCharts ? "Sakrij bočne analitičke grafikone" : "Prikaži 3 bočna analitička grafikona"}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Grafikoni</span>
        </button>
      </div>

      {/* Period Filter Presets */}
      <div className="flex items-center gap-1 overflow-x-auto whitespace-nowrap">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-blue-500" />
          Period:
        </span>
        {["2026", "2025", "2024", "2023", "2022", "2021"].map((year) => (
          <button
            key={year}
            onClick={() => handlePresetChange(year)}
            className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
              activePreset === year
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {year === "2026" ? "2026 (Tekuća)" : year}
          </button>
        ))}
        <button
          onClick={() => handlePresetChange("30d")}
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg transition-all hidden sm:inline-block cursor-pointer ${
            activePreset === "30d"
              ? "bg-blue-600 text-white shadow-sm"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          30 dana
        </button>
        <button
          onClick={() => handlePresetChange("all")}
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
            activePreset === "all"
              ? "bg-blue-600 text-white shadow-sm"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          }`}
        >
          Sve godine
        </button>
      </div>

      {/* WMS Zone Filter Control */}
      <WmsZoneFilterControl
        selectedZones={selectedZones}
        onZonesChange={setSelectedZones}
      />

      {/* Mobile View Switcher (Visible only on < lg screens) */}
      <div className="inline-flex lg:hidden p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setMobileTab("supplier")}
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
            mobileTab === "supplier" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-400"
          }`}
        >
          1. Dobavljači
        </button>
        <button
          onClick={() => setMobileTab("article")}
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
            mobileTab === "article" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-400"
          }`}
        >
          2. Artikli
        </button>
        <button
          onClick={() => setMobileTab("charts")}
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
            mobileTab === "charts" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-400"
          }`}
        >
          3. Grafikoni
        </button>
      </div>
    </TableActions>
  );
}
