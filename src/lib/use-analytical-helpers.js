"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";

/**
 * useDebouncedSearch
 * Zajednički hook za pretragu sa debounce-om i automatskom sinhronizacijom ?q= parametra u URL.
 */
export function useDebouncedSearch({
  initialValue = "",
  paramKey = "q",
  delayMs = 250,
  syncToUrl,
} = {}) {
  const [searchQuery, setSearchQuery] = useState(initialValue);
  const [debouncedSearch, setDebouncedSearch] = useState(initialValue);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      if (syncToUrl && paramKey) {
        syncToUrl({ [paramKey]: searchQuery || null });
      }
    }, delayMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [searchQuery, delayMs, syncToUrl, paramKey]);

  const resetSearch = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSearchQuery("");
    setDebouncedSearch("");
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    debouncedSearch,
    setDebouncedSearch,
    resetSearch,
  };
}

/**
 * useShareAction
 * Standardizovana akcija za dijeljenje URL-a sa kopiranim stanjem (2,5s) i opcionom toast notifikacijom.
 */
export function useShareAction(copyShareLink, options = {}) {
  const {
    toastMessage = "Link sa filterima je kopiran u clipboard",
    showToast = false,
    resetDelayMs = 2500,
  } = options;
  const [isCopied, setIsCopied] = useState(false);

  const handleShare = useCallback(async () => {
    if (typeof copyShareLink !== "function") return false;
    const ok = await copyShareLink();
    if (ok) {
      setIsCopied(true);
      if (showToast) toast.success(toastMessage);
      setTimeout(() => setIsCopied(false), resetDelayMs);
    }
    return ok;
  }, [copyShareLink, showToast, toastMessage, resetDelayMs]);

  return { isCopied, handleShare };
}

/**
 * useHiddenColumnsSet
 * Jednostavan hook za Set skrivenih kolona tabele (kad nije potrebna localStorage perzistencija).
 */
export function useHiddenColumnsSet(initialHidden = []) {
  const [hiddenColumns, setHiddenColumns] = useState(() =>
    initialHidden instanceof Set ? new Set(initialHidden) : new Set(initialHidden)
  );

  const toggleColumn = useCallback((key) => {
    setHiddenColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const resetHiddenColumns = useCallback(() => {
    setHiddenColumns(
      initialHidden instanceof Set ? new Set(initialHidden) : new Set(initialHidden)
    );
  }, [initialHidden]);

  return { hiddenColumns, setHiddenColumns, toggleColumn, resetHiddenColumns };
}
