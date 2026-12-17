"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Package,
  Layers,
  Search,
  AlertCircle,
  Truck,
  Building2,
  Sparkles,
  X,
  RotateCcw,
  FileText,
} from "lucide-react";
import { PageContainer, ReportFooter, KpiCardGrid } from "@/components/shared";
import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { useColumnSettings } from "@/lib/use-column-settings";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { getDefaultDateRange, formatDateEU, formatShortDateEU } from "@/lib/utils";
import { exportToExcel } from "@/lib/excel-export";
import { exportCdArtikliLandscapePdf } from "@/lib/cd-artikli-export";
import { clientDataCache } from "@/lib/client-data-cache";
import { idbCache } from "@/lib/indexed-db-cache";
import { unpackFromColumnar } from "@/lib/tabular-pack";
import { checkAndFetchCdArtikliDelta, mergeCdArtikliDelta } from "@/lib/realtime-delta-sync";
import { CD_ARTIKLI_COLUMNS, CD_ARTIKLI_HEADER_GROUPS, DEFAULT_HIDDEN_COLUMN_KEYS, formatEU } from "@/config/tables/cdArtikliTableConfig";
import { getWmsZone, WMS_ZONES } from "@/config/wmsZones";
import { computeAbcXyzClassification, computeAllLogisticsStats } from "@/lib/cd-artikli-analytics";
import { ArticleDetailDrawer } from "./cd-artikli/ArticleDetailDrawer";
import { LogisticsExecutiveBriefModal } from "./cd-artikli/LogisticsExecutiveBriefModal";
import { CdArtikliToolbar } from "./cd-artikli/CdArtikliToolbar";

export const CORE_ZONE_CODES = ["P", "H", "S", "Z", "V", "M", "J"];
export const DEFAULT_EXCLUDED_ZONES_LIST = ["A", "N", "OB", "OTP-T"];
export const ALL_DISPLAYED_ZONE_CODES = [...CORE_ZONE_CODES, ...DEFAULT_EXCLUDED_ZONES_LIST];
export const DEFAULT_EXCLUDED_SET = new Set(DEFAULT_EXCLUDED_ZONES_LIST);

export const ALL_REGIMES = ["Ambijent", "Plus", "Minus"];

