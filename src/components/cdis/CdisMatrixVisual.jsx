"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  ChevronRight,
  ChevronDown,
  Truck,
  Package,
  Boxes,
  Loader2,
  X,
  Filter,
  Search,
  Check,
  AlertCircle,
} from "lucide-react";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

export { formatNumberEU, formatPercentEU };

/**
 * Interactive Column Multi-Filter Popover Dropdown
 */
function ColumnMultiFilterPopover({
  title = "Stavke",
  allOptions = [],
  selectedValues = [],
  onFilterChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return allOptions;
    const q = search.toLowerCase();
    return allOptions.filter((opt) =>
      (opt.label || opt.id || opt.Dobavljac || "").toLowerCase().includes(q)
    );
  }, [allOptions, search]);

  const handleToggleOption = (id) => {
    if (!onFilterChange) return;
    if (selectedValues.includes(id)) {
      onFilterChange(selectedValues.filter((v) => v !== id));
    } else {
      onFilterChange([...selectedValues, id]);
    }
  };

  const handleSelectAllVisible = () => {
    if (!onFilterChange) return;
    const visibleIds = filteredOptions.map((opt) => opt.id || opt.label);
    const newSelected = Array.from(new Set([...selectedValues, ...visibleIds]));
    onFilterChange(newSelected);
  };

  const handleDeselectAllVisible = () => {
    if (!onFilterChange) return;
    const visibleIds = new Set(filteredOptions.map((opt) => opt.id || opt.label));
    onFilterChange(selectedValues.filter((id) => !visibleIds.has(id)));
  };

  const handleInvertVisible = () => {
    if (!onFilterChange) return;
    const visibleIds = filteredOptions.map((opt) => opt.id || opt.label);
    const visibleSet = new Set(visibleIds);
    const inverted = visibleIds.filter((id) => !selectedValues.includes(id));
    const remaining = selectedValues.filter((id) => !visibleSet.has(id));
    onFilterChange([...remaining, ...inverted]);
  };

  const handleClearAll = (e) => {
    e?.stopPropagation?.();
    if (onFilterChange) onFilterChange([]);
    setSearch("");
  };

  const isActive = selectedValues && selectedValues.length > 0;

  // Calculate quick stats of selected items
  const selectedStats = useMemo(() => {
    if (!isActive) return null;
    const selectedSet = new Set(selectedValues);
    let totalNv = 0;
    let totalArt = 0;
    allOptions.forEach((opt) => {
      const key = opt.id || opt.label;
      if (selectedSet.has(key)) {
        totalNv += Number(opt.Total_NV || Number(opt.NV_CD || 0) + Number(opt.NV_Amb || 0) || 0);
        totalArt += Number(opt.Total_Art || 1);
      }
    });
    return { totalNv, totalArt };
  }, [isActive, selectedValues, allOptions]);

  return (
    <div className="relative inline-flex items-center" onClick={(e) => e.stopPropagation()}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`p-1 rounded-md transition-all flex items-center gap-1 text-[9px] font-bold cursor-pointer ${
              isActive
                ? "bg-blue-600 dark:bg-blue-500 text-white shadow-sm hover:bg-blue-700"
                : "text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-800"
            }`}
            title={
              isActive
                ? `Aktivno ${selectedValues.length} filtera (Kliknite za izmjenu)`
                : `Filtriraj po (${title})`
            }
          >
            <Filter className="w-3 h-3" />
            {isActive && (
              <span className="flex items-center gap-0.5">
                <span>{selectedValues.length}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={handleClearAll}
                  className="hover:bg-blue-700/80 p-0.5 rounded-full ml-0.5 cursor-pointer inline-flex items-center justify-center"
                  title="Poništi filter za ovu kolonu"
                >
                  <X className="w-2.5 h-2.5" />
                </span>
              </span>
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="w-80 sm:w-96 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 flex flex-col gap-2"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="p-1 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Filter className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Filtriraj: {title}
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {isActive
                    ? `Odabrano ${selectedValues.length} od ${allOptions.length}`
                    : `Prikazuje se svih ${allOptions.length} stavki`}
                </p>
              </div>
            </div>

            {isActive && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[10px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
                Poništi sve
              </button>
            )}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Pretraži ${title.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center justify-between text-[10px] font-semibold px-0.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleSelectAllVisible}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Odaberi sve ({filteredOptions.length})
              </button>
              <button
                type="button"
                onClick={handleDeselectAllVisible}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Očisti
              </button>
              <button
                type="button"
                onClick={handleInvertVisible}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Invertuj
              </button>
            </div>
          </div>

          {/* Options Checkbox List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800 p-0.5">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Nema stavki koje odgovaraju pretrazi &quot;{search}&quot;.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const optKey = opt.id || opt.label;
                const isChecked = selectedValues.includes(optKey);
                const nvVal = Number(
                  opt.Total_NV || Number(opt.NV_CD || 0) + Number(opt.NV_Amb || 0) || 0
                );

                return (
                  <label
                    key={optKey}
                    className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors text-xs select-none ${
                      isChecked
                        ? "bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleOption(optKey)}
                        className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5 shrink-0"
                      />
                      <span className="truncate text-[11px]" title={opt.label || optKey}>
                        {opt.label || optKey}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 text-[10px] tabular-nums font-mono text-slate-500 dark:text-slate-400">
                      {opt.Total_Art !== undefined && (
                        <span className="px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-[9.5px]">
                          {formatNumberEU(opt.Total_Art, 0)} art
                        </span>
                      )}
                      {nvVal > 0 && (
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {formatNumberEU(nvVal, 0)} KM
                        </span>
                      )}
                    </div>
                  </label>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-[11px]">
            {selectedStats && (
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                Ukupno:{" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatNumberEU(selectedStats.totalNv, 0)} KM
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Zatvori ({selectedValues.length})
              </button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function CdisMatrixVisual({
  title,
  mobileTitle,
  subtitle,
  icon: Icon = Truck,
  type = "supplier", // "supplier" or "article"
  rows = [],
  totalRow = null,
  selectedKey = null,
  onSelect = null,
  onClearSelection = null,
  isTree = false,
  controlledExpanded = null,
  onToggleExpand = null,
  defaultSort = null,
  heightClass = "h-full min-h-0",
  isLoading = false,
  isPartial = false,
  partialTooltip = "",
  // Multi-Filter Prop
  multiFilter = null, // { activeValues: string[], onFilterChange: func, allOptions: Array, filterTitle: string }
  hiddenColumnKeys = null,
}) {
  const [internalExpanded, setInternalExpanded] = useState(() => new Set());
  // Progressive windowing limit of child rows per expanded node (default 100)
  const [visibleCounts, setVisibleCounts] = useState({});

  // Progressive infinite scrolling limit for top-level rows (default 60)
  const INITIAL_ROW_LIMIT = 60;
  const ROW_CHUNK_SIZE = 50;
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_ROW_LIMIT);

  // Sorting state: field (e.g. Total_NV, NV_CD, CD_Pct, etc.) and direction ('desc' | 'asc')
  const [sortConfig, setSortConfig] = useState(() => {
    if (defaultSort) return defaultSort;
    return { field: "Total_NV", direction: "desc" };
  });

  useEffect(() => {
    if (defaultSort) {
      setSortConfig(defaultSort);
    }
  }, [defaultSort]);

  const activeExpanded = controlledExpanded || internalExpanded;

  const toggleExpand = (nodeId, e) => {
    e.stopPropagation();
    if (onToggleExpand) {
      onToggleExpand(nodeId);
    } else {
      setInternalExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(nodeId)) next.delete(nodeId);
        else next.add(nodeId);
        return next;
      });
    }
  };

  const handleSort = (field) => {
    setSortConfig((prev) => {
      if (prev && prev.field === field) {
        if (prev.direction === "desc") {
          return { field, direction: "asc" };
        } else if (prev.direction === "asc") {
          return null; // reset sort
        }
      }
      return { field, direction: "desc" };
    });
  };

  // Sort rows based on sortConfig - only sorts children for actively expanded nodes to avoid freezing
  const sortedRows = useMemo(() => {
    let list = [...(rows || [])];
    if (!sortConfig) return list;

    const { field, direction } = sortConfig;
    const factor = direction === "desc" ? -1 : 1;

    const compareFn = (a, b) => {
      if (field === "label" || field === "Dobavljac" || field === "Artikal") {
        return (
          factor *
          (a.label || "").localeCompare(b.label || "", undefined, {
            numeric: true,
            sensitivity: "base",
          })
        );
      }
      const valA = Number(a[field] ?? 0);
      const valB = Number(b[field] ?? 0);
      return factor * (valA - valB);
    };

    list.sort(compareFn);

    if (isTree) {
      list = list.map((node) => {
        if (activeExpanded.has(node.id) && node.children && node.children.length > 0) {
          const sortedChildren = [...node.children].sort(compareFn);
          return { ...node, children: sortedChildren };
        }
        return node;
      });
    }

    return list;
  }, [rows, sortConfig, isTree, activeExpanded]);

  // Reset infinite scroll limit when rows or sorting change
  useEffect(() => {
    setVisibleLimit(INITIAL_ROW_LIMIT);
  }, [rows?.length, sortConfig]);

  // Handle scroll near bottom to progressively load more rows
  const handleContainerScroll = React.useCallback((e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + clientHeight) < 250) {
      setVisibleLimit((prev) => {
        if (prev < sortedRows.length) {
          return Math.min(prev + ROW_CHUNK_SIZE, sortedRows.length);
        }
        return prev;
      });
    }
  }, [sortedRows.length]);

  // Slice rows according to current lazy infinite loading limit
  const displayedRows = useMemo(() => {
    return sortedRows.slice(0, visibleLimit);
  }, [sortedRows, visibleLimit]);

  // Dynamically calculate table total from server totalRow or sum top-level rows
  const calculatedTotal = useMemo(() => {
    if (totalRow) {
      return totalRow;
    }

    if (!rows || rows.length === 0) {
      return {
        CD_Art: 0,
        NV_CD: 0,
        MpI_CD: 0,
        CD_Pct: 0,
        Amb_Art: 0,
        NV_Amb: 0,
        MpI_Amb: 0,
        AMB_Pct: 0,
        Total_Art: 0,
        Total_NV: 0,
        Total_MpI: 0,
        Total_Pct: 1.0,
      };
    }

    let sumCdArt = 0;
    let sumCdNv = 0;
    let sumCdMpi = 0;
    let sumAmbArt = 0;
    let sumAmbNv = 0;
    let sumAmbMpi = 0;
    let sumTotalArt = 0;

    for (const r of rows) {
      sumCdArt += Number(r.CD_Art || 0);
      sumCdNv += Number(r.NV_CD || 0);
      sumCdMpi += Number(r.MpI_CD || 0);
      sumAmbArt += Number(r.Amb_Art || 0);
      sumAmbNv += Number(r.NV_Amb || 0);
      sumAmbMpi += Number(r.MpI_Amb || 0);
      sumTotalArt += Number(r.Total_Art || (type === "article" ? 1 : 0));
    }
    const sumTotalNv = sumCdNv + sumAmbNv;
    const sumTotalMpi = sumCdMpi + sumAmbMpi;

    return {
      CD_Art: sumCdArt,
      NV_CD: sumCdNv,
      MpI_CD: sumCdMpi,
      CD_Pct: sumTotalNv > 0 ? sumCdNv / sumTotalNv : 0,
      Amb_Art: sumAmbArt,
      NV_Amb: sumAmbNv,
      MpI_Amb: sumAmbMpi,
      AMB_Pct: sumTotalNv > 0 ? sumAmbNv / sumTotalNv : 0,
      Total_Art: sumTotalArt,
      Total_NV: sumTotalNv,
      Total_MpI: sumTotalMpi,
      Total_Pct: 1.0,
    };
  }, [rows, totalRow, type]);

  // Determine if only a subset/top slice of data is currently loaded
  const effectiveIsPartial =
    isPartial ||
    (type === "article" &&
      totalRow &&
      Number(totalRow.Total_Art || 0) > rows.length &&
      rows.length >= 2000);

  const defaultPartialTooltip =
    partialTooltip ||
    `Prikazani podaci predstavljaju uzorak od najznačajnijih ${formatNumberEU(
      rows.length,
      0
    )} artikala (Top SKU) po nabavnoj vrijednosti. Zbir u tabeli obuhvata prikazane stavke. Za prikaz 100% artikala i tačnog zbira odaberite ili filtrirajte pojedinačnog dobavljača.`;

  // Helper to render sortable column header cell with minimal auto-fit width
  const renderSortTh = (field, label, extraClass = "") => {
    const isSorted = sortConfig && sortConfig.field === field;
    const dir = isSorted ? sortConfig.direction : null;

    return (
      <th
        onClick={() => handleSort(field)}
        className={`w-1 py-0.5 px-1 sm:px-1.5 text-right border-r border-slate-200/70 dark:border-slate-800/70 cursor-pointer select-none transition-colors hover:bg-slate-200/80 dark:hover:bg-slate-800/80 whitespace-nowrap text-[8.5px] sm:text-[9px] font-bold ${
          isSorted
            ? "bg-cyan-500/15 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200"
            : "text-slate-600 dark:text-slate-400"
        } ${extraClass}`}
        title={`Sortiraj po (${label})`}
      >
        <div className="flex items-center justify-end gap-0.5">
          <span>{label}</span>
          {isSorted && (
            <span className="text-[7.5px] text-cyan-600 dark:text-cyan-400 font-black">
              {dir === "desc" ? "↓" : "↑"}
            </span>
          )}
        </div>
      </th>
    );
  };

  const isHidden = useCallback(
    (key) => {
      if (!hiddenColumnKeys) return false;
      if (hiddenColumnKeys instanceof Set) return hiddenColumnKeys.has(key);
      if (Array.isArray(hiddenColumnKeys)) return hiddenColumnKeys.includes(key);
      return false;
    },
    [hiddenColumnKeys]
  );

  const isSupplier = type === "supplier";
  const hasItemCounts = isSupplier || isTree;
  const showCdArt = hasItemCounts && !isHidden("CD_Art");
  const showCdNv = !isHidden("NV_CD");
  const showCdMpi = !isHidden("MpI_CD");
  const showCdPct = !isHidden("CD_Pct");
  const colCountCD = (showCdArt ? 1 : 0) + (showCdNv ? 1 : 0) + (showCdMpi ? 1 : 0) + (showCdPct ? 1 : 0);

  const showAmbArt = hasItemCounts && !isHidden("Amb_Art");
  const showAmbNv = !isHidden("NV_Amb");
  const showAmbMpi = !isHidden("MpI_Amb");
  const showAmbPct = !isHidden("AMB_Pct");
  const colCountAmb = (showAmbArt ? 1 : 0) + (showAmbNv ? 1 : 0) + (showAmbMpi ? 1 : 0) + (showAmbPct ? 1 : 0);

  const showTotalArt = hasItemCounts && !isHidden("Total_Art");
  const showTotalNv = !isHidden("Total_NV");
  const showTotalMpi = !isHidden("Total_MpI");
  const showTotalPct = !isHidden("Total_Pct");
  const colCountTotal = (showTotalArt ? 1 : 0) + (showTotalNv ? 1 : 0) + (showTotalMpi ? 1 : 0) + (showTotalPct ? 1 : 0);

  const totalColSpan = 1 + colCountCD + colCountAmb + colCountTotal;

  return (
    <div
      className={`flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden min-h-0 w-full ${heightClass}`}
    >
      {/* Table Scrollable Container */}
      <div
        onScroll={handleContainerScroll}
        className="flex-1 min-h-0 overflow-auto overscroll-contain select-none relative"
      >
        <table className="w-full border-collapse border-spacing-0 text-left table-auto">
          {/* Header Tier 1 & Tier 2 */}
          <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 shadow-sm">
            {/* Super Header Tier 1 */}
            <tr className="border-b border-slate-200 dark:border-slate-800 text-[9.5px] sm:text-[10px] font-bold">
              {/* First Cell: Row Header Title with Column Multi-Filter */}
              <th
                rowSpan={2}
                onClick={() => handleSort("label")}
                className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-950 py-0.5 px-1.5 min-w-[120px] sm:min-w-[140px] max-w-[240px] border-r border-slate-300 dark:border-slate-700 cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] align-middle text-left"
                title="Sortiraj po nazivu / šifri"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1 min-w-0">
                    <div className="p-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                      <Icon className="w-3 h-3" />
                    </div>
                    <span className="font-bold text-[9.5px] sm:text-[10px] text-slate-900 dark:text-white truncate">
                      <span className="hidden sm:inline">{title}</span>
                      <span className="sm:hidden">{mobileTitle || title}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {/* Multi-Filter Dropdown Trigger Button */}
                    {multiFilter && (
                      <ColumnMultiFilterPopover
                        title={multiFilter.filterTitle || (isSupplier ? "Dobavljači" : "Artikli")}
                        allOptions={multiFilter.allOptions || rows}
                        selectedValues={multiFilter.activeValues || []}
                        onFilterChange={multiFilter.onFilterChange}
                      />
                    )}

                    {/* Check if rows represent WMS zone parent rows */}
                    {rows.some((r) => r.isZone) ? (
                      <span
                        className="text-[8px] font-mono font-bold uppercase px-1 py-0.2 rounded bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0"
                        title={`Ukupno ${rows.length} WMS zona${totalRow?.Total_Art ? ` (${formatNumberEU(totalRow.Total_Art, 0)} artikala)` : ""}`}
                      >
                        {rows.length} zona
                      </span>
                    ) : effectiveIsPartial ? (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[8px] sm:text-[8.5px] font-semibold rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0"
                        title={defaultPartialTooltip}
                      >
                        <AlertCircle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="hidden sm:inline">Top {formatNumberEU(rows.length, 0)}</span>
                        <span className="sm:hidden">Top</span>
                      </span>
                    ) : (
                      <span
                        className="text-[8px] font-mono font-bold uppercase px-0.5 py-0.2 rounded bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                        title={`Ukupno stavki: ${formatNumberEU(rows.length, 0)}`}
                      >
                        {formatNumberEU(rows.length, 0)}
                      </span>
                    )}
                    {sortConfig?.field === "label" && (
                      <span className="text-[8px] text-cyan-600 font-black">
                        {sortConfig.direction === "desc" ? "↓" : "↑"}
                      </span>
                    )}
                  </div>
                </div>
              </th>

              {/* Central Distribution Group Super-Header */}
              {colCountCD > 0 && (
                <th
                  colSpan={colCountCD}
                  className="py-0.5 px-1 text-center bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border-r border-slate-300 dark:border-slate-700 text-[9px] sm:text-[9.5px] font-bold tracking-tight uppercase whitespace-nowrap"
                  title="Centralna Distribucija (CD)"
                >
                  Centralna (CD)
                </th>
              )}

              {/* Ambulant Distribution Group Super-Header */}
              {colCountAmb > 0 && (
                <th
                  colSpan={colCountAmb}
                  className="py-0.5 px-1 text-center bg-amber-100/70 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-r border-slate-300 dark:border-slate-700 text-[9px] sm:text-[9.5px] font-bold tracking-tight uppercase whitespace-nowrap"
                  title="Ambulantna Distribucija (Amb)"
                >
                  Ambulantna (Amb)
                </th>
              )}

              {/* Total Group Super-Header */}
              {colCountTotal > 0 && (
                <th
                  colSpan={colCountTotal}
                  className="py-0.5 px-1 text-center bg-blue-100/70 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 border-r border-slate-300 dark:border-slate-700 text-[9px] sm:text-[9.5px] font-bold tracking-tight uppercase whitespace-nowrap"
                  title={effectiveIsPartial ? defaultPartialTooltip : "Ukupno (CD + Amb)"}
                >
                  <div className="flex items-center justify-center gap-0.5">
                    <span>Ukupno</span>
                  </div>
                </th>
              )}
            </tr>

            {/* Sub-Header Tier 2 with Sortable Columns */}
            <tr className="border-b border-slate-300 dark:border-slate-700 text-[8.5px] sm:text-[9px] uppercase tracking-tight text-slate-500 dark:text-slate-400 font-bold">
              {/* CD Sub-columns */}
              {showCdArt && renderSortTh("CD_Art", "ART")}
              {showCdNv && renderSortTh("NV_CD", "NV")}
              {showCdMpi && renderSortTh("MpI_CD", "MpI", "text-indigo-700 dark:text-indigo-400")}
              {showCdPct && renderSortTh(
                "CD_Pct",
                "%",
                "border-r-2 border-slate-300 dark:border-slate-700 font-bold text-emerald-700 dark:text-emerald-400"
              )}

              {/* Amb Sub-columns */}
              {showAmbArt && renderSortTh("Amb_Art", "ART")}
              {showAmbNv && renderSortTh("NV_Amb", "NV")}
              {showAmbMpi && renderSortTh("MpI_Amb", "MpI", "text-indigo-700 dark:text-indigo-400")}
              {showAmbPct && renderSortTh(
                "AMB_Pct",
                "%",
                "border-r-2 border-slate-300 dark:border-slate-700 font-bold text-amber-700 dark:text-amber-400"
              )}

              {/* Total Sub-columns */}
              {showTotalArt && renderSortTh("Total_Art", "ART")}
              {showTotalNv && renderSortTh("Total_NV", "NV")}
              {showTotalMpi && renderSortTh("Total_MpI", "MpI", "text-indigo-700 dark:text-indigo-400")}
              {showTotalPct && renderSortTh("Total_Pct", "%", "font-bold text-slate-800 dark:text-slate-200")}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
            {sortedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={totalColSpan}
                  className="py-6 text-center text-xs text-slate-400 font-medium italic"
                >
                  {isLoading ? "Učitavanje podataka..." : "Nema podataka za odabrane kriterije."}
                </td>
              </tr>
            ) : (
              displayedRows.map((row, rowIndex) => {
                const isExpanded = activeExpanded.has(row.id);
                const isSelected = selectedKey === row.id || selectedKey === row.label;
                const hasChildren = isTree && row.children && row.children.length > 0;

                const rowCdNv = Number(row.NV_CD || 0);
                const rowAmbNv = Number(row.NV_Amb || 0);
                const rowTotalNv = rowCdNv + rowAmbNv;
                const rowCdMpi = Number(row.MpI_CD || 0);
                const rowAmbMpi = Number(row.MpI_Amb || 0);
                const rowTotalMpi = Number(row.Total_MpI ?? (rowCdMpi + rowAmbMpi)) || 0;
                const rowCdPct = rowTotalNv > 0 ? rowCdNv / rowTotalNv : 0;
                const rowAmbPct = rowTotalNv > 0 ? rowAmbNv / rowTotalNv : 0;
                const totalBaseNv = Number(totalRow?.Total_NV || calculatedTotal?.Total_NV || 0);
                const rowTotalPct = totalBaseNv > 0 ? rowTotalNv / totalBaseNv : (row.Total_Pct || 0);

                return (
                  <React.Fragment key={`${row.id || "row"}_${rowIndex}`}>
                    {/* Primary Row */}
                    <tr
                      onClick={(e) => {
                        if (row.isZone) {
                          toggleExpand(row.id, e);
                        } else if (onSelect) {
                          onSelect(row, e);
                        }
                      }}
                      className={`cursor-pointer transition-colors group ${
                        isSelected
                          ? "bg-cyan-500/15 dark:bg-cyan-950/40 font-semibold"
                          : row.isZone
                          ? "bg-slate-100/90 dark:bg-slate-800/60 font-semibold hover:bg-slate-200/80 dark:hover:bg-slate-700/60"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      {/* Row Label (Sticky Column) */}
                      <td
                        className={`sticky left-0 z-10 py-0.5 px-1.5 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] min-w-[120px] sm:min-w-[140px] max-w-[240px] truncate text-[9.5px] sm:text-[10px] ${
                          row.isZone
                            ? "bg-slate-100 group-hover:bg-slate-200/80 dark:bg-slate-800 dark:group-hover:bg-slate-700 font-bold text-slate-900 dark:text-slate-100"
                            : "bg-white group-hover:bg-slate-50 dark:bg-slate-900 dark:group-hover:bg-slate-800/50 font-medium"
                        }`}
                      >
                        <div className="flex items-center gap-1 truncate">
                          {isTree && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpand(row.id, e);
                              }}
                              className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500 shrink-0"
                              title={isExpanded ? "Skupi" : "Proširi"}
                            >
                              {row.isLoadingChildren ? (
                                <Loader2 className="w-2.5 h-2.5 animate-spin text-cyan-600" />
                              ) : isExpanded ? (
                                <ChevronDown className="w-2.5 h-2.5" />
                              ) : (
                                <ChevronRight className="w-2.5 h-2.5" />
                              )}
                            </button>
                          )}
                          {row.isZone && row.zoneCode && (
                            <span
                              className="inline-flex items-center justify-center px-1 py-0.2 rounded text-[7.5px] font-black shrink-0 border uppercase tracking-wider"
                              style={{
                                backgroundColor: row.zoneColor || "#cbd5e1",
                                color: row.zoneTextColor || "#0f172a",
                                borderColor: row.zoneBorderColor || "#94a3b8",
                              }}
                              title={`WMS Zona: ${row.zoneCode}`}
                            >
                              {row.zoneCode}
                            </span>
                          )}
                          <span
                            className={`truncate ${
                              isSelected
                                ? "text-cyan-800 dark:text-cyan-300 font-bold"
                                : row.isZone
                                ? "text-slate-900 dark:text-slate-100 font-bold"
                                : "text-slate-800 dark:text-slate-200"
                            }`}
                            title={row.label}
                          >
                            {row.label}
                          </span>
                        </div>
                      </td>

                      {/* CD Columns */}
                      {showCdArt && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "font-normal text-slate-700 dark:text-slate-300"}`}>
                          {row.CD_Art > 0 ? formatNumberEU(row.CD_Art, 0) : "-"}
                        </td>
                      )}
                      {showCdNv && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "font-normal text-slate-700 dark:text-slate-300"}`}>
                          {rowCdNv > 0 ? formatNumberEU(rowCdNv, 0) : "-"}
                        </td>
                      )}
                      {showCdMpi && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-indigo-800 dark:text-indigo-300" : "font-normal text-indigo-700 dark:text-indigo-300"}`}>
                          {rowCdMpi !== 0 ? formatNumberEU(rowCdMpi, 0) : "-"}
                        </td>
                      )}
                      {showCdPct && (
                        <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap text-emerald-700 dark:text-emerald-400 font-bold">
                          {rowCdPct > 0 ? formatPercentEU(rowCdPct) : "-"}
                        </td>
                      )}

                      {/* Amb Columns */}
                      {showAmbArt && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "font-normal text-slate-700 dark:text-slate-300"}`}>
                          {row.Amb_Art > 0 ? formatNumberEU(row.Amb_Art, 0) : "-"}
                        </td>
                      )}
                      {showAmbNv && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "font-normal text-slate-700 dark:text-slate-300"}`}>
                          {rowAmbNv > 0 ? formatNumberEU(rowAmbNv, 0) : "-"}
                        </td>
                      )}
                      {showAmbMpi && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-indigo-800 dark:text-indigo-300" : "font-normal text-indigo-700 dark:text-indigo-300"}`}>
                          {rowAmbMpi !== 0 ? formatNumberEU(rowAmbMpi, 0) : "-"}
                        </td>
                      )}
                      {showAmbPct && (
                        <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap text-amber-700 dark:text-amber-400 font-bold">
                          {rowAmbPct > 0 ? formatPercentEU(rowAmbPct) : "-"}
                        </td>
                      )}

                      {/* Total Columns */}
                      {showTotalArt && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "font-normal text-slate-700 dark:text-slate-300"}`}>
                          {row.Total_Art > 0 ? formatNumberEU(row.Total_Art, 0) : "-"}
                        </td>
                      )}
                      {showTotalNv && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "font-medium text-slate-800 dark:text-slate-100"}`}>
                          {formatNumberEU(rowTotalNv, 0)}
                        </td>
                      )}
                      {showTotalMpi && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap ${row.isZone ? "font-bold text-indigo-800 dark:text-indigo-300" : "font-medium text-indigo-700 dark:text-indigo-300"}`}>
                          {rowTotalMpi !== 0 ? formatNumberEU(rowTotalMpi, 0) : "-"}
                        </td>
                      )}
                      {showTotalPct && (
                        <td className={`w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter whitespace-nowrap ${row.isZone ? "font-bold text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 font-normal"}`}>
                          {rowTotalPct > 0 ? formatPercentEU(rowTotalPct) : "-"}
                        </td>
                      )}
                    </tr>

                    {/* Child Rows when Expanded (Hierarchical Drilldown) */}
                    {isExpanded &&
                      hasChildren &&
                      (() => {
                        const currentLimit = visibleCounts[row.id] || 100;
                        const visibleChildren = row.children.slice(0, currentLimit);
                        const hasMore = row.children.length > currentLimit;

                        return (
                          <React.Fragment>
                            {visibleChildren.map((child, cIdx) => {
                              const childCdNv = Number(child.NV_CD || 0);
                              const childAmbNv = Number(child.NV_Amb || 0);
                              const childTotalNv = childCdNv + childAmbNv;
                              const childCdMpi = Number(child.MpI_CD || 0);
                              const childAmbMpi = Number(child.MpI_Amb || 0);
                              const childTotalMpi = Number(child.Total_MpI ?? (childCdMpi + childAmbMpi)) || 0;
                              const childCdPct = rowCdNv > 0 ? childCdNv / rowCdNv : 0;
                              const childAmbPct = rowAmbNv > 0 ? childAmbNv / rowAmbNv : 0;
                              const childTotalPct = rowTotalNv > 0 ? childTotalNv / rowTotalNv : (child.Total_Pct || 0);

                              return (
                                <tr
                                  key={`${child.id || "child"}_${cIdx}`}
                                  onClick={(e) => onSelect && onSelect(child, e)}
                                  className="bg-slate-50/70 dark:bg-slate-950/60 hover:bg-slate-100/70 dark:hover:bg-slate-900 transition-colors border-b border-slate-100 dark:border-slate-800 cursor-pointer"
                                >
                                  {/* Child Label */}
                                  <td className="sticky left-0 z-10 bg-slate-50/95 dark:bg-slate-950/95 py-0.5 pl-5 pr-1.5 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] min-w-[120px] sm:min-w-[140px] max-w-[240px] truncate text-[8.5px] sm:text-[9px]">
                                    <div className="flex items-center gap-1 min-w-0 truncate">
                                      <span
                                        className="text-slate-800 dark:text-slate-200 font-medium truncate"
                                        title={`${child.label}${child.Dobavljac ? ` (${child.Dobavljac})` : ""}`}
                                      >
                                        ↳ {child.label}
                                      </span>
                                      {child.Dobavljac && (
                                        <span
                                          className="text-[7.5px] text-slate-400 dark:text-slate-500 font-normal truncate hidden sm:inline"
                                          title={`Dobavljač: ${child.Dobavljac}`}
                                        >
                                          ({child.Dobavljac})
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  {/* Child CD */}
                                  {showCdArt && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-slate-500">
                                      {child.CD_Art > 0 ? formatNumberEU(child.CD_Art, 0) : "-"}
                                    </td>
                                  )}
                                  {showCdNv && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-slate-600 dark:text-slate-300">
                                      {childCdNv > 0 ? formatNumberEU(childCdNv, 0) : "-"}
                                    </td>
                                  )}
                                  {showCdMpi && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-indigo-600 dark:text-indigo-300">
                                      {childCdMpi !== 0 ? formatNumberEU(childCdMpi, 0) : "-"}
                                    </td>
                                  )}
                                  {showCdPct && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                                      {childCdPct > 0 ? formatPercentEU(childCdPct) : "-"}
                                    </td>
                                  )}

                                  {/* Child Amb */}
                                  {showAmbArt && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-slate-500">
                                      {child.Amb_Art > 0 ? formatNumberEU(child.Amb_Art, 0) : "-"}
                                    </td>
                                  )}
                                  {showAmbNv && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-slate-600 dark:text-slate-300">
                                      {childAmbNv > 0 ? formatNumberEU(childAmbNv, 0) : "-"}
                                    </td>
                                  )}
                                  {showAmbMpi && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-indigo-600 dark:text-indigo-300">
                                      {childAmbMpi !== 0 ? formatNumberEU(childAmbMpi, 0) : "-"}
                                    </td>
                                  )}
                                  {showAmbPct && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap text-amber-700 dark:text-amber-400">
                                      {childAmbPct > 0 ? formatPercentEU(childAmbPct) : "-"}
                                    </td>
                                  )}

                                  {/* Child Total */}
                                  {showTotalArt && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal text-slate-500">
                                      {child.Total_Art > 0 ? formatNumberEU(child.Total_Art, 0) : "-"}
                                    </td>
                                  )}
                                  {showTotalNv && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-medium text-slate-700 dark:text-slate-200">
                                      {formatNumberEU(childTotalNv, 0)}
                                    </td>
                                  )}
                                  {showTotalMpi && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-medium text-indigo-700 dark:text-indigo-300">
                                      {childTotalMpi !== 0 ? formatNumberEU(childTotalMpi, 0) : "-"}
                                    </td>
                                  )}
                                  {showTotalPct && (
                                    <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8px] sm:text-[8.5px] font-mono tracking-tighter whitespace-nowrap text-slate-500">
                                      {childTotalPct > 0 ? formatPercentEU(childTotalPct) : "-"}
                                    </td>
                                  )}
                                </tr>
                              );
                            })}

                            {/* Progressive windowing control row when supplier has more items than current slice */}
                            {hasMore && (
                              <tr
                                key={`${row.id}__more`}
                                className="bg-slate-100/75 dark:bg-slate-900/70 border-y border-slate-200 dark:border-slate-800"
                              >
                                <td
                                  colSpan={totalColSpan}
                                  className="py-1 px-2.5 text-[9px] text-slate-600 dark:text-slate-400 font-mono"
                                >
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <span className="flex items-center gap-1 text-[8.5px] sm:text-[9px]">
                                      <Boxes className="w-3 h-3 text-blue-500 shrink-0" />
                                      Prikazano{" "}
                                      <strong className="text-slate-900 dark:text-slate-100">
                                        {formatNumberEU(visibleChildren.length, 0)}
                                      </strong>{" "}
                                      od{" "}
                                      <strong className="text-slate-900 dark:text-slate-100">
                                        {formatNumberEU(row.children.length, 0)}
                                      </strong>{" "}
                                      artikala
                                      {row.Total_Art && Number(row.Total_Art) > row.children.length && (
                                        <span className="text-slate-400 dark:text-slate-500 font-normal ml-0.5">
                                          (od ukupno {formatNumberEU(row.Total_Art, 0)} u zoni)
                                        </span>
                                      )}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setVisibleCounts((prev) => ({
                                            ...prev,
                                            [row.id]: (prev[row.id] || 100) + 100,
                                          }));
                                        }}
                                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold border border-slate-300 dark:border-slate-700 text-[8.5px] transition-colors shadow-sm cursor-pointer"
                                        title="Učitaj dodatnih 100 artikala u tabelu"
                                      >
                                        + Prikaži još 100
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setVisibleCounts((prev) => ({
                                            ...prev,
                                            [row.id]: row.children.length,
                                          }));
                                        }}
                                        className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-800 text-[8.5px] transition-colors shadow-sm cursor-pointer"
                                        title="Prikaži sve artikle ovog dobavljača"
                                      >
                                        Prikaži sve ({formatNumberEU(row.children.length, 0)})
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })()}
                  </React.Fragment>
                );
              })
            )}

            {visibleLimit < sortedRows.length && (
              <tr className="bg-slate-50/70 dark:bg-slate-950/70 text-slate-500 font-mono text-[9px] border-t border-slate-200 dark:border-slate-800">
                <td colSpan={totalColSpan} className="py-2 px-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin text-cyan-500" />
                    <span>Prikazano {visibleLimit} od {sortedRows.length} stavki (skrolajte prema dolje za još)</span>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(sortedRows.length)}
                      className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline cursor-pointer ml-1"
                    >
                      [Prikaži sve]
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>

          {/* Grand Total Row (Sticky Bottom) */}
          {calculatedTotal && (
            <tfoot className="sticky bottom-0 z-20 bg-slate-100 dark:bg-slate-950 border-t-2 border-slate-300 dark:border-slate-700 font-bold text-slate-900 dark:text-slate-100 shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.08)]">
              <tr>
                <td className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-950 py-0.5 px-1.5 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] min-w-[120px] sm:min-w-[140px] max-w-[240px] text-[9.5px] sm:text-[10px] font-bold">
                  <span>Ukupno</span>
                </td>

                {/* CD Totals */}
                {showCdArt && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold"
                  >
                    {formatNumberEU(calculatedTotal.CD_Art, 0)}
                  </td>
                )}
                {showCdNv && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold"
                  >
                    {formatNumberEU(calculatedTotal.NV_CD, 0)}
                  </td>
                )}
                {showCdMpi && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold text-indigo-800 dark:text-indigo-300"
                  >
                    {formatNumberEU(calculatedTotal.MpI_CD || 0, 0)}
                  </td>
                )}
                {showCdPct && (
                  <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap text-emerald-700 dark:text-emerald-400 font-black">
                    {formatPercentEU(calculatedTotal.CD_Pct)}
                  </td>
                )}

                {/* Amb Totals */}
                {showAmbArt && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold"
                  >
                    {formatNumberEU(calculatedTotal.Amb_Art, 0)}
                  </td>
                )}
                {showAmbNv && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold"
                  >
                    {formatNumberEU(calculatedTotal.NV_Amb, 0)}
                  </td>
                )}
                {showAmbMpi && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold text-indigo-800 dark:text-indigo-300"
                  >
                    {formatNumberEU(calculatedTotal.MpI_Amb || 0, 0)}
                  </td>
                )}
                {showAmbPct && (
                  <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r-2 border-slate-300 dark:border-slate-700 whitespace-nowrap text-amber-700 dark:text-amber-400 font-black">
                    {formatPercentEU(calculatedTotal.AMB_Pct)}
                  </td>
                )}

                {/* Total Totals */}
                {showTotalArt && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-bold"
                  >
                    {formatNumberEU(calculatedTotal.Total_Art, 0)}
                  </td>
                )}
                {showTotalNv && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-black text-slate-900 dark:text-slate-100"
                  >
                    {formatNumberEU(calculatedTotal.Total_NV, 0)}
                  </td>
                )}
                {showTotalMpi && (
                  <td
                    className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-black text-indigo-800 dark:text-indigo-300"
                  >
                    {formatNumberEU(calculatedTotal.Total_MpI ?? ((calculatedTotal.MpI_CD || 0) + (calculatedTotal.MpI_Amb || 0)), 0)}
                  </td>
                )}
                {showTotalPct && (
                  <td className="w-1 py-0.5 px-1 sm:px-1.5 text-right tabular-nums text-[8.5px] sm:text-[9px] font-mono tracking-tighter whitespace-nowrap font-black">
                    100,00%
                  </td>
                )}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
