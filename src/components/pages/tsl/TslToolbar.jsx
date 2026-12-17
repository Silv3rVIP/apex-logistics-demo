"use client";

import React from "react";
import { LayoutDashboard, Truck, Clock } from "lucide-react";
import { TableActions, DateRangeFilterGroup } from "@/components/shared";

/**
 * Modularna traka akcija i filtera za TSL analitiku (/tsl).
 * Izdvojena radi rasterećenja TslPage.jsx i lakšeg AI održavanja.
 */
export function TslToolbar({
  searchQuery,
  setSearchQuery,
  hasActiveFilters,
  handleResetFilters,
  deliveryColumns,
  hiddenDeliveryColumnKeys,
  handleToggleDeliveryColumn,
  handleResetDeliveryColumns,
  handleExportExcel,
  isExportingExcel,
  onShare,
  loadData,
  isRefreshing,
  isLoading,
  isFullscreen,
  toggleFullscreen,
  dateFrom,
  dateTo,
  setDateFrom,
  setDateTo,
  handlePreset,
  carrierFilter = "all",
  setCarrierFilter,
  activeTab,
  setActiveTab,
  summaryData,
}) {
  return (
    <TableActions
      search={true}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Pretraži vozača, vozilo, TL ili prevoznika..."
      hasActiveFilters={hasActiveFilters}
      onResetFilters={handleResetFilters}
      columnPicker={true}
      columns={deliveryColumns}
      hiddenColumnKeys={hiddenDeliveryColumnKeys}
      onToggleColumn={handleToggleDeliveryColumn}
      onResetColumns={handleResetDeliveryColumns}
      excel={true}
      onExportExcel={handleExportExcel}
      isExportingExcel={isExportingExcel}
      share={true}
      onShare={onShare}
      refresh={true}
      onRefresh={() => loadData(true)}
      isRefreshing={isRefreshing || isLoading}
      fullscreen={true}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
    >
      {/* Date Range Inputs (Od - Do) */}
      <div className="flex items-center gap-1.5 flex-nowrap">
        <DateRangeFilterGroup
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateChange={({ from, to }) => {
            if (from !== undefined) setDateFrom(from);
            if (to !== undefined) setDateTo(to);
          }}
        />

        {/* Quick Presets */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
          {["2026", "2025", "2024"].map((yr) => (
            <button
              key={yr}
              onClick={() => handlePreset(yr)}
              className={`px-2 py-0.5 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                (yr === "2026" && dateFrom === "2026-01-01" && dateTo === "2026-10-31") ||
                (yr !== "2026" && dateFrom === `${yr}-01-01` && dateTo === `${yr}-12-31`)
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {yr}
            </button>
          ))}
          <select
            value={["2023", "2022", "2021"].includes(dateFrom?.split("-")[0]) ? dateFrom.split("-")[0] : ""}
            onChange={(e) => e.target.value && handlePreset(e.target.value)}
            className="text-[10px] font-semibold bg-transparent text-slate-600 dark:text-slate-400 px-1 py-0.5 cursor-pointer outline-none"
          >
            <option value="" disabled>Historija</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
            <option value="2021">2021</option>
          </select>
          <button
            onClick={() => handlePreset("all")}
            className={`px-2 py-0.5 text-[10px] font-medium rounded-md transition-all cursor-pointer ${
              dateFrom === "2021-09-01" && dateTo === "2026-12-31"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Sve (21-26)
          </button>
        </div>
      </div>

      {/* Carrier Quick Filter Button Group */}
      {setCarrierFilter && (
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setCarrierFilter("all")}
            className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
              carrierFilter === "all"
                ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Svi Prevoznici
          </button>
          <button
            type="button"
            onClick={() => setCarrierFilter("vlastiti")}
            className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
              carrierFilter === "vlastiti"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            APEX Vlastiti
          </button>
          <button
            type="button"
            onClick={() => setCarrierFilter("vanjski")}
            className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
              carrierFilter === "vanjski"
                ? "bg-amber-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Vanjski Prevoznici
          </button>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "dashboard"
              ? "bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab("deliveries")}
          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "deliveries"
              ? "bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          Table Report ({summaryData.ukupnoTovarnih || 0})
        </button>
        <button
          onClick={() => setActiveTab("timeline")}
          className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "timeline"
              ? "bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Timeline Faza
        </button>
      </div>
    </TableActions>
  );
}
