"use client";

import React from "react";
import { Search, AlertTriangle, Loader2 } from "lucide-react";
import { TableActions, DateRangeFilterGroup } from "@/components/shared";

/**
 * Modularna traka akcija i filtera za OTP analitiku (/otp).
 * Izdvojena radi rasterećenja OtpPage.jsx i lakšeg AI održavanja.
 */
export function OtpToolbar({
  search,
  setSearch,
  allOtpColumns,
  hiddenColumnKeys,
  handleToggleColumn,
  handleResetColumns,
  handleShare,
  copied,
  isFullscreen,
  toggleFullscreen,
  handleExportExcel,
  expandedKeys,
  handleExpandAll,
  handleCollapseAll,
  hasActiveFilters,
  onResetFilters,
  dateFrom,
  dateTo,
  setDateFrom,
  setDateTo,
  liveStatus,
  handleStatusChange,
  globalStatusCounts,
  processedDeliveries,
  tipFilter,
  setTipFilter,
  gradFilter,
  setGradFilter,
  filterOnlyDelayed,
  setFilterOnlyDelayed,
  delayedOrdersCount,
  autoRefresh,
  setAutoRefresh,
  isSyncing,
  isArchiveLoading = false,
  refreshCountdown,
  newRowsCount,
}) {
  return (
    <TableActions
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder="Pretraži MPJ, kupca, nalog, grad, artikal ili vozača..."
      columnPicker={true}
      columns={allOtpColumns}
      hiddenColumnKeys={hiddenColumnKeys}
      onToggleColumn={handleToggleColumn}
      onResetColumns={handleResetColumns}
      share={true}
      onShare={handleShare}
      copied={copied}
      fullscreen={true}
      isFullscreen={isFullscreen}
      onToggleFullscreen={toggleFullscreen}
      excel={true}
      onExportExcel={handleExportExcel}
      pdf={true}
      onExportPdf={() => window.print()}
      commandPalette={true}
      expandCollapse={true}
      allExpanded={expandedKeys.size > 0}
      onExpandAll={handleExpandAll}
      onCollapseAll={handleCollapseAll}
      expandLabel="Rasklopi zbirne"
      collapseLabel="Skupi zbirne"
      hasActiveFilters={hasActiveFilters}
      onResetFilters={onResetFilters}
    >
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {/* 1. Filter po periodu (Od: / Do:) */}
        <DateRangeFilterGroup
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateChange={({ from, to }) => {
            setDateFrom(from || "");
            setDateTo(to || "");
          }}
          resetLabel="Poništi"
          resetTooltip="Poništi filter datuma"
          defaultDates={{ from: "", to: "" }}
        />

        {/* Status Filter Dugmad - Aktivno, Naručeno, Isporučeno, Storno */}
        <div className="inline-flex p-0.5 bg-slate-200/70 dark:bg-slate-800/70 rounded-lg border border-slate-300/60 dark:border-slate-700/60 text-xs">
          <button
            type="button"
            onClick={() => handleStatusChange("active")}
            className={`px-2.5 py-0.5 font-semibold rounded-md transition-all cursor-pointer ${
              liveStatus === "active"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Prikazuje aktivne naloge u toku (Status 1, 2, 3)"
          >
            Aktivno ({globalStatusCounts.active > 0 ? globalStatusCounts.active.toLocaleString("bs-BA") : "..."})
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange("naruceno")}
            className={`px-2.5 py-0.5 font-semibold rounded-md transition-all cursor-pointer ${
              liveStatus === "naruceno" || liveStatus === "all"
                ? "bg-slate-800 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Prikazuje sve naručene naloge (Aktivno + Isporučeno, Status 1, 2, 3, 4)"
          >
            {isArchiveLoading && (liveStatus === "naruceno" || liveStatus === "all") && (
              <Loader2 className="w-3 h-3 inline mr-1 animate-spin" />
            )}
            Naručeno ({globalStatusCounts.naruceno > 0 ? globalStatusCounts.naruceno.toLocaleString("bs-BA") : isArchiveLoading ? "..." : globalStatusCounts.active > 0 ? `${globalStatusCounts.active}+` : "..."})
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange("4")}
            className={`px-2.5 py-0.5 font-semibold rounded-md transition-all cursor-pointer ${
              liveStatus === "4"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Prikazuje isporučene naloge (Status 4)"
          >
            {isArchiveLoading && liveStatus === "4" && (
              <Loader2 className="w-3 h-3 inline mr-1 animate-spin" />
            )}
            Isporučeno ({globalStatusCounts.isporuceno > 0 ? globalStatusCounts.isporuceno.toLocaleString("bs-BA") : isArchiveLoading ? "..." : "0"})
          </button>
          <button
            type="button"
            onClick={() => handleStatusChange("5")}
            className={`px-2.5 py-0.5 font-semibold rounded-md transition-all cursor-pointer ${
              liveStatus === "5"
                ? "bg-rose-600 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Prikazuje stornirane naloge (Status 5)"
          >
            {isArchiveLoading && liveStatus === "5" && (
              <Loader2 className="w-3 h-3 inline mr-1 animate-spin" />
            )}
            Storno ({globalStatusCounts.storno > 0 ? globalStatusCounts.storno.toLocaleString("bs-BA") : isArchiveLoading ? "..." : "0"})
          </button>
        </div>

        {/* Globalni brojač rezultata pretrage ako je filter aktivan */}
        {search.trim().length >= 2 && (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
            <Search className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            <span>{processedDeliveries.length} {processedDeliveries.length === 1 ? "nalog" : "naloga"}</span>
          </span>
        )}

        {/* Filter 1: Tip Robe */}
        <div className="flex items-center gap-1">
          <select
            value={tipFilter}
            onChange={(e) => setTipFilter(e.target.value)}
            className="h-6 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-0 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            title="Filtriraj po vrsti robe (Tehnika / Namještaj / Svi tipovi)"
          >
            <option value="all">Svi tipovi</option>
            <option value="tehnika">Tehnika</option>
            <option value="namjestaj">Namještaj</option>
          </select>
        </div>

        {/* Filter 2: Grad */}
        <div className="flex items-center gap-1">
          <select
            value={gradFilter}
            onChange={(e) => setGradFilter(e.target.value)}
            className="h-6 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-0 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            title="Filtriraj po gradu skladišta / centra (Tuzla / Sarajevo / Mostar / Svi gradovi)"
          >
            <option value="all">Svi gradovi</option>
            <option value="tuzla">Tuzla</option>
            <option value="sarajevo">Sarajevo</option>
            <option value="mostar">Mostar</option>
          </select>
        </div>

        {/* Toggle filtera naloga koji kasne u statusu 3 > 7 dana */}
        <button
          type="button"
          onClick={() => setFilterOnlyDelayed(!filterOnlyDelayed)}
          className={`inline-flex items-center gap-1 h-6 px-2 text-[11px] font-semibold rounded-md transition-all cursor-pointer border ${
            filterOnlyDelayed
              ? "bg-rose-600 text-white border-rose-700 shadow-sm"
              : delayedOrdersCount > 0
              ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-300 dark:border-rose-800 hover:bg-rose-100"
              : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700"
          }`}
          title="Prikazuje naloge u statusu 3 (spreman za isporuku) koji čekaju duže od 7 dana"
        >
          <AlertTriangle className="w-3 h-3" />
          <span>Kašnjenja:</span>
          <span className="font-mono font-bold">{delayedOrdersCount}</span>
        </button>

        {/* Auto-Refresh Dugme */}
        <button
          type="button"
          onClick={() => setAutoRefresh(!autoRefresh)}
          className={`inline-flex items-center gap-1.5 h-6 px-2 rounded-md text-[10px] font-mono font-medium border transition-all cursor-pointer ${
            isSyncing
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 shadow-sm"
              : autoRefresh
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
              : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-200"
          }`}
          title="Automatsko osvježavanje u pozadini svakih 30 sekundi"
        >
          {isSyncing ? (
            <>
              <Loader2 className="w-3 h-3 text-emerald-600 animate-spin" />
              <span>Sinhronizacija...</span>
            </>
          ) : (
            <>
              <span className={`w-1.5 h-1.5 rounded-full ${autoRefresh ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
              <span>{autoRefresh ? `${refreshCountdown}s` : "Pauza"}</span>
            </>
          )}
        </button>

        {/* Obavijest o novim nalozima */}
        {newRowsCount > 0 && (
          <span className="inline-flex items-center gap-1 h-6 px-2 rounded-md text-[10px] font-mono font-medium bg-emerald-500/20 dark:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 border border-emerald-500/40 animate-row-enter shadow-sm select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>+{newRowsCount} novo</span>
          </span>
        )}
      </div>
    </TableActions>
  );
}
