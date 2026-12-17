"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  Search,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  Loader2,
  ChevronRight,
  ChevronsUpDown,
  AlignJustify,
  LayoutGrid,
  Table2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatTableCellValue } from "@/lib/table-formatters";
import { toast } from "sonner";

import { TablePagination } from "./components/TablePagination";
import { TableSkeletonLoader } from "./components/TableSkeletonLoader";
import { EmptyTableState } from "./components/EmptyTableState";
import { ColumnVisibilityMenu } from "./components/ColumnVisibilityMenu";
import { ColumnMultiFilterPopover } from "./components/ColumnMultiFilterPopover";
import { RowActionMenu } from "./components/RowActionMenu";
import { RowDetailDrawer } from "./components/RowDetailDrawer";
import { useTableState } from "./hooks/useTableState";

/**
 * Memoizovana komponenta za pojedinačni red tabele
 */
const DataTableRow = React.memo(function DataTableRow({
  row,
  index,
  rowKey,
  activeColumns,
  colWidths,
  isExpandable,
  isExpanded,
  onToggleExpand,
  customRowClass,
  renderExpandedRow,
  measureElement,
  selectable,
  isSelected,
  onToggleSelect,
  rowActions,
  compact = false,
  density = "compact",
  isFlexible = false,
  stickyFirstColumn = false,
  stickyLeftOffset = 0,
  isTree = false,
  treeExpanded = null,
  onToggleTreeExpand = null,
  onRowClick = null,
}) {
  const rowCanExpand =
    isExpandable &&
    (row?.hasChildren ??
      (Array.isArray(row?.items) ? row.items.length > 1 : true));

  const actions =
    typeof rowActions === "function" ? rowActions(row) : rowActions;

  const isDense = density === "dense" || density === "compact" || compact;
  const paddingClass = isDense
    ? "py-0.5 px-1"
    : "px-2 py-1 text-[10.5px]";

  const handleRowClick = (e) => {
    if (onRowClick) {
      onRowClick(row, e);
    } else if (rowCanExpand) {
      onToggleExpand(rowKey);
    }
  };

  return (
    <React.Fragment>
      <tr
        ref={measureElement}
        data-index={index}
        role="row"
        aria-selected={selectable ? isSelected : undefined}
        onClick={handleRowClick}
        className={`transition-colors duration-150 group ${
          customRowClass
            ? customRowClass
            : isExpanded
            ? "bg-cyan-500/10 dark:bg-cyan-950/25 border-l-2 border-l-cyan-500 hover:bg-slate-50/80 dark:hover:bg-slate-800/60"
            : isSelected
            ? "bg-cyan-500/15 dark:bg-cyan-950/40 border-l-2 border-l-cyan-500 font-semibold text-cyan-950 dark:text-cyan-100"
            : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
        } ${rowCanExpand || onRowClick ? "cursor-pointer" : ""}`}
      >
        {/* Selekcija checkbox */}
        {selectable && (
          <td
            role="cell"
            style={{ width: "34px", minWidth: "34px", maxWidth: "34px" }}
            className={`text-center border-r border-slate-100 dark:border-slate-800 ${isDense ? "px-1 py-0.5" : "px-2 py-1"}`}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect && onToggleSelect(rowKey)}
              aria-label={isSelected ? `Poništi odabir reda ${index + 1}` : `Odaberi red ${index + 1}`}
              className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 h-3.5 w-3.5 cursor-pointer"
            />
          </td>
        )}

        {/* Proširivanje chevron */}
        {isExpandable && (
          <td
            role="cell"
            style={{ width: "36px", minWidth: "36px", maxWidth: "36px" }}
            className={`text-center border-r border-slate-100 dark:border-slate-800 ${isDense ? "px-0.5 py-0.5" : "px-1 py-1"}`}
            onClick={(e) => {
              if (rowCanExpand) {
                e.stopPropagation();
                onToggleExpand(rowKey);
              }
            }}
          >
            {rowCanExpand ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExpand(rowKey);
                }}
                aria-expanded={isExpanded}
                aria-label={isExpanded ? `Skupi detalje za red ${index + 1}` : `Otvori detalje za red ${index + 1}`}
                className={`p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700/60 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-all inline-flex items-center justify-center cursor-pointer ${
                  isExpanded ? "text-cyan-600 dark:text-cyan-400 bg-cyan-500/15" : ""
                }`}
                title={isExpanded ? "Zatvori detalje" : "Otvori detalje"}
              >
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isExpanded ? "rotate-90 text-cyan-500" : ""
                  }`}
                />
              </button>
            ) : (
              <span className="text-slate-300 dark:text-slate-700 text-[10px] select-none">•</span>
            )}
          </td>
        )}

        {/* Kolone podataka */}
        {activeColumns.map((col, colIdx) => {
          const rawWidth = colWidths[col.id] || col.width || col.defaultWidth;
          const colWidthStyle = typeof rawWidth === "number" ? `${rawWidth}px` : (rawWidth === "auto" ? undefined : rawWidth);
          const colMinWidthStyle = col.minWidth
            ? (typeof col.minWidth === "number" ? `${col.minWidth}px` : col.minWidth)
            : (isFlexible ? undefined : (typeof rawWidth === "number" ? `${rawWidth}px` : undefined));
          const value = typeof col.accessor === "function" ? col.accessor(row) : row[col.accessor];
          const isRight = col.align === "right";
          const isCenter = col.align === "center";

          const isFirstCol = colIdx === 0;
          const isSticky = Boolean(col.sticky || (isFirstCol && stickyFirstColumn));
          const stickyStyle = isSticky
            ? {
                position: "sticky",
                left: `${stickyLeftOffset}px`,
                zIndex: 10,
              }
            : {};
          const stickyClass = isSticky
            ? `sticky ${
                isSelected
                  ? "bg-cyan-50 dark:bg-cyan-950/80 text-cyan-950 dark:text-cyan-100 font-semibold"
                  : "bg-white group-hover:bg-slate-50 dark:bg-slate-950 dark:group-hover:bg-slate-800/50"
              } shadow-[2px_0_4px_-1px_rgba(0,0,0,0.06)] z-10`
            : "";

          // Tree podrska: uvlačenje i chevron
          const treeLevel = Number(row?.level ?? 0);
          const hasTreeChildren = Boolean(
            isTree &&
            isFirstCol &&
            (row?.hasChildren || (Array.isArray(row?.children) && row.children.length > 0) || row?.isParent)
          );
          const isNodeExpanded = treeExpanded
            ? treeExpanded.has(rowKey)
            : Boolean(row?.isExpanded);

          return (
            <td
              key={col.id}
              role="cell"
              style={{
                width: colWidthStyle,
                minWidth: colMinWidthStyle,
                ...stickyStyle,
              }}
              className={`${paddingClass} ${stickyClass} truncate border-r border-slate-200/50 dark:border-slate-800/50 ${
                isDense ? "text-[9px] sm:text-[9.5px]" : "text-[10.5px] sm:text-[11px]"
              } font-medium text-slate-800 dark:text-slate-200 ${
                col.cellBg || ""
              } ${
                isRight
                  ? "text-right tabular-nums"
                  : isCenter
                  ? "text-center"
                  : "text-left"
              }`}
              title={String(value ?? "")}
            >
              {isTree && isFirstCol && treeLevel > 0 && (
                <span
                  style={{ display: "inline-block", width: `${treeLevel * 14}px` }}
                  aria-hidden="true"
                />
              )}

              {hasTreeChildren && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onToggleTreeExpand) onToggleTreeExpand(rowKey);
                  }}
                  className="p-0.5 mr-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 inline-flex items-center justify-center cursor-pointer text-slate-500"
                  title={isNodeExpanded ? "Skupi nivo" : "Proširi nivo"}
                >
                  <ChevronRight
                    className={`w-3 h-3 transition-transform duration-150 ${
                      isNodeExpanded ? "rotate-90 text-blue-600 dark:text-blue-400" : ""
                    }`}
                  />
                </button>
              )}

              {col.cellRenderer ? (
                col.cellRenderer({
                  value,
                  row,
                  isExpanded,
                  toggleExpand: () => onToggleExpand(rowKey),
                  index,
                })
              ) : col.render ? (
                col.render(row)
              ) : (
                formatTableCellValue(value, col)
              )}
            </td>
          );
        })}

        {/* Akcije nad redom */}
        {actions && actions.length > 0 && (
          <td
            style={{ width: "38px", minWidth: "38px", maxWidth: "38px" }}
            className="px-1 py-1 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <RowActionMenu actions={actions} row={row} />
          </td>
        )}
      </tr>

      {/* Prošireni red */}
      {isExpanded && renderExpandedRow && (
        <tr className="bg-slate-50/95 dark:bg-[#0c0e15] border-b-2 border-cyan-500/40 dark:border-cyan-500/40 animate-in fade-in duration-150">
          <td
            colSpan={
              activeColumns.length +
              (isExpandable ? 1 : 0) +
              (selectable ? 1 : 0) +
              (actions && actions.length > 0 ? 1 : 0)
            }
            className="w-full p-0 text-left"
          >
            {(() => {
              const params = {
                row,
                isExpanded,
                toggleExpand: () => onToggleExpand(rowKey),
                index,
              };
              // Ako funkcija očekuje direktno row (kao npr. renderExpandedRow={(group) => ...}),
              // dodajemo svojstva reda direktno na params objekat preko prototipa/dodele,
              // tako da i params.date i params.row.date rade identično!
              const mergedContext = Object.assign(Object.create(row), params);
              return renderExpandedRow(mergedContext, row);
            })()}
          </td>
        </tr>
      )}
    </React.Fragment>
  );
});

const DEFAULT_EXPANDED_KEYS = [];
const DEFAULT_INITIAL_SORT = { key: null, direction: null };

/**
 * Centralna Unificirana Tabela Podataka (DataTable)
 */
export function DataTable({
  rows = [],
  data,
  columns = [],
  tableId = null,
  title = "",
  searchPlaceholder = "Pretraži tabelu...",
  exportFilename = "Tabela_Izvoz",
  isLoading = false,
  isSyncing = false,
  getRowClassName = null,
  className = "",
  tableHeight = null,
  filterText = "",
  renderExpandedRow = null,
  getRowKey = null,
  defaultExpandedKeys = DEFAULT_EXPANDED_KEYS,
  showControls = true,
  expandedKeys = null,
  onExpandedChange = null,
  initialSort = DEFAULT_INITIAL_SORT,
  // Nova fleksibilna svojstva
  pagination = false, // Zastarjelo: podrazumijevano isključeno u korist učitavanja na scroll
  pageSize = 50,
  pageSizeOptions = [25, 50, 100, 200],
  virtualized = null,
  infiniteScroll = true, // Učitavanje dodatnih redova na scroll
  initialBatchSize = 100, // Početni broj redova (usklađeno sa CDIS: 100)
  batchIncrement = 50, // Broj redova koji se dodaje pri skrolanju (usklađeno sa CDIS: 50)
  selectable = false,
  onSelectionChange = null,
  rowActions = null,
  emptyState = null,
  headerActions = null,
  compact = false,
  density = "compact", // "dense" | "compact" | "normal"
  flexible = false,
  borderless = false,
  headerGroups = [],
  stickyFirstColumn = false,
  isTree = false,
  treeExpanded = null,
  onToggleTreeExpand = null,
  onRowClick = null,
  selectedKey = null,
  summaryRow = null,
  summaryPosition = "bottom",
  onFilteredDataChange = null,
  onFilteredRowsChange = null,
  enableRowDrawer = true,
}) {
  const tableData = useMemo(() => data || rows || [], [data, rows]);
  const isExpandable = typeof renderExpandedRow === "function";
  const [userDensity, setUserDensity] = useState(null);
  const [viewMode, setViewMode] = useState("table"); // "table" | "cards"
  const [drawerRow, setDrawerRow] = useState(null);

  // Automatski povratak u tabelarni prikaz kada viewport pređe sm breakpoint (>= 640px)
  useEffect(() => {
    if (typeof window === "undefined" || viewMode !== "cards") return;
    const mq = window.matchMedia("(min-width: 640px)");
    const onChange = (e) => {
      if (e.matches) setViewMode("table");
    };
    if (mq.matches) setViewMode("table");
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [viewMode]);

  const handleOpenDrawer = useCallback((r) => setDrawerRow(r), []);
  const effectiveRowClick = useMemo(
    () => onRowClick || (!isExpandable && enableRowDrawer ? handleOpenDrawer : null),
    [onRowClick, isExpandable, enableRowDrawer, handleOpenDrawer]
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem("logistika_table_density_v1");
      if (saved === "dense" || saved === "normal") setUserDensity(saved);
    } catch {}
  }, []);

  const effectiveDensity = userDensity || density;
  const isDense = effectiveDensity === "dense";
  const toggleDensity = useCallback(() => {
    setUserDensity((prev) => {
      const curr = prev || density;
      const next = curr === "normal" ? "dense" : "normal";
      try {
        localStorage.setItem("logistika_table_density_v1", next);
      } catch {}
      return next;
    });
  }, [density]);

  const {
    normalizedColumns,
    activeColumns,
    visibleColIds,
    toggleColumnVisibility,
    resetColumnVisibility,
    globalSearch,
    setGlobalSearch,
    columnFilters,
    handleColumnFilterChange,
    resetFilters,
    isFiltering,
    sortConfig,
    handleSort,
    sortedRows,
    paginatedRows,
    getRowIdentifier,
    expandedRowKeys: hookExpandedKeys,
    toggleRowExpand,
    expandAll,
    collapseAll,
    selectedRowKeys,
    toggleSelectRow,
    toggleSelectAll,
    currentPage,
    setCurrentPage,
    pageSize: internalPageSize,
    setPageSize,
    totalPages,
    totalItems,
  } = useTableState({
    data: tableData,
    columns,
    tableId,
    initialPageSize: pageSize,
    initialSort,
    defaultExpandedKeys,
    getRowKey,
    enablePagination: pagination,
    filterText,
    showControls,
  });

  // Usklađivanje controlled vs uncontrolled expandedKeys
  const effectiveExpandedKeys = useMemo(() => {
    if (expandedKeys instanceof Set) return expandedKeys;
    if (Array.isArray(expandedKeys)) return new Set(expandedKeys);
    return hookExpandedKeys;
  }, [expandedKeys, hookExpandedKeys]);

  const handleToggleExpandControlled = useCallback(
    (key) => {
      if (onExpandedChange && expandedKeys) {
        const next = new Set(effectiveExpandedKeys);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        onExpandedChange(next);
      } else {
        toggleRowExpand(key);
      }
    },
    [onExpandedChange, expandedKeys, effectiveExpandedKeys, toggleRowExpand]
  );

  // Reakcija na promjenu selekcije
  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(Array.from(selectedRowKeys));
    }
  }, [selectedRowKeys, onSelectionChange]);

  // Notifikacija roditeljske komponente o filtriranim podacima kad se filteri promijene
  useEffect(() => {
    const cb = onFilteredDataChange || onFilteredRowsChange;
    if (typeof cb === "function") {
      cb(sortedRows);
    }
  }, [sortedRows, onFilteredDataChange, onFilteredRowsChange]);

  // Resizing kolona sa localStorage persistencijom
  const getStoredColumnWidths = useCallback(() => {
    if (typeof window === "undefined" || !tableId) return {};
    try {
      const stored = localStorage.getItem(`dt_widths_${tableId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {
      console.warn("Greška pri čitanju širina kolona:", e);
    }
    return {};
  }, [tableId]);

  const [colWidths, setColWidths] = useState(() => getStoredColumnWidths());

  useEffect(() => {
    const stored = getStoredColumnWidths();
    setColWidths(stored || {});
  }, [tableId, getStoredColumnWidths]);

  // Detekcija da li tabela koristi fleksibilni (responsive / procentualni) raspored širina kolona
  const isFlexible = useMemo(() => {
    return (
      Boolean(flexible) ||
      activeColumns.some((c) => {
        const w = colWidths?.[c.id] || c.width || c.defaultWidth;
        return typeof w === "string" && (w.includes("%") || w === "auto" || w.includes("fr"));
      })
    );
  }, [flexible, activeColumns, colWidths]);

  // Pomak za zaleđenu (sticky) prvu kolonu (uzima u obzir checkbox i chevron ako postoje)
  const stickyLeftOffset = useMemo(() => {
    return (selectable ? 34 : 0) + (isExpandable ? 36 : 0);
  }, [selectable, isExpandable]);

  // Dinamičko prilagođavanje super-zaglavlja (headerGroups) - automatski sužava colSpan
  // ili uklanja grupu ako se pojedinačne kolone unutar grupe sakriju / isključe
  const dynamicHeaderGroups = useMemo(() => {
    if (!headerGroups || !headerGroups.length) return [];

    const hasGroupProperty = activeColumns.some((col) => Boolean(col.group));

    if (hasGroupProperty) {
      return headerGroups
        .map((grp) => {
          const visibleCount = activeColumns.filter((col) => {
            if (col.group === grp.id || col.group === grp.key || col.group === grp.label) return true;
            if (Array.isArray(grp.columns)) {
              return grp.columns.includes(col.id) || grp.columns.includes(col.key) || grp.columns.includes(col.accessor);
            }
            return false;
          }).length;

          if (visibleCount === 0) return null;

          return {
            ...grp,
            colSpan: visibleCount,
          };
        })
        .filter(Boolean);
    }

    // Poziciono mapiranje ako kolone nemaju explicitni 'group' atribut
    let colIndex = 0;
    const activeIds = new Set(activeColumns.map((c) => c.id || c.key || c.accessor));

    return headerGroups
      .map((grp) => {
        const origSpan = grp.colSpan || 1;
        const slice = columns.slice(colIndex, colIndex + origSpan);
        colIndex += origSpan;

        const visibleCount = slice.filter((c) => activeIds.has(c.id || c.key || c.accessor)).length;
        if (visibleCount === 0) return null;

        return {
          ...grp,
          colSpan: visibleCount,
        };
      })
      .filter(Boolean);
  }, [headerGroups, activeColumns, columns]);

  const hasHeaderGroups = Boolean(dynamicHeaderGroups && dynamicHeaderGroups.length > 0);

  // Automatsko prikupljanje jedinstvenih opcija sa brojačima za kolone sa multiFilter: true
  const distinctOptionsMap = useMemo(() => {
    const map = {};
    activeColumns.forEach((col) => {
      if (col.multiFilter && !col.multiFilterOptions) {
        const counts = new Map();
        tableData.forEach((row) => {
          const val = typeof col.accessor === "function" ? col.accessor(row) : row?.[col.accessor];
          if (val !== undefined && val !== null && val !== "") {
            const key = String(val);
            counts.set(key, (counts.get(key) || 0) + 1);
          }
        });
        map[col.id] = Array.from(counts.entries())
          .map(([key, count]) => ({ id: key, label: key, count }))
          .sort((a, b) => a.label.localeCompare(b.label, "bs-BA"));
      }
    });
    return map;
  }, [activeColumns, tableData]);

  const resizingRef = useRef({ isResizing: false, colId: null, startX: 0, startWidth: 0, latestWidths: {} });

  const handleResizeMouseDown = useCallback((e, colId, currentWidth, minWidth = 30) => {
    e.preventDefault();
    e.stopPropagation();
    resizingRef.current = {
      isResizing: true,
      colId,
      minWidth: typeof minWidth === "number" ? minWidth : 30,
      startX: e.clientX,
      startWidth: typeof currentWidth === "number" ? currentWidth : 160,
      latestWidths: { ...colWidths },
    };

    let rafId = null;
    let pendingWidth = null;

    const handleMouseMove = (moveEvent) => {
      if (!resizingRef.current.isResizing) return;
      const deltaX = moveEvent.clientX - resizingRef.current.startX;
      const minW = resizingRef.current.minWidth || 30;
      pendingWidth = Math.max(minW, resizingRef.current.startWidth + deltaX);
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          if (!resizingRef.current.isResizing || pendingWidth === null) return;
          const nextW = pendingWidth;
          setColWidths((prev) => {
            const updated = {
              ...prev,
              [resizingRef.current.colId]: nextW,
            };
            resizingRef.current.latestWidths = updated;
            return updated;
          });
        });
      }
    };

    const handleMouseUp = () => {
      resizingRef.current.isResizing = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      // Spremi u localStorage
      if (typeof window !== "undefined" && tableId && resizingRef.current.latestWidths) {
        try {
          localStorage.setItem(`dt_widths_${tableId}`, JSON.stringify(resizingRef.current.latestWidths));
        } catch (err) {
          console.warn("Greška pri spremanju širina kolona:", err);
        }
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [tableId, colWidths]);

  // Učitavanje dodatnih redova na scroll (Infinite Scroll / Progressive Loading)
  const [visibleCount, setVisibleCount] = useState(() => initialBatchSize);

  // Resetovanje visibleCount kada se promijene filteri, pretraga ili tableId
  useEffect(() => {
    setVisibleCount(initialBatchSize);
  }, [tableId, sortedRows.length, globalSearch, columnFilters, initialBatchSize]);

  // Podaci za prikaz (učitani redovi na scroll ili paginirani ako je eksplicitno zatraženo)
  const displayRows = useMemo(() => {
    if (pagination) return paginatedRows;
    if (infiniteScroll && visibleCount < sortedRows.length) {
      return sortedRows.slice(0, visibleCount);
    }
    return sortedRows;
  }, [pagination, paginatedRows, infiniteScroll, visibleCount, sortedRows]);

  // Virtualizacija preko @tanstack/react-virtual za velike tabele (>150 redova bez ekspanzije)
  const isVirtualized =
    virtualized !== null
      ? virtualized
      : (!pagination && !isExpandable && displayRows.length > 150);

  // TanStack Virtualizer
  const parentRef = useRef(null);
  const rowVirtualizer = useVirtualizer({
    count: displayRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => (isDense ? 24 : compact ? 28 : 34),
    overscan: 15,
    enabled: isVirtualized,
  });

  // Handler za scroll koji učitava dodatne redove kad korisnik stigne blizu dna tabele
  const handleScroll = useCallback(
    (e) => {
      if (pagination || !infiniteScroll) return;
      const target = e.currentTarget;
      if (!target) return;
      const { scrollTop, scrollHeight, clientHeight } = target;

      // Ako je korisnik na manje od 250px od dna i ima još redova za učitati
      if (scrollHeight - (scrollTop + clientHeight) < 250) {
        setVisibleCount((prev) => {
          if (prev < sortedRows.length) {
            return Math.min(prev + batchIncrement, sortedRows.length);
          }
          return prev;
        });
      }
    },
    [pagination, infiniteScroll, sortedRows.length, batchIncrement]
  );

  const virtualItems = isVirtualized ? rowVirtualizer.getVirtualItems() : [];
  const paddingTop = isVirtualized && virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    isVirtualized && virtualItems.length > 0
      ? Math.max(0, rowVirtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end)
      : 0;

  // Širina tabele
  const totalTableWidth = useMemo(() => {
    if (isFlexible) return 0;
    const base = activeColumns.reduce(
      (sum, col) => sum + (colWidths[col.id] || (typeof (col.width || col.defaultWidth) === "number" ? (col.width || col.defaultWidth) : 160)),
      0
    );
    const extra =
      (isExpandable ? 36 : 0) +
      (selectable ? 34 : 0) +
      (rowActions ? 38 : 0);
    return base + extra;
  }, [activeColumns, colWidths, isExpandable, selectable, rowActions, isFlexible]);

  // Stanje filtera pojedinačnih kolona
  const [showColumnFilters, setShowColumnFilters] = useState(false);

  // Izvoz u Excel (dinamički uvoz SheetJS tek pri kliku)
  const handleExport = useCallback(async () => {
    if (!sortedRows.length) return;
    try {
      const { exportToExcel } = await import("@/lib/excel-export");
      const exportData = sortedRows.map((r) => {
        const item = {};
        activeColumns.forEach((c) => {
          const val = typeof c.accessor === "function" ? c.accessor(r) : r[c.accessor];
          item[c.label || c.header || c.id] = val;
        });
        return item;
      });

      exportToExcel(exportData, {
        fileName: exportFilename,
        columns: activeColumns,
      });
      toast.success("Izvoz u Excel završen", {
        description: `Uspješno izvezeno ${sortedRows.length} redova u ${exportFilename}.xlsx`,
      });
    } catch (err) {
      toast.error("Greška pri izvozu u Excel", { description: err.message });
    }
  }, [sortedRows, activeColumns, exportFilename]);

  return (
    <div className={`flex flex-col gap-2 h-full min-h-0 flex-1 overflow-hidden ${className}`}>
      {/* Kontrolna Traka (Toolbar) */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-card)]/90 backdrop-blur-sm p-2.5 rounded-xl border border-[var(--border-subtle)] shadow-sm shrink-0">
          <div className="flex items-center gap-2">
            {title && (
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                {title}
              </h3>
            )}
            <Badge
              variant="outline"
              className="text-[11px] font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-bold"
            >
              {sortedRows.length.toLocaleString("bs-BA")} stavki
            </Badge>
            {isSyncing && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 animate-pulse shrink-0">
                <Loader2 className="w-3 h-3 animate-spin shrink-0 text-emerald-600" />
                <span>Sinhronizacija...</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Globalna pretraga */}
            <div className="relative min-w-[180px] sm:min-w-[240px]">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                type="text"
                placeholder={searchPlaceholder}
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="pl-8 pr-7 text-xs h-8 rounded-lg bg-slate-50 dark:bg-[#181920] border-slate-200/80 dark:border-slate-800"
              />
              {isFiltering && (
                <Loader2 className="w-3.5 h-3.5 text-cyan-500 animate-spin absolute right-2.5 top-2.5 pointer-events-none" />
              )}
            </div>

            {/* Dugme za filtere pojedinačnih kolona */}
            <Button
              variant={showColumnFilters ? "secondary" : "outline"}
              size="sm"
              onClick={() => setShowColumnFilters(!showColumnFilters)}
              aria-label="Prikaži ili sakrij filtere kolona"
              className="text-xs h-8 rounded-lg flex items-center gap-1.5 cursor-pointer border-[var(--border-subtle)]"
              title="Prikaži/sakrij filtere pojedinačnih kolona"
            >
              <Filter className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filteri</span>
            </Button>

            {/* Meni za odabir kolona */}
            <ColumnVisibilityMenu
              columns={normalizedColumns}
              visibleColIds={visibleColIds}
              onToggleColumn={toggleColumnVisibility}
              onResetColumns={resetColumnVisibility}
            />

            {/* Prekidač gustoće redova (Kompaktno / Udobno) */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleDensity}
              aria-label={effectiveDensity === "normal" ? "Prebaci na kompaktni prikaz" : "Prebaci na udobniji prikaz"}
              className="hidden sm:inline-flex text-xs h-8 rounded-lg items-center gap-1.5 cursor-pointer border-[var(--border-subtle)]"
              title={effectiveDensity === "normal" ? "Prebaci na kompaktni prikaz" : "Prebaci na udobniji prikaz"}
            >
              <AlignJustify className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden xl:inline">{effectiveDensity === "normal" ? "Udobno" : "Kompaktno"}</span>
            </Button>

            {/* Mobilni Card View prekidač */}
            <Button
              variant={viewMode === "cards" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setViewMode((v) => (v === "table" ? "cards" : "table"))}
              aria-label={viewMode === "cards" ? "Prebaci na tabelarni prikaz" : "Prebaci na kartice za mobitel"}
              className="sm:hidden text-xs h-8 rounded-lg inline-flex items-center gap-1 cursor-pointer border-[var(--border-subtle)]"
              title={viewMode === "cards" ? "Prebaci na tabelarni prikaz" : "Prebaci na kartice za mobitel"}
            >
              {viewMode === "cards" ? <Table2 className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
            </Button>

            {/* Proširi / Skupi sve redove */}
            {isExpandable && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const allKeys = displayRows.map((r, i) => getRowIdentifier(r, i));
                  if (effectiveExpandedKeys.size >= displayRows.length && displayRows.length > 0) {
                    if (onExpandedChange) onExpandedChange(new Set());
                    else collapseAll();
                  } else {
                    if (onExpandedChange) onExpandedChange(new Set(allKeys));
                    else expandAll(allKeys);
                  }
                }}
                className="text-xs h-8 rounded-lg flex items-center gap-1.5 border-slate-200 dark:border-slate-800 cursor-pointer"
                title={effectiveExpandedKeys.size >= displayRows.length ? "Skupi sve redove" : "Rasklopi sve redove"}
              >
                <ChevronsUpDown className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                <span className="hidden sm:inline">
                  {effectiveExpandedKeys.size >= displayRows.length && displayRows.length > 0
                    ? "Skupi sve"
                    : "Rasklopi sve"}
                </span>
              </Button>
            )}

            {/* Dodatne akcije (headerActions) */}
            {headerActions}

            {/* Izvoz u Excel */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={!sortedRows.length}
              aria-label="Izvezi tabelu u Excel"
              className="text-xs h-8 rounded-lg flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40 hover:bg-emerald-100 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Excel</span>
            </Button>
          </div>
        </div>
      )}

      {/* Kontejner Tabele */}
      <div className={`w-full overflow-hidden ${
        borderless
          ? "rounded-none border-0 shadow-none bg-transparent dark:bg-transparent"
          : "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
      } flex-1 min-h-0 flex flex-col relative`}>
        {/* Pozadinski indikator sinhronizacije */}
        {(isSyncing || (isLoading && tableData.length > 0)) && (
          <div className="h-0.5 w-full bg-emerald-500/20 overflow-hidden relative shrink-0 z-30">
            <div className="h-full bg-emerald-500 animate-pulse w-full shadow-sm" />
          </div>
        )}

        {/* Prikaz učitavanja (Skeleton) */}
        {isLoading && tableData.length === 0 ? (
          <div className="p-4 flex-1 flex flex-col justify-center">
            <TableSkeletonLoader columns={activeColumns} rowCount={8} />
          </div>
        ) : sortedRows.length === 0 ? (
          /* Prazno stanje */
          emptyState || (
            <EmptyTableState
              title="Nema pronađenih podataka"
              description="Nema stavki koje odgovaraju zadatim kriterijima pretrage ili filterima."
              onResetFilters={
                globalSearch || Object.keys(columnFilters).length > 0
                  ? resetFilters
                  : null
              }
            />
          )
        ) : viewMode === "cards" ? (
          /* Mobilni Card View prikaz (tap na karticu otvara sve kolone u desnom Draweru) */
          <div onScroll={handleScroll} className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {displayRows.map((row, idx) => {
              const rowKey = getRowIdentifier(row, idx);
              const previewCols = activeColumns.slice(0, 4);
              const titleCol = previewCols[0];
              const titleVal = titleCol
                ? formatTableCellValue(
                    typeof titleCol.accessor === "function"
                      ? titleCol.accessor(row)
                      : (row[titleCol.accessor] ?? row[titleCol.id]),
                    titleCol
                  )
                : `Zapis #${idx + 1}`;

              return (
                <button
                  key={rowKey}
                  type="button"
                  onClick={() => {
                    if (onRowClick) onRowClick(row);
                    else if (enableRowDrawer) setDrawerRow(row);
                  }}
                  className="w-full text-left p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] active:scale-[0.99] transition-all shadow-sm space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {String(titleVal ?? "—")}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1.5 border-t border-[var(--border-subtle)]">
                    {previewCols.slice(1).map((col) => {
                      const raw = typeof col.accessor === "function"
                        ? col.accessor(row)
                        : (row[col.accessor] ?? row[col.id]);
                      const val = raw !== undefined && raw !== null && raw !== "" ? formatTableCellValue(raw, col) : "—";
                      return (
                        <div key={col.id} className="min-w-0">
                          <span className="text-[9.5px] uppercase text-slate-400 block truncate">
                            {col.label || col.header || col.id}
                          </span>
                          <span className="kpi-num text-[11px] font-semibold text-slate-800 dark:text-slate-100 block truncate">
                            {String(val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* Prikaz Tabele */
          <div
            ref={parentRef}
            onScroll={handleScroll}
            className="overflow-auto relative flex-1 min-h-0 w-full"
            style={
              typeof tableHeight === "number" && tableHeight > 0
                ? { maxHeight: `${tableHeight}px` }
                : typeof tableHeight === "string"
                ? { maxHeight: tableHeight }
                : undefined
            }
          >
            <table
              role="table"
              aria-label={title || tableId || "Tabela podataka"}
              style={{
                width: isFlexible ? "100%" : (totalTableWidth ? `max(100%, ${totalTableWidth}px)` : "100%"),
                minWidth: isFlexible ? "100%" : (totalTableWidth ? `max(100%, ${totalTableWidth}px)` : "100%"),
              }}
              className="border-collapse text-left text-xs w-full table-fixed"
            >
              {/* Eksplicitni Colgroup koji garantuje pouzdano i tačno dimenzionisanje kolona u table-fixed režimu */}
              <colgroup>
                {selectable && <col style={{ width: "34px", minWidth: "34px" }} />}
                {isExpandable && <col style={{ width: "36px", minWidth: "36px" }} />}
                {activeColumns.map((col) => {
                  const rawW = colWidths[col.id] || col.width || col.defaultWidth;
                  const w = typeof rawW === "number" ? `${rawW}px` : (rawW === "auto" || !rawW ? undefined : rawW);
                  return <col key={col.id} style={w ? { width: w } : undefined} />;
                })}
                {rowActions && <col style={{ width: "38px", minWidth: "38px" }} />}
              </colgroup>
              {/* Sticky Zaglavlje */}
              <thead role="rowgroup" className="sticky top-0 z-20 select-none bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm">
                {/* Opcionalni Super-Header Tier 1 (Dvonivojska zaglavlja) */}
                {hasHeaderGroups && (
                  <tr role="row" className="border-b border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase leading-tight">
                    {selectable && (
                      <th
                        rowSpan={2}
                        role="columnheader"
                        scope="col"
                        style={{ width: "34px", minWidth: "34px", maxWidth: "34px" }}
                        className="px-2 py-1 text-center border-r border-slate-200/70 dark:border-slate-800/70 align-middle bg-slate-100 dark:bg-slate-950"
                      >
                        <input
                          type="checkbox"
                          checked={selectedRowKeys.size >= displayRows.length && displayRows.length > 0}
                          onChange={() => {
                            const allKeys = displayRows.map((r, i) => getRowIdentifier(r, i));
                            toggleSelectAll(allKeys);
                          }}
                          aria-label="Označi ili poništi odabir svih redova"
                          className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 h-3.5 w-3.5 cursor-pointer"
                          title="Označi sve redove"
                        />
                      </th>
                    )}
                    {isExpandable && (
                      <th
                        rowSpan={2}
                        role="columnheader"
                        scope="col"
                        style={{ width: "36px", minWidth: "36px", maxWidth: "36px" }}
                        className="px-1 py-1 text-center border-r border-slate-200/70 dark:border-slate-800/70 align-middle bg-slate-100 dark:bg-slate-950"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const allKeys = displayRows.map((r, i) => getRowIdentifier(r, i));
                            if (effectiveExpandedKeys.size >= displayRows.length && displayRows.length > 0) {
                              if (onExpandedChange) onExpandedChange(new Set());
                              else collapseAll();
                            } else {
                              if (onExpandedChange) onExpandedChange(new Set(allKeys));
                              else expandAll(allKeys);
                            }
                          }}
                          aria-label={effectiveExpandedKeys.size >= displayRows.length ? "Skupi sve redove" : "Rasklopi sve redove"}
                          className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-cyan-600 dark:text-cyan-400 cursor-pointer"
                        >
                          <ChevronsUpDown className="w-3.5 h-3.5" />
                        </button>
                      </th>
                    )}
                    {dynamicHeaderGroups.map((grp, gIdx) => (
                      <th
                        key={grp.id || gIdx}
                        colSpan={grp.colSpan}
                        className={`py-0.5 px-1.5 text-center border-r border-slate-200/70 dark:border-slate-800/70 whitespace-nowrap select-none font-bold ${
                          grp.className || "bg-slate-100/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200"
                        }`}
                        title={grp.title || grp.label}
                      >
                        {grp.label}
                      </th>
                    ))}
                    {rowActions && (
                      <th
                        rowSpan={2}
                        style={{ width: "38px", minWidth: "38px", maxWidth: "38px" }}
                        className="px-1 py-1 text-center align-middle bg-slate-100 dark:bg-slate-950"
                      />
                    )}
                  </tr>
                )}

                <tr role="row">
                  {/* Checkbox za selekciju svih (prikazuje se samo ako nema super-headera koji već ima rowSpan=2) */}
                  {selectable && !hasHeaderGroups && (
                    <th
                      role="columnheader"
                      scope="col"
                      style={{ width: "34px", minWidth: "34px", maxWidth: "34px" }}
                      className={`text-center border-r border-slate-200/70 dark:border-slate-800/70 ${isDense ? "px-1 py-1" : "px-2 py-1.5"}`}
                    >
                      <input
                        type="checkbox"
                        checked={
                          selectedRowKeys.size >= displayRows.length &&
                          displayRows.length > 0
                        }
                        onChange={() => {
                          const allKeys = displayRows.map((r, i) => getRowIdentifier(r, i));
                          toggleSelectAll(allKeys);
                        }}
                        aria-label="Označi ili poništi odabir svih redova"
                        className="rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 h-3.5 w-3.5 cursor-pointer"
                        title="Označi sve redove"
                      />
                    </th>
                  )}

                  {/* Expand/Collapse Header dugme */}
                  {isExpandable && !hasHeaderGroups && (
                    <th
                      role="columnheader"
                      scope="col"
                      style={{ width: "36px", minWidth: "36px", maxWidth: "36px" }}
                      className={`relative text-center font-bold text-slate-500 border-r border-slate-200/70 dark:border-slate-800/70 select-none ${isDense ? "px-0.5 py-1 text-[9.5px]" : "px-1 py-1.5 text-[10.5px]"}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const allKeys = displayRows.map((r, i) => getRowIdentifier(r, i));
                          if (effectiveExpandedKeys.size >= displayRows.length && displayRows.length > 0) {
                            if (onExpandedChange) onExpandedChange(new Set());
                            else collapseAll();
                          } else {
                            if (onExpandedChange) onExpandedChange(new Set(allKeys));
                            else expandAll(allKeys);
                          }
                        }}
                        aria-label={effectiveExpandedKeys.size > 0 ? "Skupi sve redove" : "Rasklopi sve redove"}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center cursor-pointer"
                        title="Rasklopi / Skupi sve redove"
                      >
                        <ChevronsUpDown className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                      </button>
                    </th>
                  )}

                  {/* Kolone zaglavlja */}
                  {activeColumns.map((col, colIdx) => {
                    const rawWidth = colWidths[col.id] || col.width || col.defaultWidth;
                    const widthStyle = typeof rawWidth === "number" ? `${rawWidth}px` : (rawWidth === "auto" ? undefined : rawWidth);
                    const minWidthStyle = col.minWidth
                      ? (typeof col.minWidth === "number" ? `${col.minWidth}px` : col.minWidth)
                      : (isFlexible ? undefined : (typeof rawWidth === "number" ? `${rawWidth}px` : undefined));
                    const isSorted = sortConfig?.key === col.id;
                    const isRight = col.align === "right";
                    const isCenter = col.align === "center";
                    const isSortable = col.sortable !== false;

                    const isFirstCol = colIdx === 0;
                    const isSticky = Boolean(col.sticky || (isFirstCol && stickyFirstColumn));
                    const stickyStyle = isSticky
                      ? {
                          position: "sticky",
                          left: `${stickyLeftOffset}px`,
                          zIndex: 30,
                        }
                      : {};
                    const stickyClass = isSticky
                      ? "sticky bg-slate-100 dark:bg-slate-950 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] z-30"
                      : "";

                    const thPaddingClass = isDense || compact
                      ? "py-0.5 px-1 text-[8.5px] sm:text-[9px] uppercase tracking-tight font-bold leading-tight"
                      : "px-2.5 py-1.5 text-[10.5px] font-bold";

                    return (
                      <th
                        key={col.id}
                        role="columnheader"
                        scope="col"
                        tabIndex={isSortable ? 0 : undefined}
                        aria-sort={
                          isSortable
                            ? isSorted
                              ? sortConfig?.direction === "asc"
                                ? "ascending"
                                : "descending"
                              : "none"
                            : undefined
                        }
                        aria-label={
                          isSortable
                            ? `Sortiraj po ${col.label}, trenutno ${
                                isSorted
                                  ? sortConfig?.direction === "asc"
                                    ? "uzlazno"
                                    : "silazno"
                                  : "nesortirano"
                              }`
                            : undefined
                        }
                        onKeyDown={(e) => {
                          if (isSortable && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            handleSort(col.id);
                          }
                        }}
                        style={{
                          width: widthStyle,
                          minWidth: minWidthStyle,
                          ...stickyStyle,
                        }}
                        className={`relative ${thPaddingClass} ${stickyClass} font-bold select-none group transition-colors border-r border-slate-200/70 dark:border-slate-800/70 hover:bg-slate-200/80 dark:hover:bg-slate-800/80 text-center ${
                          col.headerBg ? col.headerBg : isSorted ? "bg-cyan-500/15 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200" : "text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-center w-full min-w-0 text-center">
                          <div
                            onClick={() => isSortable && handleSort(col.id)}
                            className={`inline-flex items-center justify-center text-center min-w-0 ${
                              isSortable ? "cursor-pointer hover:text-slate-900 dark:hover:text-white" : ""
                            }`}
                            title={col.tooltip ? `${col.tooltip}${isSortable ? " (Klik za sortiranje)" : ""}` : isSortable ? `Sortiraj po (${col.label})` : undefined}
                          >
                            <span className="whitespace-normal break-words leading-[1.1] text-[8.5px] sm:text-[9px] font-bold text-center">
                              {col.shortLabel || col.label}
                            </span>
                            {isSortable && isSorted && (
                              <span className="shrink-0 ml-0.5 text-[8px] text-cyan-600 dark:text-cyan-400 font-black">
                                {sortConfig?.direction === "asc" ? "↑" : "↓"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* In-Header Multi-Filter Popover (Excel-like) */}
                        {col.multiFilter && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-1 top-1/2 -translate-y-1/2 shrink-0 z-10"
                          >
                            <ColumnMultiFilterPopover
                              title={col.multiFilterTitle || col.label}
                              allOptions={col.multiFilterOptions || distinctOptionsMap[col.id] || []}
                              selectedValues={col.selectedValues !== undefined ? col.selectedValues : (columnFilters[col.id] || [])}
                              onFilterChange={(newVals) => {
                                handleColumnFilterChange(col.id, newVals);
                                if (typeof col.onMultiFilterChange === "function") {
                                  col.onMultiFilterChange(newVals);
                                }
                              }}
                              align="end"
                            />
                          </div>
                        )}

                        {/* Input za klasični filter kolone */}
                        {showColumnFilters && !col.multiFilter && (
                          <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                            <Input
                              type="text"
                              placeholder="Traži..."
                              value={columnFilters[col.id] || ""}
                              onChange={(e) => handleColumnFilterChange(col.id, e.target.value)}
                              className="h-5 text-[10px] px-1.5 py-0 rounded bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 font-normal"
                            />
                          </div>
                        )}

                        {/* Ručka za mijenjanje širine kolone (Resize) */}
                        {!isFlexible && (
                          <div
                            onMouseDown={(e) => handleResizeMouseDown(e, col.id, rawWidth, col.minWidth)}
                            className="absolute right-0 top-0 bottom-0 w-2.5 -mr-1 cursor-col-resize hover:bg-cyan-500/80 active:bg-cyan-600 transition-colors z-20"
                            title="Povuci za promjenu širine kolone"
                          />
                        )}
                      </th>
                    );
                  })}

                  {/* Zaglavlje za Akcije */}
                  {rowActions && !hasHeaderGroups && (
                    <th
                      style={{ width: "38px", minWidth: "38px", maxWidth: "38px" }}
                      className={`text-center font-bold text-slate-500 ${isDense ? "px-0.5 py-1 text-[9.5px]" : "px-1 py-1.5 text-[10.5px]"}`}
                    >
                      •
                    </th>
                  )}
                </tr>
              </thead>

              {/* Tijelo Tabele */}
              <tbody role="rowgroup" className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                {isVirtualized && paddingTop > 0 && (
                  <tr style={{ height: `${paddingTop}px` }}>
                    <td
                      colSpan={
                        activeColumns.length +
                        (isExpandable ? 1 : 0) +
                        (selectable ? 1 : 0) +
                        (rowActions ? 1 : 0)
                      }
                      className="p-0 border-0 m-0"
                    />
                  </tr>
                )}

                {isVirtualized
                  ? virtualItems.map((virtualRow) => {
                      const row = displayRows[virtualRow.index];
                      if (!row) return null;
                      const rowKey = getRowIdentifier(row, virtualRow.index);
                      const isExpanded = effectiveExpandedKeys.has(rowKey);
                      const isSelected = selectedRowKeys.has(rowKey);
                      const customRowClass =
                        typeof getRowClassName === "function"
                          ? getRowClassName(row, virtualRow.index, rowKey)
                          : "";

                      return (
                        <DataTableRow
                          key={rowKey}
                          row={row}
                          index={virtualRow.index}
                          rowKey={rowKey}
                          activeColumns={activeColumns}
                          colWidths={colWidths}
                          isExpandable={isExpandable}
                          isExpanded={isExpanded}
                          onToggleExpand={handleToggleExpandControlled}
                          customRowClass={customRowClass}
                          renderExpandedRow={renderExpandedRow}
                          measureElement={rowVirtualizer.measureElement}
                          selectable={selectable}
                          isSelected={isSelected}
                          onToggleSelect={toggleSelectRow}
                          rowActions={rowActions}
                          compact={effectiveDensity === "normal" ? false : compact}
                          density={effectiveDensity}
                          isFlexible={isFlexible}
                          stickyFirstColumn={stickyFirstColumn}
                          stickyLeftOffset={stickyLeftOffset}
                          isTree={isTree}
                          treeExpanded={treeExpanded}
                          onToggleTreeExpand={onToggleTreeExpand}
                          onRowClick={effectiveRowClick}
                        />
                      );
                    })
                  : displayRows.map((row, idx) => {
                      const rowKey = getRowIdentifier(row, idx);
                      const isExpanded = effectiveExpandedKeys.has(rowKey);
                      const isSelected =
                        selectedRowKeys.has(rowKey) ||
                        Boolean(
                          selectedKey &&
                            (rowKey === selectedKey ||
                              row?.id === selectedKey ||
                              row?.ArtikalSifra === selectedKey)
                        );
                      const customRowClass =
                        typeof getRowClassName === "function"
                          ? getRowClassName(row, idx, rowKey)
                          : "";

                      return (
                        <DataTableRow
                          key={rowKey}
                          row={row}
                          index={idx}
                          rowKey={rowKey}
                          activeColumns={activeColumns}
                          colWidths={colWidths}
                          isExpandable={isExpandable}
                          isExpanded={isExpanded}
                          onToggleExpand={handleToggleExpandControlled}
                          customRowClass={customRowClass}
                          renderExpandedRow={renderExpandedRow}
                          selectable={selectable}
                          isSelected={isSelected}
                          onToggleSelect={toggleSelectRow}
                          rowActions={rowActions}
                          compact={effectiveDensity === "normal" ? false : compact}
                          density={effectiveDensity}
                          isFlexible={isFlexible}
                          stickyFirstColumn={stickyFirstColumn}
                          stickyLeftOffset={stickyLeftOffset}
                          isTree={isTree}
                          treeExpanded={treeExpanded}
                          onToggleTreeExpand={onToggleTreeExpand}
                          onRowClick={effectiveRowClick}
                        />
                      );
                    })}

                {/* Indikator progresivnog učitavanja (Lazy Load / Infinite Scroll poput CDIS) */}
                {infiniteScroll && !pagination && visibleCount < sortedRows.length && (
                  <tr className="bg-slate-50/70 dark:bg-slate-950/70 text-slate-500 font-mono text-[9px] border-t border-slate-200 dark:border-slate-800">
                    <td
                      colSpan={
                        activeColumns.length +
                        (isExpandable ? 1 : 0) +
                        (selectable ? 1 : 0) +
                        (rowActions ? 1 : 0)
                      }
                      className="py-2 px-3 text-center"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-3 h-3 animate-spin text-cyan-500" />
                        <span>
                          Prikazano <strong>{displayRows.length.toLocaleString("bs-BA")}</strong> od{" "}
                          <strong>{sortedRows.length.toLocaleString("bs-BA")}</strong> stavki (skrolajte prema dolje za automatsko učitavanje)
                        </span>
                        <button
                          type="button"
                          onClick={() => setVisibleCount(sortedRows.length)}
                          className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline cursor-pointer ml-1.5"
                          title="Učitaj sve preostale stavke odjednom"
                        >
                          [Prikaži sve ({sortedRows.length.toLocaleString("bs-BA")})]
                        </button>
                      </div>
                    </td>
                  </tr>
                )}

                {isVirtualized && paddingBottom > 0 && (
                  <tr style={{ height: `${paddingBottom}px` }}>
                    <td
                      colSpan={
                        activeColumns.length +
                        (isExpandable ? 1 : 0) +
                        (selectable ? 1 : 0) +
                        (rowActions ? 1 : 0)
                      }
                      className="p-0 border-0 m-0"
                    />
                  </tr>
                )}
              </tbody>

              {/* Fiksirani / Zakačeni zbirni red (Summary Row / Tfoot) */}
              {summaryRow && (
                <tfoot className="sticky bottom-0 z-20 bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur font-bold border-t-2 border-slate-300 dark:border-slate-700 shadow-[0_-2px_6px_rgba(0,0,0,0.06)]">
                  <tr>
                    {/* Placeholder za checkbox i expander */}
                    {selectable && <td className="p-1 border-r border-slate-200 dark:border-slate-800" />}
                    {isExpandable && <td className="p-1 border-r border-slate-200 dark:border-slate-800" />}

                    {activeColumns.map((col, colIdx) => {
                      const rawWidth = colWidths[col.id] || col.width || col.defaultWidth;
                      const colWidthStyle = typeof rawWidth === "number" ? `${rawWidth}px` : rawWidth;
                      const colMinWidthStyle = col.minWidth
                        ? (typeof col.minWidth === "number" ? `${col.minWidth}px` : col.minWidth)
                        : (isFlexible ? undefined : (typeof rawWidth === "number" ? `${rawWidth}px` : undefined));
                      const isFirstCol = colIdx === 0;
                      const isSticky = Boolean(col.sticky || (isFirstCol && stickyFirstColumn));
                      const stickyStyle = isSticky
                        ? {
                            position: "sticky",
                            left: `${stickyLeftOffset}px`,
                            zIndex: 25,
                          }
                        : {};
                      const stickyClass = isSticky
                        ? "sticky bg-slate-100 dark:bg-slate-900 shadow-[2px_0_4px_-1px_rgba(0,0,0,0.08)] z-25"
                        : "";
                      const isRight = col.align === "right";
                      const isCenter = col.align === "center";
                      const val = typeof col.accessor === "function"
                        ? (summaryRow[col.id] ?? col.accessor(summaryRow))
                        : (summaryRow[col.accessor] ?? summaryRow[col.id]);

                      const paddingClass = isDense || compact
                        ? "py-0.5 px-0 sm:px-0.5 text-[8.5px] sm:text-[9px] font-bold tracking-tight"
                        : "px-2 py-1 text-[10.5px]";

                      return (
                        <td
                          key={col.id}
                          style={{
                            width: colWidthStyle,
                            minWidth: colMinWidthStyle,
                            ...stickyStyle,
                          }}
                          className={`${paddingClass} ${stickyClass} truncate text-slate-900 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 ${
                            isRight
                              ? "text-right font-mono tabular-nums"
                              : isCenter
                              ? "text-center font-mono"
                              : "text-left"
                          }`}
                        >
                          {col.summaryRenderer
                            ? col.summaryRenderer({ value: val, summaryRow, col })
                            : (val !== undefined && val !== null ? formatTableCellValue(val, col) : "")}
                        </td>
                      );
                    })}

                    {rowActions && <td className="p-1" />}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}

        {/* Paginacija (ako je eksplicitno uključena i ima podataka) */}
        {pagination && sortedRows.length > 0 && (
          <TablePagination
            currentPage={currentPage}
            pageSize={internalPageSize}
            totalItems={totalItems}
            pageSizeOptions={pageSizeOptions}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        )}

        {/* Status učitanih redova na scroll */}
        {!pagination && sortedRows.length > 0 && (
          <div className="flex items-center justify-between px-3 py-1 bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200/80 dark:border-slate-800 text-[10.5px] text-slate-500 dark:text-slate-400 shrink-0 font-mono select-none">
            <span>
              Prikazano{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {displayRows.length.toLocaleString("bs-BA")}
              </strong>{" "}
              od{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {sortedRows.length.toLocaleString("bs-BA")}
              </strong>{" "}
              stavki
            </span>
            {displayRows.length < sortedRows.length ? (
              <span className="text-cyan-600 dark:text-cyan-400 text-[10px] animate-pulse">
                Skrolajte za učitavanje još stavki ↓
              </span>
            ) : (
              <span className="text-slate-400 text-[10px]">
                Sve stavke učitane ✓
              </span>
            )}
          </div>
        )}
      </div>

      {/* Univerzalni desni Drawer za pregled svih kolona reda */}
      {enableRowDrawer && drawerRow && (
        <RowDetailDrawer
          row={drawerRow}
          columns={normalizedColumns}
          title={title ? `${title} — Detalji` : "Detalji zapisa"}
          onClose={() => setDrawerRow(null)}
        />
      )}
    </div>
  );
}