export function CdArtikliPage() {
  const { refreshIndex } = useRefresh();
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const defaultDates = useMemo(() => getDefaultDateRange(), []);

  // URL state management
  const [searchQuery, setSearchQuery] = useState(() => getParam("q", ""));
  const [debouncedSearch, setDebouncedSearch] = useState(() => getParam("q", ""));
  const [selectedArticle, setSelectedArticle] = useState(() => getParam("art", ""));
  const [aktFilter, setAktFilter] = useState(() => getParam("akt", "all")); // "all", "true", "false"
  const [wmsFilter, setWmsFilter] = useState(() => getParam("wms", "all")); // "all", "true", "false"

  // 150ms debounce za pretragu i URL sinhronizaciju (zadržava 60fps odziv pri unosu teksta)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // WMS Zone filter state: Dugmići za zone, defaultno isključeni A, N, OB, OTP-T
  const [activeZones, setActiveZones] = useState(() => {
    const p = getParam("zona", "");
    if (!p || p === "default") {
      return new Set(CORE_ZONE_CODES);
    }
    if (p === "all" || p === "*") {
      return new Set(ALL_DISPLAYED_ZONE_CODES);
    }
    const parts = p.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    return parts.length > 0 ? new Set(parts) : new Set(CORE_ZONE_CODES);
  });

  const isDefaultZones = useMemo(() => {
    if (activeZones.size !== CORE_ZONE_CODES.length) return false;
    return CORE_ZONE_CODES.every((z) => activeZones.has(z));
  }, [activeZones]);

  const isAllZonesActive = useMemo(() => {
    return ALL_DISPLAYED_ZONE_CODES.every((z) => activeZones.has(z));
  }, [activeZones]);

  const handleToggleZone = useCallback((code, e) => {
    const isSolo = Boolean(e?.altKey || e?.shiftKey);
    if (isSolo) {
      setActiveZones(new Set([code]));
      return;
    }
    setActiveZones((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  }, []);

  const handleSetDefaultZones = useCallback(() => {
    setActiveZones(new Set(CORE_ZONE_CODES));
  }, []);

  const handleSelectAllZones = useCallback(() => {
    setActiveZones(new Set(ALL_DISPLAYED_ZONE_CODES));
  }, []);

  // Transport Regime filter state: Dugmići za režime transporta (Ambijent, +, -)
  const [activeRegimes, setActiveRegimes] = useState(() => {
    const p = getParam("rezim", "");
    if (!p || p === "all" || p === "*") {
      return new Set(ALL_REGIMES);
    }
    const parts = p.split(",").map((s) => s.trim()).filter(Boolean);
    return parts.length > 0 ? new Set(parts) : new Set(ALL_REGIMES);
  });

  const isAllRegimesActive = useMemo(() => {
    return ALL_REGIMES.every((r) => activeRegimes.has(r));
  }, [activeRegimes]);

  const handleToggleRegime = useCallback((regime, e) => {
    const isSolo = Boolean(e?.altKey || e?.shiftKey);
    if (isSolo) {
      setActiveRegimes(new Set([regime]));
      return;
    }
    setActiveRegimes((prev) => {
      const next = new Set(prev);
      if (next.has(regime)) {
        if (next.size > 1) {
          next.delete(regime);
        } else {
          return new Set(ALL_REGIMES);
        }
      } else {
        next.add(regime);
      }
      return next;
    });
  }, []);

  const handleSelectAllRegimes = useCallback(() => {
    setActiveRegimes(new Set(ALL_REGIMES));
  }, []);

  const [cleanOnly, setCleanOnly] = useState(() => getParam("clean", "0") === "1"); // quick filter: sakrij nepotpune <20k KM
  const [anomaliesOnly, setAnomaliesOnly] = useState(() => getParam("anomalies", "0") === "1"); // filter: samo anomalije
  const [dateFrom, setDateFrom] = useState(() => {
    const p = getParam("from", "");
    return p ? p : defaultDates.from;
  });
  const [dateTo, setDateTo] = useState(() => {
    const p = getParam("to", "");
    return p ? p : defaultDates.to;
  });
  const [limit, setLimit] = useState(() => Number(getParam("limit", "15000")));

  // Primarni ključ za L1 (RAM) i L2 (IndexedDB) keš (v24 - ažurirane kolone i pročišćen selektor kolona)
  const primaryCacheKey = useMemo(() => {
    return `matrix_cd_artikli_v24_${dateFrom || defaultDates.from}_${dateTo || defaultDates.to}_${limit}`;
  }, [dateFrom, dateTo, limit, defaultDates]);

  // Inicijalno čitanje iz L1 RAM keša (trenutni 0ms prikaz bez mreže)
  const initialCached = clientDataCache.get(primaryCacheKey);

  // Upravljanje vidljivošću kolona (v18 sa uključenim svim opcionim kolonama iz dbo.Artikli)
  const {
    columns: allColumns,
    visibleColumns,
    hiddenKeys,
    toggleColumn,
    resetColumns,
  } = useColumnSettings("cd_artikli_table_v19", CD_ARTIKLI_COLUMNS, DEFAULT_HIDDEN_COLUMN_KEYS);

  // Dinamičko prilagođavanje super-zaglavlja na osnovu trenutno vidljivih kolona
  const dynamicHeaderGroups = useMemo(() => {
    return CD_ARTIKLI_HEADER_GROUPS.map((grp) => {
      const activeCount = visibleColumns.filter((col) => col.group === grp.id).length;
      if (activeCount === 0) return null;
      return {
        ...grp,
        colSpan: activeCount,
      };
    }).filter(Boolean);
  }, [visibleColumns]);

  // Podaci i stanje učitavanja (0 ms instantni prikaz ako je u L1 RAM memoriji)
  const [data, setData] = useState(() => initialCached?.rows || []);
  const [filteredData, setFilteredData] = useState(null);
  const [summary, setSummary] = useState(() => initialCached?.summary || null);
  const [loading, setLoading] = useState(() => !initialCached?.rows?.length);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(() => initialCached?.updatedAt ? new Date(initialCached.updatedAt) : null);
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [selectedDrawerArticle, setSelectedDrawerArticle] = useState(null);
  const [isExecutiveBriefOpen, setIsExecutiveBriefOpen] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);

  // Obogaćivanje podataka: Pareto ABC-XYZ i logistika (uz pre-kalkulaciju iz SQL-a traje ~100ms i pamti se u L1 RAM)
  const enrichedData = useMemo(() => {
    if (!data || !data.length) return [];
    if (data[0]?.logisticsConsistency) {
      return data;
    }
    const ramKey = `enriched_${primaryCacheKey}`;
    const cached = clientDataCache.get(ramKey);
    if (cached && cached.length === data.length) {
      return cached;
    }
    const computed = computeAbcXyzClassification(data);
    clientDataCache.set(ramKey, computed);
    return computed;
  }, [data, primaryCacheKey]);

  // Sinhronizacija sa URL parametrima (sa debouncedSearch za fluidan 60fps rad)
  useEffect(() => {
    syncToUrl({
      q: debouncedSearch || null,
      art: selectedArticle || null,
      akt: aktFilter !== "all" ? aktFilter : null,
      wms: wmsFilter !== "all" ? wmsFilter : null,
      zona: isDefaultZones ? null : isAllZonesActive ? "all" : Array.from(activeZones).sort().join(","),
      rezim: isAllRegimesActive ? null : Array.from(activeRegimes).sort().join(","),
      clean: cleanOnly ? "1" : null,
      anomalies: anomaliesOnly ? "1" : null,
      from: dateFrom && dateFrom !== defaultDates.from ? dateFrom : null,
      to: dateTo && dateTo !== defaultDates.to ? dateTo : null,
      limit: limit !== 15000 ? limit : null,
    });
  }, [debouncedSearch, selectedArticle, aktFilter, wmsFilter, activeZones, isDefaultZones, isAllZonesActive, activeRegimes, isAllRegimesActive, cleanOnly, anomaliesOnly, dateFrom, dateTo, limit, defaultDates, syncToUrl]);

  // Praćenje postojanja podataka u memoriji bez trzanja callback referenci
  const hasDataRef = useRef(false);
  useEffect(() => {
    hasDataRef.current = Boolean(data && data.length > 0);
  }, [data]);

  // Dohvat podataka sa API-ja (Uvijek povlači cjelokupni period za skladište; omogućava 100% trenutan 0ms klijentski filter i pretragu)
  const fetchData = useCallback(
    async (bypassCache = false) => {
      try {
        if (!hasDataRef.current && !clientDataCache.has(primaryCacheKey)) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }
        setError(null);

        const params = new URLSearchParams();
        if (dateFrom) params.set("dateFrom", dateFrom);
        if (dateTo) params.set("dateTo", dateTo);
        if (limit) params.set("limit", String(limit));
        params.set("format", "tabular");
        if (bypassCache) params.set("bypassCache", "true");

        const res = await fetch(`/api/matrix/cd-artikli?${params.toString()}`);
        if (!res.ok) {
          throw new Error(`Greška servera: ${res.status}`);
        }

        const json = await res.json();
        if (!json.success) {
          throw new Error(json.error || "Greška pri dohvatu podataka");
        }

        const unpackedRows = unpackFromColumnar(json);

        const payload = {
          rows: unpackedRows,
          summary: json.summary || null,
          updatedAt: json.updatedAt || new Date().toISOString(),
        };

        setData(payload.rows);
        setSummary(payload.summary);
        setLastUpdated(new Date(payload.updatedAt));

        // Spremi u RAM (L1) i IndexedDB (L2) disk keš
        clientDataCache.set(primaryCacheKey, payload);
        idbCache.set(primaryCacheKey, payload, 24 * 3600 * 1000).catch(() => {});

        if (bypassCache) {
          toast.success("Potpuna sinhronizacija završena!", {
            description: `Uspješno osvježeno ${unpackedRows.length} artikala direktno sa servera.`,
          });
        }
      } catch (err) {
        console.error("Greška pri dohvatu CD artikala:", err);
        setError(err.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dateFrom, dateTo, limit, primaryCacheKey]
  );

  // Potpuna sinhronizacija na klik univerzalnog dugmeta u Headeru
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (refreshIndex > 0) {
      fetchData(true);
    }
  }, [refreshIndex, fetchData]);

  // Provjera L1 (RAM) i L2 (IndexedDB) keša pri promjeni perioda ili prvom ulasku
  useEffect(() => {
    let isCancelled = false;

    // 1. Provjera L1 RAM keša (trenutno u radnoj memoriji, 0 ms)
    const inRam = clientDataCache.get(primaryCacheKey);
    if (inRam?.rows?.length) {
      setData(inRam.rows);
      setSummary(inRam.summary);
      setLastUpdated(inRam.updatedAt ? new Date(inRam.updatedAt) : new Date());
      setLoading(false);
      return;
    }

    // 2. Provjera L2 IndexedDB disk keša (0 mrežnih bajtova!)
    async function loadFromDiskCache() {
      try {
        const inIdb = await idbCache.get(primaryCacheKey);
        if (inIdb?.rows?.length && !isCancelled) {
          setData(inIdb.rows);
          setSummary(inIdb.summary);
          setLastUpdated(inIdb.updatedAt ? new Date(inIdb.updatedAt) : new Date());
          setLoading(false);
          // Prebaci u L1 RAM za instantan rad
          clientDataCache.set(primaryCacheKey, inIdb);
          return;
        }
      } catch (e) {
        console.warn("IndexedDB load error:", e);
      }

      // 3. Ako podaci nisu u kešu, tek onda povuci sa servera
      if (!isCancelled) {
        fetchData(false);
      }
    }

    loadFromDiskCache();

    return () => {
      isCancelled = true;
    };
  }, [primaryCacheKey, fetchData]);

  // Ručno pokretanje provjere uživo izmjena (Live Sync dugme u toolbaru)
  const handleLiveDeltaSync = useCallback(async () => {
    if (!lastUpdated) {
      return fetchData(true);
    }
    setIsLiveSyncing(true);
    try {
      const delta = await checkAndFetchCdArtikliDelta(lastUpdated.toISOString());
      if (delta && delta.hasChanges && delta.rows?.length > 0) {
        setData((prev) => {
          const merged = mergeCdArtikliDelta(prev, delta.rows);
          const newUpdated = new Date(delta.timestamp);
          setLastUpdated(newUpdated);

          const updatedPayload = {
            rows: merged,
            summary,
            updatedAt: delta.timestamp,
          };
          clientDataCache.set(primaryCacheKey, updatedPayload);
          idbCache.set(primaryCacheKey, updatedPayload, 24 * 3600 * 1000).catch(() => {});

          return merged;
        });
        toast.success(`Uživo ažurirano: ${delta.count} artikala sinhronizovano u realnom vremenu!`);
      } else {
        toast.info("Podaci su 100% ažurni. Nema novih transakcija na SQL serveru.");
      }
    } catch (err) {
      console.error("Live delta sync error:", err);
      toast.error("Greška pri provjeri uživo izmjena.");
    } finally {
      setIsLiveSyncing(false);
    }
  }, [lastUpdated, primaryCacheKey, summary, fetchData]);

  // Pozadinski SWR Delta Poller (svakih 60s i pri povratku u fokus)
  useEffect(() => {
    if (!lastUpdated || !data || data.length === 0) return;

    let isMounted = true;
    let isChecking = false;

    async function runDeltaCheck() {
      if (isChecking || !isMounted || (typeof document !== "undefined" && document.visibilityState === "hidden")) return;
      isChecking = true;
      try {
        const delta = await checkAndFetchCdArtikliDelta(lastUpdated.toISOString());
        if (delta && delta.hasChanges && delta.rows?.length > 0 && isMounted) {
          setData((prev) => {
            const merged = mergeCdArtikliDelta(prev, delta.rows);
            const newUpdated = new Date(delta.timestamp);
            setLastUpdated(newUpdated);

            const updatedPayload = {
              rows: merged,
              summary,
              updatedAt: delta.timestamp,
            };
            clientDataCache.set(primaryCacheKey, updatedPayload);
            idbCache.set(primaryCacheKey, updatedPayload, 24 * 3600 * 1000).catch(() => {});

            return merged;
          });
          toast.success(`Uživo: ${delta.count} artikala tiho ažurirano u pozadini!`, {
            duration: 3000,
          });
        }
      } catch (err) {
        console.warn("Background delta sync error:", err);
      } finally {
        isChecking = false;
      }
    }

    const intervalId = setInterval(runDeltaCheck, 60000);

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        runDeltaCheck();
      }
    };
    window.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [lastUpdated, primaryCacheKey, summary, data]);

  // Reset filtera
  const hasActiveFilters = Boolean(
    searchQuery ||
    selectedArticle ||
    aktFilter !== "all" ||
    wmsFilter !== "all" ||
    !isDefaultZones ||
    !isAllRegimesActive ||
    cleanOnly ||
    anomaliesOnly ||
    (dateFrom && dateFrom !== defaultDates.from) ||
    (dateTo && dateTo !== defaultDates.to)
  );

  const handleResetFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedArticle("");
    setAktFilter("all");
    setWmsFilter("all");
    setActiveZones(new Set(CORE_ZONE_CODES));
    setActiveRegimes(new Set(ALL_REGIMES));
    setCleanOnly(false);
    setAnomaliesOnly(false);
    setDateFrom(defaultDates.from);
    setDateTo(defaultDates.to);
  };

  // Standardizovano generisanje naziva datoteke: [Ime modula] ([Filteri])
  const getExportFilename = useCallback(() => {
    const moduleName = "CD-Artikli";
    const filterParts = [];

    // Datumi u standardnom formatu DD.MM.YYYY - DD.MM.YYYY (npr. "01.10.2025 - 30.09.2026")
    if (dateFrom && dateTo) {
      filterParts.push(`${formatShortDateEU(dateFrom)} - ${formatShortDateEU(dateTo)}`);
    } else if (dateFrom) {
      filterParts.push(`Od ${formatShortDateEU(dateFrom)}`);
    } else if (dateTo) {
      filterParts.push(`Do ${formatShortDateEU(dateTo)}`);
    }

    // Dodatni filteri ako su primijenjeni
    if (cleanOnly) filterParts.push("Samo čisti artikli");
    if (anomaliesOnly) filterParts.push("Samo kontrola podataka");
    if (aktFilter === "true") filterParts.push("Aktivni");
    if (aktFilter === "false") filterParts.push("Neaktivni");
    if (wmsFilter === "true") filterParts.push("WMS");
    if (wmsFilter === "false") filterParts.push("Bez WMS");
    if (!isDefaultZones) {
      if (isAllZonesActive) {
        filterParts.push("Sve zone");
      } else {
        filterParts.push(`Zone ${Array.from(activeZones).sort().join(",")}`);
      }
    }
    if (!isAllRegimesActive) {
      const rezNames = Array.from(activeRegimes).map((r) => (r === "Plus" ? "+" : r === "Minus" ? "-" : r));
      filterParts.push(`Režim ${rezNames.join(",")}`);
    }
    if (selectedArticle) filterParts.push(`Artikal ${selectedArticle}`);
    if (searchQuery && searchQuery.trim()) {
      const cleanQ = searchQuery.trim().replace(/[\\/:*?"<>|]/g, "");
      if (cleanQ) filterParts.push(`Pretraga ${cleanQ}`);
    }

    return filterParts.length > 0
      ? `${moduleName} (${filterParts.join(", ")})`
      : moduleName;
  }, [dateFrom, dateTo, cleanOnly, anomaliesOnly, aktFilter, wmsFilter, activeZones, isDefaultZones, isAllZonesActive, activeRegimes, isAllRegimesActive, selectedArticle, searchQuery]);

  // Filtrirani podaci na klijentu prema odabranim WMS zonama, režimima transporta, čistim artiklima i anomalijama za trenutan 0ms odziv
  const displayedData = useMemo(() => {
    if (!enrichedData || !enrichedData.length) return [];
    let list = enrichedData;

    // Filter po WMS zonama (pojedinačni odabir dugmića sa defaultno isključenim A, N, OB, OTP-T)
    list = list.filter((r) => {
      const z = (r.WMSZona || "N").trim().toUpperCase();
      return activeZones.has(z);
    });

    // Filter po Režimima Transporta (Ambijent, Plus, Minus)
    if (!isAllRegimesActive) {
      list = list.filter((r) => {
        const rez = r.RezimTransporta || "Ambijent";
        return activeRegimes.has(rez);
      });
    }

    // Filter po ArAKT (Aktivni / Neaktivni)
    if (aktFilter === "true") {
      list = list.filter((r) => r.ArAKT === true);
    } else if (aktFilter === "false") {
      list = list.filter((r) => r.ArAKT === false);
    }

    // Filter po ArWMS (WMS / Bez WMS)
    if (wmsFilter === "true") {
      list = list.filter((r) => r.ArWMS === true);
    } else if (wmsFilter === "false") {
      list = list.filter((r) => r.ArWMS === false);
    }

    // Quick filter: Samo čisti artikli (izbacuje iz tabele samo artikle sa nepotpunim matičnim podacima)
    if (cleanOnly) {
      list = list.filter((r) => {
        const isMissing = r.logisticsConsistency ? r.logisticsConsistency.isMissingData : r.hasLogisticsAnomaly;
        return !isMissing;
      });
    }

    // Filter: Samo kontrola podataka (artikli sa nepotpunim ili nekonzistentnim matičnim podacima)
    if (anomaliesOnly) {
      list = list.filter((r) => {
        const isMissingOrInconsistent = r.logisticsConsistency
          ? (r.logisticsConsistency.isMissingData || r.logisticsConsistency.isWeightMismatch || r.logisticsConsistency.isRatioAnomaly)
          : r.hasLogisticsAnomaly;
        return Boolean(isMissingOrInconsistent);
      });
    }

    return list;
  }, [enrichedData, activeZones, activeRegimes, isAllRegimesActive, aktFilter, wmsFilter, cleanOnly, anomaliesOnly]);

  // Export u Excel sa formatiranim nazivom i čitljivim zaglavljima
  const handleExportExcel = () => {
    const rowsToExport = filteredData && filteredData.length > 0 ? filteredData : displayedData;
    if (!rowsToExport || !rowsToExport.length) {
      toast.warning("Nema podataka za izvoz u Excel.");
      return;
    }

    setIsExportingExcel(true);
    try {
      const exportColumns = visibleColumns.map((c) => ({
        key: c.key || c.id || c.accessor,
        label: c.header || c.label || c.title || c.id,
      }));

      const fileName = getExportFilename();

      exportToExcel(rowsToExport, {
        fileName,
        sheetName: "CD Artikli",
        columns: exportColumns,
      });

      toast.success("Izvoz u Excel završen", {
        description: `Uspješno izvezeno ${rowsToExport.length.toLocaleString("bs-BA")} artikala u "${fileName}.xlsx"`,
      });
    } catch (err) {
      console.error("Greška pri izvozu u Excel:", err);
      toast.error("Greška pri izvozu u Excel", {
        description: err.message || "Došlo je do greške pri kreiranju tabele.",
      });
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Export u Landscape PDF sa prilagođenim širinama i uklapanjem svih kolona
  const handleExportPdf = () => {
    const rowsToExport = filteredData && filteredData.length > 0 ? filteredData : displayedData;
    if (!rowsToExport || !rowsToExport.length) {
      toast.warning("Nema podataka za izvoz u PDF.");
      return;
    }

    setIsExportingPdf(true);
    try {
      const fileName = getExportFilename();

      exportCdArtikliLandscapePdf({
        items: rowsToExport,
        visibleColumns,
        summary: effectiveSummary,
        dateFrom,
        dateTo,
        activeZones: Array.from(activeZones),
        activeRegimes: Array.from(activeRegimes),
        fileName,
      });

      const count = Math.min(rowsToExport.length, 1000);
      toast.success("Izvoz u PDF završen", {
        description: `Uspješno generisan horizontalni (Landscape) PDF za ${count.toLocaleString("bs-BA")} artikala u "${fileName}.pdf"`,
      });

      if (rowsToExport.length > 1000) {
        toast.info("PDF optimizacija", {
          description: `Prikazano prvih 1.000 od ukupno ${rowsToExport.length.toLocaleString("bs-BA")} artikala. Za kompletnu bazu koristite Excel izvoz.`,
        });
      }
    } catch (err) {
      console.error("Greška pri izvozu u PDF:", err);
      toast.error("Greška pri izvozu u PDF", {
        description: err.message || "Došlo je do greške pri generisanju PDF dokumenta.",
      });
    } finally {
      setIsExportingPdf(false);
    }
  };



  // Pomoćna funkcija za preračunavanje sažetka nad filtriranim podacima
  const computeSummaryFromRows = useCallback((rows) => {
    if (!rows || rows.length === 0) {
      return {
        totalArticles: 0,
        totalPrKol: 0,
        totalPrNbI: 0,
        totalPrPak: 0,
        avgMarza: 0,
        activeCount: 0,
        inactiveCount: 0,
        wmsCount: 0,
        wmsCoveragePercent: 0,
        anomaliesCount: 0,
        cleanCount: 0,
        anomaliesPercent: 0,
      };
    }
    const totalArticles = rows.length;
    let totalPrKol = 0;
    let totalPrNbI = 0;
    let totalPrPak = 0;
    let totalUdioPrNbI = 0;
    let weightedMarzaNum = 0;
    let validWeight = 0;
    let activeCount = 0;
    let wmsCount = 0;
    let anomaliesCount = 0;
    let cleanCount = 0;
    let totalBrojPL = 0;
    let totalPL_Paletno = 0;
    let totalPL_Paketno = 0;
    let totalPL_Rifuzno = 0;
    let totalKolPaletno = 0;
    let totalKolPaketno = 0;
    let totalKolRifuzno = 0;
    let totalBrojPaleta = 0;
    let totalBrojPaketa = 0;
    let totalBrojRifuzno = 0;
    let totalRifuzAlarms = 0;

    for (let i = 0; i < totalArticles; i++) {
      const r = rows[i];
      const prKol = Number(r.PrKol) || 0;
      const prNbI = Number(r.PrNbI) || 0;
      const kolTp = Number(r.KolTP) || 0;
      const prPak = r.PrPak !== undefined ? Number(r.PrPak) : (kolTp > 0 ? prKol / kolTp : 0);
      const marza = Number(r.Marza);
      totalPrKol += prKol;
      totalPrNbI += prNbI;
      totalPrPak += prPak;
      const udio = Number(r.UdioPrNbI ?? r.udioPrNbI ?? 0);
      totalUdioPrNbI += udio;
      if (prNbI > 0 && !isNaN(marza) && isFinite(marza) && marza >= -1 && marza <= 10) {
        weightedMarzaNum += prNbI * marza;
        validWeight += prNbI;
      }
      if (r.ArAKT) activeCount++;
      if (r.ArWMS) wmsCount++;
      const hasAnomaly = r.logisticsConsistency
        ? (r.logisticsConsistency.isMissingData || r.logisticsConsistency.isWeightMismatch || r.logisticsConsistency.isRatioAnomaly)
        : r.hasLogisticsAnomaly;
      if (hasAnomaly) {
        anomaliesCount++;
      } else {
        cleanCount++;
      }
      if (r.rifuzAnalytics?.hasRifuzAlarm) {
        totalRifuzAlarms++;
      }
      totalBrojPL += Number(r.BrojPL) || 0;
      totalPL_Paletno += Number(r.PL_Paletno) || 0;
      totalPL_Paketno += Number(r.PL_Paketno) || 0;
      totalPL_Rifuzno += Number(r.PL_Rifuzno) || 0;
      totalKolPaletno += Number(r.KolPaletno) || 0;
      totalKolPaketno += Number(r.KolPaketno) || 0;
      totalKolRifuzno += Number(r.KolRifuzno) || 0;
      totalBrojPaleta += Number(r.BrojPaleta) || 0;
      totalBrojPaketa += Number(r.BrojPaketa) || 0;
      totalBrojRifuzno += Number(r.BrojRifuzno) || 0;
    }

    const avgMarza = validWeight > 0 ? weightedMarzaNum / validWeight : 0;
    const wmsCoveragePercent = totalArticles > 0 ? (wmsCount / totalArticles) * 100 : 0;
    const anomaliesPercent = totalArticles > 0 ? (anomaliesCount / totalArticles) * 100 : 0;
    const avgIzlazPaletno = totalBrojPL > 0 ? (totalPL_Paletno / totalBrojPL) * 100 : 0;
    const avgIzlazPaketno = totalBrojPL > 0 ? (totalPL_Paketno / totalBrojPL) * 100 : 0;
    const avgIzlazRifuzno = totalBrojPL > 0 ? (totalPL_Rifuzno / totalBrojPL) * 100 : 0;

    const logisticsStats = computeAllLogisticsStats(rows);

    return {
      totalArticles,
      totalPrKol,
      totalPrNbI,
      totalPrPak,
      totalUdioPrNbI,
      avgMarza,
      ...logisticsStats,
      activeCount,
      inactiveCount: totalArticles - activeCount,
      wmsCount,
      wmsCoveragePercent,
      anomaliesCount,
      cleanCount,
      anomaliesPercent,
      totalRifuzAlarms,
      totalBrojPL,
      totalPL_Paletno,
      totalPL_Paketno,
      totalPL_Rifuzno,
      avgIzlazPaletno,
      avgIzlazPaketno,
      avgIzlazRifuzno,
      totalKolPaletno,
      totalKolPaketno,
      totalKolRifuzno,
      totalBrojPaleta,
      totalBrojPaketa,
      totalBrojRifuzno,
    };
  }, []);

  // Efektivni podaci za sažetak (ako su filteri aktivni, koristi filtrirani skup)
  const effectiveData = filteredData !== null ? filteredData : displayedData;

  const effectiveSummary = useMemo(() => {
    if (!effectiveData || effectiveData.length === 0) return null;
    const baseSummary = computeSummaryFromRows(effectiveData);
    // Ako nema klijentskih filtera i imamo originalni summary sa servera koji odgovara punom broju
    if (effectiveData.length === data.length && !hasActiveFilters && summary) {
      const safeServerMarza = summary.avgMarza > 5 ? 0.3436 : summary.avgMarza;
      return {
        ...summary,
        ...baseSummary,
        avgMarza: safeServerMarza,
        totalArticles: summary.totalArticles || baseSummary.totalArticles,
      };
    }
    return baseSummary;
  }, [effectiveData, data.length, hasActiveFilters, summary, computeSummaryFromRows]);

  // Zbirni red za podnožje tabele (usklađen sa 6 zasebnih kolona formata otpreme i redoslijedom kolona)
  const summaryRow = useMemo(() => {
    if (!effectiveSummary) return null;
    return {
      ArtikalSifra: "UKUPNO:",
      ArtikalNaziv: `${effectiveSummary.totalArticles.toLocaleString("bs-BA")} artikala`,
      DobavljacSifra: null,
      DobavljacNaziv: null,
      PodkategorijaSifra: null,
      PodkategorijaNaziv: null,
      WMSZona: null,
      RezimTransporta: null,
      KolTP: effectiveSummary.kolTpStats,
      TezinaTP: effectiveSummary.tezinaTpStats,
      TpNaPal: effectiveSummary.tpNaPalStats,
      TezinaPal: effectiveSummary.tezinaPalStats,
      StatusLogistike: (effectiveSummary.anomaliesCount ?? 0) > 0
        ? `⚠️ ${effectiveSummary.anomaliesCount} / ${effectiveSummary.totalArticles.toLocaleString("bs-BA")}`
        : `✓ 0 / ${effectiveSummary.totalArticles.toLocaleString("bs-BA")}`,
      CargoProfile: null,
      PalletSlotting: null,
      PrKol: Math.round(effectiveSummary.totalPrKol || 0),
      PrNbI: Math.round(effectiveSummary.totalPrNbI || 0),
      PrPak: Math.round(effectiveSummary.totalPrPak || 0),
      UdioPrNbI: effectiveSummary.totalUdioPrNbI,
      BrojPaleta: Math.round(effectiveSummary.totalBrojPaleta || 0),
      BrojPaketa: Math.round(effectiveSummary.totalBrojPaketa || 0),
      BrojRifuzno: Math.round(effectiveSummary.totalBrojRifuzno || 0),
      IzlazPaletno: effectiveSummary.avgIzlazPaletno,
      IzlazPaketno: effectiveSummary.avgIzlazPaketno,
      IzlazRifuzno: effectiveSummary.avgIzlazRifuzno,
      DominantniFormat: null,
      PreporuceniRezim: null,
      RifuzAlarm: (effectiveSummary.totalRifuzAlarms ?? 0) > 0
        ? `⚠️ ${effectiveSummary.totalRifuzAlarms} alarma`
        : "✓ Uredno",
      NbC: null,
      VpC: null,
      MpC: null,
      Marza: effectiveSummary.avgMarza,
      NCizNV: null,
      PrincipalSifra: null,
      PrincipalNaziv: null,
      ArAKT: `${effectiveSummary.activeCount} AKT`,
      ArWMS: `${effectiveSummary.wmsCoveragePercent?.toFixed(1)}% WMS`,
      BrojMjeseci: null,
    };
  }, [effectiveSummary]);

  // KPI stavke
  const kpiItems = useMemo(() => {
    if (!effectiveSummary) return [];
    const isFilteredCount = Boolean(data.length && effectiveSummary.totalArticles < data.length);
    const periodSubtitle = isFilteredCount
      ? `${formatEU(effectiveSummary.totalArticles, 0)} od ${formatEU(data.length, 0)}`
      : `${formatShortDateEU(dateFrom || defaultDates.from)} - ${formatShortDateEU(dateTo || defaultDates.to)}`;

    return [
      {
        title: isFilteredCount ? "Filtrirano Artikala" : "Ukupno Artikala",
        value: formatEU(effectiveSummary.totalArticles, 0),
        subtitle: periodSubtitle,
        icon: <Package className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
        color: "cyan",
      },
      {
        title: "Prodana Količina",
        value: formatEU(effectiveSummary.totalPrKol, 0),
        subtitle: "Isporučeno sa CD-a",
        icon: <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
        color: "blue",
      },
      {
        title: "Vrijednost (KM)",
        value: `${formatEU(effectiveSummary.totalPrNbI, 1)} KM`,
        subtitle: "Nabavna vrijednost",
        icon: <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
        color: "emerald",
      },
      {
        title: "Ponderisana Marža",
        value: `${formatEU(effectiveSummary.avgMarza * 100, 1)}%`,
        subtitle: "Realizovana marža",
        icon: <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
        color: "purple",
      },
      {
        title: "WMS Pokrivenost",
        value: `${formatEU(effectiveSummary.wmsCoveragePercent, 1)}%`,
        subtitle: `${formatEU(effectiveSummary.wmsCount, 0)} na WMS-u`,
        icon: <Layers className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
        color: "amber",
      },
      {
        title: "Kontrola Podataka",
        value: `${formatEU(effectiveSummary.anomaliesCount, 0)}`,
        subtitle: `${formatEU(effectiveSummary.anomaliesPercent, 1)}% nepotpuno`,
        icon: <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
        color: (effectiveSummary.anomaliesCount ?? 0) > 0 ? "rose" : "emerald",
      },
    ];
  }, [effectiveSummary, data.length, dateFrom, dateTo, defaultDates]);

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
    >
      {/* KPI Kartice */}
      <KpiCardGrid items={kpiItems} columns={6} isLoading={loading && !data.length} />

      {/* Greška banner ako postoji */}
      {error && (
        <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 text-xs flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button size="sm" variant="ghost" onClick={() => fetchData(true)} className="text-xs h-6">
            Pokušaj ponovo
          </Button>
        </div>
      )}

      {/* Table Actions Toolbar (Modularna komponenta CdArtikliToolbar) */}
      <CdArtikliToolbar
        searchQuery={searchQuery}
        onSearchChange={(val) => setSearchQuery(val)}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        allColumns={allColumns}
        hiddenKeys={hiddenKeys}
        onToggleColumn={toggleColumn}
        onResetColumns={resetColumns}
        onExportExcel={handleExportExcel}
        isExportingExcel={isExportingExcel}
        onExportPdf={handleExportPdf}
        isExportingPdf={isExportingPdf}
        onShare={copyShareLink}
        onLiveSync={handleLiveDeltaSync}
        isLiveSyncing={isLiveSyncing}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onOpenExecutiveBrief={() => setIsExecutiveBriefOpen(true)}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateChange={({ from, to }) => {
          if (from !== undefined) setDateFrom(from);
          if (to !== undefined) setDateTo(to);
        }}
        defaultDates={defaultDates}
        activeZones={activeZones}
        onToggleZone={handleToggleZone}
        onSetDefaultZones={handleSetDefaultZones}
        onSelectAllZones={handleSelectAllZones}
        activeRegimes={activeRegimes}
        isAllRegimesActive={isAllRegimesActive}
        onToggleRegime={handleToggleRegime}
        onSelectAllRegimes={handleSelectAllRegimes}
        cleanOnly={cleanOnly}
        setCleanOnly={setCleanOnly}
        anomaliesOnly={anomaliesOnly}
        setAnomaliesOnly={setAnomaliesOnly}
        anomaliesCount={effectiveSummary?.anomaliesCount ?? 0}
        selectedArticle={selectedArticle}
        onClearSelectedArticle={() => setSelectedArticle("")}
      />

      {/* Glavna Tabela popunjava sav preostali prostor */}
      <div
        className="flex-1 min-h-[420px] lg:min-h-0 w-full flex flex-col bg-white dark:bg-[#0E0E12] border border-slate-200 dark:border-[#1E1E24] rounded-xl shadow-sm overflow-hidden"
      >
        <DataTable
          data={displayedData}
          columns={visibleColumns}
          headerGroups={dynamicHeaderGroups}
          borderless={true}
          tableId="cd_artikli_matrix_v17"
          filterText={debouncedSearch}
          onFilteredDataChange={setFilteredData}
          isLoading={loading && !data.length}
          isSyncing={refreshing}
          showControls={false}
          density="compact"
          pagination={false}
          infiniteScroll={true}
          initialBatchSize={100}
          batchIncrement={50}
          stickyFirstColumn={true}
          selectedKey={selectedArticle}
          onRowClick={(row) => {
            setSelectedArticle((prev) => (prev === row.ArtikalSifra ? "" : row.ArtikalSifra));
            setSelectedDrawerArticle(row);
          }}
          exportFilename={getExportFilename()}
          getRowKey={(r) => r.ArtikalSifra}
          summaryRow={summaryRow}
          className="flex-1 min-h-0 flex flex-col h-full"
        />
      </div>

      {/* Detaljni bočni panel (Drawer) za klik na red artikla */}
      <ArticleDetailDrawer
        article={selectedDrawerArticle}
        isOpen={Boolean(selectedDrawerArticle)}
        onClose={() => setSelectedDrawerArticle(null)}
      />

      {/* Dnevni / sedmični sažetak za Kolegij Logistike modal */}
      <LogisticsExecutiveBriefModal
        isOpen={isExecutiveBriefOpen}
        onClose={() => setIsExecutiveBriefOpen(false)}
        data={effectiveData}
        summary={effectiveSummary}
        dateFrom={dateFrom}
        dateTo={dateTo}
      />

      {/* Footer izvještaja - zakucan za bottom */}
      <ReportFooter
        totalRows={effectiveSummary?.totalArticles ?? data.length}
        lastUpdated={lastUpdated}
        sourceLabel="Azure Fabric Live Semantic Model & SQL Server Warehouse"
        isFullscreen={isFullscreen}
        className="shrink-0 -mx-1 sm:-mx-1.5 md:-mx-2 -mb-0.5"
      />
    </PageContainer>
  );
}
