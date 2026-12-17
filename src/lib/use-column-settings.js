"use client";

import { useState, useCallback, useMemo, useEffect } from "react";

/**
 * useColumnSettings
 * Upravlja vidljivošću kolona tabele sa perzistencijom u localStorage po jedinstvenom tableKey.
 * Podržava defaultHiddenKeys tako da početni prikazi zadrže svoj tačan originalni izgled,
 * uz omogućavanje korisniku da uključi skrivene kolone iz podataka ili sakrije prikazane.
 */
export function useColumnSettings(tableKey, defaultColumns = [], defaultHiddenKeys = []) {
  const storageKey = `sql_logistika_cols_${tableKey}`;

  // Normalizacija podrazumijevanih skrivenih ključeva u polje
  // Ako defaultHiddenKeys nije eksplicitno zadan ili je prazan, automatski detektuje kolone sa defaultVisible === false
  const defaultHiddenArray = useMemo(() => {
    if (defaultHiddenKeys instanceof Set && defaultHiddenKeys.size > 0) {
      return Array.from(defaultHiddenKeys);
    }
    if (Array.isArray(defaultHiddenKeys) && defaultHiddenKeys.length > 0) {
      return defaultHiddenKeys;
    }
    return defaultColumns
      .filter((col) => col.defaultVisible === false)
      .map((col) => col.key || col.id);
  }, [defaultHiddenKeys, defaultColumns]);

  const [hiddenKeys, setHiddenKeys] = useState(() => new Set(defaultHiddenArray));

  useEffect(() => {
    if (!tableKey || typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.hidden)) {
          setHiddenKeys(new Set(parsed.hidden));
        }
      }
    } catch (e) {
      console.warn("Greška pri čitanju postavki kolona:", e);
    }
  }, [storageKey, tableKey]);

  const toggleColumn = useCallback(
    (colKey) => {
      setHiddenKeys((prev) => {
        const next = new Set(prev);
        // Pronađi definiciju kolone radi usklađivanja key vs id ako se razlikuju
        const colDef = defaultColumns.find(
          (c) => (c.key || c.id) === colKey || (c.id || c.key) === colKey
        );
        const altKey = colDef ? (colDef.id !== colKey ? colDef.id : colDef.key) : null;
        const isCurrentlyHidden = next.has(colKey) || (altKey && next.has(altKey));

        if (isCurrentlyHidden) {
          next.delete(colKey);
          if (altKey) next.delete(altKey);
        } else {
          // Održi bar jednu kolonu vidljivom
          if (defaultColumns.length - next.size > 1) {
            next.add(colKey);
            if (altKey) next.add(altKey);
          }
        }
        if (typeof window !== "undefined" && tableKey) {
          try {
            localStorage.setItem(
              storageKey,
              JSON.stringify({ hidden: Array.from(next) })
            );
          } catch (e) {
            console.warn("Greška pri spremanju postavki kolona:", e);
          }
        }
        return next;
      });
    },
    [storageKey, tableKey, defaultColumns]
  );

  const resetColumns = useCallback(() => {
    const next = new Set(defaultHiddenArray);
    setHiddenKeys(next);
    if (typeof window !== "undefined" && tableKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch (e) {
        console.warn("Greška pri resetovanju postavki kolona:", e);
      }
    }
  }, [storageKey, tableKey, defaultHiddenArray]);

  const showAllColumns = useCallback(() => {
    const next = new Set();
    setHiddenKeys(next);
    if (typeof window !== "undefined" && tableKey) {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ hidden: [] })
        );
      } catch (e) {}
    }
  }, [storageKey, tableKey]);

  const visibleColumns = useMemo(() => {
    return defaultColumns.filter((col) => {
      const k1 = col.key || col.id;
      const k2 = col.id || col.key;
      return !hiddenKeys.has(k1) && !hiddenKeys.has(k2);
    });
  }, [defaultColumns, hiddenKeys]);

  return {
    columns: defaultColumns,
    visibleColumns,
    hiddenKeys,
    toggleColumn,
    resetColumns,
    showAllColumns,
    isColumnVisible: (key) => !hiddenKeys.has(key),
  };
}
