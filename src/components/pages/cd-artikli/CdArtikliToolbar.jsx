"use client";

import React from "react";
import { FileText, X } from "lucide-react";
import { TableActions, DateRangeFilterGroup, WmsZoneFilterButtons } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { CORE_ZONE_CODES, DEFAULT_EXCLUDED_ZONES_LIST } from "../CdArtikliPage";

/**
 * Modularna traka akcija i filtera za CD-Artikli analitiku (/cd-artikli).
 * Izdvojena iz CdArtikliPage.jsx radi preglednosti i lakšeg AI održavanja.
 */
export function CdArtikliToolbar({
  searchQuery,
  onSearchChange,
  hasActiveFilters,
  onResetFilters,
  allColumns,
  hiddenKeys,
  onToggleColumn,
  onResetColumns,
  onExportExcel,
  isExportingExcel,
  onExportPdf,
  isExportingPdf,
  onShare,
  onLiveSync,
  isLiveSyncing,
  isFullscreen,
  onToggleFullscreen,
  onOpenExecutiveBrief,
  dateFrom,
  dateTo,
  onDateChange,
  defaultDates,
  activeZones,
  onToggleZone,
  onSetDefaultZones,
  onSelectAllZones,
  activeRegimes,
  isAllRegimesActive,
  onToggleRegime,
  onSelectAllRegimes,
  cleanOnly,
  setCleanOnly,
  anomaliesOnly,
  setAnomaliesOnly,
  anomaliesCount = 0,
  selectedArticle,
  onClearSelectedArticle,
}) {
  return (
    <TableActions
      search={true}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Pretraži artikle..."
      hasActiveFilters={hasActiveFilters}
      onResetFilters={onResetFilters}
      columnPicker={true}
      columns={allColumns}
      hiddenColumnKeys={hiddenKeys}
      onToggleColumn={onToggleColumn}
      onResetColumns={onResetColumns}
      excel={true}
      onExportExcel={onExportExcel}
      isExportingExcel={isExportingExcel}
      pdf={true}
      onExportPdf={onExportPdf}
      isExportingPdf={isExportingPdf}
      share={true}
      onShare={onShare}
      liveSync={true}
      onLiveSync={onLiveSync}
      isLiveSyncing={isLiveSyncing}
      exportExtraActions={
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenExecutiveBrief}
          className="h-6 sm:h-6 px-1 text-[11px] sm:text-xs font-semibold text-indigo-600 dark:text-indigo-400 border-slate-200 dark:border-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 bg-white dark:bg-[#181920]"
          title="Izvršni sažetak za Kolegij Logistike (protok, zdravlje podataka, Pareto distribucija)"
        >
          <FileText className="w-3.5 h-3.5" />
          <span className="hidden md:inline ml-0.5 font-mono">Kolegij</span>
        </Button>
      }
      fullscreen={true}
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
    >
      <div className="flex items-center gap-1 flex-wrap">
        {/* 1. Filter po periodu (Od: / Do:) */}
        <DateRangeFilterGroup
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateChange={onDateChange}
          defaultDates={defaultDates}
        />

        {/* 2. Filter WMS Zona */}
        <WmsZoneFilterButtons
          activeZones={activeZones}
          onToggleZone={onToggleZone}
          onSetDefaultZones={onSetDefaultZones}
          onSelectAllZones={onSelectAllZones}
          coreZones={CORE_ZONE_CODES}
          excludedZones={DEFAULT_EXCLUDED_ZONES_LIST}
        />

        {/* 3. Filter Režima Transporta (Ambijent, +, -) */}
        <div className="flex items-center gap-0.5 bg-slate-100 dark:bg-[#141418] p-0.5 rounded-lg border border-slate-200 dark:border-[#222228] text-xs shrink-0 flex-nowrap">
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 px-0.5">
            Režim:
          </span>

          <button
            type="button"
            onClick={onSelectAllRegimes}
            className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer ${
              isAllRegimesActive
                ? "bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Svi režimi transporta: Uključuje Ambijent, Plus (+) i Minus (-)"
          >
            Svi
          </button>

          <div className="h-3.5 w-px bg-slate-300 dark:bg-slate-700 mx-0.5" />

          {/* Ambijent */}
          <button
            type="button"
            onClick={(e) => onToggleRegime("Ambijent", e)}
            className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer active:scale-95 ${
              activeRegimes.has("Ambijent")
                ? "border border-amber-500/50 bg-amber-500/20 text-amber-900 dark:text-amber-200 shadow-sm hover:brightness-105"
                : "border border-dashed border-slate-300 dark:border-slate-700 bg-transparent text-slate-400 dark:text-slate-500 line-through opacity-50 hover:opacity-100 hover:border-solid hover:text-slate-700 dark:hover:text-slate-300"
            }`}
            title="Ambijent: Suhi program & nekvarljivo (Klik za uključenje/isključenje, Alt+klik za samo Ambijent)"
          >
            Ambijent
          </button>

          {/* + (Plus) */}
          <button
            type="button"
            onClick={(e) => onToggleRegime("Plus", e)}
            className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer active:scale-95 ${
              activeRegimes.has("Plus")
                ? "border border-blue-500/50 bg-blue-500/20 text-blue-900 dark:text-blue-200 shadow-sm hover:brightness-105"
                : "border border-dashed border-slate-300 dark:border-slate-700 bg-transparent text-slate-400 dark:text-slate-500 line-through opacity-50 hover:opacity-100 hover:border-solid hover:text-slate-700 dark:hover:text-slate-300"
            }`}
            title="+ (Plus): Svježi i hlađeni program 0°C do 4°C (Klik za uključenje/isključenje, Alt+klik za samo Plus)"
          >
            +
          </button>

          {/* - (Minus) */}
          <button
            type="button"
            onClick={(e) => onToggleRegime("Minus", e)}
            className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer active:scale-95 ${
              activeRegimes.has("Minus")
                ? "border border-purple-500/50 bg-purple-500/20 text-purple-900 dark:text-purple-200 shadow-sm hover:brightness-105"
                : "border border-dashed border-slate-300 dark:border-slate-700 bg-transparent text-slate-400 dark:text-slate-500 line-through opacity-50 hover:opacity-100 hover:border-solid hover:text-slate-700 dark:hover:text-slate-300"
            }`}
            title="- (Minus): Duboko smrznuti program -18°C (Klik za uključenje/isključenje, Alt+klik za samo Minus)"
          >
            -
          </button>
        </div>

        {/* 4. Brzi filter: Samo čisti artikli */}
        <button
          type="button"
          onClick={() => {
            setCleanOnly((prev) => !prev);
            if (!cleanOnly) setAnomaliesOnly(false);
          }}
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            cleanOnly
              ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-500/40 shadow-sm ring-1 ring-emerald-500/30"
              : "bg-white dark:bg-[#141418] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#222228] hover:bg-slate-50 dark:hover:bg-[#1a1a22]"
          }`}
          title="Brzi filter: prikazuje samo artikle sa potpunim matičnim podacima"
        >
          <span className="text-[11px]">✨</span>
          <span className="text-[10.5px]">Čisti artikli</span>
          {cleanOnly && (
            <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-emerald-600 text-white leading-none">
              Aktivno
            </span>
          )}
        </button>

        {/* 4. Filter Anomalije */}
        <button
          type="button"
          onClick={() => {
            setAnomaliesOnly((prev) => !prev);
            if (!anomaliesOnly) setCleanOnly(false);
          }}
          className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            anomaliesOnly
              ? "bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/40 shadow-sm ring-1 ring-amber-500/30"
              : "bg-white dark:bg-[#141418] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#222228] hover:bg-slate-50 dark:hover:bg-[#1a1a22]"
          }`}
          title="Filter kontrole podataka: prikazuje samo artikle sa nepotpunim ili nekonzistentnim podacima"
        >
          <span className="text-[11px]">⚠️</span>
          <span className="text-[10.5px]">Kontrola</span>
          <span
            className={`px-1 py-0.2 rounded text-[9px] font-bold font-mono ${
              anomaliesOnly
                ? "bg-amber-600 text-white"
                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
            }`}
          >
            {anomaliesCount}
          </span>
        </button>

        {/* 5. Oznaka odabranog artikla */}
        {selectedArticle && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-800 dark:text-cyan-200 text-xs font-semibold">
            <span className="text-[11px]">Odabran: {selectedArticle}</span>
            <button
              type="button"
              onClick={onClearSelectedArticle}
              className="hover:text-cyan-950 dark:hover:text-white cursor-pointer ml-0.5"
              title="Poništi odabir"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </TableActions>
  );
}

export default CdArtikliToolbar;
