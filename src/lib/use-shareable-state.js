"use client";

import { useCallback } from "react";
import { useSearchParams } from "next/navigation";

/**
 * useShareableState: Synchronizes state variables with URL search parameters
 * and provides a 1-click shareable URL generator.
 */
export function useShareableState() {
  const searchParams = useSearchParams();

  // Read initial value from URL or fallback
  const getParam = useCallback(
    (key, fallback = null) => {
      if (!searchParams) return fallback;
      const val = searchParams.get(key);
      if (val === null || val === undefined) return fallback;
      return val;
    },
    [searchParams]
  );

  const getArrayParam = useCallback(
    (key, fallback = []) => {
      if (!searchParams) return fallback;
      const val = searchParams.get(key);
      if (!val) return fallback;
      try {
        return val.split(",").map((s) => s.trim()).filter(Boolean);
      } catch {
        return fallback;
      }
    },
    [searchParams]
  );

  const getNumberParam = useCallback(
    (key, fallback = 0) => {
      if (!searchParams) return fallback;
      const val = searchParams.get(key);
      if (!val) return fallback;
      const n = Number(val);
      return isNaN(n) ? fallback : n;
    },
    [searchParams]
  );

  // Sync state to URL search params without reload
  const syncToUrl = useCallback(
    (paramsObj = {}) => {
      if (typeof window === "undefined") return;
      const currentSearch = window.location.search || "";
      const params = new URLSearchParams(currentSearch);

      let changed = false;
      Object.entries(paramsObj).forEach(([k, v]) => {
        const oldVal = params.get(k);
        if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) {
          if (params.has(k)) {
            params.delete(k);
            changed = true;
          }
        } else if (Array.isArray(v)) {
          const newVal = v.join(",");
          if (oldVal !== newVal) {
            params.set(k, newVal);
            changed = true;
          }
        } else {
          const newVal = String(v);
          if (oldVal !== newVal) {
            params.set(k, newVal);
            changed = true;
          }
        }
      });

      if (!changed) return;

      const queryStr = params.toString();
      const newRelativePathQuery = queryStr ? `${window.location.pathname}?${queryStr}` : window.location.pathname;
      try {
        window.history.replaceState(window.history.state, "", newRelativePathQuery);
      } catch (e) {
        console.warn("syncToUrl replaceState error:", e);
      }
    },
    []
  );

  // Copy current URL to clipboard with active filter configuration
  const copyShareLink = useCallback(async (customParams = null) => {
    if (typeof window === "undefined") return false;
    try {
      let targetUrl = window.location.href;
      if (customParams) {
        const url = new URL(window.location.href);
        Object.entries(customParams).forEach(([k, v]) => {
          if (v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) {
            url.searchParams.delete(k);
          } else if (Array.isArray(v)) {
            url.searchParams.set(k, v.join(","));
          } else {
            url.searchParams.set(k, String(v));
          }
        });
        targetUrl = url.toString();
      }

      await navigator.clipboard.writeText(targetUrl);
      return true;
    } catch (err) {
      console.error("Failed to copy share link:", err);
      return false;
    }
  }, []);

  return {
    getParam,
    getArrayParam,
    getNumberParam,
    syncToUrl,
    copyShareLink,
    currentUrl: typeof window !== "undefined" ? window.location.href : "",
  };
}
