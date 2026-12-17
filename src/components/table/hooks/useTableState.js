"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";

const DEFAULT_INITIAL_SORT = { key: null, direction: null };
const DEFAULT_EXPANDED_KEYS = [];

/**
 * Custom hook koji enkapsulira cjelokupno stanje i logiku tabele
 * (sortiranje, filtriranje, paginacija, selekcija i rasklapanje redova)
 */
export function useTableState({
  data = [],
  columns = [],
  tableId = null,
  initialPageSize = 25,
  initialSort = DEFAULT_INITIAL_SORT,
  defaultExpandedKeys = DEFAULT_EXPANDED_KEYS,
  getRowKey = null,
  enablePagination = false,
  filterText = "",
  showControls = true,
}) {
  // 1. Normalizacija kolona sa automatskom detekcijom numeričkih i datumskih polja
  const normalizedColumns = useMemo(() => {
    return columns.map((col, idx) => {
      const colId = col.id || col.accessor || col.key || `col_${idx}`;
      const colAccessor = col.accessor || col.key || col.id;
      const colLabel = col.header || col.label || colId;
      const initialWidth = col.width !== undefined ? col.width : 160;

      let align = col.align;
      let isNumericDetected = false;
      let isDateDetected = false;

      // Automatska detekcija tipa ako align nije eksplicitno zadan
      if (!align) {
        const nameStr = String(colAccessor || colLabel || "").toLowerCase();
        const numericKeywords = [
          "km", "iznos", "avans", "kolicina", "količina", "razlika", "revenue",
          "cijena", "cijene", "palet", "tezina", "težina", "ukupno", "saldo",
          "count", "qty", "procenat", "pct", "rabat", "marza", "marža", "porez",
          "cost", "stores", "done", "total"
        ];
        const dateKeywords = ["datum", "date", "vrijeme", "time", "rok", "created", "updated"];

        if (numericKeywords.some((kw) => nameStr.includes(kw))) {
          align = "right";
          isNumericDetected = true;
        } else if (dateKeywords.some((kw) => nameStr.includes(kw))) {
          align = "center";
          isDateDetected = true;
        } else if (Array.isArray(data) && data.length > 0) {
          // Pregled uzorka stvarnih vrijednosti iz podataka (do 20 redova)
          const sample = data.slice(0, 20);
          let numCount = 0;
          let dateCount = 0;
          let validCount = 0;

          for (const item of sample) {
            const val = typeof colAccessor === "function" ? colAccessor(item) : item?.[colAccessor];
            if (val !== undefined && val !== null && val !== "") {
              validCount++;
              if (typeof val === "number") {
                numCount++;
              } else if (typeof val === "string") {
                const trimmed = val.trim();
                if (/^-?[\d\s.,]+(KM|%|kg|kom)?$/i.test(trimmed) && /\d/.test(trimmed)) {
                  numCount++;
                } else if (/^\d{4}-\d{2}-\d{2}/.test(trimmed) || /^\d{2}\.\d{2}\.\d{4}/.test(trimmed)) {
                  dateCount++;
                }
              } else if (val instanceof Date) {
                dateCount++;
              }
            }
          }

          if (validCount > 0 && numCount / validCount >= 0.7) {
            align = "right";
            isNumericDetected = true;
          } else if (validCount > 0 && dateCount / validCount >= 0.7) {
            align = "center";
            isDateDetected = true;
          }
        }
      }

      return {
        ...col,
        id: colId,
        accessor: colAccessor,
        label: colLabel,
        defaultWidth: initialWidth,
        align: align || "left",
        isNumericDetected,
        isDateDetected,
      };
    });
  }, [columns, data]);

  // 2. Pretraga i filteri sa debounce-om
  const [globalSearch, setGlobalSearch] = useState("");
  const [debouncedGlobalSearch, setDebouncedGlobalSearch] = useState("");
  const [columnFilters, setColumnFilters] = useState({});
  const [debouncedColumnFilters, setDebouncedColumnFilters] = useState({});
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    if (globalSearch !== debouncedGlobalSearch) {
      setIsFiltering(true);
      const timer = setTimeout(() => {
        setDebouncedGlobalSearch(globalSearch);
        setIsFiltering(false);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [globalSearch, debouncedGlobalSearch]);

  useEffect(() => {
    const filtersChanged = JSON.stringify(columnFilters) !== JSON.stringify(debouncedColumnFilters);
    if (!filtersChanged) return;

    setIsFiltering(true);
    const timer = setTimeout(() => {
      setDebouncedColumnFilters(columnFilters);
      setIsFiltering(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [columnFilters, debouncedColumnFilters]);

  const handleColumnFilterChange = useCallback((colId, value) => {
    setColumnFilters((prev) => ({
      ...prev,
      [colId]: value,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setGlobalSearch("");
    setDebouncedGlobalSearch("");
    setColumnFilters({});
    setDebouncedColumnFilters({});
  }, []);

  // 3. Sortiranje
  const safeInitialSort = initialSort && typeof initialSort === "object" ? initialSort : DEFAULT_INITIAL_SORT;
  const [sortConfig, setSortConfig] = useState(safeInitialSort);
  const initialSortKey = safeInitialSort.key;
  const initialSortDirection = safeInitialSort.direction;

  useEffect(() => {
    if (initialSortKey) {
      setSortConfig({ key: initialSortKey, direction: initialSortDirection || "desc" });
    }
  }, [initialSortKey, initialSortDirection]);

  const handleSort = useCallback((colId) => {
    setSortConfig((prev) => {
      if (prev?.key !== colId) {
        return { key: colId, direction: "desc" };
      }
      if (prev?.direction === "desc") {
        return { key: colId, direction: "asc" };
      }
      return DEFAULT_INITIAL_SORT;
    });
  }, []);

  // Resetovanje pretrage, filtera i sortiranja SAMO kada se zaista promijeni tableId
  const prevTableIdRef = useRef(tableId);
  useEffect(() => {
    if (prevTableIdRef.current !== tableId) {
      prevTableIdRef.current = tableId;
      setColumnFilters({});
      setDebouncedColumnFilters({});
      setGlobalSearch("");
      setDebouncedGlobalSearch("");
      setSortConfig(initialSort || { key: null, direction: null });
      setSelectedRowKeys(new Set());
      setExpandedRowKeys(new Set(defaultExpandedKeys || []));
    }
  }, [tableId]);

  // 4. Vidljivost kolona sa localStorage persistencijom
  const getStoredColumnVisibility = useCallback(() => {
    if (typeof window === "undefined" || !tableId) return null;
    try {
      const stored = localStorage.getItem(`dt_cols_${tableId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return new Set(parsed);
        }
      }
    } catch (e) {
      console.warn("Greška pri čitanju postavki vidljivosti kolona:", e);
    }
    return null;
  }, [tableId]);

  const [visibleColIds, setVisibleColIds] = useState(() =>
    new Set(normalizedColumns.filter((c) => c.defaultVisible !== false).map((c) => c.id))
  );

  // Sinkronizacija kad se normalizedColumns promijene ili mounta u browseru
  useEffect(() => {
    if (!showControls) return;
    const stored = getStoredColumnVisibility();
    if (stored) {
      // Uključi sve kolone iz stored, plus bilo koje nove kolone koje su dodane (osim onih koje su defaultVisible: false)
      const allColIds = new Set(normalizedColumns.map((c) => c.id));
      const merged = new Set(Array.from(stored).filter((id) => allColIds.has(id)));
      // Ako su dodane nove kolone koje ranije nisu postojale u konfiguraciji, prikaži ih samo ako defaultVisible !== false
      normalizedColumns.forEach((c) => {
        if (!stored.has(c.id) && c.defaultVisible !== false) {
          merged.add(c.id);
        }
      });
      setVisibleColIds(merged);
    } else {
      setVisibleColIds(new Set(normalizedColumns.filter((c) => c.defaultVisible !== false).map((c) => c.id)));
    }
  }, [normalizedColumns, getStoredColumnVisibility, showControls]);

  // Spremanje promjena u localStorage
  const saveColumnVisibility = useCallback((newSet) => {
    if (typeof window !== "undefined" && tableId && newSet.size > 0) {
      try {
        localStorage.setItem(`dt_cols_${tableId}`, JSON.stringify(Array.from(newSet)));
      } catch (e) {
        console.warn("Greška pri spremanju vidljivosti kolona:", e);
      }
    }
  }, [tableId]);

  const toggleColumnVisibility = useCallback((colId) => {
    setVisibleColIds((prev) => {
      const next = new Set(prev);
      if (next.has(colId)) {
        if (next.size > 1) next.delete(colId);
      } else {
        next.add(colId);
      }
      saveColumnVisibility(next);
      return next;
    });
  }, [saveColumnVisibility]);

  const resetColumnVisibility = useCallback(() => {
    const defaultSet = new Set(normalizedColumns.filter((c) => c.defaultVisible !== false).map((c) => c.id));
    setVisibleColIds(defaultSet);
    if (typeof window !== "undefined" && tableId) {
      try {
        localStorage.removeItem(`dt_cols_${tableId}`);
      } catch (e) {
        console.warn("Greška pri resetovanju vidljivosti kolona:", e);
      }
    }
  }, [normalizedColumns, tableId]);

  const activeColumns = useMemo(() => {
    // Ako se upravljanje kolonama vrši eksterno (van DataTable npr. u TableActions sa showControls={false}),
    // DataTable prikazuje tačno one kolone koje su mu proslijeđene u `columns`,
    // bez drugog nivoa filtriranja ili odbacivanja kolona koje imaju defaultVisible: false.
    if (!showControls) {
      return normalizedColumns;
    }
    return normalizedColumns.filter((c) => visibleColIds.has(c.id));
  }, [showControls, normalizedColumns, visibleColIds]);

  // 5. Pomoćna funkcija za ključ reda
  const getRowIdentifier = useCallback(
    (row, idx) => {
      if (getRowKey) return getRowKey(row, idx);
      return row?.id || row?.key || row?.sku || row?.name || `row_${idx}`;
    },
    [getRowKey]
  );

  // 6. Rasklapanje redova
  const [expandedRowKeys, setExpandedRowKeys] = useState(
    () => new Set(defaultExpandedKeys)
  );

  const toggleRowExpand = useCallback((key) => {
    setExpandedRowKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const expandAll = useCallback((keys) => {
    setExpandedRowKeys(new Set(keys));
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedRowKeys(new Set());
  }, []);

  // 7. Selekcija redova
  const [selectedRowKeys, setSelectedRowKeys] = useState(() => new Set());

  const toggleSelectRow = useCallback((key) => {
    setSelectedRowKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((allKeys) => {
    setSelectedRowKeys((prev) => {
      if (prev.size >= allKeys.length && allKeys.length > 0) {
        return new Set();
      }
      return new Set(allKeys);
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedRowKeys(new Set());
  }, []);

  // 8. Filtrirani redovi (prekompajlirane mape i setovi izvan petlje za O(N) performanse)
  const colById = useMemo(() => {
    const map = new Map();
    for (const c of normalizedColumns) {
      map.set(c.id, c);
    }
    return map;
  }, [normalizedColumns]);

  const filteredRows = useMemo(() => {
    if (!data || data.length === 0) return [];

    let result = data;
    const effectiveSearch = (filterText || debouncedGlobalSearch).toLowerCase().trim();

    if (effectiveSearch) {
      const searchAccessors = normalizedColumns.map((c) => c.accessor);
      result = result.filter((row) => {
        if (!row) return false;
        if (searchAccessors.length > 0) {
          for (let i = 0; i < searchAccessors.length; i++) {
            const acc = searchAccessors[i];
            const val = typeof acc === "function" ? acc(row) : row[acc];
            if (val !== null && val !== undefined && typeof val !== "object" && String(val).toLowerCase().includes(effectiveSearch)) {
              return true;
            }
          }
          return false;
        }
        for (const key in row) {
          const val = row[key];
          if (val !== null && val !== undefined && typeof val !== "object" && String(val).toLowerCase().includes(effectiveSearch)) {
            return true;
          }
        }
        return false;
      });
    }

    const compiledFilters = [];
    for (const [colId, filterVal] of Object.entries(debouncedColumnFilters)) {
      const targetCol = colById.get(colId);
      const accessor = targetCol ? targetCol.accessor : colId;
      if (Array.isArray(filterVal)) {
        if (filterVal.length > 0) {
          compiledFilters.push({ accessor, set: new Set(filterVal.map(String)), query: null });
        }
      } else if (typeof filterVal === "string" && filterVal.trim() !== "") {
        compiledFilters.push({ accessor, set: null, query: filterVal.toLowerCase().trim() });
      } else if (filterVal) {
        compiledFilters.push({ accessor, set: null, query: String(filterVal).toLowerCase().trim() });
      }
    }

    if (compiledFilters.length > 0) {
      result = result.filter((row) => {
        for (let i = 0; i < compiledFilters.length; i++) {
          const cf = compiledFilters[i];
          const rawCellVal = typeof cf.accessor === "function" ? cf.accessor(row) : row?.[cf.accessor];
          if (cf.set) {
            if (!cf.set.has(String(rawCellVal ?? ""))) return false;
          } else if (!String(rawCellVal ?? "").toLowerCase().includes(cf.query)) {
            return false;
          }
        }
        return true;
      });
    }

    return result;
  }, [data, filterText, debouncedGlobalSearch, debouncedColumnFilters, normalizedColumns, colById]);

  // 9. Sortirani redovi (singleton Intl.Collator umjesto O(N log N) localeCompare instanci)
  const sortedRows = useMemo(() => {
    if (!sortConfig?.key || !sortConfig?.direction) return filteredRows;

    const targetCol = colById.get(sortConfig.key);
    const accessor = targetCol ? targetCol.accessor : sortConfig.key;
    const isAsc = sortConfig.direction === "asc";
    const collator = new Intl.Collator("bs-BA", { numeric: true, sensitivity: "base" });

    return [...filteredRows].sort((a, b) => {
      const vA = typeof accessor === "function" ? accessor(a) : a?.[accessor];
      const vB = typeof accessor === "function" ? accessor(b) : b?.[accessor];

      if (vA === vB) return 0;
      if (vA === null || vA === undefined) return 1;
      if (vB === null || vB === undefined) return -1;

      if (typeof vA === "number" && typeof vB === "number") {
        return isAsc ? vA - vB : vB - vA;
      }
      const cmp = collator.compare(String(vA), String(vB));
      return isAsc ? cmp : -cmp;
    });
  }, [filteredRows, sortConfig, colById]);

  // 10. Paginacija
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Ako se podaci promijene ili filtriraju, vraćamo se na 1. stranicu ako je trenutna veća
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const paginatedRows = useMemo(() => {
    if (!enablePagination) return sortedRows;
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, enablePagination, currentPage, pageSize]);

  return {
    normalizedColumns,
    activeColumns,
    visibleColIds,
    toggleColumnVisibility,
    resetColumnVisibility,
    // Search & Filter
    globalSearch,
    setGlobalSearch,
    columnFilters,
    handleColumnFilterChange,
    resetFilters,
    isFiltering,
    // Sort
    sortConfig,
    handleSort,
    // Data
    filteredRows,
    sortedRows,
    paginatedRows,
    getRowIdentifier,
    // Expansion
    expandedRowKeys,
    setExpandedRowKeys,
    toggleRowExpand,
    expandAll,
    collapseAll,
    // Selection
    selectedRowKeys,
    setSelectedRowKeys,
    toggleSelectRow,
    toggleSelectAll,
    clearSelection,
    // Pagination
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    totalItems: sortedRows.length,
  };
}
