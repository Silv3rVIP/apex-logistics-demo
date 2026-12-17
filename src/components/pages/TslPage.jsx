"use client";

import React, { useState, useEffect, useCallback, useMemo, useTransition } from "react";
import {
  Truck,
  Users,
  Fuel,
  DollarSign,
  Gauge,
  Clock,
  Layers,
  ArrowUpDown,
  Search,
  RotateCcw,
  CheckCircle2,
  Calendar,
  Building2,
  AlertTriangle,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TableActions, QueryAlertBanner, PageContainer, DateRangeFilterGroup } from "@/components/shared";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { KpiCardGrid } from "@/components/shared/KpiCardGrid";
import { DataTable } from "@/components/table";
import { useShareableState } from "@/lib/use-shareable-state";
import { TslCapacityGauge } from "./tsl/TslCapacityGauge";
import { TslTimelineBottlenecks } from "./tsl/TslTimelineBottlenecks";
import { TslToolbar } from "./tsl/TslToolbar";
import { exportTslToExcel } from "@/lib/tsl-export";
import { clientDataCache } from "@/lib/client-data-cache";
import { idbCache } from "@/lib/indexed-db-cache";
import { useColumnSettings } from "@/lib/use-column-settings";
import { unpackTslPayload } from "@/lib/tabular-pack";

