"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  MapPin,
  Store,
  Radio,
  Truck,
  Clock,
  AlertTriangle,
  Flame,
  Loader2,
  Sparkles,
  RefreshCw,
  Layers,
  Cpu,
  Package,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  Share2,
  TrendingUp,
  RotateCcw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/table";
import {
  ALL_COLUMNS_OTP,
  COLUMNS_OTP,
  DEFAULT_HIDDEN_COLUMN_KEYS_OTP,
  COLUMNS_OTP_SUBITEMS,
  renderBooleanBadge,
  renderStatusBadge,
  toProperCase,
  formatDateDDMMYYYY,
} from "@/config/tables";
import { TableActions, ReportFooter, QueryAlertBanner, KpiCardGrid, PageContainer, DateRangeFilterGroup } from "@/components/shared";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { OtpToolbar } from "./otp/OtpToolbar";
import { Badge } from "@/components/ui/badge";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { useColumnSettings } from "@/lib/use-column-settings";
import { offlineStorage } from "@/lib/offline-storage";
import { idbCache } from "@/lib/indexed-db-cache";
import { clientDataCache } from "@/lib/client-data-cache";
import { exportToExcel } from "@/lib/excel-export";
import { formatKM } from "@/lib/utils";

/**
 * Jedinstveni ključ stavke (Godina + MPJ + Predracun + Stavka + SifraArtikla)
 */
const getOtpItemKey = (r) =>
  `${r?.Godina || 2026}_${r?.MPJ || 0}_${r?.Predracun || r?.Narudzba || 0}_${r?.Stavka || 0}_${r?.SifraArtikla || ""}`;

