"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import {
  ChevronRight,
  ChevronDown,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  ChevronsUpDown,
  ChevronsDownUp,
  SlidersHorizontal,
  Filter,
  Eye,
  RotateCcw,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { exportToExcel, exportHierarchyToExcel } from "@/lib/excel-export";
import { useVirtualizer } from "@tanstack/react-virtual";
import { toast } from "sonner";

/**
 * Format matrix numerical values according to business standard:
 * - Round large numbers to 0 decimals (integer formatting with . thousands separator in bs-BA)
 * - Keep 1 decimal for percentage or tiny numbers
 */
export function formatMatrixValue(val, format) {
  if (val === null || val === undefined || isNaN(val)) return "—";
  if (typeof val === "string") return val;

  switch (format) {
    case "currency":
      return (
        new Intl.NumberFormat("bs-BA", {
          minimumFractionDigits: 0,
          maximumFractionDigits: Math.abs(val) >= 50 ? 0 : 1,
        }).format(val) + " KM"
      );

    case "integer":
      return new Intl.NumberFormat("bs-BA", {
        maximumFractionDigits: 0,
      }).format(val);

    case "number":
      return new Intl.NumberFormat("bs-BA", {
        minimumFractionDigits: 0,
        maximumFractionDigits: Math.abs(val) >= 50 ? 0 : 1,
      }).format(val);

    case "percent":
    case "barPercent":
      return (val * 100).toFixed(1) + "%";

    case "weight":
      if (Math.abs(val) >= 1000) {
        return (
          new Intl.NumberFormat("bs-BA", {
            maximumFractionDigits: Math.abs(val) >= 10000 ? 0 : 1,
          }).format(val / 1000) + " t"
        );
      }
      return new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(val) + " kg";

    default:
      if (typeof val === "number") {
        return new Intl.NumberFormat("bs-BA", {
          maximumFractionDigits: Math.abs(val) >= 50 ? 0 : 1,
        }).format(val);
      }
      return String(val);
  }
}

/**
 * Renders cell value with optional conditional formatting (heatmaps, negative variance alerts)
 */
export function renderMatrixCellValue(val, col) {
  const formatted = formatMatrixValue(val, col.format);
  if (typeof val !== "number") return formatted;

  const keyLower = (col.key || "").toLowerCase();
  const labelLower = (col.label || "").toLowerCase();

  const isVarianceOrDifference =
    col.highlightNegative ||
    keyLower.includes("razlika") ||
    keyLower.includes("diff") ||
    keyLower.includes("odstupanje") ||
    keyLower.includes("manjak") ||
    labelLower.includes("razlika") ||
    labelLower.includes("odstupanje");

  if (isVarianceOrDifference) {
    if (val < -0.001) {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/50 dark:border-rose-900/40">
          {formatted}
        </span>
      );
    }
    if (val > 0.001 && (col.highlightPositive || keyLower.includes("razlika"))) {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/50 dark:border-emerald-900/40">
          {formatted}
        </span>
      );
    }
  }

  // Višak highlighting (surplus green highlight matching Power BI)
  if (keyLower.includes("visak") && val > 0.001) {
    return (
      <span className="inline-block px-1.5 py-0.5 rounded font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30">
        {formatted}
      </span>
    );
  }

  // Margin alert (negative margin)
  if (keyLower.includes("marza") || keyLower.includes("margin")) {
    if (val < 0) {
      return (
        <span className="inline-block px-1.5 py-0.5 rounded font-semibold text-rose-700 dark:text-rose-400 bg-rose-100/80 dark:bg-rose-950/60">
          {formatted}
        </span>
      );
    }
  }

  return formatted;
}

/**
 * Memoizovana komponenta za roditeljski red matrice sa podrškom za virtuelizaciju i stabilno renderovanje
 */
