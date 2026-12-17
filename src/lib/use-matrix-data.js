"use client";

import { useState, useEffect, useCallback, useTransition, useMemo, useRef } from "react";
import { toast } from "sonner";
import { offlineStorage } from "@/lib/offline-storage";
import { clientDataCache } from "@/lib/client-data-cache";
import { authFetch } from "@/lib/auth-fetch";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { unpackFromColumnar } from "@/lib/tabular-pack";

/**
 * Standardizovani hook za dohvat podataka sa 0 ms Stale-While-Revalidate memorijskim kešom
 * i offline otpornošću za matrične preglede.
 * 
 * @param {Object} options
 * @param {string} options.endpoint - API endpoint URL (npr. '/api/matrix/deklarisanje')
 * @param {string} [options.cacheKey] - Ključ za clientDataCache i offlineStorage
 * @param {Object} [options.payload] - Parametri tijela za POST ili URL query za GET
 * @param {string} [options.method='POST'] - HTTP metoda ('GET' | 'POST')
 * @param {(rawData: any, json: any) => any} [options.transformData] - Funkcija za hijerarhijsku transformaciju
 * @param {boolean} [options.autoLoad=true] - Automatsko učitavanje na mount
 * @param {Array<any>} [options.deps=[]] - Dodatne zavisnosti
 */