export function OtpPage() {
  const { refreshIndex } = useRefresh();
  const { getParam, syncToUrl, copyShareLink } = useShareableState();

  // Upravljanje vidljivošću kolona uz perzistenciju i podršku za skrivene kolone
  const {
    columns: allOtpColumns,
    visibleColumns: tableColumns,
    hiddenKeys: hiddenColumnKeys,
    toggleColumn: handleToggleColumn,
    resetColumns: handleResetColumns,
  } = useColumnSettings("otp_live_table", ALL_COLUMNS_OTP, DEFAULT_HIDDEN_COLUMN_KEYS_OTP);

  // Firestore Live State za terenska ažuriranja (čita se 1 dokument umjesto 800 dokumenata!)
  const [firestoreOrdersMap, setFirestoreOrdersMap] = useState(() => new Map());
  const [isFirestoreLive, setIsFirestoreLive] = useState(false);
  const lastSyncTimeRef = useRef(null);

  // URL State Management - po podrazumijevanoj vrijednosti "active" (Aktivni nalozi u toku: Status 1, 2, 3)
  const [liveStatus, setLiveStatus] = useState(() => {
    const raw = getParam("status", "active");
    if (raw === "ordered") return "naruceno";
    if (raw === "delivered") return "4";
    if (raw === "cancelled") return "5";
    return raw;
  }); // "active", "naruceno", "4", "5"
  const [tipFilter, setTipFilter] = useState(() => getParam("tip", "all")); // "all", "tehnika", "namjestaj"
  const [gradFilter, setGradFilter] = useState(() => getParam("grad", "all")); // "all", "tuzla", "sarajevo", "mostar"
  const [filterOnlyDelayed, setFilterOnlyDelayed] = useState(() => getParam("delayed", "false") === "true");
  const [dateFrom, setDateFrom] = useState(() => getParam("from", ""));
  const [dateTo, setDateTo] = useState(() => getParam("to", ""));
  const [search, setSearch] = useState(() => getParam("q", ""));
  const [copied, setCopied] = useState(false);

  // Fullscreen state (univerzalni hook useFullscreenMode)
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();

  // Expanded rows state (identično kao u VP > MP)
  const [expandedKeys, setExpandedKeys] = useState(() => new Set());

  // Podaci - odvojeni aktivni nalozi (live) i trajno arhivirani statusi 4 i 5 (lokalni IndexedDB keš + RAM keš)
  const initialCachedLive = clientDataCache.get("otp_live");
  const initialActiveRows = Array.isArray(initialCachedLive?.rows)
    ? initialCachedLive.rows
    : Array.isArray(initialCachedLive)
    ? initialCachedLive
    : [];
  const initialCachedSummary = clientDataCache.get("otp_archive_summary");
  const initialSummary = initialCachedSummary?.summary || null;

  const [dataActive, setDataActive] = useState(() => initialActiveRows);
  const [dataArchive, setDataArchive] = useState([]);
  const [archiveSummary, setArchiveSummary] = useState(() => initialSummary);
  const [archivePage, setArchivePage] = useState(1);
  const [hasMoreArchive, setHasMoreArchive] = useState(true);
  const [isLoading, setIsLoading] = useState(() => initialActiveRows.length === 0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isArchiveLoading, setIsArchiveLoading] = useState(false);
  const [archiveSyncTime, setArchiveSyncTime] = useState(null);
  const [newRowKeys, setNewRowKeys] = useState(() => new Set());
  const [newRowsCount, setNewRowsCount] = useState(0);
  const [queryError, setQueryError] = useState(null);
  const [isOfflineData, setIsOfflineData] = useState(false);
  const [isSearchingServer, setIsSearchingServer] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // References za pracenje novih redova
  const knownRowKeysRef = useRef(new Set());
  const hasInitialLoadedRef = useRef(false);
  const newRowTimeoutRef = useRef(null);

  // Live Auto-Refresh Interval state
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshCountdown, setRefreshCountdown] = useState(30);

  // Reaktivna sinhronizacija sa URL parametrima
  useEffect(() => {
    syncToUrl({
      tab: "live",
      status: liveStatus !== "active" ? liveStatus : null,
      tip: tipFilter !== "all" ? tipFilter : null,
      grad: gradFilter !== "all" ? gradFilter : null,
      delayed: filterOnlyDelayed ? "true" : null,
      from: dateFrom || null,
      to: dateTo || null,
      q: search || null,
    });
  }, [liveStatus, tipFilter, gradFilter, filterOnlyDelayed, dateFrom, dateTo, search, syncToUrl]);

  // 1. Dohvat laganog analitičkog sažetka arhive (2 KB umjesto 33 MB!) uz trajni IndexedDB keš
  const fetchArchiveSummary = useCallback(async () => {
    try {
      const cached = await idbCache.get("otp_archive_summary");
      if (cached) {
        setArchiveSummary(cached);
      }

      const res = await fetch("/api/matrix/otp?type=archive-summary");
      if (res.ok) {
        const json = await res.json();
        if (json?.summary) {
          setArchiveSummary(json.summary);
          clientDataCache.set("otp_archive_summary", json);
          await idbCache.set("otp_archive_summary", json.summary, 24 * 3600 * 1000);
        }
      }
    } catch (err) {
      console.warn("Greška pri dohvatu analitičkog sažetka arhive:", err);
    }
  }, []);

  // 2. Paginirani lazy-load arhivskih naloga (50 po 50) uz lokalni IndexedDB disk keš
  const fetchArchive = useCallback(
    async (pageToLoad = 1, append = false, querySearch = null, statusOverride = null) => {
      setIsArchiveLoading(true);
      try {
        const effectiveSearch = (querySearch !== null ? querySearch : search || "").trim();
        const effectiveStatus = statusOverride !== null ? statusOverride : liveStatus;
        const cacheKey = `otp_archive_page_1_${effectiveStatus}`;

        // Za prvu stranicu bez append-a i bez pretrage, instantno učitaj iz lokalnog IndexedDB diska (0 ms)
        if (pageToLoad === 1 && !append && !effectiveSearch) {
          const cachedP1 = await idbCache.get(cacheKey);
          if (cachedP1?.rows && Array.isArray(cachedP1.rows) && cachedP1.rows.length > 0) {
            setDataArchive(cachedP1.rows);
            if (cachedP1.timestamp) setArchiveSyncTime(new Date(cachedP1.timestamp));
          }
        }

        const qParam = effectiveSearch ? `&q=${encodeURIComponent(effectiveSearch)}` : "";
        const statusParam = effectiveStatus === "4" ? "&status=4" : effectiveStatus === "5" ? "&status=5" : "";
        const url = `/api/matrix/otp?type=archive&page=${pageToLoad}&limit=50${statusParam}${qParam}`;
        const res = await fetch(url);
        const resArchive = res.ok ? await res.json() : null;

        if (resArchive?.success && Array.isArray(resArchive.rows)) {
          const newRows = resArchive.rows;
          setDataArchive((prev) => (append ? [...prev, ...newRows] : newRows));
          setHasMoreArchive(Boolean(resArchive.hasMore));
          setArchivePage(pageToLoad);
          const now = Date.now();
          setArchiveSyncTime(new Date(now));

          // Spremi prvu stranicu u lokalni disk keš samo kada nema filtera pretrage
          if (pageToLoad === 1 && !append && !effectiveSearch) {
            await idbCache.set(cacheKey, { rows: newRows, timestamp: now }, 24 * 3600 * 1000);
          }
        }
      } catch (err) {
        console.error("Greška pri dohvatu arhivskih naloga:", err);
      } finally {
        setIsArchiveLoading(false);
      }
    },
    [liveStatus, search]
  );

  // Dohvat aktivnih naloga u realnom vremenu (Status 1, 2, 3)
  const loadActiveData = useCallback(
    async (isBackground = false) => {
      const hasExistingData = dataActive.length > 0 || dataArchive.length > 0;
      if (isBackground || hasExistingData) {
        setIsSyncing(true);
      } else {
        setIsLoading(true);
      }
      setQueryError(null);

      try {
        const res = await fetch("/api/matrix/otp?type=live");
        const resLive = res.ok ? await res.json() : { success: false, rows: [] };

        if (resLive?.rows && Array.isArray(resLive.rows)) {
          clientDataCache.set("otp_live", resLive);
          idbCache.set("otp_live_active", resLive.rows, 24 * 3600 * 1000).catch(() => {});

          // Detekcija novopristiglih naloga tokom automatske sinhronizacije
          const newlyDiscoveredKeys = new Set();
          if (hasInitialLoadedRef.current && knownRowKeysRef.current.size > 0) {
            resLive.rows.forEach((r) => {
              const rowKey = getOtpItemKey(r);
              if (!knownRowKeysRef.current.has(rowKey)) {
                newlyDiscoveredKeys.add(rowKey);
              }
            });
          }

          if (newlyDiscoveredKeys.size > 0) {
            setNewRowKeys(newlyDiscoveredKeys);
            setNewRowsCount(newlyDiscoveredKeys.size);

            if (newRowTimeoutRef.current) clearTimeout(newRowTimeoutRef.current);
            newRowTimeoutRef.current = setTimeout(() => {
              setNewRowKeys(new Set());
              setNewRowsCount(0);
              setDataActive((prev) =>
                prev.map((r) => (r._isNewRow ? { ...r, _isNewRow: false } : r))
              );
            }, 9000);
          }

          const updatedKeySet = new Set(knownRowKeysRef.current);
          const mappedRows = resLive.rows.map((r) => {
            const rowKey = getOtpItemKey(r);
            updatedKeySet.add(rowKey);
            return {
              ...r,
              _isNewRow: newlyDiscoveredKeys.has(rowKey),
            };
          });

          knownRowKeysRef.current = updatedKeySet;
          hasInitialLoadedRef.current = true;
          setDataActive(mappedRows);
        }

        setIsOfflineData(false);
      } catch (err) {
        console.error("OTP load error, checking cache:", err);
        const idbFallback = await idbCache.get("otp_live_active");
        const fallbackLive = idbFallback || offlineStorage.get("otp_live_active")?.data;
        if (fallbackLive && Array.isArray(fallbackLive) && fallbackLive.length > 0) {
          setIsOfflineData(true);
          setDataActive(fallbackLive);
        } else {
          setQueryError("Greška pri dohvatu aktivnih OTP naloga.");
        }
      } finally {
        setIsLoading(false);
        setIsSyncing(false);
      }
    },
    [dataActive.length, dataArchive.length]
  );

  // Alias za ponovni pokušaj (onRetry)
  const loadData = useCallback(() => {
    loadActiveData(false);
  }, [loadActiveData]);

  // Promjena statusa uz lazy-load arhive (Status 4 i 5)
  const handleStatusChange = useCallback(
    (newStatus) => {
      setLiveStatus(newStatus);
      if (["naruceno", "4", "5", "all"].includes(newStatus)) {
        if (!archiveSummary) {
          fetchArchiveSummary();
        }
        // Odmah osvježi prvu stranicu arhive sa eksplicitnim statusom (bez stale closure-a)
        fetchArchive(1, false, null, newStatus);
      }
    },
    [archiveSummary, fetchArchiveSummary, fetchArchive]
  );

  // Reaktivna globalna serverska pretraga preko SVIH statusa (radi instantno na bilo kojem tabu!)
  useEffect(() => {
    const q = (search || "").trim();
    if (!q || q.length < 2) {
      setSearchResults([]);
      setIsSearchingServer(false);
      return;
    }

    let isCancelled = false;
    const controller = new AbortController();

    setIsSearchingServer(true);
    const timer = setTimeout(async () => {
      try {
        // Pretraga baze preko svih statusa (live + isporučeni + storno) uz zaobilaženje keša
        const url = `/api/matrix/otp?type=live&status=all&q=${encodeURIComponent(q)}&limit=100&bypassCache=true`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok || isCancelled) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.rows) && !isCancelled) {
          setSearchResults(json.rows);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.warn("Greška pri serverskoj pretrazi naloga:", err);
        }
      } finally {
        if (!isCancelled) {
          setIsSearchingServer(false);
        }
      }
    }, 200);

    return () => {
      isCancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [search]);

  // Demo režim: lokalni live indikator bez Firestore veze
  useEffect(() => {
    setIsFirestoreLive(true);
  }, []);

  // Inicijalizacija lokalnog keša (IndexedDB) i paralelnog dohvata live podataka
  useEffect(() => {
    let isMounted = true;

    async function initData() {
      let hasActiveCached = initialActiveRows.length > 0;
      // 1. Instantno čitanje analitičkog sažetka, aktivnih naloga i prve stranice iz lokalnog diska (0 ms)
      try {
        const cachedSummary = await idbCache.get("otp_archive_summary");
        if (cachedSummary && isMounted) {
          setArchiveSummary(cachedSummary);
        }
        const cachedActive = await idbCache.get("otp_live_active");
        if (cachedActive && Array.isArray(cachedActive) && cachedActive.length > 0 && isMounted) {
          setDataActive(cachedActive);
          hasActiveCached = true;
        }
        const cachedP1 = await idbCache.get(`otp_archive_page_1_${liveStatus}`);
        if (cachedP1?.rows && Array.isArray(cachedP1.rows) && cachedP1.rows.length > 0 && isMounted) {
          setDataArchive(cachedP1.rows);
          if (cachedP1.timestamp) setArchiveSyncTime(new Date(cachedP1.timestamp));
        }
      } catch (e) {
        console.warn("IndexedDB cache read error:", e);
      }

      // 2. Tiha pozadinska provjera i osvježavanje (SWR)
      fetchArchiveSummary();
      if (["naruceno", "4", "5", "all"].includes(liveStatus)) {
        fetchArchive(1, false);
      }

      // 3. Dohvati aktivne naloge u toku (tiho u pozadini ako već imamo podatke)
      loadActiveData(hasActiveCached);
    }

    initData();

    return () => {
      isMounted = false;
    };
  }, [fetchArchive, fetchArchiveSummary, loadActiveData, liveStatus]);

  // Univerzalni refresh iz zaglavlja (automatski ETL trigger)
  useEffect(() => {
    if (refreshIndex > 0) {
      loadActiveData(true);
      fetchArchiveSummary();
      if (["naruceno", "4", "5", "all"].includes(liveStatus)) {
        fetchArchive(1, false);
      }
    }
  }, [refreshIndex, loadActiveData, fetchArchiveSummary, fetchArchive, liveStatus]);

  // Timer za automatsko osvježavanje aktivnih naloga (opuštenih 60s uz Firestore live signal, 30s kao fallback)
  useEffect(() => {
    if (!autoRefresh) return;

    const intervalTarget = isFirestoreLive ? 60 : 30;

    const timer = setInterval(() => {
      // Zaustavi polling kada korisnik nije na tabu
      if (typeof document !== "undefined" && document.hidden) {
        return;
      }
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          loadActiveData(true);
          return intervalTarget;
        }
        return prev - 1;
      });
    }, 1000);

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden && autoRefresh) {
        loadActiveData(true);
        setRefreshCountdown(intervalTarget);
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    return () => {
      clearInterval(timer);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
    };
  }, [autoRefresh, isFirestoreLive, loadActiveData]);

  // Spajanje aktivnih i arhiviranih naloga iz lokalnog keša (uz prioritet za serverske rezultate pretrage)
  const mergedRows = useMemo(() => {
    const isSearching = Boolean(search && search.trim().length >= 2);
    if (isSearching) {
      if (searchResults.length > 0) {
        const resultKeys = new Set(searchResults.map(getOtpItemKey));
        const activeRemaining = dataActive.filter((r) => !resultKeys.has(getOtpItemKey(r)));
        const archiveRemaining = dataArchive.filter((r) => !resultKeys.has(getOtpItemKey(r)));
        return [...searchResults, ...activeRemaining, ...archiveRemaining];
      }
      // Ako server još pretražuje, prikaži sve što imamo lokalno u memoriji (i aktivno i arhivu)
      const activeKeys = new Set(dataActive.map(getOtpItemKey));
      const cleanArchive = dataArchive.filter(
        (r) => !activeKeys.has(getOtpItemKey(r))
      );
      return [...dataActive, ...cleanArchive];
    }

    if (dataArchive.length === 0) return dataActive;
    if (dataActive.length === 0) return dataArchive;

    const activeKeys = new Set(dataActive.map(getOtpItemKey));
    const cleanArchive = dataArchive.filter(
      (r) => !activeKeys.has(getOtpItemKey(r))
    );
    return [...dataActive, ...cleanArchive];
  }, [searchResults, dataActive, dataArchive, search]);

  // Globalni brojači po statusima (spoj aktivnih sa tačnim agregatima arhive iz Power BI-ja)
  const globalStatusCounts = useMemo(() => {
    let active = 0;
    dataActive.forEach((r) => {
      const s = Number(r.Status);
      if ([1, 2, 3].includes(s) && !Boolean(r.Storno)) active++;
    });

    const isporuceno = archiveSummary?.isporucenoNaloga ?? dataArchive.filter((r) => Number(r.Status) === 4).length;
    const storno = archiveSummary?.stornoNaloga ?? dataArchive.filter((r) => Number(r.Status) === 5 || Boolean(r.Storno)).length;
    const naruceno = active + isporuceno;

    return { naruceno, active, isporuceno, storno };
  }, [dataActive, dataArchive, archiveSummary]);

  // Filtriranje prema odabranom statusu (Naručeno 1,2,3,4, Aktivno 1,2,3, Isporučeno 4, Storno 5) - instantno u memoriji (0ms)
  const dataLive = useMemo(() => {
    // GLOBALNA PRETRAGA: Ako korisnik pretražuje pojam ili broj naloga, pretraga radi preko SVIH statusa bez obzira na tab!
    const isSearching = Boolean(search && search.trim().length > 0);
    if (isSearching) {
      return mergedRows;
    }

    if (liveStatus === "naruceno" || liveStatus === "all") {
      return mergedRows.filter((r) => {
        const s = Number(r.Status);
        return [1, 2, 3, 4].includes(s) && !Boolean(r.Storno);
      });
    }
    if (liveStatus === "active") {
      return mergedRows.filter((r) => {
        const s = Number(r.Status);
        return [1, 2, 3].includes(s) && !Boolean(r.Storno);
      });
    }
    if (liveStatus === "4") {
      return mergedRows.filter((r) => Number(r.Status) === 4 && !Boolean(r.Storno));
    }
    if (liveStatus === "5") {
      return mergedRows.filter((r) => Number(r.Status) === 5 || Boolean(r.Storno));
    }
    return mergedRows;
  }, [mergedRows, liveStatus, search]);

  // Nalozi koji kasne: SAMO STATUS 3 ako je u statusu 3 više od 7 dana
  const delayedOrders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return mergedRows.filter((row) => {
      const s = Number(row.Status);
      const isCancelled = s === 5 || Boolean(row.Storno);
      // Samo status 3 koji nije storniran
      if (s !== 3 || isCancelled) return false;

      // Datum dolaska u CM (ili datum narudžbe ako je roba bila na stanju / u statusu 3 od početka)
      const baseDateStr = row.DatumDolaskaUCM || row.Datum;
      if (!baseDateStr) return false;

      const baseDate = new Date(baseDateStr);
      baseDate.setHours(0, 0, 0, 0);

      const diffTime = today.getTime() - baseDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      return diffDays > 7;
    });
  }, [mergedRows]);

  // Broj jedinstvenih naloga koji kasne u statusu 3 (po predračunu / kupcu)
  const delayedOrdersCount = useMemo(() => {
    const uniqueOrders = new Set();
    delayedOrders.forEach((r) => {
      const key = `${r.Godina || 2026}_${r.MPJ || 0}_${r.Predracun || r.Narudzba}_${(r.Kupac || "").trim()}`;
      uniqueOrders.add(key);
    });
    return uniqueOrders.size;
  }, [delayedOrders]);

  // 1. Filtriranje po kašnjenju, tipu robe, gradu skladišta i periodu (sirove stavke)
  const filteredRows = useMemo(() => {
    const isSearching = Boolean(search && search.trim().length >= 2);

    // Ako korisnik unosi pretragu (bilo broj, ime kupca, artikal ili adresa), zaobilazimo sva ograničenja datuma, taba i skladišta
    if (isSearching) {
      return dataLive.map((r) => ({
        ...r,
        id: getOtpItemKey(r),
      }));
    }

    let sourceRows = filterOnlyDelayed ? delayedOrders : dataLive;

    if (dateFrom) {
      sourceRows = sourceRows.filter((r) => {
        const d = (r.Datum || r.DatumDolaskaUCM || "").substring(0, 10);
        return !d || d >= dateFrom;
      });
    }
    if (dateTo) {
      sourceRows = sourceRows.filter((r) => {
        const d = (r.Datum || r.DatumDolaskaUCM || "").substring(0, 10);
        return !d || d <= dateTo;
      });
    }

    if (tipFilter === "tehnika") {
      sourceRows = sourceRows.filter((r) => {
        const tip = String(r.TipRobeVPJ || "").toLowerCase();
        const vpj = String(r["Šifra - Naziv VPJ"] || "").toLowerCase();
        const vpjCode = Number(r.VPJ);
        return (
          tip.includes("tehnika") ||
          vpj.includes("tehnika") ||
          [1022, 1025, 1029].includes(vpjCode)
        );
      });
    } else if (tipFilter === "namjestaj") {
      sourceRows = sourceRows.filter((r) => {
        const tip = String(r.TipRobeVPJ || "").toLowerCase();
        const vpj = String(r["Šifra - Naziv VPJ"] || "").toLowerCase();
        const vpjCode = Number(r.VPJ);
        return (
          tip.includes("namještaj") ||
          tip.includes("namjestaj") ||
          vpj.includes("namještaj") ||
          vpj.includes("namjestaj") ||
          [1027, 1028, 1030].includes(vpjCode)
        );
      });
    }

    if (gradFilter === "tuzla") {
      sourceRows = sourceRows.filter((r) => {
        const vpjCode = Number(r.VPJ);
        const vpj = String(r["Šifra - Naziv VPJ"] || "").toLowerCase();
        const naselje = String(r.Naselje || "").toLowerCase();
        const adresa = String(r.AdresaKupca || "").toLowerCase();
        return (
          vpjCode === 1022 ||
          vpjCode === 1027 ||
          vpj.includes("tuzla") ||
          (!vpj && (naselje.includes("tuzla") || adresa.includes("tuzla")))
        );
      });
    } else if (gradFilter === "sarajevo") {
      sourceRows = sourceRows.filter((r) => {
        const vpjCode = Number(r.VPJ);
        const vpj = String(r["Šifra - Naziv VPJ"] || "").toLowerCase();
        const naselje = String(r.Naselje || "").toLowerCase();
        const adresa = String(r.AdresaKupca || "").toLowerCase();
        return (
          vpjCode === 1025 ||
          vpjCode === 1028 ||
          vpj.includes("sarajevo") ||
          (!vpj && (naselje.includes("sarajevo") || adresa.includes("sarajevo")))
        );
      });
    } else if (gradFilter === "mostar") {
      sourceRows = sourceRows.filter((r) => {
        const vpjCode = Number(r.VPJ);
        const vpj = String(r["Šifra - Naziv VPJ"] || "").toLowerCase();
        const naselje = String(r.Naselje || "").toLowerCase();
        const adresa = String(r.AdresaKupca || "").toLowerCase();
        return (
          vpjCode === 1029 ||
          vpjCode === 1030 ||
          vpj.includes("mostar") ||
          (!vpj && (naselje.includes("mostar") || adresa.includes("mostar")))
        );
      });
    }

    return sourceRows.map((r) => ({
      ...r,
      id: getOtpItemKey(r),
    }));
  }, [dataLive, filterOnlyDelayed, delayedOrders, tipFilter, gradFilter, dateFrom, dateTo, search]);

  // 2. Grupisanje stavki u narudžbe / isporuke sa ugniježđenim artiklima
  const processedDeliveries = useMemo(() => {
    const deliveriesMap = new Map();

    filteredRows.forEach((r) => {
      const deliveryKey = `${r.Godina || 2026}_${r.MPJ || 0}_${r.Predracun}_${(r.Kupac || "").trim()}_${(r.AdresaKupca || "").trim()}`;

      if (!deliveriesMap.has(deliveryKey)) {
        deliveriesMap.set(deliveryKey, {
          id: deliveryKey,
          deliveryKey,
          Narudzba: Number(r.Narudzba) || 0,
          Predracun: r.Predracun,
          Godina: r.Godina,
          Datum: r.Datum,
          DatumDolaskaUCM: r.DatumDolaskaUCM || null,
          PlaniraniDatumIsporukeKupcu: r.PlaniraniDatumIsporukeKupcu,
          DatumIsporukeKupcu: r.DatumIsporukeKupcu,
          Status: r.Status,
          Dostavljeno: r.Dostavljeno,
          IsporucenoUCM: r.IsporucenoUCM,
          DostavaIzPJ: Boolean(r.DostavaIzPJ || r.DolazakIzPJ),
          DolazakIzPJ: Boolean(r.DostavaIzPJ || r.DolazakIzPJ),
          Naplaceno: r.Naplaceno,
          Storno: r.Storno,
          ZbirnaDostava: Boolean(r.ZbirnaDostava),
          Kupac: r.Kupac,
          AdresaKupca: r.AdresaKupca,
          Adresa: r.Adresa,
          Naselje: r.Naselje,
          PostanskiBroj: r.PostanskiBroj,
          Telefon: r.Telefon,
          MPJ: r.MPJ,
          VPJ: r.VPJ,
          "Šifra - Naziv MPJ": r["Šifra - Naziv MPJ"],
          "Šifra - Naziv VPJ": r["Šifra - Naziv VPJ"],
          TipRobeVPJ: r.TipRobeVPJ,
          Vozilo: r.Vozilo,
          Vozac1: r.Vozac1,
          Napomena: r.Napomena,
          SifraArtikla: r.SifraArtikla || "",
          Kolicina: 0,
          Iznos: 0,
          NbI: 0,
          UkupnoMpC: 0,
          UkupnoNbC: 0,
          UkupnoNbI: 0,
          ArMpC: Number(r.ArMpC) || 0,
          ArNbC: Number(r.ArNbC) || 0,
          _isNewRow: Boolean(r._isNewRow),
          items: [],
          skladistaSet: new Set(),
          tipoviSet: new Set(),
        });
      }

      const d = deliveriesMap.get(deliveryKey);
      const stavkaKol = Number(r.Kolicina || 0);
      const stavkaMpC = Number(r.ArMpC || 0);
      const stavkaNbC = Number(r.ArNbC || 0);
      const stavkaNbI = Number(
        r.NbI !== undefined && r.NbI !== null
          ? r.NbI
          : (stavkaNbC > 0 ? stavkaKol * stavkaNbC : Number(r.Iznos || 0))
      );

      d.Kolicina += stavkaKol;
      d.Iznos += Number(r.Iznos || 0);
      d.NbI += stavkaNbI;
      d.UkupnoMpC += Number(r.UkupnoMpC || (stavkaKol * stavkaMpC));
      d.UkupnoNbC += Number(r.UkupnoNbC || (stavkaKol * stavkaNbC));
      d.UkupnoNbI += stavkaNbI;
      if (r["Šifra - Naziv VPJ"]) d.skladistaSet.add(r["Šifra - Naziv VPJ"]);
      if (r.TipRobeVPJ) d.tipoviSet.add(r.TipRobeVPJ);
      if (Boolean(r.ZbirnaDostava)) d.ZbirnaDostava = true;
      if (Boolean(r._isNewRow)) d._isNewRow = true;

      // Datum dolaska u CM: uzmi najnoviji ako se razlikuje
      if (r.DatumDolaskaUCM) {
        if (!d.DatumDolaskaUCM || r.DatumDolaskaUCM > d.DatumDolaskaUCM) {
          d.DatumDolaskaUCM = r.DatumDolaskaUCM;
        }
      }

      if (Boolean(r.DostavaIzPJ || r.DolazakIzPJ)) {
        d.DostavaIzPJ = true;
        d.DolazakIzPJ = true;
      }
      if (Number(r.Narudzba) > 0 && (!d.Narudzba || Number(d.Narudzba) === 0)) {
        d.Narudzba = Number(r.Narudzba);
      }

      // Zadrži najviši status
      if (Number(r.Status) > Number(d.Status)) {
        d.Status = r.Status;
      }

      d.items.push(r);
    });

    let result = Array.from(deliveriesMap.values()).map((d) => {
      const hasChildren = d.items.length > 1 || Boolean(d.ZbirnaDostava);
      const isMultiWarehouse = d.skladistaSet.size > 1;

      // Povezivanje sa Firestore nalogom po ključu 2026_VPJ_PREDRACUN
      const rawGodina = Number(d.Godina) || 26;
      const gFull = rawGodina < 100 ? 2000 + rawGodina : rawGodina;
      const vpjNum = Number(d.VPJ) || 0;
      const predracunNum = Number(d.Predracun) || Number(d.Narudzba) || 0;
      const fsKey = `${gFull}_${vpjNum}_${predracunNum}`;
      const fsDoc = firestoreOrdersMap.get(fsKey);

      const dostavaStatus = fsDoc?.dostava?.statusDostave || fsDoc?.statusDostave || null;
      const dostavaVozac = fsDoc?.dostava?.vozac1 || fsDoc?.vozac1 || d.Vozac1;
      const dostavaNapomena = fsDoc?.dostava?.napomena || fsDoc?.napomena || null;
      const dostavaPotpis = fsDoc?.dostava?.potpisUrl || fsDoc?.potpisUrl || null;
      const dostavaSlika = fsDoc?.dostava?.slikaUrl || fsDoc?.slikaUrl || null;
      const mjestoUtovara = fsDoc?.artikli?.["1"]?.mjestoUtovara || fsDoc?.mjestoUtovara || d["Šifra - Naziv VPJ"];
      const pjUtovara = fsDoc?.artikli?.["1"]?.pjUtovara || fsDoc?.pjUtovara || d.VPJ;
      const isIzlog = fsDoc?.izlog !== undefined ? fsDoc.izlog : d.Izlog;

      return {
        ...d,
        hasChildren,
        dostavaStatus,
        dostavaVozac,
        dostavaNapomena,
        dostavaPotpis,
        dostavaSlika,
        mjestoUtovara,
        pjUtovara,
        izlog: isIzlog,
        Vozac1: dostavaVozac,
        SifraArtikla: d.items.length === 1 ? (d.items[0].SifraArtikla || d.SifraArtikla) : "",
        NbI: d.items.length === 1 ? (Number(d.items[0].NbI) || d.NbI) : d.NbI,
        ArMpC: d.items.length === 1 ? (Number(d.items[0].ArMpC) || 0) : d.UkupnoMpC,
        ArNbC: d.items.length === 1 ? (Number(d.items[0].ArNbC) || 0) : d.UkupnoNbC,
        "Šifra - Naziv VPJ": isMultiWarehouse
          ? Array.from(d.skladistaSet).join(", ")
          : (mjestoUtovara || d["Šifra - Naziv VPJ"]),
        TipRobeVPJ:
          d.tipoviSet.size > 1
            ? "Mješovito (Namj.+Teh.)"
            : d.TipRobeVPJ || (d.tipoviSet.size === 1 ? Array.from(d.tipoviSet)[0] : "-"),
        NazivArtikla:
          d.items.length === 1
            ? toProperCase(d.items[0].NazivArtikla)
            : d.items
                .map((i) =>
                  i.SifraArtikla
                    ? `[${i.SifraArtikla}] ${toProperCase(i.NazivArtikla)}`
                    : toProperCase(i.NazivArtikla)
                )
                .slice(0, 2)
                .join("; ") +
              (d.items.length > 2 ? ` (+${d.items.length - 2} još)` : ""),
      };
    });

    return result;
  }, [filteredRows, firestoreOrdersMap]);


  // Ključni pokazatelji performansi (KPIs) sa specifičnim iznosima za OTP TUZLA, NAMJEŠTAJ i TEHNIKA
  const kpis = useMemo(() => {
    let totalIznos = 0;
    let totalCount = dataLive.length;
    let totalKom = 0;
    let totalMpC = 0;
    let totalNbC = 0;

    let tuzlaIznos = 0;
    let tuzlaCount = 0;

    let namjestajIznos = 0;
    let namjestajCount = 0;

    let tehnikaIznos = 0;
    let tehnikaCount = 0;

    let zbirneCount = 0;

    dataLive.forEach((r) => {
      const iznos = Number(r.Iznos) || 0;
      const kol = Number(r.Kolicina) || 0;
      const mpc = Number(r.UkupnoMpC || (kol * Number(r.ArMpC || 0)));
      const nbc = Number(r.UkupnoNbC || (kol * Number(r.ArNbC || 0)));
      const vpjCode = Number(r.VPJ);
      const vpjNaziv = String(r["Šifra - Naziv VPJ"] || "").toLowerCase();
      const tipRobe = String(r.TipRobeVPJ || "").toLowerCase();

      totalIznos += iznos;
      totalKom += kol;
      totalMpC += mpc;
      totalNbC += nbc;

      // OTP Tuzla (VPJ 1022 - Tehnika Tuzla & 1027 - Namještaj Tuzla)
      if (vpjCode === 1022 || vpjCode === 1027 || vpjNaziv.includes("tuzla")) {
        tuzlaIznos += iznos;
        tuzlaCount++;
      }

      // Namještaj (VPJ 1027 Tuzla, 1028 Sarajevo, 1030 Mostar)
      if (tipRobe.includes("namještaj") || tipRobe.includes("namjestaj") || vpjNaziv.includes("namještaj") || vpjNaziv.includes("namjestaj")) {
        namjestajIznos += iznos;
        namjestajCount++;
      }

      // Tehnika (VPJ 1022 Tuzla, 1025 Sarajevo, 1029 Mostar)
      if (tipRobe.includes("tehnika") || vpjNaziv.includes("tehnika")) {
        tehnikaIznos += iznos;
        tehnikaCount++;
      }

      if (Boolean(r.ZbirnaDostava)) {
        zbirneCount++;
      }
    });

    const totalMarza = totalMpC - totalNbC;
    const marzaPct = totalMpC > 0 ? (totalMarza / totalMpC) * 100 : 0;

    // Ako je odabrana arhiva (status 4 ili 5), koristi tačne agregate iz Power BI sažetka ako postoje
    const isArchiveView = ["4", "5", "naruceno", "all"].includes(liveStatus);
    const displayTotalIznos =
      liveStatus === "4" && archiveSummary?.isporucenoKM
        ? archiveSummary.isporucenoKM
        : liveStatus === "5" && archiveSummary?.stornoKM
        ? archiveSummary.stornoKM
        : isArchiveView && archiveSummary?.ukupnoKM
        ? archiveSummary.ukupnoKM
        : totalIznos;

    return {
      totalIznos: displayTotalIznos,
      totalCount:
        liveStatus === "4" && archiveSummary?.ukupnoStavki
          ? archiveSummary.ukupnoStavki
          : totalCount,
      totalKom,
      totalMpC,
      totalNbC,
      totalMarza,
      marzaPct,
      tuzlaIznos,
      tuzlaCount,
      namjestajIznos,
      namjestajCount,
      tehnikaIznos,
      tehnikaCount,
      zbirneCount,
    };
  }, [dataLive, liveStatus, archiveSummary]);

  // KPI Kartice na vrhu stranice (Ukupno OTP, OTP TUZLA, NAMJEŠTAJ, TEHNIKA, MARŽA OTP, Kašnjenja u Isporuci)
  const kpiItems = useMemo(
    () => [
      {
        title:
          liveStatus === "active"
            ? "Aktivno OTP"
            : liveStatus === "4"
            ? "Isporučeno OTP"
            : liveStatus === "5"
            ? "Storno OTP"
            : "Naručeno OTP",
        value: formatKM(kpis.totalIznos),
        subtitle:
          liveStatus === "4" && archiveSummary?.isporucenoNaloga
            ? `${archiveSummary.isporucenoNaloga.toLocaleString("bs-BA")} naloga (${archiveSummary.ukupnoStavki?.toLocaleString("bs-BA")} stavki)`
            : liveStatus === "5" && archiveSummary?.stornoNaloga
            ? `${archiveSummary.stornoNaloga.toLocaleString("bs-BA")} naloga storno`
            : `${processedDeliveries.length.toLocaleString("bs-BA")} naloga (${kpis.totalCount} stavki)`,
        color: "blue",
        icon: Truck,
      },
      {
        title: "NAMJEŠTAJ",
        value: formatKM(kpis.namjestajIznos),
        subtitle: `${kpis.namjestajCount.toLocaleString("bs-BA")} stavki namještaja`,
        color: "amber",
        icon: Layers,
      },
      {
        title: "TEHNIKA",
        value: formatKM(kpis.tehnikaIznos),
        subtitle: `${kpis.tehnikaCount.toLocaleString("bs-BA")} stavki tehnike`,
        color: "emerald",
        icon: Cpu,
      },
      {
        title: "MARŽA OTP",
        value: formatKM(kpis.totalMarza),
        subtitle: `MPC: ${formatKM(kpis.totalMpC)} | NBC: ${formatKM(kpis.totalNbC)} (${kpis.marzaPct.toFixed(1)}%)`,
        color: "emerald",
        icon: TrendingUp,
      },
      {
        title: "KAŠNJENJA (STATUS 3 > 7 DANA)",
        value: `${delayedOrdersCount} naloga`,
        subtitle:
          delayedOrdersCount > 0
            ? `${delayedOrders.length} stavki u statusu 3 duže od 7 dana`
            : "Nema naloga u statusu 3 dužih od 7 dana",
        color: delayedOrdersCount > 0 ? "rose" : "emerald",
        icon: AlertTriangle,
      },
    ],
    [kpis, liveStatus, processedDeliveries.length, delayedOrdersCount, delayedOrders.length]
  );

  // Rasklopi sve / Skupi sve handleri (identično kao u VP > MP)
  const handleExpandAll = useCallback(() => {
    const multiItemKeys = new Set(
      processedDeliveries.filter((d) => d.hasChildren).map((d) => d.id)
    );
    setExpandedKeys(multiItemKeys);
  }, [processedDeliveries]);

  const handleCollapseAll = useCallback(() => {
    setExpandedKeys(new Set());
  }, []);

  const handleToggleExpand = useCallback((rowId) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
  }, []);

  // Eksport u Excel
  const handleExportExcel = () => {
    const q = (search || "").toLowerCase().trim();
    let rows = processedDeliveries;
    if (q) {
      rows = rows.filter((r) => {
        for (const key in r) {
          const val = r[key];
          if (val !== null && val !== undefined && String(val).toLowerCase().includes(q)) {
            return true;
          }
        }
        return false;
      });
    }
    exportToExcel(
      rows.map((r) => {
        const d = formatDateDDMMYYYY(r.Datum);
        const dCM = formatDateDDMMYYYY(r.DatumDolaskaUCM);
        const dPlan = formatDateDDMMYYYY(r.PlaniraniDatumIsporukeKupcu);
        const dIsp = formatDateDDMMYYYY(r.DatumIsporukeKupcu);

        return {
          Predracun: r.Predracun,
          Narudzba: r.Narudzba,
          Datum: d !== "-" ? d : "",
          DatumDolaskaUCM: dCM !== "-" ? dCM : "",
          Status: r.Status,
          Kupac: r.Kupac,
          Telefon: r.Telefon,
          Adresa: r.AdresaKupca,
          Naselje: r.Naselje,
          Artikli: r.NazivArtikla,
          BrojStavki: r.items?.length || 1,
          Kolicina: r.Kolicina,
          Iznos: r.Iznos,
          NbI: r.NbI || r.UkupnoNbI || r.UkupnoNbC || 0,
          TipRobe: r.TipRobeVPJ,
          Skladiste: r["Šifra - Naziv VPJ"],
          PlaniranaIsporuka: dPlan !== "-" ? dPlan : "",
          IsporukaKupcu: dIsp !== "-" ? dIsp : "",
          Vozilo: r.Vozilo,
          Vozac: r.Vozac1,
        };
      }),
      `OTP_Otpremnice_${liveStatus}`,
      "OTP Dostave"
    );
  };

  const handleShare = async () => {
    const ok = await copyShareLink();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // Renderovanje ugniježđenih stavki za zbirne dostave (isti kupac, različiti artikli)
  const renderZbirnaExpandedRow = useCallback(({ row }) => {
    if (!row.items || row.items.length <= 1) return null;

    return (
      <div className="py-1 px-2 sm:px-3 bg-slate-100/70 dark:bg-slate-900/90 border-y border-slate-200/80 dark:border-slate-800 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 py-0.5 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
              Stavke isporuke ({row.items.length}):
            </span>
            <span className="text-[11px] font-mono text-cyan-700 dark:text-cyan-400 font-medium">
              #{row.Predracun}{row.Narudzba && Number(row.Narudzba) > 0 ? ` (Narudžba #${row.Narudzba})` : ""}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="text-slate-500">Količina: <strong className="text-slate-700 dark:text-slate-300">{row.Kolicina} kom</strong></span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">Iznos: {formatKM(row.Iznos)}</span>
          </div>
        </div>

        {/* Tabela pojedinačnih artikala u zbirnoj isporuci */}
        <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden w-full">
          <DataTable
            columns={COLUMNS_OTP_SUBITEMS}
            data={row.items || []}
            showControls={false}
            pagination={false}
            compact={true}
            flexible={true}
            borderless={true}
            getRowKey={(it, idx) => `${it.SifraArtikla}_${it.Stavka || idx}`}
          />
        </div>
      </div>
    );
  }, []);

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="justify-between animate-fadeIn"
    >
      {/* Objedinjena Komandna i Filter Traka (TableActions - bez ikakvog dodatnog switchera) */}
      {/* Unified Command & Filter Toolbar (Modularized) */}
      <OtpToolbar
        search={search}
        setSearch={setSearch}
        allOtpColumns={allOtpColumns}
        hiddenColumnKeys={hiddenColumnKeys}
        handleToggleColumn={handleToggleColumn}
        handleResetColumns={handleResetColumns}
        handleShare={handleShare}
        copied={copied}
        isFullscreen={isFullscreen}
        toggleFullscreen={toggleFullscreen}
        handleExportExcel={handleExportExcel}
        expandedKeys={expandedKeys}
        handleExpandAll={handleExpandAll}
        handleCollapseAll={handleCollapseAll}
        hasActiveFilters={
          liveStatus !== "active" ||
          tipFilter !== "all" ||
          gradFilter !== "all" ||
          filterOnlyDelayed ||
          Boolean(dateFrom) ||
          Boolean(dateTo) ||
          Boolean(search)
        }
        onResetFilters={() => {
          handleStatusChange("active");
          setTipFilter("all");
          setGradFilter("all");
          setFilterOnlyDelayed(false);
          setDateFrom("");
          setDateTo("");
          setSearch("");
          setSearchResults([]);
          setExpandedKeys(new Set());
        }}
        dateFrom={dateFrom}
        dateTo={dateTo}
        setDateFrom={setDateFrom}
        setDateTo={setDateTo}
        liveStatus={liveStatus}
        handleStatusChange={handleStatusChange}
        globalStatusCounts={globalStatusCounts}
        processedDeliveries={processedDeliveries}
        tipFilter={tipFilter}
        setTipFilter={setTipFilter}
        gradFilter={gradFilter}
        setGradFilter={setGradFilter}
        filterOnlyDelayed={filterOnlyDelayed}
        setFilterOnlyDelayed={setFilterOnlyDelayed}
        delayedOrdersCount={delayedOrdersCount}
        autoRefresh={autoRefresh}
        setAutoRefresh={setAutoRefresh}
        isSyncing={isSyncing}
        isArchiveLoading={isArchiveLoading}
        refreshCountdown={refreshCountdown}
        newRowsCount={newRowsCount}
      />

      {/* KPI Kartice: Ukupno OTP, OTP TUZLA, NAMJEŠTAJ, TEHNIKA, Kašnjenja u Isporuci */}
      <KpiCardGrid items={kpiItems} columns={5} isLoading={isLoading} />

      {/* Upozorenje na grešku ako upit ne uspije */}
      <QueryAlertBanner error={queryError} onRetry={loadData} />

      {/* Glavna Tabela Podataka sa podrškom za Expandable Rows (identično kao u VP > MP) */}
      <div className="flex-1 min-h-0 w-full overflow-hidden">
        <DataTable
          columns={tableColumns}
          data={processedDeliveries}
          isLoading={isLoading || (Boolean(search && search.trim().length >= 2) && isSearchingServer && processedDeliveries.length === 0)}
          isSyncing={isSyncing || isSearchingServer}
          density="dense"
          showControls={false}
          filterText={search}
          getRowKey={(row) => row.id}
          renderExpandedRow={renderZbirnaExpandedRow}
          expandedKeys={expandedKeys}
          onExpandedChange={setExpandedKeys}
          getRowClassName={(row) =>
            row?._isNewRow || newRowKeys.has(getOtpItemKey(row))
              ? "animate-row-new animate-row-enter bg-emerald-500/15 dark:bg-emerald-500/20 border-l-4 border-l-emerald-500"
              : ""
          }
          className="h-full"
          exportFilename={`OTP_Dostave_${liveStatus}`}
        />

        {/* Paginirani Lazy Load status za Arhivu (Status 4 i 5) */}
        {["naruceno", "4", "5", "all"].includes(liveStatus) && (
          <div className="py-2 px-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span>Prikazano <strong>{dataArchive.length}</strong> naloga u tabeli (Stranica {archivePage})</span>
              {archiveSummary?.ukupnoKM ? (
                <span className="text-slate-400 hidden sm:inline">
                  • Ukupno u 2026: {formatKM(archiveSummary.ukupnoKM)} ({archiveSummary.ukupnoStavki?.toLocaleString("bs-BA")} stavki)
                </span>
              ) : null}
            </div>
            {hasMoreArchive ? (
              <button
                type="button"
                onClick={() => fetchArchive(archivePage + 1, true)}
                disabled={isArchiveLoading}
                className="px-3 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-md font-semibold text-[11px] flex items-center gap-1.5 transition cursor-pointer border border-blue-200 dark:border-blue-800"
              >
                {isArchiveLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ChevronDown className="w-3.5 h-3.5" />}
                Učitaj sljedećih 50 naloga
              </button>
            ) : (
              <span className="text-slate-400 text-[11px] font-mono">Učitani svi zapisi</span>
            )}
          </div>
        )}
      </div>

      {/* Podnožje Izvještaja */}
      <ReportFooter
        isFullscreen={isFullscreen}
        tipText="Savjet: Kliknite na strelicu pored zbirne dostave za trenutni uvid u pojedinačne artikle te narudžbe, ili koristite 'Rasklopi zbirne' u traci."
      />
    </PageContainer>
  );
}
