"use client";

import React, { useState } from "react";
import {
  Search,
  X,
  FileSpreadsheet,
  FileText,
  Share2,
  Check,
  Maximize2,
  Minimize2,
  RefreshCw,
  Plus,
  Minus,
  Loader2,
  Columns3,
  Bookmark,
  BookmarkPlus,
  Trash2,
  ArrowUpDown,
  FilterX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/lib/auth-fetch";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

export function TableActions({
  children,
  search = true,
  searchQuery = "",
  onSearchChange,
  searchPlaceholder = "Pretraži...",
  // Filter Reset Action
  hasActiveFilters = false,
  onResetFilters = null,
  resetFiltersTitle = "Poništi sve filtere i pretragu",
  expandCollapse = false,
  allExpanded = false,
  onExpandAll,
  onCollapseAll,
  expandLabel = "Proširi",
  collapseLabel = "Skupi",
  // Flow / Transaction Mode (Neto / Bruto ERP / Povrati)
  flowModeEnabled = false,
  flowMode = "neto",
  onFlowModeChange = null,
  // Columns Picker
  columnPicker = false,
  columns = [],
  hiddenColumnKeys = new Set(),
  onToggleColumn,
  onResetColumns,
  // Presets / Bookmarks
  presetsEnabled = false,
  presets = [],
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  currentFilters = null,
  // Exports
  excel = true,
  onExportExcel,
  isExportingExcel = false,
  excelLabel = "XLSX",
  pdf = true,
  onExportPdf,
  isExportingPdf = false,
  pdfLabel = "PDF",
  exportExtraActions = null,
  // Multi Sort
  multiSort = false,
  sortCount = 0,
  onResetSort,
  // Share
  share = true,
  onShare,
  copied = false,
  // Fullscreen
  fullscreen = true,
  isFullscreen = false,
  onToggleFullscreen,
  // Refresh
  refresh = false,
  onRefresh,
  isRefreshing = false,
  // Live Sync on demand
  liveSync = false,
  onLiveSync = null,
  isLiveSyncing = false,
  extraActions = null,
  className = "",
}) {
  const [isPresetPopoverOpen, setIsPresetPopoverOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [columnSearch, setColumnSearch] = useState("");
  const [isDefaultExportingExcel, setIsDefaultExportingExcel] = useState(false);

  const handleDefaultExportExcel = async () => {
    setIsDefaultExportingExcel(true);
    try {
      const { utils, writeFile } = await import("xlsx");
      const table = document.querySelector("table");
      if (table) {
        const ws = utils.table_to_sheet(table);
        const wb = utils.book_new();
        utils.book_append_sheet(wb, ws, "Podaci");
        const safeTitle = (document.title || "Tabela_Izvjestaj")
          .replace(/[^\w\s-]/gi, "")
          .trim()
          .replace(/\s+/g, "_");
        writeFile(wb, `${safeTitle || "Tabela_Izvjestaj"}.xlsx`);
      } else {
        window.print();
      }
    } catch (err) {
      console.warn("Excel export fallback:", err);
      window.print();
    } finally {
      setIsDefaultExportingExcel(false);
    }
  };

  const handleDefaultExportPdf = () => {
    window.print();
  };

  const handleCreatePreset = () => {
    if (!newPresetName.trim()) return;
    if (onSavePreset && currentFilters) {
      onSavePreset(newPresetName.trim(), currentFilters);
      setNewPresetName("");
      setIsPresetPopoverOpen(false);
    }
  };

  return (
    <div
      className={`no-print flex flex-wrap items-center justify-between gap-1 px-1 sm:px-1.5 py-1 rounded-xl bg-slate-100/80 dark:bg-[#121318] border border-slate-200/80 dark:border-[#222228] shadow-sm shrink-0 ${className}`}
    >
      {/* Left Slot: Custom controls, bookmarks, switches, filters */}
      <div className="flex flex-wrap items-center gap-1 flex-1 min-w-0">
        {children}

        {/* Expand / Collapse Controls */}
        {expandCollapse && (
          <div className="flex items-center gap-0.5 bg-slate-200/60 dark:bg-slate-800/60 p-0 rounded-lg border border-slate-300/60 dark:border-slate-700/60 shrink-0">
            <Button
              size="sm"
              variant={allExpanded ? "default" : "ghost"}
              className="h-6 sm:h-6 px-1.5 text-[10px] sm:text-xs font-semibold touch-manipulation"
              onClick={onExpandAll}
            >
              <Plus className="w-3 h-3 mr-0.5" />
              {expandLabel}
            </Button>
            <Button
              size="sm"
              variant={!allExpanded ? "default" : "ghost"}
              className="h-6 sm:h-6 px-1.5 text-[10px] sm:text-xs font-semibold touch-manipulation"
              onClick={onCollapseAll}
            >
              <Minus className="w-3 h-3 mr-0.5" />
              {collapseLabel}
            </Button>
          </div>
        )}

        {/* Flow Mode Switcher (Neto / Bruto ERP / Povrati) */}
        {flowModeEnabled && onFlowModeChange && (
          <div className="inline-flex items-center p-0.5 bg-slate-200/70 dark:bg-[#1b1c24] rounded-lg border border-slate-300/70 dark:border-[#2a2b36] shrink-0 shadow-sm">
            <button
              type="button"
              onClick={() => onFlowModeChange("neto")}
              className={`px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                flowMode === "neto"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
              title="Neto promet (Ulazi umanjeni za povrate i storno)"
            >
              Neto
            </button>
            <button
              type="button"
              onClick={() => onFlowModeChange("bruto")}
              className={`px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                flowMode === "bruto"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
              title="Bruto zaduženje (ERP prikaz / samo ulazi kroz rampu)"
            >
              Bruto (ERP)
            </button>
            <button
              type="button"
              onClick={() => onFlowModeChange("povrati")}
              className={`px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                flowMode === "povrati"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
              title="Samo povrati, razduženja i stornirane stavke"
            >
              Povrati
            </button>
          </div>
        )}

        {/* Filter Bookmarks / Presets Dropdown */}
        {presetsEnabled && (
          <div className="flex items-center gap-1 shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 sm:h-6 px-1 text-[10px] sm:text-xs font-semibold bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                >
                  <Bookmark className="w-3 h-3 mr-1 text-cyan-500" />
                  <span>Preseti</span>
                  {presets.length > 0 && (
                    <span className="ml-1 px-1 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 font-mono text-[9px]">
                      {presets.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-[12rem]">
                <DropdownMenuLabel>Sačuvani filteri</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {presets.length === 0 ? (
                  <div className="px-2 py-1.5 text-xs text-slate-500">Nema sačuvanih preseta</div>
                ) : (
                  presets.map((p) => (
                    <DropdownMenuItem
                      key={p.id}
                      onClick={() => onApplyPreset && onApplyPreset(p.filters)}
                      className="flex items-center justify-between"
                    >
                      <span className="font-semibold text-xs">{p.name}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onDeletePreset) onDeletePreset(p.id);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-500 transition-colors ml-2"
                        title="Obriši preset"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Save Current View Preset Popover */}
            <Popover
              open={isPresetPopoverOpen}
              onOpenChange={setIsPresetPopoverOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 sm:h-6 px-1 text-[10px] bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                  title="Sačuvaj trenutne filtere kao novi preset"
                >
                  <BookmarkPlus className="w-3 h-3 text-cyan-500" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-3 w-64 bg-white dark:bg-[#181920] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Sačuvaj preset filtera
                  </div>
                  <Input
                    size="sm"
                    placeholder="npr. Top dobavljači Zapadni Terminal"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    className="h-6 text-xs"
                    onKeyDown={(e) => e.key === "Enter" && handleCreatePreset()}
                  />
                  <div className="flex justify-end gap-1.5 pt-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 text-[11px]"
                      onClick={() => setIsPresetPopoverOpen(false)}
                    >
                      Odustani
                    </Button>
                    <Button
                      size="sm"
                      className="h-6 text-[11px] bg-cyan-600 hover:bg-cyan-700 text-white"
                      onClick={handleCreatePreset}
                      disabled={!newPresetName.trim()}
                    >
                      Sačuvaj
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}

        {/* Multi-Sort Indicator / Reset */}
        {multiSort && sortCount > 1 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onResetSort}
            className="h-6 sm:h-6 px-1 text-[10px] font-mono text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 rounded-lg"
            title="Resetuj multi-sortiranje"
          >
            <ArrowUpDown className="w-3 h-3 mr-1" />
            Sortirano ({sortCount}) ✕
          </Button>
        )}
      </div>

      {/* Right Slot: Search & Action Buttons */}
      <div className="flex items-center gap-1 shrink-0 w-full sm:w-auto justify-between sm:justify-end sm:ml-auto pt-0.5 sm:pt-0">
        {/* Search Bar */}
        {search && (
          <div className="relative flex-1 sm:flex-initial w-24 xs:w-32 sm:w-36 md:w-40 max-w-full min-w-[95px]">
            <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
            <Input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              className="h-6 pl-5 pr-4 text-[10.5px] sm:text-[11px] bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 rounded-lg placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange && onSearchChange("")}
                className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                title="Poništi pretragu"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        )}

        {/* Reset All Filters & Search Action */}
        {hasActiveFilters && onResetFilters && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onResetFilters}
            className="h-6 sm:h-6 px-1 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-center gap-1 font-medium transition-colors"
            title={resetFiltersTitle}
          >
            <FilterX className="w-3.5 h-3.5" />
          </Button>
        )}

        {/* Column Picker Dropdown */}
        {columnPicker && columns.length > 0 && (() => {
          const isColHidden = (col) => {
            const k1 = col.key || col.id;
            const k2 = col.id || col.key;
            if (hiddenColumnKeys instanceof Set) {
              return hiddenColumnKeys.has(k1) || (k2 && hiddenColumnKeys.has(k2));
            }
            if (Array.isArray(hiddenColumnKeys)) {
              return hiddenColumnKeys.includes(k1) || (k2 && hiddenColumnKeys.includes(k2));
            }
            return false;
          };

          const visibleCount = columns.filter((col) => !isColHidden(col)).length;

          const filteredCols = columns.filter((col) => {
            if (!columnSearch.trim()) return true;
            const term = columnSearch.toLowerCase().trim();
            const label = String(
              col.label || col.header || col.name || col.key || col.id || ""
            ).toLowerCase();
            return label.includes(term);
          });

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 sm:h-6 px-1.5 text-[11px] sm:text-xs font-semibold bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  title="Prikaz i sakrivanje kolona tabele"
                >
                  <Columns3 className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden xl:inline ml-1">Kolone</span>
                  <span className="ml-1 px-1 rounded-full bg-slate-200 dark:bg-slate-700 text-[9px] font-mono font-bold">
                    {visibleCount}/{columns.length}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="max-h-80 overflow-y-auto min-w-[15rem] p-1.5 shadow-xl border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center justify-between px-2 py-1 mb-1 border-b border-slate-100 dark:border-slate-800">
                  <DropdownMenuLabel className="p-0 text-xs font-bold text-slate-800 dark:text-slate-200">
                    Kolone tabele ({visibleCount}/{columns.length})
                  </DropdownMenuLabel>
                  {onResetColumns && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onResetColumns();
                      }}
                      className="text-[10px] text-cyan-600 dark:text-cyan-400 hover:underline font-semibold cursor-pointer"
                    >
                      Resetuj
                    </button>
                  )}
                </div>

                {columns.length > 7 && (
                  <div className="px-1 pb-1 mb-1 border-b border-slate-100 dark:border-slate-800">
                    <input
                      type="text"
                      placeholder="Filtriraj kolone..."
                      value={columnSearch}
                      onChange={(e) => setColumnSearch(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      className="w-full text-[11px] px-2 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#181920] text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    />
                  </div>
                )}

                <div className="space-y-0.5">
                  {filteredCols.map((col) => {
                    const key = col.key || col.id;
                    const isVisible = !isColHidden(col);
                    const handleToggle = (e) => {
                      if (e) {
                        e.preventDefault();
                        e.stopPropagation();
                      }
                      if (onToggleColumn) {
                        onToggleColumn(key);
                      }
                    };

                    return (
                      <DropdownMenuItem
                        key={key}
                        onSelect={(e) => {
                          e.preventDefault();
                          handleToggle();
                        }}
                        onClick={handleToggle}
                        className="flex items-center gap-2 cursor-pointer py-1 px-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-slate-100 dark:focus:bg-slate-800 transition-colors select-none"
                      >
                        <input
                          type="checkbox"
                          checked={isVisible}
                          onChange={() => {}}
                          className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 pointer-events-none h-3.5 w-3.5"
                        />
                        <span
                          className={`text-xs ${
                            isVisible
                              ? "font-semibold text-slate-900 dark:text-slate-100"
                              : "font-normal text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {col.label || col.header || key}
                        </span>
                      </DropdownMenuItem>
                    );
                  })}
                  {filteredCols.length === 0 && (
                    <div className="text-[11px] text-slate-400 text-center py-2 italic">
                      Nijedna kolona ne odgovara pretrazi
                    </div>
                  )}
                </div>

                {onResetColumns && (
                  <>
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuItem
                      onSelect={(e) => e.preventDefault()}
                      onClick={() => onResetColumns && onResetColumns()}
                      className="text-cyan-600 dark:text-cyan-400 font-semibold text-xs justify-center cursor-pointer py-1"
                    >
                      Vrati zadani raspored kolona
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        })()}

        {/* Custom Extra Actions Slot */}
        {extraActions}

        {/* Live Sync Action */}
        {liveSync && (
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              if (onLiveSync) {
                await onLiveSync();
              } else {
                try {
                  await authFetch("/api/pbi/refresh", { method: "POST" });
                  if (onRefresh) onRefresh();
                } catch (e) {
                  console.error("Live sync failed:", e);
                }
              }
            }}
            disabled={isLiveSyncing || isRefreshing}
            className="h-6 sm:h-6 px-1.5 text-[10px] sm:text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 border-cyan-500/30 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 bg-white dark:bg-[#181920] flex items-center gap-1 cursor-pointer"
            title="Povuci najnovije live podatke sa servera (Fabric & SQL)"
          >
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75 ${isLiveSyncing ? "duration-500" : ""}`}></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="hidden sm:inline font-mono">LIVE</span>
          </Button>
        )}

        {/* Refresh Action */}
        {refresh && onRefresh && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="h-6 sm:h-6 px-1.5 text-[11px] sm:text-xs font-semibold border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920]"
            title="Osvježi podatke"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-cyan-500" : ""}`} />
          </Button>
        )}

        {/* Excel Export Action */}
        {excel && (
          <Button
            size="sm"
            variant="outline"
            onClick={onExportExcel || handleDefaultExportExcel}
            disabled={isExportingExcel || isDefaultExportingExcel}
            className="h-6 sm:h-6 px-1 sm:px-1 text-[11px] sm:text-xs font-semibold text-emerald-600 dark:text-emerald-400 border-slate-200 dark:border-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 bg-white dark:bg-[#181920]"
            title="Eksportuj u Excel"
          >
            {isExportingExcel || isDefaultExportingExcel ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline ml-1 font-mono">{excelLabel}</span>
          </Button>
        )}

        {/* PDF Export Action */}
        {pdf && (
          <Button
            size="sm"
            variant="outline"
            onClick={onExportPdf || handleDefaultExportPdf}
            disabled={isExportingPdf}
            className="h-6 sm:h-6 px-1 sm:px-1 text-[11px] sm:text-xs font-semibold text-rose-600 dark:text-rose-400 border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 bg-white dark:bg-[#181920]"
            title="Eksportuj u PDF"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline ml-1 font-mono">{pdfLabel}</span>
          </Button>
        )}

        {/* Export Extra Actions Slot (npr. Kolegij izvještaj pored XLSX i PDF) */}
        {exportExtraActions}

        {/* Share Action */}
        {share && onShare && (
          <Button
            size="sm"
            variant="outline"
            onClick={onShare}
            className={`h-6 sm:h-6 px-1 text-[11px] sm:text-xs font-semibold border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] ${
              copied ? "text-emerald-600 border-emerald-500/40" : ""
            }`}
            title="Podijeli link sa filterima"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline ml-0 font-mono">{copied ? "Kopirano" : ""}</span>
          </Button>
        )}

        {/* Fullscreen Action */}
        {fullscreen && onToggleFullscreen && (
          <Button
            size="sm"
            variant="outline"
            onClick={onToggleFullscreen}
            className="h-6 sm:h-6 px-1 text-[11px] sm:text-xs font-semibold border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920]"
            title={isFullscreen ? "Izađi iz Fullscreena" : "Fullscreen prikaz"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </Button>
        )}
      </div>
    </div>
  );
}