export function useMatrixData({
  endpoint,
  cacheKey = null,
  payload = null,
  method = "POST",
  transformData = null,
  autoLoad = true,
  deps = [],
}) {
  const { refreshIndex } = useRefresh();
  const { copyShareLink, getParam, syncToUrl } = useShareableState();

  const payloadRef = useRef(payload);
  payloadRef.current = payload;
  const transformDataRef = useRef(transformData);
  transformDataRef.current = transformData;
  const payloadString = payload ? JSON.stringify(payload) : "";
  const depsKey = JSON.stringify(deps);

  const effectiveCacheKey = useMemo(() => {
    return cacheKey || clientDataCache.generateKey(endpoint, payloadString || null);
  }, [cacheKey, endpoint, payloadString]);

  // 1. Sinhrono čitanje iz radne memorije (RAM) - 0 ms inicijalno stanje!
  const initialMemoryEntry = useMemo(() => {
    return clientDataCache.get(effectiveCacheKey);
  }, [effectiveCacheKey]);

  const [data, setData] = useState(() => {
    if (initialMemoryEntry?.data) {
      const json = initialMemoryEntry.data;
      const items = unpackFromColumnar(json.data || json.rows || json);
      return transformData ? transformData(items, json) : items;
    }
    return null;
  });

  const [rawData, setRawData] = useState(() => {
    if (initialMemoryEntry?.data) {
      const json = initialMemoryEntry.data;
      return unpackFromColumnar(json.data || json.rows || json);
    }
    return [];
  });

  const [kpis, setKpis] = useState(() => initialMemoryEntry?.data?.kpis || {});
  const [summary, setSummary] = useState(() => initialMemoryEntry?.data?.summary || null);
  const [totalRow, setTotalRow] = useState(() => initialMemoryEntry?.data?.total || initialMemoryEntry?.data?.totalRow || null);
  const [maxDate, setMaxDate] = useState(() => initialMemoryEntry?.data?.maxDate || null);

  // Ako već imamo podatke u memoriji, isLoading je FALSE od prvog frejma!
  const [isLoading, setIsLoading] = useState(() => !initialMemoryEntry);
  const [isOfflineData, setIsOfflineData] = useState(false);
  const [queryError, setQueryError] = useState(null);

  const [isPending, startTransition] = useTransition();
  const [showDelayedSpinner, setShowDelayedSpinner] = useState(false);

  const abortControllerRef = useRef(null);

  // Čišćenje abort kontrolera pri demontiranju komponente
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Odgođeni spinner (1000ms delay da se spriječi treperenje kod sub-sekundnih odziva)
  useEffect(() => {
    let timer;
    if (isLoading || isPending) {
      timer = setTimeout(() => {
        setShowDelayedSpinner(true);
      }, 1000);
    } else {
      setShowDelayedSpinner(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading, isPending]);

  const loadData = useCallback(async (isSilentRevalidate = false) => {
    // Prekini prethodni neprekidni mrežni upit ako postoji
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Ako već imamo podatke u memoriji, radimo tihu pozadinsku revalidaciju bez blokiranja UI-ja
    if (!isSilentRevalidate && !clientDataCache.has(effectiveCacheKey)) {
      setIsLoading(true);
    }
    setQueryError(null);

    try {
      let fetchUrl = endpoint;
      let fetchOptions = {
        method,
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
      };

      const currentPayload = payloadRef.current;
      if (method === "POST" && currentPayload) {
        fetchOptions.body = JSON.stringify(currentPayload);
      } else if (method === "GET" && currentPayload) {
        const queryParams = new URLSearchParams(currentPayload).toString();
        if (queryParams) {
          fetchUrl = `${endpoint}${endpoint.includes("?") ? "&" : "?"}${queryParams}`;
        }
      }

      const res = await authFetch(fetchUrl, fetchOptions);
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload?.error || `HTTP greška ${res.status}`);
      }
      const json = await res.json();

      if (json && json.success === false && json.error) {
        throw new Error(json.error);
      }

      // Pohrani u globalni klijentski RAM keš
      clientDataCache.set(effectiveCacheKey, json);

      // Pohrani u trajni offlineStorage za slučaj potpunog prekida mreže
      offlineStorage.save(effectiveCacheKey, json);
      setIsOfflineData(false);

      const items = unpackFromColumnar(json.data || json.rows || json);
      if (json.kpis) setKpis(json.kpis);
      if (json.summary) setSummary(json.summary);
      if (json.total || json.totalRow) setTotalRow(json.total || json.totalRow);
      if (json.maxDate) setMaxDate(json.maxDate);

      startTransition(() => {
        setRawData(items);
        const fn = transformDataRef.current;
        setData(fn ? fn(items, json) : items);
      });
    } catch (err) {
      if (err.name === "AbortError") {
        return; // Zanemari namjerno prekinute upite
      }
      console.error(`Greška pri dohvatu podataka za [${endpoint}], provjera offline keša:`, err);

      const fallback = await offlineStorage.get(effectiveCacheKey);
      if (fallback?.data) {
        setIsOfflineData(true);
        const cachedJson = fallback.data;
        const items = unpackFromColumnar(cachedJson.data || cachedJson.rows || cachedJson);

        if (cachedJson.kpis) setKpis(cachedJson.kpis);
        if (cachedJson.summary) setSummary(cachedJson.summary);
        if (cachedJson.total || cachedJson.totalRow) setTotalRow(cachedJson.total || cachedJson.totalRow);
        if (cachedJson.maxDate) setMaxDate(cachedJson.maxDate);

        startTransition(() => {
          setRawData(items);
          const fn = transformDataRef.current;
          setData(fn ? fn(items, cachedJson) : items);
        });
        return;
      }

      setQueryError(err.message || "Greška pri dohvatu podataka.");
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, effectiveCacheKey, method]);

  useEffect(() => {
    if (autoLoad) {
      // Ako već imamo podatke u memoriji, pokrećemo tihu revalidaciju
      const hasMemory = clientDataCache.has(effectiveCacheKey);
      loadData(hasMemory);
    }
  }, [loadData, autoLoad, effectiveCacheKey, refreshIndex, depsKey]);

  const handleShare = async () => {
    const ok = await copyShareLink();
    if (ok) {
      toast.success("Link sa trenutno odabranim filterima je kopiran u međuspremnik");
    } else {
      toast.error("Kopiranje linka nije uspjelo");
    }
  };

  return {
    data,
    setData,
    rawData,
    kpis,
    setKpis,
    summary,
    setSummary,
    totalRow,
    total: totalRow,
    maxDate,
    isLoading: isLoading || isPending,
    showDelayedSpinner,
    isOfflineData,
    queryError,
    reload: () => loadData(false),
    handleShare,
    getParam,
    syncToUrl,
  };
}

export const useMatrixQuery = useMatrixData;