const MatrixParentRow = React.memo(function MatrixParentRow({
  node,
  index,
  isExpanded,
  hasChildren,
  visibleColumns,
  columnWidths,
  onToggleExpand,
  measureElement,
}) {
  return (
    <tr
      ref={measureElement}
      data-index={index}
      onClick={() => hasChildren && onToggleExpand(node.id, node)}
      className={`group transition-colors ${
        hasChildren ? "cursor-pointer" : ""
      } hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
        isExpanded ? "bg-slate-50/70 dark:bg-slate-800/30 font-medium" : ""
      }`}
    >
      <td className="sticky left-0 z-10 bg-white dark:bg-[#0A0A0C] group-hover:bg-slate-50 dark:group-hover:bg-[#14151B] p-2 pl-2 sm:pl-3 min-w-[130px] sm:min-w-[220px] max-w-[170px] sm:max-w-none border-r border-slate-200 dark:border-[#1E2028]">
        <div className="flex items-center gap-1.5 min-w-0">
          {node.isLoadingChildren ? (
            <span className="inline-block w-3.5 h-3.5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          ) : hasChildren ? (
            <span className="p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0">
              {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </span>
          ) : (
            <span className="w-4 shrink-0" />
          )}
          <span className="text-slate-900 dark:text-slate-100 truncate">{node.label}</span>
          {hasChildren && (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono shrink-0">
              ({node.childrenCount})
            </span>
          )}
        </div>
      </td>
      {visibleColumns.map((col) => {
        const colW = columnWidths[col.key];
        return (
          <td
            key={col.key}
            style={colW ? { width: `${colW}px`, minWidth: `${colW}px`, maxWidth: `${colW}px` } : undefined}
            className={`p-2 ${col.align === "right" ? "text-right" : "text-left"} text-slate-800 dark:text-slate-200`}
          >
            {renderMatrixCellValue(node.data?.[col.key], col)}
          </td>
        );
      })}
    </tr>
  );
});

/**
 * Memoizovana komponenta za dječiji red matrice (nivo 1)
 */
const MatrixChildRow = React.memo(function MatrixChildRow({
  node,
  index,
  visibleColumns,
  columnWidths,
  measureElement,
}) {
  return (
    <tr
      ref={measureElement}
      data-index={index}
      className="group bg-slate-50/30 dark:bg-slate-900/30 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors"
    >
      <td className="sticky left-0 z-10 bg-slate-50/95 dark:bg-[#0E0F14]/95 group-hover:bg-slate-100/90 dark:group-hover:bg-slate-800/90 p-1.5 pl-5 sm:pl-9 min-w-[130px] sm:min-w-[220px] max-w-[170px] sm:max-w-none border-r border-slate-200 dark:border-[#1E2028] text-slate-600 dark:text-slate-400 truncate">
        {node.label}
      </td>
      {visibleColumns.map((col) => {
        const colW = columnWidths[col.key];
        return (
          <td
            key={col.key}
            style={colW ? { width: `${colW}px`, minWidth: `${colW}px`, maxWidth: `${colW}px` } : undefined}
            className={`p-1.5 ${col.align === "right" ? "text-right" : "text-left"} text-slate-700 dark:text-slate-300`}
          >
            {renderMatrixCellValue(node.data?.[col.key], col)}
          </td>
        );
      })}
    </tr>
  );
});

export function SimpleMatrixTable({
  columns = [],
  headerGroups = null, // e.g. [{ label: "Količinski Tokovi", colSpan: 4 }, { label: "Finansijska Vrijednost", colSpan: 2 }]
  data = [],
  rowHeaderTitle = "Stavka / Hijerarhija",
  showGrandTotal = true,
  grandTotalPosition = "top",
  grandTotalLabel = "Ukupno",
  customGrandTotal = null,
  isLoading = false,
  emptyMessage = "Nema podataka za odabrane filtere",
  className = "",
  filterText = "",
  actions = null,
  exportFilename = "Matrica_Izvoz",
  onNodeExpand = null,
  showControls = true,
  isPartial = false,
  partialLimit = null,
}) {
  const [expandedKeys, setExpandedKeys] = useState({});
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState("desc");
  
  // Debounced Search & Column Filters State
  const [localSearch, setLocalSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [columnFilters, setColumnFilters] = useState({});
  const [debouncedColumnFilters, setDebouncedColumnFilters] = useState({});
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    if (localSearch !== debouncedSearch) {
      setIsFiltering(true);
      const timer = setTimeout(() => {
        setDebouncedSearch(localSearch);
        setIsFiltering(false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [localSearch, debouncedSearch]);

  useEffect(() => {
    setIsFiltering(true);
    const timer = setTimeout(() => {
      setDebouncedColumnFilters(columnFilters);
      setIsFiltering(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [columnFilters]);

  // Column Resizing State
  const [columnWidths, setColumnWidths] = useState({});
  const resizingRef = useRef(null);

  // Column Filters State
  const [showColumnFilters, setShowColumnFilters] = useState(false);

  // Column Visibility State
  const [hiddenColumns, setHiddenColumns] = useState({});
  const [showColumnPicker, setShowColumnPicker] = useState(false);

  const toggleExpand = useCallback((id, node, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setExpandedKeys((prev) => {
      const willBeExpanded = !prev[id];
      if (willBeExpanded && onNodeExpand && node) {
        onNodeExpand(node);
      }
      return {
        ...prev,
        [id]: willBeExpanded,
      };
    });
  }, [onNodeExpand]);

  const expandAll = useCallback(() => {
    const next = {};
    const traverse = (nodes) => {
      nodes.forEach((n) => {
        next[n.id] = true;
        if (n.children && n.children.length > 0) traverse(n.children);
      });
    };
    traverse(data);
    setExpandedKeys(next);
  }, [data]);

  const collapseAll = useCallback(() => {
    setExpandedKeys({});
  }, []);

  const handleSort = useCallback((colKey) => {
    setSortColumn((currentCol) => {
      if (currentCol === colKey) {
        setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
        return currentCol;
      }
      setSortDirection("desc");
      return colKey;
    });
  }, []);

  // Drag-to-Resize Column Handler
  const handleMouseDownResize = useCallback((colKey, e) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const thElement = e.currentTarget.parentElement;
    const startWidth = thElement ? thElement.offsetWidth : (columnWidths[colKey] || 110);

    const onMouseMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX;
      const newWidth = Math.max(65, startWidth + delta);
      setColumnWidths((prev) => ({ ...prev, [colKey]: newWidth }));
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, [columnWidths]);

  // Active Visible Columns
  const visibleColumns = useMemo(() => {
    return columns.filter((col) => !hiddenColumns[col.key]);
  }, [columns, hiddenColumns]);

  // Filter and Sort Hierarchy
  const processedData = useMemo(() => {
    const query = (filterText || debouncedSearch).trim().toLowerCase();
    const hasColFilters = Object.values(debouncedColumnFilters).some((v) => v && v.trim() !== "");

    let filtered = data;

    // Apply global text search
    if (query) {
      filtered = filtered
        .map((parent) => {
          const matchParent = parent.label?.toLowerCase().includes(query);
          const filteredChildren = (parent.children || []).filter((child) =>
            child.label?.toLowerCase().includes(query)
          );

          if (matchParent) return parent;
          if (filteredChildren.length > 0) {
            return { ...parent, children: filteredChildren };
          }
          return null;
        })
        .filter(Boolean);
    }

    // Apply per-column filters
    if (hasColFilters) {
      filtered = filtered
        .map((parent) => {
          let matchParent = true;
          for (const [colKey, filterVal] of Object.entries(debouncedColumnFilters)) {
            if (!filterVal || filterVal.trim() === "") continue;
            const cellVal = String(parent.data?.[colKey] ?? "").toLowerCase();
            if (!cellVal.includes(filterVal.toLowerCase())) {
              matchParent = false;
              break;
            }
          }

          const filteredChildren = (parent.children || []).filter((child) => {
            for (const [colKey, filterVal] of Object.entries(debouncedColumnFilters)) {
              if (!filterVal || filterVal.trim() === "") continue;
              const cellVal = String(child.data?.[colKey] ?? "").toLowerCase();
              if (!cellVal.includes(filterVal.toLowerCase())) return false;
            }
            return true;
          });

          if (matchParent) return parent;
          if (filteredChildren.length > 0) {
            return { ...parent, children: filteredChildren };
          }
          return null;
        })
        .filter(Boolean);
    }

    if (!sortColumn) return filtered;

    const sortNodes = (nodes) => {
      return [...nodes]
        .sort((a, b) => {
          const valA = a.data?.[sortColumn] ?? 0;
          const valB = b.data?.[sortColumn] ?? 0;
          return sortDirection === "asc" ? valA - valB : valB - valA;
        })
        .map((n) => ({
          ...n,
          children: n.children && n.children.length > 0 ? sortNodes(n.children) : [],
        }));
    };

    return sortNodes(filtered);
  }, [data, filterText, debouncedSearch, debouncedColumnFilters, sortColumn, sortDirection]);

  // Grand Total Calculation
  const grandTotal = useMemo(() => {
    if (customGrandTotal) return customGrandTotal;
    const totals = {};
    columns.forEach((c) => {
      totals[c.key] = 0;
    });

    data.forEach((parent) => {
      columns.forEach((c) => {
        const val = parent.data?.[c.key];
        if (typeof val === "number" && !isNaN(val)) {
          totals[c.key] += val;
        }
      });
    });

    return totals;
  }, [data, columns, customGrandTotal]);

  // Flattened visible rows for virtualization
  const flatRows = useMemo(() => {
    const result = [];
    processedData.forEach((parent) => {
      const hasChildren = Boolean(parent.children && parent.children.length > 0);
      result.push({
        ...parent,
        isParent: true,
        hasChildren,
        childrenCount: parent.children ? parent.children.length : 0,
      });
      if (expandedKeys[parent.id] && hasChildren) {
        parent.children.forEach((child) => {
          result.push({
            ...child,
            isParent: false,
            parentId: parent.id,
          });
        });
      }
    });
    return result;
  }, [processedData, expandedKeys]);

  const tableContainerRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: flatRows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 36,
    overscan: 14,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom = virtualItems.length > 0
    ? Math.max(0, rowVirtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end)
    : 0;

  const handleExcelExport = () => {
    try {
      if (!processedData || !processedData.length) {
        toast.warning("Nema podataka za izvoz u Excel sa zadatim filterima.");
        return;
      }

      exportHierarchyToExcel(processedData, {
        fileName: exportFilename,
        sheetName: "Matrica",
        columns: visibleColumns,
        rowHeaderTitle,
        grandTotal: showGrandTotal ? grandTotal : null,
        grandTotalLabel,
      });

      toast.success("Izvoz u Excel završen", {
        description: `Uspješno izvezeno u ${exportFilename}.xlsx sa strukturiranim nivoima.`,
      });
    } catch (err) {
      toast.error("Greška pri izvozu u Excel", { description: err.message });
    }
  };

  const toggleColumnVisibility = (key) => {
    setHiddenColumns((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetAllWidths = () => {
    setColumnWidths({});
    setColumnFilters({});
    toast.info("Širine kolona i filteri resetovani");
  };

  return (
    <div className={`flex flex-col h-full min-h-0 flex-1 space-y-2 overflow-hidden ${className}`}>
      {/* Header Controls Toolbar */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Input
              type="text"
              placeholder="Pretraži matricu..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-44 sm:w-56 h-8 text-xs bg-white dark:bg-slate-900 pr-7"
            />
            {isFiltering && (
              <Loader2 className="w-3.5 h-3.5 text-cyan-500 animate-spin absolute right-2 top-2.5 pointer-events-none" />
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={expandAll}
            className="h-8 text-xs flex items-center gap-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          >
            <ChevronsUpDown className="h-3 w-3" />
            <span className="hidden sm:inline">Proširi</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={collapseAll}
            className="h-8 text-xs flex items-center gap-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          >
            <ChevronsDownUp className="h-3 w-3" />
            <span className="hidden sm:inline">Skupi</span>
          </Button>

          {/* Toggle Column Filters */}
          <Button
            variant={showColumnFilters ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowColumnFilters((prev) => !prev)}
            className={`h-8 text-xs flex items-center gap-1 ${
              showColumnFilters ? "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30" : "bg-white dark:bg-slate-900"
            }`}
          >
            <Filter className="h-3 w-3" />
            <span className="hidden md:inline">Filteri kolona</span>
          </Button>

          {/* Column Visibility Picker Toggle */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowColumnPicker((prev) => !prev)}
              className="h-8 text-xs flex items-center gap-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span className="hidden md:inline">Kolone ({visibleColumns.length}/{columns.length})</span>
            </Button>

            {showColumnPicker && (
              <div className="absolute left-0 mt-1 w-52 p-2 bg-white dark:bg-[#11131a] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-2 py-1 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <span>Prikaz kolona</span>
                  <button onClick={resetAllWidths} className="text-cyan-500 text-[10px] hover:underline flex items-center gap-0.5">
                    <RotateCcw className="w-2.5 h-2.5" /> Reset
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-0.5 py-1">
                  {columns.map((c) => (
                    <label
                      key={c.key}
                      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-xs cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={!hiddenColumns[c.key]}
                        onChange={() => toggleColumnVisibility(c.key)}
                        className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500"
                      />
                      <span className="truncate text-slate-800 dark:text-slate-200">{c.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {actions}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExcelExport}
            disabled={!data.length}
            className="h-8 text-xs flex items-center gap-1 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Izvezi Excel</span>
          </Button>
        </div>
      </div>
      )}

      {/* Matrix Table */}
      <div
        ref={tableContainerRef}
        className="w-full overflow-auto rounded-xl border border-slate-200 dark:border-[#1E2028] bg-white dark:bg-[#0A0A0C] shadow-sm flex-1 min-h-0"
      >
        <table className="w-full text-left text-xs border-collapse">
          <thead className="sticky top-0 z-20 bg-slate-50 dark:bg-[#121318] border-b border-slate-200 dark:border-[#1E2028] font-semibold text-slate-700 dark:text-slate-200">
            {/* Optional Top Nested Header Groups */}
            {headerGroups && headerGroups.length > 0 && (
              <tr className="border-b border-slate-200 dark:border-[#1E2028] bg-slate-100/60 dark:bg-[#161820]/60 text-[11px] uppercase tracking-wider">
                <th
                  rowSpan={2}
                  className="sticky left-0 z-30 bg-slate-100 dark:bg-[#161820] p-2.5 pl-3 min-w-[130px] sm:min-w-[220px] max-w-[170px] sm:max-w-none border-r border-slate-200 dark:border-[#1E2028]"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span>{rowHeaderTitle}</span>
                    {isPartial && (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[8px] sm:text-[8.5px] font-semibold rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0"
                        title={`Prikazan je TOP izbor (${partialLimit || data.length} stavki).`}
                      >
                        <AlertCircle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>Top {partialLimit || data.length}</span>
                      </span>
                    )}
                  </div>
                </th>
                {headerGroups.map((grp, idx) => (
                  <th
                    key={idx}
                    colSpan={grp.colSpan}
                    className="text-center p-2 font-bold text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-[#1E2028] last:border-r-0"
                  >
                    {grp.label}
                  </th>
                ))}
              </tr>
            )}

            {/* Main Column Headers Row */}
            <tr>
              {(!headerGroups || headerGroups.length === 0) && (
                <th className="sticky left-0 z-30 bg-slate-50 dark:bg-[#121318] p-2.5 pl-3 min-w-[130px] sm:min-w-[220px] max-w-[170px] sm:max-w-none border-r border-slate-200 dark:border-[#1E2028]">
                  <div className="flex items-center justify-between gap-1">
                    <span>{rowHeaderTitle}</span>
                    {isPartial && (
                      <span
                        className="inline-flex items-center gap-0.5 px-1 py-0.2 text-[8px] sm:text-[8.5px] font-semibold rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0"
                        title={`Prikazan je TOP izbor (${partialLimit || data.length} stavki).`}
                      >
                        <AlertCircle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>Top {partialLimit || data.length}</span>
                      </span>
                    )}
                  </div>
                </th>
              )}
              {visibleColumns.map((col) => {
                const colW = columnWidths[col.key];
                return (
                  <th
                    key={col.key}
                    style={colW ? { width: `${colW}px`, minWidth: `${colW}px`, maxWidth: `${colW}px` } : undefined}
                    onClick={() => handleSort(col.key)}
                    className={`relative p-2.5 cursor-pointer select-none hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors group ${
                      col.align === "right" ? "text-right" : "text-left"
                    } ${!colW ? col.width || "" : ""}`}
                  >
                    <div className={`inline-flex items-center gap-1 ${col.align === "right" ? "justify-end" : ""}`}>
                      <span className="truncate">{col.label}</span>
                      {sortColumn === col.key ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="h-3 w-3 text-cyan-600 dark:text-cyan-400 flex-shrink-0" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-cyan-600 dark:text-cyan-400 flex-shrink-0" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-25 group-hover:opacity-60 flex-shrink-0" />
                      )}
                    </div>

                    {/* Interactive Column Resize Handle */}
                    <div
                      onMouseDown={(e) => handleMouseDownResize(col.key, e)}
                      onClick={(e) => e.stopPropagation()}
                      title="Promijeni širinu kolone"
                      className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-cyan-500 active:bg-cyan-600 transition-colors z-20 opacity-0 group-hover:opacity-100"
                    />
                  </th>
                );
              })}
            </tr>

            {/* Optional Per-Column Quick Filter Row */}
            {showColumnFilters && (
              <tr className="border-b border-slate-200 dark:border-[#1E2028] bg-slate-100/40 dark:bg-[#14151B]/50">
                <td className="sticky left-0 z-20 bg-slate-100/90 dark:bg-[#14151B]/90 p-1 pl-3 min-w-[130px] sm:min-w-[220px] max-w-[170px] sm:max-w-none border-r border-slate-200 dark:border-[#1E2028]">
                  <span className="text-[10px] text-slate-400">Filteri:</span>
                </td>
                {visibleColumns.map((col) => (
                  <td key={col.key} className="p-1 px-1.5">
                    <input
                      type="text"
                      placeholder={`Traži ${col.label}...`}
                      value={columnFilters[col.key] || ""}
                      onChange={(e) =>
                        setColumnFilters((prev) => ({ ...prev, [col.key]: e.target.value }))
                      }
                      className="w-full h-6 px-1.5 rounded text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 font-normal"
                    />
                  </td>
                ))}
              </tr>
            )}

            {/* Grand Total Row (Top) */}
            {showGrandTotal && grandTotalPosition === "top" && (
              <tr className="bg-cyan-50/60 dark:bg-cyan-950/20 border-b border-cyan-200/60 dark:border-cyan-800/40 font-bold text-slate-900 dark:text-slate-100">
                <td className="sticky left-0 z-20 bg-cyan-50/95 dark:bg-[#0e1724]/95 p-2.5 pl-3 min-w-[130px] sm:min-w-[220px] max-w-[170px] sm:max-w-none border-r border-slate-200 dark:border-[#1E2028]">
                  {grandTotalLabel}
                </td>
                {visibleColumns.map((col) => (
                  <td key={col.key} className={`p-2.5 ${col.align === "right" ? "text-right" : "text-left"}`}>
                    {renderMatrixCellValue(grandTotal[col.key], col)}
                  </td>
                ))}
              </tr>
            )}
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {isLoading && flatRows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + 1} className="p-8 text-center text-slate-500 animate-pulse font-mono">
                  Učitavanje podataka iz Azure Semantic Modela...
                </td>
              </tr>
            ) : flatRows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + 1} className="p-8 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              <>
                {paddingTop > 0 && (
                  <tr style={{ height: `${paddingTop}px` }}>
                    <td colSpan={visibleColumns.length + 1} className="p-0 border-0 m-0" />
                  </tr>
                )}
                {virtualItems.map((virtualRow) => {
                  const node = flatRows[virtualRow.index];
                  if (!node) return null;

                  if (node.isParent) {
                    return (
                      <MatrixParentRow
                        key={node.id}
                        node={node}
                        index={virtualRow.index}
                        measureElement={rowVirtualizer.measureElement}
                        isExpanded={!!expandedKeys[node.id]}
                        hasChildren={node.hasChildren}
                        visibleColumns={visibleColumns}
                        columnWidths={columnWidths}
                        onToggleExpand={toggleExpand}
                      />
                    );
                  }

                  return (
                    <MatrixChildRow
                      key={node.id}
                      node={node}
                      index={virtualRow.index}
                      measureElement={rowVirtualizer.measureElement}
                      visibleColumns={visibleColumns}
                      columnWidths={columnWidths}
                    />
                  );
                })}
                {paddingBottom > 0 && (
                  <tr style={{ height: `${paddingBottom}px` }}>
                    <td colSpan={visibleColumns.length + 1} className="p-0 border-0 m-0" />
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