export function TslPage() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();

  // URL state synchronization
  const [activeTab, setActiveTab] = useState(() => getParam("tab", "dashboard"));
  const [dateFrom, setDateFrom] = useState(() => getParam("from", "2026-01-01"));
  const [dateTo, setDateTo] = useState(() => getParam("to", "2026-10-31"));
  const [carrierFilter, setCarrierFilter] = useState(() => getParam("carrier", "all"));
  const [searchQuery, setSearchQuery] = useState(() => getParam("q", ""));
  const [debouncedSearch, setDebouncedSearch] = useState(() => getParam("q", ""));

  // Primarni ključ za L1 (RAM) i L2 (IndexedDB) keširanje (identično CD-Artikli)
  const primaryCacheKey = useMemo(() => {
    return `tsl_matrix_v2_${dateFrom || "2026-01-01"}_${dateTo || "2026-10-31"}_${carrierFilter || "all"}_${debouncedSearch || ""}`;
  }, [dateFrom, dateTo, carrierFilter, debouncedSearch]);

  const initialCached = clientDataCache.get(primaryCacheKey);
  const [selectedDriver, setSelectedDriver] = useState(() => getParam("driver", ""));
  const [selectedVehicle, setSelectedVehicle] = useState(() => getParam("veh", ""));

  // Sorting state for tables
  const [driverSort, setDriverSort] = useState({ key: "totalP", dir: "desc" });
  const [vehicleSort, setVehicleSort] = useState({ key: "predeniKm", dir: "desc" });
  const [deliverySort, setDeliverySort] = useState({ key: "datumTl", dir: "desc" });

  // Fullscreen state (univerzalni hook useFullscreenMode)
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();

  // Deliveries pagination / row limit

  const [expandedTlIds, setExpandedTlIds] = useState(() => new Set());

  const toggleExpandTl = (brojTl) => {
    setExpandedTlIds((prev) => {
      const next = new Set(prev);
      if (next.has(brojTl)) next.delete(brojTl);
      else next.add(brojTl);
      return next;
    });
  };

  // API data & loading states
  const [isLoading, setIsLoading] = useState(() => !initialCached);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [queryError, setQueryError] = useState(null);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  const [summaryData, setSummaryData] = useState({
    ukupnoTovarnih: 0,
    ukupnoIsporuka: 0,
    isporucenoPaleta: 0,
    predeniKm: 0,
    aktivnaVozila: 0,
    aktivniVozaci: 0,
    aktivniPrevoznici: 0,
    utrosenoGoriva: 0,
    troskoviPrevoza: 0,
    troskoviVozaca: 0,
    raspoloziviKapacitet: 0,
    loadCapacityPercent: 0,
    avgCekanjeMin: 0,
    avgUtovarMin: 0,
    avgDostavaMin: 0,
  });
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [gpsVehicles, setGpsVehicles] = useState([]);

  // Live GPS Flota sa Optimus portala
  useEffect(() => {
    let isMounted = true;
    async function loadGps() {
      try {
        const res = await fetch("/api/tracking/vehicles");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && Array.isArray(data.vehicles)) {
            setGpsVehicles(data.vehicles);
          }
        }
      } catch (e) {
        console.warn("TSL GPS load warning:", e);
      }
    }
    loadGps();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      loadGps();
    }, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const gpsLookup = useMemo(() => {
    const map = new Map();
    (gpsVehicles || []).forEach((v) => {
      if (v.registration) {
        const cleanReg = v.registration.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
        map.set(cleanReg, v);
      }
    });
    return map;
  }, [gpsVehicles]);

  // Search debounce effect
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Sync to URL
  useEffect(() => {
    syncToUrl({
      tab: activeTab !== "dashboard" ? activeTab : null,
      from: dateFrom !== "2026-01-01" ? dateFrom : null,
      to: dateTo !== "2026-10-31" ? dateTo : null,
      carrier: carrierFilter !== "all" ? carrierFilter : null,
      q: debouncedSearch || null,
      driver: selectedDriver || null,
      veh: selectedVehicle || null,
    });
  }, [activeTab, dateFrom, dateTo, carrierFilter, debouncedSearch, selectedDriver, selectedVehicle, syncToUrl]);

  // Fetch TSL data sa L1 (RAM) i L2 (IndexedDB) kešom i SWR pozadinskim osvježavanjem
  const loadData = useCallback(async (bypassCache = false) => {
    if (!clientDataCache.has(primaryCacheKey)) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setQueryError(null);
    try {
      const params = new URLSearchParams({
        from: dateFrom || "2026-01-01",
        to: dateTo || "2026-10-31",
        carrier: carrierFilter,
        search: debouncedSearch,
        limit: "all",
        format: "tabular",
      });
      if (bypassCache) params.set("bypassCache", "true");

      const res = await fetch(`/api/matrix/tsl?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`Server greška: ${res.status} ${res.statusText}`);
      }

      const rawJson = await res.json();
      if (rawJson.error) {
        throw new Error(rawJson.details || rawJson.error);
      }
      const json = unpackTslPayload(rawJson);

      setSummaryData(json.summary || {});
      setDrivers(json.drivers || []);
      setVehicles(json.vehicles || []);
      setDeliveries(json.deliveries || []);
      setTimeline(json.timeline || []);

      // Keširanje u RAM (L1) i IndexedDB (L2)
      clientDataCache.set(primaryCacheKey, json);
      idbCache.set(primaryCacheKey, json, 24 * 3600 * 1000).catch(() => {});
    } catch (err) {
      console.error("[TSL Page] Dohvat podataka neuspješan:", err);
      setQueryError(err.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [dateFrom, dateTo, carrierFilter, debouncedSearch, primaryCacheKey]);

  // Provjera L1 (RAM) i L2 (IndexedDB) keša pri promjeni filtera (0 ms instantni prikaz)
  useEffect(() => {
    let isCancelled = false;

    // 1. L1 RAM keš provjera (trenutan 0ms prikaz)
    const inRam = clientDataCache.get(primaryCacheKey);
    if (inRam && inRam.deliveries?.length) {
      setSummaryData(inRam.summary || {});
      setDrivers(inRam.drivers || []);
      setVehicles(inRam.vehicles || []);
      setDeliveries(inRam.deliveries || []);
      setTimeline(inRam.timeline || []);
      setIsLoading(false);
      // Pozadinsko tiho osvježavanje (SWR)
      loadData(false);
      return;
    }

    // 2. L2 IndexedDB disk keš provjera
    async function loadFromDisk() {
      try {
        const inIdb = await idbCache.get(primaryCacheKey);
        if (inIdb && inIdb.deliveries?.length && !isCancelled) {
          setSummaryData(inIdb.summary || {});
          setDrivers(inIdb.drivers || []);
          setVehicles(inIdb.vehicles || []);
          setDeliveries(inIdb.deliveries || []);
          setTimeline(inIdb.timeline || []);
          setIsLoading(false);
          clientDataCache.set(primaryCacheKey, inIdb);
          // Pozadinsko tiho osvježavanje (SWR)
          loadData(false);
          return;
        }
      } catch (e) {
        console.warn("TSL IndexedDB load error:", e);
      }
      loadData(false);
    }

    loadFromDisk();

    return () => {
      isCancelled = true;
    };
  }, [primaryCacheKey, loadData]);

  // Preset handlers
  const handlePreset = (preset) => {
    if (preset === "2026") {
      setDateFrom("2026-01-01");
      setDateTo("2026-10-31");
    } else if (preset === "2025") {
      setDateFrom("2025-01-01");
      setDateTo("2025-12-31");
    } else if (preset === "2024") {
      setDateFrom("2024-01-01");
      setDateTo("2024-12-31");
    } else if (preset === "2023") {
      setDateFrom("2023-01-01");
      setDateTo("2023-12-31");
    } else if (preset === "2022") {
      setDateFrom("2022-01-01");
      setDateTo("2022-12-31");
    } else if (preset === "2021") {
      setDateFrom("2021-09-01");
      setDateTo("2021-12-31");
    } else if (preset === "30d") {
      const now = new Date();
      const past = new Date();
      past.setDate(now.getDate() - 30);
      setDateFrom(past.toISOString().split("T")[0]);
      setDateTo(now.toISOString().split("T")[0]);
    } else if (preset === "all") {
      setDateFrom("2021-09-01");
      setDateTo("2026-12-31");
    }
  };

  const handleResetFilters = () => {
    setDateFrom("2026-01-01");
    setDateTo("2026-10-31");
    setCarrierFilter("all");
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedDriver("");
    setSelectedVehicle("");
  };

  const hasActiveFilters = Boolean(
    dateFrom !== "2026-01-01" ||
    dateTo !== "2026-10-31" ||
    carrierFilter !== "all" ||
    debouncedSearch ||
    selectedDriver ||
    selectedVehicle
  );

  // Sorting handlers
  const handleSort = (type, key) => {
    if (type === "driver") {
      setDriverSort((prev) => ({
        key,
        dir: prev.key === key && prev.dir === "desc" ? "asc" : "desc",
      }));
    } else if (type === "vehicle") {
      setVehicleSort((prev) => ({
        key,
        dir: prev.key === key && prev.dir === "desc" ? "asc" : "desc",
      }));
    } else if (type === "delivery") {
      setDeliverySort((prev) => ({
        key,
        dir: prev.key === key && prev.dir === "desc" ? "asc" : "desc",
      }));
    }
  };

  // Filtered & sorted Drivers
  const processedDrivers = useMemo(() => {
    let list = [...drivers];
    if (selectedDriver) {
      list = list.filter((d) => d.imeVozaca.toLowerCase().includes(selectedDriver.toLowerCase()));
    }
    const { key, dir } = driverSort;
    return list.sort((a, b) => {
      let va = a[key] ?? "";
      let vb = b[key] ?? "";
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return dir === "asc" ? -1 : 1;
      if (va > vb) return dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [drivers, selectedDriver, driverSort]);

  // Filtered & sorted Vehicles
  const processedVehicles = useMemo(() => {
    let list = [...vehicles];
    if (selectedVehicle) {
      list = list.filter((v) => v.vozilo.toLowerCase().includes(selectedVehicle.toLowerCase()));
    }
    const { key, dir } = vehicleSort;
    return list.sort((a, b) => {
      let va = a[key] ?? "";
      let vb = b[key] ?? "";
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return dir === "asc" ? -1 : 1;
      if (va > vb) return dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [vehicles, selectedVehicle, vehicleSort]);

  // Filtered & sorted Deliveries
  const processedDeliveries = useMemo(() => {
    let list = [...deliveries];
    if (selectedDriver) {
      list = list.filter((d) => (d.vozac || "").toLowerCase().includes(selectedDriver.toLowerCase()));
    }
    if (selectedVehicle) {
      list = list.filter((d) => (d.voziloPrikolica || "").toLowerCase().includes(selectedVehicle.toLowerCase()));
    }
    const { key, dir } = deliverySort;
    return list.sort((a, b) => {
      let va = a[key] ?? "";
      let vb = b[key] ?? "";
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return dir === "asc" ? -1 : 1;
      if (va > vb) return dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [deliveries, selectedDriver, selectedVehicle, deliverySort]);

  // Handle Excel Export
  const handleExportExcel = async () => {
    try {
      setIsExportingExcel(true);
      await exportTslToExcel({
        summary: summaryData,
        drivers: processedDrivers,
        vehicles: processedVehicles,
        deliveries: processedDeliveries,
        dateFrom,
        dateTo,
      });
    } catch (err) {
      console.error("Export TSL to Excel failed:", err);
      alert("Došlo je do greške prilikom izvoza u Excel.");
    } finally {
      setIsExportingExcel(false);
    }
  };

  // Helper formatting numbers
  const fmt = (num) => (num !== null && num !== undefined ? Number(num).toLocaleString("de-DE") : "-");

  // Kolone za Tabelu Realizacije Tovarnih Naloga (DataTable sa load-more-on-scroll)
  const deliveryColumns = useMemo(
    () => [
      {
        id: "brojTl",
        key: "brojTl",
        accessor: "brojTl",
        header: "Broj TL (Tura)",
        label: "Broj TL (Tura)",
        align: "left",
        sortable: true,
        width: 115,
        minWidth: 100,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono font-bold text-slate-900 dark:text-slate-100 select-all">
            {row.tlFormatted || row.brojTl}
          </span>
        ),
      },
      {
        id: "datumTl",
        key: "datumTl",
        accessor: "datumTl",
        header: "Datum TL",
        label: "Datum TL",
        align: "left",
        sortable: true,
        width: 95,
        minWidth: 85,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono">
            {row.datumTl?.split(" ")[0]}
          </span>
        ),
      },
      {
        id: "statusIsporuke",
        key: "statusIsporuke",
        accessor: "statusIsporuke",
        header: "Status Ture",
        label: "Status Ture",
        align: "center",
        sortable: true,
        width: 110,
        minWidth: 95,
        render: (row) => {
          const statusClass =
            row.statusIsporuke?.includes("Završ") || row.statusIsporuke?.includes("OK")
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
              : row.statusIsporuke?.includes("U toku") || row.statusIsporuke?.includes("tranzit")
              ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800"
              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700";
          return (
            <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border whitespace-nowrap ${statusClass}`}>
              {row.statusIsporuke}
            </span>
          );
        },
      },
      {
        id: "vozac",
        key: "vozac",
        accessor: "vozac",
        header: "Vozač",
        label: "Vozač",
        align: "left",
        sortable: true,
        width: 140,
        minWidth: 110,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 truncate block max-w-[140px]" title={row.vozac}>
            {row.vozac}
          </span>
        ),
      },
      {
        id: "prevoznik",
        key: "prevoznik",
        accessor: "prevoznik",
        header: "Prevoznik",
        label: "Prevoznik",
        align: "left",
        sortable: true,
        width: 130,
        minWidth: 100,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-400 truncate block max-w-[130px]" title={row.prevoznik}>
            {row.prevoznik}
          </span>
        ),
      },
      {
        id: "voziloPrikolica",
        key: "voziloPrikolica",
        accessor: "voziloPrikolica",
        header: "Vozilo / Prikolica",
        label: "Vozilo / Prikolica",
        align: "left",
        sortable: true,
        width: 130,
        minWidth: 105,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono text-slate-700 dark:text-slate-300 truncate block max-w-[130px]" title={row.regVozila || row.voziloPrikolica}>
            {row.regVozila || row.voziloPrikolica}
          </span>
        ),
      },
      {
        id: "brojPl",
        key: "brojPl",
        accessor: "brojPl",
        header: "Sadržaj (PL)",
        label: "Sadržaj (PL)",
        align: "center",
        sortable: true,
        width: 90,
        minWidth: 80,
        render: (row) => (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800 whitespace-nowrap">
            <Layers className="w-2.5 h-2.5" />
            {row.brojPl || row.stavkePL?.length || 1} PL
          </span>
        ),
      },
      {
        id: "brojMpj",
        key: "brojMpj",
        accessor: "brojMpj",
        header: "Odredišta (MPJ)",
        label: "Odredišta (MPJ)",
        align: "center",
        sortable: true,
        width: 95,
        minWidth: 85,
        render: (row) => (
          <span className="text-[9.5px] font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
            {row.brojMpj > 0 ? `${row.brojMpj} MPJ` : "1 MPJ"}
          </span>
        ),
      },
      {
        id: "totalP",
        key: "totalP",
        accessor: "totalP",
        header: "Ukupno Paleta",
        label: "Ukupno Paleta",
        align: "right",
        sortable: true,
        width: 100,
        minWidth: 90,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300">
            {fmt(row.totalP)}
          </span>
        ),
      },
      {
        id: "loadCapacityPercent",
        key: "loadCapacityPercent",
        accessor: "loadCapacityPercent",
        header: "Popunjenost",
        label: "Popunjenost",
        align: "center",
        sortable: true,
        width: 90,
        minWidth: 80,
        render: (row) => (
          <span
            className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full ${
              row.loadCapacityPercent >= 80
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                : row.loadCapacityPercent >= 65
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                : "bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300"
            }`}
          >
            {row.loadCapacityPercent}%
          </span>
        ),
      },
      {
        id: "predeniKm",
        key: "predeniKm",
        accessor: "predeniKm",
        header: "km",
        label: "km",
        align: "right",
        sortable: true,
        width: 75,
        minWidth: 65,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono text-slate-700 dark:text-slate-300">
            {row.predeniKm !== null && row.predeniKm !== undefined ? fmt(row.predeniKm) : "-"}
          </span>
        ),
      },
      {
        id: "cekanjeMin",
        key: "cekanjeMin",
        accessor: "cekanjeMin",
        header: "Čekanje",
        label: "Čekanje",
        align: "right",
        sortable: true,
        width: 75,
        minWidth: 65,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono text-amber-600 dark:text-amber-400">
            {row.cekanjeMin !== null && row.cekanjeMin !== undefined ? `${row.cekanjeMin}m` : "-"}
          </span>
        ),
      },
      {
        id: "utovarMin",
        key: "utovarMin",
        accessor: "utovarMin",
        header: "Utovar",
        label: "Utovar",
        align: "right",
        sortable: true,
        width: 75,
        minWidth: 65,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono text-blue-600 dark:text-blue-400">
            {row.utovarMin !== null && row.utovarMin !== undefined ? `${row.utovarMin}m` : "-"}
          </span>
        ),
      },
      {
        id: "dostavaMin",
        key: "dostavaMin",
        accessor: "dostavaMin",
        header: "Dostava",
        label: "Dostava",
        align: "right",
        sortable: true,
        width: 75,
        minWidth: 65,
        render: (row) => (
          <span className="text-[9.5px] sm:text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
            {row.dostavaMin !== null && row.dostavaMin !== undefined ? `${row.dostavaMin}m` : "-"}
          </span>
        ),
      },
    ],
    []
  );

  // Prošireni prikaz reda za TL: detalji i FILO raspored prijemnih listova (PL)
  const renderDeliveriesExpandedRow = useCallback((rowOrContext) => {
    const del = rowOrContext?.row || rowOrContext;
    if (!del) return null;

    // Zaštitna deduplikacija stavki po Broj PL (sprječava duple redove ako Live/Arch snapshot ima preklapanje)
    const seenPl = new Set();
    const dedupStavke = (del.stavkePL || []).filter((pl) => {
      const key =
        pl.brojPl !== null && pl.brojPl !== undefined
          ? String(pl.brojPl)
          : `${pl.temeljnicaPl}_${pl.mpj}_${pl.vrijemeUtovara}`;
      if (seenPl.has(key)) return false;
      seenPl.add(key);
      return true;
    });
    // Prikaži kolonu Temeljnica samo kada se bar jedna vrijednost razlikuje od Broj PL
    const showTemeljnicaCol = dedupStavke.some(
      (pl) => pl.temeljnicaPl && String(pl.temeljnicaPl).trim() !== String(pl.brojPl ?? "").trim()
    );

    return (
      <div className="p-3 bg-slate-50/90 dark:bg-slate-900/90 border-y border-blue-200 dark:border-blue-900/50">
        <div className="bg-white dark:bg-slate-950 rounded-xl p-3 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                TL
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Tovarni List #{del.brojTl}</span>
                  <Badge variant="secondary" className="text-[10px] font-mono">
                    {dedupStavke.length || del.brojPl} Prijemnih Listova (PL)
                  </Badge>
                  <Badge variant="outline" className="text-[10px] font-mono font-bold text-blue-600">
                    {del.totalP} Paleta ukupno
                  </Badge>
                </h4>
                <p className="text-[10px] text-slate-500">
                  Polazak: VPJ {del.vpj || "LDC"} &bull; Istovari: {del.brojMpj || 1} MPJ prodavnica &bull; Vozač: {del.vozac}
                </p>
              </div>
            </div>

            <div className="text-right text-[10px] text-slate-500 font-mono">
              Status: <strong className="text-slate-800 dark:text-slate-200">{del.statusIsporuke}</strong>
            </div>
          </div>

          {dedupStavke.length === 0 ? (
            <div className="text-xs text-slate-400 py-3 text-center">
              Učitane su zbirne informacije tovarnog lista ({del.brojPl} PL).
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-blue-50/80 dark:bg-blue-950/40 rounded-lg border border-blue-200/70 dark:border-blue-800/60 text-[10.5px]">
                <div className="flex items-center gap-1.5 text-blue-900 dark:text-blue-200 font-medium">
                  <Truck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span><strong>FILO raspored utovara:</strong> Prvi utovareni = Zadnji istovareni (prikazano redoslijedom istovara iz prikolice)</span>
                </div>
                <Badge variant="secondary" className="text-[9.5px] font-mono">
                  {dedupStavke.length} stavki
                </Badge>
              </div>

              <div className="overflow-x-auto max-h-[300px] rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-[10px] border-collapse">
                  <thead className="bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 sticky top-0 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-1.5 px-2 text-center w-28 whitespace-nowrap">Redoslijed istovara</th>
                      <th className="py-1.5 px-2 text-left font-mono">Broj PL</th>
                      {showTemeljnicaCol && (
                        <th className="py-1.5 px-2 text-left font-mono">Temeljnica</th>
                      )}
                      <th className="py-1.5 px-2 text-left">Odredište (MPJ)</th>
                      <th className="py-1.5 px-2 text-left">Polazište</th>
                      <th className="py-1.5 px-2 text-center font-mono">Završetak utovara</th>
                      <th className="py-1.5 px-2 text-right font-bold text-blue-600">Palete</th>
                      <th className="py-1.5 px-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-950">
                    {dedupStavke.map((pl, plIdx) => {
                      const orderNum = plIdx + 1;
                      const isFirst = plIdx === 0;
                      const isLast = plIdx === dedupStavke.length - 1;
                      return (
                        <tr key={`pl_${del.brojTl}_${pl.brojPl}_${plIdx}`} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                          <td className="py-1 px-2 text-center whitespace-nowrap">
                            {isFirst ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shadow-sm">
                                🚪 #1 Prvi (vrata)
                              </span>
                            ) : isLast ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shadow-sm">
                                🚛 #{orderNum} Zadnji (čelo)
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                #{orderNum}
                              </span>
                            )}
                          </td>
                          <td className="py-1 px-2 font-mono font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                            PL {pl.brojPl}
                          </td>
                          {showTemeljnicaCol && (
                            <td className="py-1 px-2 font-mono text-slate-500 whitespace-nowrap">
                              {pl.temeljnicaPl || "-"}
                            </td>
                          )}
                          <td className="py-1 px-2 font-semibold text-slate-800 dark:text-slate-200">
                            <span>PJ {pl.mpjShort || (pl.mpj > 10000000 ? pl.mpj % 10000 : pl.mpj)}</span>
                            {pl.mpjNaziv && (
                              <span className="text-[9px] text-slate-500 font-normal ml-1">
                                ({pl.mpjNaziv}{pl.grad ? `, ${pl.grad}` : ""})
                              </span>
                            )}
                          </td>
                          <td className="py-1 px-2 font-mono text-slate-500 whitespace-nowrap">
                            VPJ {pl.vpj || del.vpj || "-"}
                          </td>
                          <td className="py-1 px-2 text-center font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {pl.vrijemeUtovara || pl.zavrsetakUtovara ? (
                              <span title={`Završetak utovara palete: ${pl.vrijemeUtovara || pl.zavrsetakUtovara}`}>
                                {String(pl.vrijemeUtovara || pl.zavrsetakUtovara).substring(11, 19) || pl.vrijemeUtovara || pl.zavrsetakUtovara}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="py-1 px-2 text-right font-mono font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {pl.totalP} p
                          </td>
                          <td className="py-1 px-2 text-center whitespace-nowrap">
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {pl.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }, []);

  // Upravljanje vidljivošću kolona za tabelu realizacije tovarnih naloga
  const {
    visibleColumns: visibleDeliveryColumns,
    hiddenKeys: hiddenDeliveryColumnKeys,
    toggleColumn: handleToggleDeliveryColumn,
    resetColumns: handleResetDeliveryColumns,
  } = useColumnSettings("tsl_deliveries_table", deliveryColumns);


  // KPI Items mapping for KpiCardGrid
  const kpiItems = useMemo(
    () => [
      {
        title: "Ukupno Tovarnih",
        value: fmt(summaryData.ukupnoTovarnih),
        icon: Truck,
        color: "blue",
        subtitle: `Realizovano ${fmt(summaryData.ukupnoIsporuka)} isporuka`,
      },
      {
        title: "Isporučeno Paleta",
        value: fmt(summaryData.isporucenoPaleta),
        icon: Layers,
        color: "emerald",
        subtitle: `Raspoloživo ${fmt(summaryData.raspoloziviKapacitet)} pal.`,
      },
      {
        title: "Pređeni Kilometri",
        value: fmt(summaryData.predeniKm),
        unit: "km",
        icon: Gauge,
        color: "purple",
        subtitle: `Prosjek po TL: ${summaryData.ukupnoTovarnih > 0 ? Math.round(summaryData.predeniKm / summaryData.ukupnoTovarnih) : 0} km`,
      },
      {
        title: "Korišteni Resursi",
        value: `${summaryData.aktivnaVozila} v. / ${summaryData.aktivniVozaci} vozača`,
        icon: Users,
        color: "indigo",
        subtitle: `${summaryData.aktivniPrevoznici} prevoznika`,
      },
      {
        title: "Utrošeno Goriva",
        value: fmt(summaryData.utrosenoGoriva),
        unit: "L",
        icon: Fuel,
        color: "amber",
        subtitle: `Prosj. potrošnja: 34.5 L / 100 km`,
      },
      {
        title: "Troškovi Prevoza",
        value: fmt(summaryData.troskoviPrevoza),
        unit: "KM",
        icon: DollarSign,
        color: "cyan",
        subtitle: `Gorivo + troškovi vozača`,
      },
      {
        title: "Troškovi Vozača",
        value: fmt(summaryData.troskoviVozaca),
        unit: "KM",
        icon: DollarSign,
        color: "rose",
        subtitle: `Isplate plata i dnevnica`,
      },
    ],
    [summaryData]
  );

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      scrollable={true}
      className="space-y-3"
    >
      {/* 1. Global Toolbar / Action Bar (Modularized) */}
      <TslToolbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        handleResetFilters={handleResetFilters}
        deliveryColumns={deliveryColumns}
        hiddenDeliveryColumnKeys={hiddenDeliveryColumnKeys}
        handleToggleDeliveryColumn={handleToggleDeliveryColumn}
        handleResetDeliveryColumns={handleResetDeliveryColumns}
        handleExportExcel={handleExportExcel}
        isExportingExcel={isExportingExcel}
        onShare={async () => {
          const ok = await copyShareLink();
          if (ok) alert("TSL link sa odabranim filterima uspješno je kopiran!");
        }}
        loadData={loadData}
        isRefreshing={isRefreshing}
        isLoading={isLoading}
        isFullscreen={isFullscreen}
        toggleFullscreen={toggleFullscreen}
        dateFrom={dateFrom}
        dateTo={dateTo}
        setDateFrom={setDateFrom}
        setDateTo={setDateTo}
        handlePreset={handlePreset}
        carrierFilter={carrierFilter}
        setCarrierFilter={setCarrierFilter}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        summaryData={summaryData}
      />

      {/* Query error alert */}
      {queryError && (
        <QueryAlertBanner
          error={queryError}
          onRetry={() => loadData(true)}
          className="mb-2"
        />
      )}

      {/* Active drilldown indicators */}
      {(selectedDriver || selectedVehicle) && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg text-xs">
          <span className="font-semibold text-blue-700 dark:text-blue-300">Aktivni filter:</span>
          {selectedDriver && (
            <Badge variant="secondary" className="gap-1 bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700">
              Vozač: {selectedDriver}
              <button onClick={() => setSelectedDriver("")} className="hover:text-red-500 font-bold ml-1">✕</button>
            </Badge>
          )}
          {selectedVehicle && (
            <Badge variant="secondary" className="gap-1 bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700">
              Vozilo: {selectedVehicle}
              <button onClick={() => setSelectedVehicle("")} className="hover:text-red-500 font-bold ml-1">✕</button>
            </Badge>
          )}
          <button
            onClick={() => { setSelectedDriver(""); setSelectedVehicle(""); }}
            className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline ml-auto"
          >
            Očisti odabir
          </button>
        </div>
      )}

      {/* 2. Responsive 7-8 KPI Cards Grid */}
      <KpiCardGrid
        items={kpiItems}
        columns={4}
        isLoading={isLoading}
        className="mb-3"
      />

      {/* 3. Main Views */}
      {activeTab === "dashboard" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
          {/* Left Area: Drivers & Vehicles Tables (8 cols) */}
          <div className="lg:col-span-8 space-y-3">
            {/* Table 1: Top Vozači i Prevoznici */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                    Učinak Vozača & Prevoznika ({processedDrivers.length})
                  </h3>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  Kliknite na red za filtriranje isporuka
                </span>
              </div>

              <div className="max-h-[380px] overflow-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 sticky top-0 z-10 text-[10px] font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th
                        onClick={() => handleSort("driver", "imeVozaca")}
                        className="py-1.5 px-2.5 text-left cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        <div className="flex items-center gap-1">
                          Vozač
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("driver", "prevoznik")}
                        className="py-1.5 px-2 text-left cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Prevoznik
                      </th>
                      <th
                        onClick={() => handleSort("driver", "brojTl")}
                        className="py-1.5 px-2 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Broj TL
                      </th>
                      <th
                        onClick={() => handleSort("driver", "ukupnoIsporuka")}
                        className="py-1.5 px-2 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Isporuke
                      </th>
                      <th
                        onClick={() => handleSort("driver", "totalP")}
                        className="py-1.5 px-2 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap text-blue-700 dark:text-blue-300 font-bold"
                      >
                        Palete
                      </th>
                      <th
                        onClick={() => handleSort("driver", "loadCapacityPercent")}
                        className="py-1.5 px-2 text-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap min-w-[110px]"
                      >
                        Popunjenost
                      </th>
                      <th
                        onClick={() => handleSort("driver", "predeniKm")}
                        className="py-1.5 px-2.5 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Pređeni km
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {processedDrivers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-xs text-slate-500">
                          Nema pronađenih podataka za zadate filtere.
                        </td>
                      </tr>
                    ) : (
                      processedDrivers.map((d, idx) => {
                        const isSelected = selectedDriver.toLowerCase() === d.imeVozaca.toLowerCase();
                        return (
                          <tr
                            key={`drv_${d.imeVozaca}_${idx}`}
                            onClick={() => setSelectedDriver(isSelected ? "" : d.imeVozaca)}
                            className={`cursor-pointer transition-colors hover:bg-blue-50/60 dark:hover:bg-blue-950/30 ${
                              isSelected ? "bg-blue-100/70 dark:bg-blue-900/40 font-semibold" : ""
                            }`}
                          >
                            <td className="py-1 px-2.5 text-[9.5px] sm:text-[10px] font-medium text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                              {d.imeVozaca}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-300 truncate max-w-[130px]">
                              {d.prevoznik}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-right font-mono text-slate-700 dark:text-slate-300">
                              {fmt(d.brojTl)}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-right font-mono text-slate-600 dark:text-slate-400">
                              {fmt(d.ukupnoIsporuka)}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-right font-mono font-bold text-blue-700 dark:text-blue-300">
                              {fmt(d.totalP)}
                            </td>
                            <td className="py-1 px-2 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <div className="w-14 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div
                                    style={{ width: `${Math.min(d.loadCapacityPercent, 100)}%` }}
                                    className={`h-full rounded-full ${
                                      d.loadCapacityPercent >= 80
                                        ? "bg-emerald-500"
                                        : d.loadCapacityPercent >= 65
                                        ? "bg-amber-500"
                                        : "bg-red-500"
                                    }`}
                                  />
                                </div>
                                <span className="text-[9px] font-mono font-semibold w-9 text-right text-slate-700 dark:text-slate-300">
                                  {d.loadCapacityPercent}%
                                </span>
                              </div>
                            </td>
                            <td className="py-1 px-2.5 text-[9.5px] sm:text-[10px] text-right font-mono text-slate-800 dark:text-slate-200">
                              {fmt(d.predeniKm)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2: Vozni park & Vozila */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
              <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                    Pregled Vozila & Popunjenosti ({processedVehicles.length})
                  </h3>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  Sortirano po pređenoj kilometraži
                </span>
              </div>

              <div className="max-h-[340px] overflow-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 sticky top-0 z-10 text-[10px] font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th
                        onClick={() => handleSort("vehicle", "vozilo")}
                        className="py-1.5 px-2.5 text-left cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        <div className="flex items-center gap-1">
                          Registarska oznaka
                          <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("vehicle", "tipVozila")}
                        className="py-1.5 px-2 text-left cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Tip Vozila
                      </th>
                      <th
                        onClick={() => handleSort("vehicle", "tovarniProstor")}
                        className="py-1.5 px-2 text-left cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Tovarni prostor
                      </th>
                      <th
                        onClick={() => handleSort("vehicle", "brojTl")}
                        className="py-1.5 px-2 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Broj TL
                      </th>
                      <th
                        onClick={() => handleSort("vehicle", "predeniKm")}
                        className="py-1.5 px-2 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap font-bold text-purple-700 dark:text-purple-300"
                      >
                        Pređeni km
                      </th>
                      <th
                        onClick={() => handleSort("vehicle", "totalP")}
                        className="py-1.5 px-2 text-right cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        Palete
                      </th>
                      <th
                        onClick={() => handleSort("vehicle", "loadCapacityPercent")}
                        className="py-1.5 px-2.5 text-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap min-w-[100px]"
                      >
                        Popunjenost
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {processedVehicles.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-xs text-slate-500">
                          Nema pronađenih vozila.
                        </td>
                      </tr>
                    ) : (
                      processedVehicles.map((v, idx) => {
                        const isSelected = selectedVehicle.toLowerCase() === v.vozilo.toLowerCase();
                        return (
                          <tr
                            key={`veh_${v.vozilo}_${idx}`}
                            onClick={() => setSelectedVehicle(isSelected ? "" : v.vozilo)}
                            className={`cursor-pointer transition-colors hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 ${
                              isSelected ? "bg-emerald-100/70 dark:bg-emerald-900/40 font-semibold" : ""
                            }`}
                          >
                            <td className="py-1 px-2.5 text-[9.5px] sm:text-[10px] font-mono font-bold text-slate-900 dark:text-slate-100">
                              {v.vozilo}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-300 truncate max-w-[120px]">
                              {v.tipVozila}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-300 truncate max-w-[120px]">
                              {v.tovarniProstor}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-right font-mono text-slate-700 dark:text-slate-300">
                              {fmt(v.brojTl)}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-right font-mono font-bold text-purple-700 dark:text-purple-300">
                              {fmt(v.predeniKm)}
                            </td>
                            <td className="py-1 px-2 text-[9.5px] sm:text-[10px] text-right font-mono text-slate-700 dark:text-slate-300">
                              {fmt(v.totalP)}
                            </td>
                            <td className="py-1 px-2.5 text-center">
                              <span
                                className={`text-[9.5px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                                  v.loadCapacityPercent >= 80
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                                    : v.loadCapacityPercent >= 65
                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                                    : "bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300"
                                }`}
                              >
                                {v.loadCapacityPercent}%
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Area: Capacity Gauge & Logistics Hub Summary (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            {/* Radial Capacity Gauge */}
            <TslCapacityGauge
              isporucenoPaleta={summaryData.isporucenoPaleta}
              raspoloziviKapacitet={summaryData.raspoloziviKapacitet}
              loadCapacityPercent={summaryData.loadCapacityPercent}
            />

            {/* Logistics Hubs Summary (LDC Tuzla vs LDC Sarajevo) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Distributivni Centri
                </h4>
                <Badge variant="outline" className="text-[10px] font-mono">
                  Realizacija
                </Badge>
              </div>

              <div className="space-y-2.5">
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      LDC Tuzla (Centrala)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400">
                      ~72% volumena
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                    Glavni logistički hub za sjevernu, centralnu i istočnu BiH. Koordinacija FTL šlepera i vlastite flote.
                  </p>
                </div>

                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      LDC Sarajevo (Zapadni Terminal)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ~28% volumena
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                    Regionalni distributivni centar za regiju Sarajevo, Hercegovinu i centralnu Bosnu. Cross-docking i gradska dostava.
                  </p>
                </div>
              </div>

              {/* Cycle Bottleneck Summary Mini Widget */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">Prosječno čekanje na rampi:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                    {Math.round(summaryData.avgCekanjeMin)} min
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">Prosječno trajanje utovara:</span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                    {Math.round(summaryData.avgUtovarMin)} min
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View 2: Table Report (Deliveries Detail - Grouped by TL with child PLs) */}
      {activeTab === "deliveries" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col">
          <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <div>
                <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                  Realizacija Tovarnih Naloga (TL Ture) ({processedDeliveries.length})
                </h3>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Jedan TL predstavlja 1 turu kamiona, a sadrži više prijemnih listova (PL) i odredišta (MPJ). Kliknite na red za pregled PL-ova. Učitavanje na scroll (poput CD-Artikli).
                </p>
              </div>
            </div>
          </div>

          <DataTable
            data={processedDeliveries}
            columns={visibleDeliveryColumns}
            tableId="tsl_deliveries_table"
            borderless={true}
            filterText={debouncedSearch}
            isLoading={isLoading && !deliveries.length}
            isSyncing={isRefreshing}
            showControls={false}
            density="compact"
            pagination={false}
            infiniteScroll={true}
            initialBatchSize={100}
            batchIncrement={50}
            tableHeight={620}
            stickyFirstColumn={true}
            getRowKey={(r) => String(r.brojTl)}
            renderExpandedRow={renderDeliveriesExpandedRow}
            expandedKeys={expandedTlIds}
            onExpandedChange={setExpandedTlIds}
            exportFilename="TSL_Tovarni_Nalozi"
            className="w-full flex-1 min-h-0"
          />
        </div>
      )}


      {/* View 3: Timeline & Bottlenecks */}
      {activeTab === "timeline" && (
        <TslTimelineBottlenecks
          timeline={timeline}
          summary={summaryData}
        />
      )}
    </PageContainer>
  );
}
