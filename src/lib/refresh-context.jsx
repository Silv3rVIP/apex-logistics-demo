"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from "react";
import { toast } from "sonner";

const RefreshContext = createContext({
  refreshIndex: 0,
  isRefreshing: false,
  lastRefreshedAt: null,
  datamodelRefreshAt: null,
  modulesRefresh: {},
  healthStatus: "ok",
  getModuleRefreshInfo: () => ({ isLive: false, lastRefreshedAt: null, source: null }),
  isSyncing: false,
  triggerRefresh: () => {},
  setLastRefreshedAt: () => {},
});

export function RefreshProvider({ children }) {
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(null);
  const [datamodelRefreshAt, setDatamodelRefreshAt] = useState(null);
  const [modulesRefresh, setModulesRefresh] = useState({});
  const [healthStatus, setHealthStatus] = useState("ok");

  const lastKnownRefreshRef = useRef(null);

  const syncRefreshInfo = useCallback(async (isBackgroundPoll = false) => {
    try {
      if (isBackgroundPoll) setIsSyncing(true);
      const res = await fetch("/api/pbi/health");
      if (res.ok) {
        const json = await res.json();
        setHealthStatus(json?.status === "error" ? "degraded" : "ok");
        const latestTime = json?.latestRefresh?.endTime;
        const maxDataDate = json?.maxDataDate;

        if (maxDataDate) {
          setLastRefreshedAt(maxDataDate);
        }

        if (json?.modules && typeof json.modules === "object") {
          setModulesRefresh(json.modules);
        }

        if (latestTime) {
          setDatamodelRefreshAt(latestTime);

          // Check if a new ETL sync completed during session
          if (
            lastKnownRefreshRef.current &&
            latestTime !== lastKnownRefreshRef.current &&
            isBackgroundPoll
          ) {
            lastKnownRefreshRef.current = latestTime;
            toast.success("⚡ Model je upravo osvježen!", {
              description: `Završen je novi ETL sync (${new Date(latestTime).toLocaleTimeString("bs-BA")}). Podaci su ažurirani.`,
              duration: 5000,
            });
            setRefreshIndex((prev) => prev + 1);
          } else {
            lastKnownRefreshRef.current = latestTime;
          }
        }
      } else {
        setHealthStatus("degraded");
      }
    } catch {
      setHealthStatus("offline");
    } finally {
      if (isBackgroundPoll) setIsSyncing(false);
    }
  }, []);

  // Initial sync & sync on manual refresh trigger
  useEffect(() => {
    syncRefreshInfo(false);
  }, [syncRefreshInfo, refreshIndex]);

  // Pozadinski polling svakih 60s ISKLJUČIVO dok je tab vidljiv (štedi DAX/Fabric kapacitet)
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      syncRefreshInfo(true);
    }, 60000);
    return () => clearInterval(interval);
  }, [syncRefreshInfo]);

  const getModuleRefreshInfo = useCallback((pathOrId) => {
    if (!pathOrId) return { isLive: false, lastRefreshedAt: null, source: null };
    const cleanPath = String(pathOrId).split("?")[0].toLowerCase().trim();

    for (const [key, mod] of Object.entries(modulesRefresh)) {
      if (key === cleanPath || mod?.id === cleanPath || mod?.path?.toLowerCase() === cleanPath) {
        return mod;
      }
    }

    const livePaths = ["/", "/vp-mp", "/cd-artikli", "/cdis", "/otp"];
    const isLive = livePaths.includes(cleanPath);
    return {
      isLive,
      lastRefreshedAt: lastRefreshedAt || null,
      source: isLive ? "Live Sync (Near-Realtime)" : "Dnevni Batch (03:30h)",
    };
  }, [modulesRefresh, lastRefreshedAt]);

  const triggerRefresh = useCallback(() => {
    setIsRefreshing(true);
    setRefreshIndex((prev) => prev + 1);
    toast.info("Potpuna sinhronizacija", {
      description: "Pokrenuto osvježavanje i sinhronizacija sa serverom...",
      duration: 2500,
    });

    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  }, []);

  const contextValue = useMemo(
    () => ({
      refreshIndex,
      isRefreshing,
      isSyncing,
      lastRefreshedAt,
      datamodelRefreshAt,
      modulesRefresh,
      healthStatus,
      getModuleRefreshInfo,
      triggerRefresh,
      setLastRefreshedAt,
    }),
    [
      refreshIndex,
      isRefreshing,
      isSyncing,
      lastRefreshedAt,
      datamodelRefreshAt,
      modulesRefresh,
      healthStatus,
      getModuleRefreshInfo,
      triggerRefresh,
    ]
  );

  return (
    <RefreshContext.Provider value={contextValue}>
      {children}
    </RefreshContext.Provider>
  );
}

export function useRefresh() {
  return useContext(RefreshContext);
}
