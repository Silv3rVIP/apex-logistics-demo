"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  ChevronRight,
  ChevronDown,
  Building2,
  Package,
  Calendar,
  Warehouse,
  Loader2,
  AlertCircle,
  Layers,
} from "lucide-react";
import { formatNumberEU } from "@/lib/utils";

export { formatNumberEU };

const INITIAL_ROW_LIMIT = 60;
const CHUNK_SIZE = 50;

export function VpMpMatrixVisual({
  title,
  mobileTitle,
  subtitle,
  icon: Icon = Building2,
  dimensionKey,
  rows = [],
  totalRow = null,
  source = "PL",
  selectedKeys = [],
  onSelect,
  onDrillThrough = null,
  isTree = false,
  controlledExpanded = null,
  onToggleExpand = null,
  defaultSort = null,
  heightClass = "h-[320px] min-h-0",
  hidePaleta = false,
  isLoading = false,
  hiddenColumnKeys = null,
}) {
  const [internalExpanded, setInternalExpanded] = useState(() => new Set());

  // Sorting state: field (Paleta, Stavki, Paketa, Komada, BrMasa, NV, label, monthNum, yearNum) and direction
  const [sortConfig, setSortConfig] = useState(() => {
    if (defaultSort) return defaultSort;
    return { field: "NV", direction: "desc" };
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
          return null; // reset
        }
      }
      return { field, direction: "desc" };
    });
  };

  // Sort rows based on sortConfig
  const sortedRows = useMemo(() => {
    let list = [...(rows || [])];
    if (!sortConfig) return list;

    const { field, direction } = sortConfig;
    const factor = direction === "desc" ? -1 : 1;

    const compareFn = (a, b) => {
      if (field === "monthNum" || field === "yearNum") {
        const keyA = a.yearNum ?? a.monthNum ?? a.rawKey ?? 0;
        const keyB = b.yearNum ?? b.monthNum ?? b.rawKey ?? 0;
        return factor * (keyA - keyB);
      }
      if (field === "label") {
        return factor * (a.label || "").localeCompare(b.label || "", undefined, { numeric: true, sensitivity: "base" });
      }
      const valA = Number(a[field] ?? 0);
      const valB = Number(b[field] ?? 0);
      return factor * (valA - valB);
    };

    list.sort(compareFn);

    if (isTree) {
      list = list.map((node) => {
        if (node.children && node.children.length > 0) {
          const sortedChildren = [...node.children].sort(compareFn);
          return { ...node, children: sortedChildren };
        }
        return node;
      });
    }

    return list;
  }, [rows, sortConfig, isTree]);

  // Progressive infinite scroll limit
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_ROW_LIMIT);

  useEffect(() => {
    setVisibleLimit(INITIAL_ROW_LIMIT);
  }, [rows, sortConfig]);

  const displayedRows = useMemo(() => {
    return sortedRows.slice(0, visibleLimit);
  }, [sortedRows, visibleLimit]);

  const handleContainerScroll = useCallback(
    (e) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      if (scrollHeight - scrollTop - clientHeight < 200) {
        setVisibleLimit((prev) => {
          if (prev < sortedRows.length) {
            return Math.min(prev + CHUNK_SIZE, sortedRows.length);
          }
          return prev;
        });
      }
    },
    [sortedRows.length]
  );

  // Sum of visible rows in this specific table (top-level rows)
  const visibleSum = useMemo(() => {
    const sum = {
      Paleta: 0,
      Stavki: 0,
      Paketa: 0,
      Komada: 0,
      BrMasa: 0,
      NV: 0,
    };

    for (const r of rows || []) {
      sum.Paleta += Number(r.Paleta || 0);
      sum.Stavki += Number(r.Stavki || 0);
      sum.Paketa += Number(r.Paketa || 0);
      sum.Komada += Number(r.Komada || 0);
      sum.BrMasa += Number(r.BrMasa || 0);
      sum.NV += Number(r.NV || 0);
    }

    return sum;
  }, [rows]);

  // Dynamically calculate table total: prioritize true server aggregate if available, otherwise calculate from rows
  const calculatedTotal = useMemo(() => {
    if (totalRow && totalRow.NV !== undefined) {
      return {
        ...totalRow,
        Paketa: totalRow.Paketa || visibleSum.Paketa,
        BrMasa: totalRow.BrMasa || visibleSum.BrMasa,
      };
    }

    if (!rows || rows.length === 0) {
      return { id: "total", label: "Ukupno", Paleta: 0, Stavki: 0, Paketa: 0, Komada: 0, BrMasa: 0, NV: 0 };
    }

    return { id: "total", label: "Ukupno", ...visibleSum };
  }, [rows, totalRow, visibleSum]);

  // Is this table rendering only a partial subset of the full filter? (e.g. TOP 500 articles / stores)
  const isPartial = useMemo(() => {
    // Dimension tables like Years and VPJs always list all items and are never truncated subsets
    if (dimensionKey === "year" || dimensionKey === "vpj") return false;
    if (!totalRow || totalRow.NV === undefined || !rows || rows.length === 0) return false;
    // Only considered partial if visible sum is strictly less than total due to TOP N limit
    const diff = Number(totalRow.NV || 0) - Number(visibleSum.NV || 0);
    return diff > 10;
  }, [dimensionKey, totalRow, visibleSum, rows]);

  // Helper to render sortable column header cell
  const renderSortTh = (field, label, extraClass = "") => {
    const isSorted = sortConfig && sortConfig.field === field;
    const dir = isSorted ? sortConfig.direction : null;

    return (
      <th
        onClick={() => handleSort(field)}
        className={`py-1 px-1 sm:px-2 text-right border-r border-slate-200/70 dark:border-slate-800/70 cursor-pointer select-none transition-colors hover:bg-slate-200/80 dark:hover:bg-slate-800/80 whitespace-nowrap text-[10px] sm:text-[10.5px] ${
          isSorted
            ? "bg-cyan-500/15 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200 font-bold"
            : "text-slate-700 dark:text-slate-300"
        } ${extraClass}`}
        title={`Sortiraj po (${label})`}
      >
        <div className="flex items-center justify-end gap-1">
          <span>{label}</span>
          {isSorted && (
            <span className="text-[9px] text-cyan-600 dark:text-cyan-400 font-black">
              {dir === "desc" ? "↓" : "↑"}
            </span>
          )}
        </div>
      </th>
    );
  };

  const isHidden = (key) => {
    if (!hiddenColumnKeys) return false;
    if (hiddenColumnKeys instanceof Set) return hiddenColumnKeys.has(key);
    if (Array.isArray(hiddenColumnKeys)) return hiddenColumnKeys.includes(key);
    return false;
  };

  // Renders metric cells for regular row
  const renderMetricCells = (r) => {
    if (!r) return null;
    return (
      <>
        {!hidePaleta && !isHidden("Paleta") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(r.Paleta)}
          </td>
        )}
        {!isHidden("Stavki") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(r.Stavki)}
          </td>
        )}
        {!isHidden("Paketa") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(r.Paketa)}
          </td>
        )}
        {!isHidden("Komada") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(r.Komada)}
          </td>
        )}
        {!isHidden("BrMasa") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap font-normal">
            {formatNumberEU(r.BrMasa)}
          </td>
        )}
        {!isHidden("NV") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight font-semibold text-emerald-700 dark:text-emerald-400 border-r border-slate-200/50 dark:border-slate-800/50 whitespace-nowrap">
            {formatNumberEU(r.NV)}
          </td>
        )}
      </>
    );
  };

  // Compact rendering for Grand Total numbers to keep table perfectly fitted
  const renderTotalMetricCells = (t) => {
    if (!t) return null;
    return (
      <>
        {!hidePaleta && !isHidden("Paleta") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-300 dark:border-slate-700 whitespace-nowrap font-black">
            {formatNumberEU(t.Paleta)}
          </td>
        )}
        {!isHidden("Stavki") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-300 dark:border-slate-700 whitespace-nowrap font-black">
            {formatNumberEU(t.Stavki)}
          </td>
        )}
        {!isHidden("Paketa") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-300 dark:border-slate-700 whitespace-nowrap font-black">
            {formatNumberEU(t.Paketa)}
          </td>
        )}
        {!isHidden("Komada") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-300 dark:border-slate-700 whitespace-nowrap font-black">
            {formatNumberEU(t.Komada)}
          </td>
        )}
        {!isHidden("BrMasa") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight border-r border-slate-300 dark:border-slate-700 whitespace-nowrap font-black">
            {formatNumberEU(t.BrMasa)}
          </td>
        )}
        {!isHidden("NV") && (
          <td className="py-0.5 px-1 sm:px-2 text-right tabular-nums text-[10px] sm:text-[11px] font-mono tracking-tight text-emerald-700 dark:text-emerald-300 border-r border-slate-300 dark:border-slate-700 whitespace-nowrap font-black">
            {formatNumberEU(t.NV)}
          </td>
        )}
      </>
    );
  };

  return (
    <div
      className={`flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden min-h-0 relative ${heightClass}`}
    >
      {/* Table Scrollable Container */}
      <div
        onScroll={handleContainerScroll}
        className="flex-1 min-h-0 overflow-auto overscroll-contain select-none relative"
      >
        <table className="w-full border-collapse border-spacing-0 text-left">
          {/* Header */}
          <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 shadow-sm">
            <tr className="border-b border-slate-300 dark:border-slate-700 text-[10px] font-bold">
              {/* First Cell: Responsive width (125px on mobile, 200px on desktop) */}
              <th
                onClick={() => {
                  if (dimensionKey === "year") {
                    handleSort("yearNum");
                  } else {
                    handleSort("label");
                  }
                }}
                className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-950 py-1 px-1.5 sm:px-2 w-[125px] sm:w-[200px] min-w-[115px] max-w-[240px] border-r border-slate-300 dark:border-slate-700 cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] align-middle"
                title="Sortiraj po nazivu / šifri"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                    <div className="p-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-bold text-[10px] sm:text-[11px] text-slate-900 dark:text-white truncate">
                      <span className="hidden sm:inline">{title}</span>
                      <span className="sm:hidden">{mobileTitle || title}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isPartial && (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[8px] sm:text-[8.5px] font-semibold rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30"
                        title={`Prikazan je TOP izbor (${sortedRows.length} stavki sa zbirom ${formatNumberEU(visibleSum.NV)} KM). Donji total (${formatNumberEU(calculatedTotal.NV)} KM) obuhvata cjelokupni filter.`}
                      >
                        <AlertCircle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="hidden sm:inline">Top {sortedRows.length}</span>
                        <span className="sm:hidden">Top</span>
                      </span>
                    )}
                    {(sortConfig?.field === "label" || sortConfig?.field === "monthNum" || sortConfig?.field === "yearNum") && (
                      <span className="text-[9px] text-cyan-600 font-black">
                        {sortConfig.direction === "desc" ? "↓" : "↑"}
                      </span>
                    )}
                  </div>
                </div>
              </th>

              {/* Metric Column Headers */}
              {!hidePaleta && !isHidden("Paleta") && renderSortTh("Paleta", "Paleta")}
              {!isHidden("Stavki") && renderSortTh("Stavki", "Stavki")}
              {!isHidden("Paketa") && renderSortTh("Paketa", "Paketa")}
              {!isHidden("Komada") && renderSortTh("Komada", "Komada")}
              {!isHidden("BrMasa") && renderSortTh("BrMasa", "Br.Masa")}
              {!isHidden("NV") && renderSortTh("NV", "NV (KM)", "font-bold text-emerald-700 dark:text-emerald-400")}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
            {sortedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={hidePaleta ? 6 : 7}
                  className="py-6 text-center text-xs text-slate-400 font-medium italic"
                >
                  Nema podataka za odabrane kriterije.
                </td>
              </tr>
            ) : (
              displayedRows.map((row) => {
                const rowKey = row.rawKey || row.label || row.id;
                const isSelected = selectedKeys.includes(rowKey);
                const isExpanded = activeExpanded.has(row.id);
                const hasChildren = isTree && row.children && row.children.length > 0;

                return (
                  <React.Fragment key={row.id}>
                    {/* Primary Row */}
                    <tr
                      onClick={(e) => {
                        onSelect?.(dimensionKey, rowKey, e);
                      }}
                      className={`cursor-pointer transition-colors group ${
                        isSelected
                          ? "bg-cyan-500/15 dark:bg-cyan-950/40 font-semibold"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      {/* Row Label */}
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 dark:bg-slate-900 dark:group-hover:bg-slate-800/50 py-0.5 px-1.5 sm:px-2 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] w-[125px] sm:w-[200px] min-w-[115px] max-w-[240px] truncate text-[10px] sm:text-[11px] font-medium">
                        <div className="flex items-center gap-1 truncate">
                          {isTree && hasChildren && (
                            <button
                              type="button"
                              onClick={(e) => toggleExpand(row.id, e)}
                              className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500 shrink-0"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-3 h-3" />
                              ) : (
                                <ChevronRight className="w-3 h-3" />
                              )}
                            </button>
                          )}
                          <span
                            className={`truncate flex-1 ${
                              isSelected
                                ? "text-cyan-800 dark:text-cyan-300 font-bold"
                                : "text-slate-800 dark:text-slate-200"
                            }`}
                            title={row.label}
                          >
                            {row.label}
                          </span>
                          {onDrillThrough && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDrillThrough(dimensionKey, rowKey, row);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 rounded transition-opacity shrink-0"
                              title="Prikaži pojedinačne dokumente i stavke (Drill-Through)"
                            >
                              <Layers className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Row Metrics */}
                      {renderMetricCells(row)}
                    </tr>

                    {/* Children rows if expanded */}
                    {isTree &&
                      isExpanded &&
                      row.children &&
                      row.children.map((child) => {
                        const childKey = child.rawKey || child.label || child.id;
                        const isChildSelected = selectedKeys.includes(childKey);

                        return (
                          <tr
                            key={child.id}
                            onClick={(e) => {
                              onSelect?.(dimensionKey === "mpj" ? "mpj_store" : (dimensionKey === "year" ? "month" : "artikal"), childKey, e);
                            }}
                            className={`cursor-pointer transition-colors group/child ${
                              isChildSelected
                                ? "bg-blue-500/15 dark:bg-blue-950/40 font-semibold"
                                : "hover:bg-slate-100/70 dark:hover:bg-slate-800/40 bg-slate-50/50 dark:bg-slate-950/30"
                            }`}
                          >
                            <td className="sticky left-0 z-10 bg-slate-50/90 group-hover/child:bg-slate-100 dark:bg-slate-950/90 dark:group-hover/child:bg-slate-800/40 py-0.5 pl-4 sm:pl-5 pr-1 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] w-[125px] sm:w-[200px] min-w-[115px] max-w-[240px] truncate text-[9.5px] sm:text-[10.5px] text-slate-600 dark:text-slate-400">
                              <span className="truncate" title={child.label}>
                                └ {child.label}
                              </span>
                            </td>
                            {renderMetricCells(child)}
                          </tr>
                        );
                      })}
                  </React.Fragment>
                );
              })
            )}

            {visibleLimit < sortedRows.length && (
              <tr>
                <td
                  colSpan={hidePaleta ? 6 : 7}
                  className="py-2 px-3 text-center bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                    <Loader2 className="w-3 h-3 animate-spin text-cyan-600" />
                    <span>Učitano {displayedRows.length} od {sortedRows.length} stavki...</span>
                    <button
                      type="button"
                      onClick={() => setVisibleLimit(sortedRows.length)}
                      className="ml-2 px-1.5 py-0.5 rounded text-[9.5px] font-semibold bg-cyan-600/10 text-cyan-700 dark:text-cyan-400 hover:bg-cyan-600/20"
                    >
                      Prikaži sve
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>

          {/* Grand Total Row (Sticky Bottom) - uses accurately calculated table total */}
          {calculatedTotal && (
            <tfoot className="sticky bottom-0 z-20 bg-slate-100 dark:bg-slate-950 border-t-2 border-slate-300 dark:border-slate-700 font-bold text-slate-900 dark:text-slate-100 shadow-[0_-2px_4px_-1px_rgba(0,0,0,0.08)]">
              <tr>
                <td className="sticky left-0 z-30 bg-slate-100 dark:bg-slate-950 py-1 px-1.5 sm:px-2 border-r border-slate-300 dark:border-slate-700 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] text-[10px] sm:text-[11px] font-bold">
                  <span>Ukupno</span>
                </td>
                {renderTotalMetricCells(calculatedTotal)}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
