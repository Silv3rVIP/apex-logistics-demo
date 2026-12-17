"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Store,
  Building,
  RefreshCw,
  Warehouse,
  Truck,
  ExternalLink,
  PanelRightClose,
  PanelRightOpen,
  Search,
  X,
  FilterX,
  MapPin,
  FileSpreadsheet,
  Layers,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  ArrowUpDown,
  Check,
  CheckSquare,
  Square,
  Maximize2,
  Minimize2,
  FolderOpen,
  FolderClosed,
  Radio,
  Settings,
  AlertCircle,
  CheckCircle2,
  User,
  Crosshair,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { exportToExcel } from "@/lib/excel-export";
import { LOGISTICS_HUBS, REGION_COLORS } from "../BiHMapConstants";
import { DistributionPlanTab } from "@/components/admin/DistributionPlanTab";
import { PageContainer, WidgetErrorBoundary } from "@/components/shared";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import {
  AVAILABLE_COLUMNS,
  getDistanceKm,
  formatCompactDateTime,
  formatTimeOnly,
  getSingleRezim,
  getStopDeliveryStatus,
  computeVpjHierarchy,
} from "./mapa/mapaHelpers";
import { useFleetTracking } from "./mapa/useFleetTracking";
import { MapaFleetSidebar } from "./mapa/MapaFleetSidebar";

// Dynamically import Leaflet Map to prevent SSR errors
const BiHMap = dynamic(() => import("../BiHMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center gap-3 text-slate-400 min-h-[400px]">
      <RefreshCw className="w-7 h-7 text-cyan-500 animate-spin" />
      <span className="text-xs font-mono animate-pulse">Učitavanje interaktivne geografske karte BiH...</span>
    </div>
  ),
});

export function MapaPage() {
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const pageContainerRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [selectedType, setSelectedType] = useState("All"); // "All" | "MP" | "VP"
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [isTablePanelOpen, setIsTablePanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("mpj"); // "mpj" | "vpj" | "hubs" | "plan"
  const [planSearchQuery, setPlanSearchQuery] = useState("");
  const [isPanelExpanded, setIsPanelExpanded] = useState(false);
  const [sortAsc, setSortAsc] = useState(true); // Sort smallest to largest (1 -> N)

  // Live Fleet Vehicles & Optimus Session state (modularized custom hook)
  const fleet = useFleetTracking();
  const {
    vehicles,
    vehicleKpis,
    isVehiclesLive,
    isVehiclesLoading,
    selectedVehicleId,
    setSelectedVehicleId,
    trackedVehicle,
    setTrackedVehicle,
    expandedVehicleTours,
    setExpandedVehicleTours,
    vehicleSearchQuery,
    setVehicleSearchQuery,
    vehicleStatusFilter,
    setVehicleStatusFilter,
    showVehiclesOnMap,
    setShowVehiclesOnMap,
    isSessionModalOpen,
    setIsSessionModalOpen,
    sessionInputCookie,
    setSessionInputCookie,
    isSessionSubmitting,
    sessionStatusMsg,
    setSessionStatusMsg,
    loadVehicles,
    handleUpdateSession,
    filteredVehicles,
    groupedVehicles,
    expandedVehicleGroups,
    toggleVehicleGroup,
  } = fleet;

  // URL deep-linking za direktno otvaranje tab=plan ili filtriranje po mpj/search
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") || params.get("view");
      const searchParam = params.get("search") || params.get("mpj") || params.get("q");

      if (tabParam === "plan" || tabParam === "distribution_plan") {
        setActiveTab("plan");
        setIsTablePanelOpen(true);
      } else if (tabParam === "vozila" || tabParam === "vehicles" || tabParam === "fleet") {
        setActiveTab("vozila");
        setShowVehiclesOnMap(true);
        setIsTablePanelOpen(true);
      }
      if (searchParam) {
        setPlanSearchQuery(searchParam);
        setSearchQuery(searchParam);
        setSelectedStoreId(searchParam);
      }
    }
  }, []);

  // Globalni listener za otvaranje plana distribucije iz popup modala sa karte
  useEffect(() => {
    window.__openPlanForStore = (storeId) => {
      setSelectedStoreId(storeId);
      setPlanSearchQuery(String(storeId));
      setActiveTab("plan");
      setIsTablePanelOpen(true);
    };
    return () => {
      delete window.__openPlanForStore;
    };
  }, []);

  // On small mobile viewports, start with panel closed so the interactive map is immediately visible
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsTablePanelOpen(false);
    }
  }, []);

  // Re-calibrate map dimensions upon entering/exiting fullscreen
  useEffect(() => {
    [50, 150, 300, 600].forEach((delay) => {
      setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
      }, delay);
    });
  }, [isFullscreen]);

  // Invalidate map on panel open/close
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 200);
    return () => clearTimeout(timer);
  }, [isTablePanelOpen]);

  // Expandable region groups in hierarchical view
  const [expandedRegions, setExpandedRegions] = useState({
    "LDC Tuzla": true,
    "LDC Sarajevo": true,
    "DC Mostar": true,
    "DC Krajina": true,
    "Centrala / Interno": false,
    "Ostalo": false,
  });

  // Filter plana distribucije (Dan & Režim) sinkronizovan sa mapom
  const [planFilterState, setPlanFilterState] = useState(null);

  const handleClearPlanFilter = useCallback(() => {
    setPlanFilterState((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        selectedDay: "all",
        selectedRegime: "all",
        isPlanFilterActive: false,
      };
    });
  }, []);

  // Column visibility settings
  const [visibleColumns, setVisibleColumns] = useState(() => {
    const initial = {};
    AVAILABLE_COLUMNS.forEach((col) => {
      initial[col.key] = col.required || col.defaultOn || false;
    });
    return initial;
  });
  const [isColumnDropdownOpen, setIsColumnDropdownOpen] = useState(false);
  const columnDropdownRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isLiveOnline, setIsLiveOnline] = useState(false);
  const [queryError, setQueryError] = useState(null);

  const [stores, setStores] = useState([]);
  const tableContainerRef = useRef(null);
  const rowRefs = useRef(new Map());

  // Close column dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (columnDropdownRef.current && !columnDropdownRef.current.contains(event.target)) {
        setIsColumnDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const loadData = useCallback(async () => {
    setIsLoading(true);
    setQueryError(null);

    try {
      const res = await fetch("/api/kpi/mapa");
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}`);
      }

      const data = await res.json();
      if (data.success && data.stores) {
        setStores(data.stores);
        setIsLiveOnline(true);
      } else {
        throw new Error(data.error || "Greška pri učitavanju koordinata");
      }
    } catch (err) {
      console.error("Map data fetch error:", err);
      setQueryError(err.message || "Greška pri dohvatu geografskih podataka");
      setIsLiveOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Sync active tab with selectedType on the map
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "mpj") {
      setSelectedType("MP");
    } else if (tab === "vpj") {
      setSelectedType("VP");
    } else if (tab === "hubs") {
      setSelectedType("All");
    } else if (tab === "plan") {
      setIsTablePanelOpen(true);
    } else if (tab === "vozila") {
      setShowVehiclesOnMap(true);
      setIsTablePanelOpen(true);
      setSelectedType("All");
    } else {
      setSelectedType("All");
    }
  };

  // Toggle region expand/collapse
  const toggleRegion = (regionName) => {
    setExpandedRegions((prev) => ({
      ...prev,
      [regionName]: !prev[regionName],
    }));
  };

  // Expand or collapse all regions
  const setAllRegionsExpanded = (expand) => {
    setExpandedRegions((prev) => {
      const updated = {};
      Object.keys(prev).forEach((k) => {
        updated[k] = expand;
      });
      return updated;
    });
  };

  // Toggle individual column visibility
  const toggleColumn = (key) => {
    const colDef = AVAILABLE_COLUMNS.find((c) => c.key === key);
    if (colDef?.required) return;
    setVisibleColumns((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Auto-scroll selected row into view in the side table
  useEffect(() => {
    if (!selectedStoreId || !tableContainerRef.current) return;
    const rowEl = rowRefs.current.get(String(selectedStoreId));
    if (rowEl) {
      rowEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedStoreId]);

  // Total counts
  const mpjTotalCount = useMemo(() => {
    return stores.filter((s) => s.type !== "VP").length;
  }, [stores]);

  const vpjTotalCount = useMemo(() => {
    return stores.filter((s) => s.type === "VP").length;
  }, [stores]);

  const totalVpjCapacity = useMemo(() => {
    return LOGISTICS_HUBS.reduce((acc, h) => acc + h.vpjCount, 0);
  }, []);

  const regions = useMemo(() => {
    return ["All", "LDC Tuzla", "LDC Sarajevo", "DC Mostar", "DC Krajina"];
  }, []);

  // Filtered and Sorted stores
  const filteredStores = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return stores.filter((s) => {
      // Tab filter: if activeTab is mpj or vpj, filter strictly only when not searching.
      // If the user searches (e.g. "1004" or "voce"), search across all stores!
      if (!q) {
        if (activeTab === "mpj" && s.type === "VP") return false;
        if (activeTab === "vpj" && s.type !== "VP") return false;
      }

      // Dropdown filters
      const matchRegion =
        selectedRegion === "All" ||
        s.region === selectedRegion ||
        (selectedRegion === "DC Krajina" && (s.region === "DC Krajina" || s.region === "DC Dubica")) ||
        s.region?.includes(selectedRegion.replace("All", ""));
      const matchType = selectedType === "All" || s.type === selectedType || Boolean(q);

      const matchSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.fullName?.toLowerCase().includes(q) ||
        s.city?.toLowerCase().includes(q) ||
        s.address?.toLowerCase().includes(q) ||
        s.tipRobeVP?.toLowerCase().includes(q) ||
        String(s.id).includes(q) ||
        String(s.codeLong || "").includes(q);

      return matchRegion && matchType && matchSearch;
    }).sort((a, b) => {
      const numA = Number(a.id) || 0;
      const numB = Number(b.id) || 0;
      return sortAsc ? numA - numB : numB - numA;
    });
  }, [stores, activeTab, selectedRegion, selectedType, searchQuery, sortAsc]);

  // Group filtered stores by RegionLDC
  const groupedStores = useMemo(() => {
    const groups = {};
    const canonicalOrder = ["LDC Tuzla", "LDC Sarajevo", "DC Mostar", "DC Krajina", "Centrala / Interno", "Ostalo"];

    canonicalOrder.forEach((r) => {
      groups[r] = [];
    });

    filteredStores.forEach((store) => {
      let reg = store.region || "Ostalo";
      if (reg.includes("Tuzla")) reg = "LDC Tuzla";
      else if (reg.includes("Sarajevo")) reg = "LDC Sarajevo";
      else if (reg.includes("Mostar")) reg = "DC Mostar";
      else if (reg.includes("Krajina") || reg.includes("Dubica") || reg.includes("Krupa")) reg = "DC Krajina";
      else if (store.type === "VP" && (store.id >= 1500 && store.id <= 1800)) reg = "Centrala / Interno";

      if (!groups[reg]) {
        groups[reg] = [];
      }
      groups[reg].push(store);
    });

    // Remove empty groups unless search query is empty
    return Object.entries(groups).filter(([_, items]) => items.length > 0);
  }, [filteredStores]);

  const hasActiveFilters = Boolean(
    selectedRegion !== "All" || selectedType !== "All" || searchQuery.trim() !== ""
  );

  const handleResetFilters = () => {
    setSelectedRegion("All");
    setSelectedType(activeTab === "mpj" ? "MP" : (activeTab === "vpj" ? "VP" : "All"));
    setSearchQuery("");
  };

  const handleExport = () => {
    exportToExcel(
      filteredStores.map((s) => ({
        "Šifra PJ": s.id,
        "Duga Šifra": s.codeLong,
        "Naziv Objekta": s.name,
        "Skraćeni Naziv": s.shortName,
        "Grad": s.city,
        "Adresa": s.address,
        "Telefon": s.phone,
        "Datum Otvaranja": s.openingDate,
        "Regija LDC": s.region,
        "Tip Objekta": s.type,
        "Tip Robe (VP)": s.tipRobeVP || "",
        "Površina (m2)": s.surfaceM2,
        "Broj Kasa": s.checkouts,
        "Aktivan": s.isActive ? "DA" : "NE",
        "Latitude": s.lat,
        "Longitude": s.lng,
      })),
      `Apex_INFO_PJ_${activeTab.toUpperCase()}_Izvjestaj`,
      activeTab.toUpperCase()
    );
  };

  const handleSelectStore = useCallback((id) => {
    setSelectedStoreId(id);
    if (id && !isTablePanelOpen) setIsTablePanelOpen(true);
  }, [isTablePanelOpen]);

  const handleSelectVehicle = useCallback((id) => {
    setSelectedVehicleId(id);
    if (id) {
      setActiveTab("vozila");
      if (!isTablePanelOpen) setIsTablePanelOpen(true);
    } else {
      setTrackedVehicle(null);
    }
  }, [isTablePanelOpen]);

  const handleTrackVehicle = useCallback((id) => {
    if (!id) {
      setTrackedVehicle(null);
      return;
    }
    setSelectedVehicleId(id);
    setTrackedVehicle({ vehicleId: id, ts: Date.now() });
    setActiveTab("vozila");
    if (!isTablePanelOpen) setIsTablePanelOpen(true);
  }, [isTablePanelOpen]);

  const handleStopTracking = useCallback(() => {
    setTrackedVehicle(null);
  }, []);

  return (
    <PageContainer
      ref={pageContainerRef}
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="gap-1.5 select-none"
    >
      {/* 1. Ultra-Compact Top Control Strip (KPI pills + Filters + Column Selector + Actions) */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-2 py-1 rounded-xl bg-slate-100/90 dark:bg-[#121318] border border-slate-200/80 dark:border-[#222228] shadow-sm shrink-0">
        {/* Left: Quick Hierarchy KPI Chips */}
        <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto no-scrollbar max-w-full py-0.5">
          <button
            onClick={() => handleTabChange("hubs")}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold transition-colors shrink-0 ${
              activeTab === "hubs"
                ? "bg-cyan-600 text-white border-cyan-500 shadow-sm"
                : "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200/80 dark:border-cyan-800/50 text-cyan-800 dark:text-cyan-300 hover:bg-cyan-100 dark:hover:bg-cyan-900/50"
            }`}
            title="Prikaži 4 glavna logistička centra (2 LDC + 2 DC)"
          >
            <Warehouse className="w-3.5 h-3.5 text-cyan-500" />
            <span>4 Centra (LDC/DC)</span>
          </button>

          <button
            onClick={() => handleTabChange("vpj")}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold transition-colors shrink-0 ${
              activeTab === "vpj"
                ? "bg-purple-600 text-white border-purple-500 shadow-sm"
                : "bg-purple-50 dark:bg-purple-950/40 border-purple-200/80 dark:border-purple-800/50 text-purple-800 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50"
            }`}
            title="Prikaži sva VPJ skladišta (90 objekata)"
          >
            <Building className="w-3.5 h-3.5 text-purple-500" />
            <span>{vpjTotalCount} VPJ Skladišta</span>
          </button>

          <button
            onClick={() => handleTabChange("mpj")}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold transition-colors shrink-0 ${
              activeTab === "mpj"
                ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
            }`}
            title="Prikaži sve MPJ maloprodajne objekte (274 prodavnice)"
          >
            <Store className="w-3.5 h-3.5 text-emerald-500" />
            <span>{mpjTotalCount} MPJ Prodavnice</span>
          </button>

          <button
            onClick={() => handleTabChange("vozila")}
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-[11px] font-semibold transition-colors shrink-0 ${
              activeTab === "vozila"
                ? "bg-amber-600 text-white border-amber-500 shadow-sm font-bold"
                : "bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50"
            }`}
            title="Prikaži GPS flotu vozila uživo (Optimus telemetrija)"
          >
            <span className="relative flex h-2 w-2 mr-0.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${vehicleKpis.moving > 0 ? "bg-emerald-400" : "bg-amber-400"} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${vehicleKpis.moving > 0 ? "bg-emerald-500" : "bg-amber-500"}`}></span>
            </span>
            <span>Vozila ({vehicles.length})</span>
            {vehicleKpis.moving > 0 && (
              <span className="bg-emerald-500 text-white text-[9px] px-1 py-0.2 rounded-full font-bold">
                {vehicleKpis.moving} u pokretu
              </span>
            )}
          </button>

          <button
            onClick={() => handleTabChange("plan")}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold transition-colors shrink-0 ${
              activeTab === "plan"
                ? "bg-blue-600 text-white border-blue-500 shadow-sm font-bold"
                : "bg-blue-50 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/50 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50"
            }`}
            title="Prikaži Plan Distribucije i satnice isporuka (Sedmični Patern)"
          >
            <Truck className="w-3.5 h-3.5 text-blue-500" />
            <span>Plan Distribucije</span>
          </button>
        </div>

        {/* Middle / Right: Filter dropdowns, Search bar, and Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto flex-wrap sm:flex-nowrap">
          {/* Regija Filter */}
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="h-6 sm:h-6.5 px-2 text-[10.5px] sm:text-[11px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
            title="Filter po LDC/DC regiji"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === "All" ? "Sve Regije" : r}
              </option>
            ))}
          </select>

          {/* Search Input */}
          <div className="relative w-28 xs:w-36 sm:w-44 md:w-48 max-w-full">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
            <Input
              type="text"
              placeholder="Pretraži PJ, grad, tip..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-6 pl-6 pr-5 text-[10.5px] sm:text-[11px] bg-white dark:bg-[#181920] border-slate-200 dark:border-slate-800 rounded-lg placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                title="Poništi pretragu"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>

          {/* Sort Button (Smallest to Largest toggle) */}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSortAsc(!sortAsc)}
            className="h-6 px-1.5 text-[10.5px] font-mono border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] text-slate-700 dark:text-slate-300"
            title={sortAsc ? "Sortirano: Od najmanjeg do najvećeg (1→N)" : "Sortirano: Od najvećeg do najmanjeg (N→1)"}
          >
            <ArrowUpDown className="w-3 h-3 mr-1 text-cyan-500" />
            <span>{sortAsc ? "1→N" : "N→1"}</span>
          </Button>

          {/* Column Visibility Selector Dropdown ("Mogućnost paljenja više kolona") */}
          <div className="relative" ref={columnDropdownRef}>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsColumnDropdownOpen(!isColumnDropdownOpen)}
              className={`h-6 px-1.5 text-[10.5px] font-semibold border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] ${
                isColumnDropdownOpen ? "border-cyan-500 text-cyan-600 dark:text-cyan-400" : "text-slate-700 dark:text-slate-300"
              }`}
              title="Prilagodi prikaz kolona iz SQL tabele INFO_PJ"
            >
              <SlidersHorizontal className="w-3 h-3 mr-1 text-cyan-500" />
              <span>Kolone</span>
            </Button>

            {isColumnDropdownOpen && (
              <div className="absolute right-0 top-7 z-50 w-52 p-2 rounded-xl bg-white dark:bg-[#181920] border border-slate-200 dark:border-slate-800 shadow-xl text-left animate-fadeIn">
                <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-800 dark:text-white">
                  <span>Prikaz Kolona (SQL/Azure)</span>
                  <button
                    onClick={() => {
                      const allOn = {};
                      AVAILABLE_COLUMNS.forEach((c) => (allOn[c.key] = true));
                      setVisibleColumns(allOn);
                    }}
                    className="text-[9.5px] text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    Sve
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-1 pr-1 text-[11px]">
                  {AVAILABLE_COLUMNS.map((col) => {
                    const isChecked = visibleColumns[col.key];
                    return (
                      <label
                        key={col.key}
                        className={`flex items-center gap-2 px-1.5 py-1 rounded cursor-pointer transition-colors ${
                          col.required
                            ? "opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-900/50"
                            : "hover:bg-slate-100 dark:hover:bg-slate-800/80"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={col.required}
                          onChange={() => toggleColumn(col.key)}
                          className="rounded text-cyan-600 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-slate-700 dark:text-slate-200 font-medium">
                          {col.label}
                        </span>
                        {col.required && (
                          <span className="ml-auto text-[9px] text-slate-400 font-mono">fiksno</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleResetFilters}
              className="h-6 px-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50"
              title="Poništi sve filtere"
            >
              <FilterX className="w-3.5 h-3.5" />
            </Button>
          )}

          {/* Refresh Button */}
          <Button
            size="sm"
            variant="outline"
            onClick={loadData}
            disabled={isLoading}
            className="h-6 px-1.5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920]"
            title="Osvježi koordinate iz SQL baze"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-cyan-500" : ""}`} />
          </Button>

          {/* Export Excel Button */}
          <Button
            size="sm"
            variant="outline"
            onClick={handleExport}
            className="h-6 px-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 border-slate-200 dark:border-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 bg-white dark:bg-[#181920]"
            title="Eksportuj registar objekata u Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 mr-1" />
            <span className="hidden sm:inline font-mono text-[10px]">XLSX</span>
          </Button>

          {/* Fullscreen Workspace Toggle */}
          <Button
            size="sm"
            variant="outline"
            onClick={toggleFullscreen}
            className={`h-6 px-1.5 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] ${
              isFullscreen ? "border-cyan-500 text-cyan-500" : "text-slate-600 dark:text-slate-300"
            }`}
            title={isFullscreen ? "Izađi iz punog ekrana (ESC)" : "Puni ekran"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </Button>

          {/* Toggle Table Panel Button */}
          <Button
            size="sm"
            variant={isTablePanelOpen ? "default" : "outline"}
            onClick={() => setIsTablePanelOpen(!isTablePanelOpen)}
            className={`h-6 px-2 text-[11px] font-semibold rounded-lg transition-all ${
              isTablePanelOpen
                ? "bg-cyan-600 text-white hover:bg-cyan-500"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] text-slate-700 dark:text-slate-300"
            }`}
            title={isTablePanelOpen ? "Sakrij tabelu PJ" : "Prikaži tabelu PJ"}
          >
            {isTablePanelOpen ? (
              <PanelRightClose className="w-3.5 h-3.5 mr-1" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5 mr-1 text-cyan-500" />
            )}
            <span className="hidden md:inline">Registar</span>
            <span className="ml-1 px-1 rounded bg-black/20 text-[9px] font-mono">
              {filteredStores.length}
            </span>
          </Button>
        </div>
      </div>

      {/* 2. Main Work Area: Map + Expandable Side Table Container */}
      <div className="flex-1 min-h-0 flex gap-1.5 relative overflow-hidden">
        {/* Left: Leaflet Interactive Map (Dynamically fills available width & height) */}
        <div className="flex-1 h-full min-h-0 relative rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-sm">
          <WidgetErrorBoundary name="BiHMap" fallbackTitle="Greška pri prikazu interaktivne mape BiH">
            <BiHMap
              stores={stores}
              selectedStoreId={selectedStoreId}
              onSelectStore={handleSelectStore}
              selectedRegion={selectedRegion}
              selectedType={selectedType}
              planFilterState={planFilterState}
              onClearPlanFilter={handleClearPlanFilter}
              vehicles={vehicles}
              showVehicles={showVehiclesOnMap}
              onToggleShowVehicles={setShowVehiclesOnMap}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={handleSelectVehicle}
              trackedVehicle={trackedVehicle}
              onTrackVehicle={handleTrackVehicle}
              onStopTracking={handleStopTracking}
              isTablePanelOpen={isTablePanelOpen}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              className="w-full h-full min-h-0"
            />
          </WidgetErrorBoundary>

          {/* Floating trigger if table is collapsed */}
          {!isTablePanelOpen && (
            <button
              onClick={() => setIsTablePanelOpen(true)}
              className="absolute top-2.5 right-2.5 z-[1000] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/95 hover:bg-slate-800 text-white text-xs font-semibold shadow-xl border border-slate-700 hover:border-cyan-500/80 backdrop-blur-md transition-all cursor-pointer active:scale-95"
              title="Otvori registar svih PJ"
            >
              <PanelRightOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>Otvori Registar ({filteredStores.length})</span>
            </button>
          )}
        </div>


        {/* Right: Expandable Table Container containing all PJ from INFO_PJ & Plan Distribucije */}
        {isTablePanelOpen && (
          <aside className={`absolute inset-0 z-30 lg:static lg:inset-auto lg:z-auto h-full flex flex-col bg-white dark:bg-[#101116] border border-slate-200/90 dark:border-[#222228] rounded-xl shadow-2xl lg:shadow-sm overflow-hidden shrink-0 transition-all duration-300 animate-fadeIn ${
            isPanelExpanded
              ? "w-full lg:w-[860px] xl:w-[1040px]"
              : activeTab === "plan"
              ? "w-full lg:w-[620px] xl:w-[760px]"
              : "w-full lg:w-[480px] xl:w-[600px]"
          }`}>
            {/* Panel Header */}
            <div className="p-2 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#14151B] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${activeTab === "plan" ? "bg-blue-500" : activeTab === "vozila" ? "bg-amber-500" : "bg-cyan-500"}`} />
                <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                  {activeTab === "plan" ? "Plan Distribucije & Satnice" : activeTab === "vozila" ? "Optimus GPS Flota Uživo" : "INFO_PJ Registar"}
                </span>
                {activeTab !== "plan" && activeTab !== "vozila" && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {filteredStores.length}
                  </span>
                )}
                {activeTab === "vozila" && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold">
                    {vehicleKpis.moving} u pokretu
                  </span>
                )}
              </div>

              {/* View Switcher Tabs (MPJ Prodavnice | VPJ Skladišta | Centri | Plan Distribucije) */}
              <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/60 p-0.5 rounded-lg overflow-x-auto no-scrollbar">
                <button
                  onClick={() => handleTabChange("mpj")}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[10.5px] font-semibold rounded-md transition-colors ${
                    activeTab === "mpj"
                      ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Prikaži samo MPJ maloprodajne objekte"
                >
                  MPJ ({mpjTotalCount})
                </button>
                <button
                  onClick={() => handleTabChange("vpj")}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[10.5px] font-semibold rounded-md transition-colors ${
                    activeTab === "vpj"
                      ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Prikaži samo VPJ skladišta grupisana po centrima"
                >
                  VPJ ({vpjTotalCount})
                </button>
                <button
                  onClick={() => handleTabChange("hubs")}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[10.5px] font-semibold rounded-md transition-colors ${
                    activeTab === "hubs"
                      ? "bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Prikaži 4 glavna centra"
                >
                  Hubs (4)
                </button>
                <button
                  onClick={() => handleTabChange("plan")}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[10.5px] font-semibold rounded-md transition-colors flex items-center gap-1 ${
                    activeTab === "plan"
                      ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm font-bold"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Prikaži Plan Distribucije i satnice isporuka po danima i režimima"
                >
                  <Truck className="w-3 h-3 text-blue-500" />
                  <span>Plan</span>
                </button>
                <button
                  onClick={() => handleTabChange("vozila")}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[10.5px] font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                    activeTab === "vozila"
                      ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm font-bold"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title="Prikaži GPS flotu kamiona i telemetriju uživo"
                >
                  <span className="relative flex h-2 w-2">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${vehicleKpis.moving > 0 ? "bg-emerald-400" : "bg-amber-400"} opacity-75`}></span>
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${vehicleKpis.moving > 0 ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                  </span>
                  <span>Vozila ({vehicles.length})</span>
                </button>
              </div>

              {/* Sub-actions: Widen Panel + Expand/Collapse All + Close */}
              <div className="flex items-center gap-1">
                {/* Dugme za proširivanje širine bočnog panela */}
                <button
                  onClick={() => setIsPanelExpanded(!isPanelExpanded)}
                  className={`p-1 rounded-md transition-colors ${
                    isPanelExpanded
                      ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40"
                      : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
                  }`}
                  title={isPanelExpanded ? "Vrati standardnu širinu panela" : "Proširi radni prostor panela"}
                >
                  {isPanelExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>

                {activeTab !== "hubs" && activeTab !== "plan" && activeTab !== "vozila" && (
                  <div className="flex items-center gap-0.5 text-[9.5px] text-slate-500 dark:text-slate-400 mr-1">
                    <button
                      onClick={() => setAllRegionsExpanded(true)}
                      className="hover:text-cyan-600 dark:hover:text-cyan-400 px-1 py-0.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                      title="Proširi sve regije"
                    >
                      <FolderOpen className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setAllRegionsExpanded(false)}
                      className="hover:text-cyan-600 dark:hover:text-cyan-400 px-1 py-0.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                      title="Skupi sve regije"
                    >
                      <FolderClosed className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <button
                  onClick={() => setIsTablePanelOpen(false)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors"
                  title="Sakrij tabelu"
                >
                  <PanelRightClose className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 1. Integrisani Plan Distribucije unutar desnog panela */}
            {activeTab === "plan" && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <DistributionPlanTab
                  embedded={true}
                  initialSearch={planSearchQuery}
                  initialDay={planFilterState?.selectedDay || "all"}
                  initialRegime={planFilterState?.selectedRegime || "all"}
                  onFilterChange={setPlanFilterState}
                  onOpenStoreOnMap={(storeCode) => {
                    setSelectedStoreId(storeCode);
                    handleTabChange("mpj");
                  }}
                />
              </div>
            )}

            {/* 2. Hierarchical Grouped Table (MPJ or VPJ) */}
            {activeTab !== "hubs" && activeTab !== "plan" && activeTab !== "vozila" && (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                {/* Scrollable Table Container with Horizontal Scroll if many columns enabled */}
                <div
                  ref={tableContainerRef}
                  className="flex-1 min-h-0 overflow-y-auto overflow-x-auto divide-y divide-slate-100 dark:divide-slate-800/50"
                >
                  {groupedStores.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400">
                      Nema objekata koji odgovaraju odabranim filterima.
                    </div>
                  ) : (
                    groupedStores.map(([regionName, groupItems]) => {
                      const isExpanded = expandedRegions[regionName] ?? true;
                      const regColor = REGION_COLORS[regionName] || "#38BDF8";
                      const totalSurface = groupItems.reduce((acc, s) => acc + (Number(s.surfaceM2) || 0), 0);

                      return (
                        <div key={regionName} className="border-b border-slate-200/60 dark:border-slate-800/60">
                          {/* Parent Region Header Row (Expandable Parent) */}
                          <div
                            onClick={() => toggleRegion(regionName)}
                            className="sticky top-0 z-10 flex items-center justify-between px-2.5 py-1.5 bg-slate-100/95 dark:bg-[#161720]/95 backdrop-blur-sm hover:bg-slate-200/80 dark:hover:bg-[#1c1d28] cursor-pointer transition-colors border-y border-slate-200/80 dark:border-slate-800/80"
                          >
                            <div className="flex items-center gap-2">
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-500 transition-transform" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-500 transition-transform" />
                              )}
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                                style={{ backgroundColor: regColor }}
                              />
                              <span className="font-bold text-xs text-slate-900 dark:text-white">
                                {regionName}
                              </span>
                              <Badge
                                variant="secondary"
                                className="text-[10px] font-mono font-bold h-4 px-1.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                              >
                                {groupItems.length} {activeTab === "vpj" ? "VPJ" : "MPJ"}
                              </Badge>
                            </div>

                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2">
                              {totalSurface > 0 && (
                                <span>{new Intl.NumberFormat("bs-BA").format(Math.round(totalSurface))} m²</span>
                              )}
                              <span className="text-[9px] text-cyan-600 dark:text-cyan-400 font-semibold">
                                {isExpanded ? "skupi" : "proširi"}
                              </span>
                            </div>
                          </div>

                          {/* Child Expandable Rows (Sorted smallest to largest) */}
                          {isExpanded && (
                            <div className="divide-y divide-slate-100/70 dark:divide-slate-800/40 min-w-full">
                              {/* Sub-header showing active column titles */}
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50/50 dark:bg-[#13141A] text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">
                                {visibleColumns.id && <div className="w-14 font-mono">Šifra</div>}
                                {visibleColumns.name && <div className="flex-1 min-w-[120px]">Naziv Objekta</div>}
                                {visibleColumns.city && <div className="w-24">Grad</div>}
                                {visibleColumns.address && <div className="w-36">Adresa</div>}
                                {visibleColumns.region && <div className="w-20">Regija</div>}
                                {visibleColumns.type && <div className="w-12 text-center">Tip</div>}
                                {visibleColumns.tipRobeVP && <div className="w-24">Tip Robe</div>}
                                {visibleColumns.surfaceM2 && <div className="w-16 text-right">Površina</div>}
                                {visibleColumns.checkouts && <div className="w-12 text-right">Kase</div>}
                                {visibleColumns.phone && <div className="w-24">Telefon</div>}
                                {visibleColumns.openingDate && <div className="w-20">Otvaranje</div>}
                                {visibleColumns.codeLong && <div className="w-20 font-mono">Konto</div>}
                                {visibleColumns.isActive && <div className="w-14 text-center">Status</div>}
                                {visibleColumns.coords && <div className="w-24 font-mono text-[9px]">Koordinate</div>}
                              </div>

                              {groupItems.map((store) => {
                                const isSelected = selectedStoreId != null && String(selectedStoreId) === String(store.id);

                                return (
                                  <div
                                    key={store.id}
                                    ref={(el) => {
                                      if (el) rowRefs.current.set(String(store.id), el);
                                      else rowRefs.current.delete(String(store.id));
                                    }}
                                    onClick={() => setSelectedStoreId(store.id)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 text-left text-[11px] cursor-pointer transition-colors group ${
                                      isSelected
                                        ? "bg-rose-500/15 dark:bg-rose-950/45 border-l-4 border-l-rose-500 text-slate-900 dark:text-white font-medium"
                                        : "hover:bg-slate-50 dark:hover:bg-[#161720] text-slate-700 dark:text-slate-300"
                                    }`}
                                  >
                                    {/* Šifra PJ */}
                                    {visibleColumns.id && (
                                      <div className="w-14 flex items-center gap-1 font-mono font-bold text-[11px] shrink-0">
                                        {isSelected && (
                                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
                                        )}
                                        <span className={isSelected ? "text-rose-600 dark:text-rose-400 font-bold" : ""}>
                                          {store.id}
                                        </span>
                                      </div>
                                    )}

                                    {/* Naziv Objekta */}
                                    {visibleColumns.name && (
                                      <div className="flex-1 min-w-[120px] truncate flex items-center justify-between gap-1">
                                        <div className="min-w-0 truncate">
                                          <div className="font-semibold truncate text-[11px] leading-tight">
                                            {store.name || store.fullName}
                                          </div>
                                          {store.shortName && store.shortName !== store.name && (
                                            <div className="text-[9.5px] text-slate-400 truncate">
                                              {store.shortName}
                                            </div>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedStoreId(store.id);
                                            setPlanSearchQuery(String(store.id));
                                            handleTabChange("plan");
                                          }}
                                          className="p-1 rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                          title={`Prikaži plan distribucije i satnice za PJ ${store.id}`}
                                        >
                                          <Truck className="w-3 h-3" />
                                        </button>
                                      </div>
                                    )}

                                    {/* Grad */}
                                    {visibleColumns.city && (
                                      <div className="w-24 text-[10.5px] text-slate-600 dark:text-slate-400 truncate shrink-0">
                                        {store.city || "—"}
                                      </div>
                                    )}

                                    {/* Adresa */}
                                    {visibleColumns.address && (
                                      <div className="w-36 text-[10px] text-slate-500 dark:text-slate-400 truncate shrink-0" title={store.address}>
                                        {store.address || "—"}
                                      </div>
                                    )}

                                    {/* Regija LDC */}
                                    {visibleColumns.region && (
                                      <div className="w-20 text-[10px] text-slate-600 dark:text-slate-400 truncate shrink-0">
                                        {store.region?.replace("LDC ", "").replace("DC ", "") || "—"}
                                      </div>
                                    )}

                                    {/* Tip PJ */}
                                    {visibleColumns.type && (
                                      <div className="w-12 text-center shrink-0">
                                        <span className={`px-1 py-0.2 rounded text-[9px] font-bold ${
                                          store.type === "VP"
                                            ? "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                        }`}>
                                          {store.type}
                                        </span>
                                      </div>
                                    )}

                                    {/* Tip Robe (VP) */}
                                    {visibleColumns.tipRobeVP && (
                                      <div className="w-24 text-[10px] text-purple-700 dark:text-purple-300 truncate shrink-0 font-medium">
                                        {store.tipRobeVP ? (
                                          <span className="px-1 py-0.2 rounded bg-purple-50 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/40">
                                            {store.tipRobeVP}
                                          </span>
                                        ) : "—"}
                                      </div>
                                    )}

                                    {/* Površina */}
                                    {visibleColumns.surfaceM2 && (
                                      <div className="w-16 text-right font-mono text-[10px] text-slate-600 dark:text-slate-300 shrink-0">
                                        {store.surfaceM2 ? `${Math.round(store.surfaceM2)}m²` : "—"}
                                      </div>
                                    )}

                                    {/* Kase */}
                                    {visibleColumns.checkouts && (
                                      <div className="w-12 text-right font-mono text-[10px] text-slate-600 dark:text-slate-300 shrink-0">
                                        {store.checkouts ? `${store.checkouts}` : "—"}
                                      </div>
                                    )}

                                    {/* Telefon */}
                                    {visibleColumns.phone && (
                                      <div className="w-24 text-[10px] text-slate-500 font-mono truncate shrink-0">
                                        {store.phone || "—"}
                                      </div>
                                    )}

                                    {/* Datum Otvaranja */}
                                    {visibleColumns.openingDate && (
                                      <div className="w-20 text-[10px] text-slate-500 font-mono truncate shrink-0">
                                        {store.openingDate || "—"}
                                      </div>
                                    )}

                                    {/* Duga Šifra */}
                                    {visibleColumns.codeLong && (
                                      <div className="w-20 text-[10px] text-slate-500 font-mono truncate shrink-0">
                                        {store.codeLong || "—"}
                                      </div>
                                    )}

                                    {/* Status */}
                                    {visibleColumns.isActive && (
                                      <div className="w-14 text-center shrink-0">
                                        {store.isActive ? (
                                          <span className="text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1 py-0.2 rounded">
                                            Aktivna
                                          </span>
                                        ) : (
                                          <span className="text-[9px] font-semibold text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-1 py-0.2 rounded">
                                            Zatvoreno
                                          </span>
                                        )}
                                      </div>
                                    )}

                                    {/* GPS Koordinate */}
                                    {visibleColumns.coords && (
                                      <div className="w-24 font-mono text-[9px] text-slate-400 truncate shrink-0" title={`${store.lat}, ${store.lng}`}>
                                        {store.lat && store.lng ? `${store.lat.toFixed(4)}, ${store.lng.toFixed(4)}` : "Nema"}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Tab 4: Live Fleet Vehicles (Optimus GPS - Modularized) */}
            {activeTab === "vozila" && (
              <MapaFleetSidebar
                {...fleet}
                onSelectVehicle={handleSelectVehicle}
                onTrackVehicle={handleTrackVehicle}
                onOpenSessionModal={() => setIsSessionModalOpen(true)}
              />
            )}

            {/* Tab 3: 4 Main Logistics Hubs Details */}
            {activeTab === "hubs" && (
              <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-2">
                {LOGISTICS_HUBS.map((hub) => {
                  const isSelected = selectedStoreId === hub.id;
                  return (
                    <div
                      key={hub.id}
                      onClick={() => setSelectedStoreId(hub.id)}
                      className={`cursor-pointer border rounded-xl p-2.5 transition-all text-left shadow-sm ${
                        isSelected
                          ? "border-rose-500 ring-1 ring-rose-500/40 bg-rose-50/20 dark:bg-rose-950/20"
                          : "border-slate-200/80 dark:border-[#222228] bg-white/90 dark:bg-[#121318]/90 hover:border-cyan-500/60 hover:bg-slate-50 dark:hover:bg-[#181920]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1 pb-1 border-b border-slate-200/60 dark:border-slate-800/60">
                        <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: hub.color }} />
                          <span className="truncate">{hub.name}</span>
                        </span>
                        <Badge variant="secondary" className="text-[10px] font-mono h-4 px-1.5 shrink-0">
                          {hub.vpjCount} VPJ
                        </Badge>
                      </div>

                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mb-1.5 truncate">
                        {hub.address}
                      </p>

                      <div className="text-[10.5px] text-slate-600 dark:text-slate-300 font-mono space-y-0.5 mb-2">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Površina:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {new Intl.NumberFormat("bs-BA").format(hub.surfaceM2)} m²
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Kapacitet:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {new Intl.NumberFormat("bs-BA").format(hub.dailyCapacityPal)} pal/dan
                          </span>
                        </div>
                      </div>

                      {/* Sektori u kampusu (npr. PJ 1004 Voće i povrće, 1001 Prehrana...) */}
                      {hub.sectors && hub.sectors.length > 0 && (
                        <div className="mb-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/60">
                          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                            Sektori kampusa (odaberi za detalje):
                          </span>
                          <div className="grid grid-cols-2 gap-1">
                            {hub.sectors.map((sec) => (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedStoreId(sec.id);
                                  setActiveTab("vpj");
                                  setSearchQuery(String(sec.code));
                                }}
                                className="text-left p-1 rounded border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 hover:border-cyan-500 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/30 transition-colors flex items-center justify-between cursor-pointer"
                                title={`Otvori sektor ${sec.name} (PJ ${sec.code})`}
                              >
                                <span className="font-mono font-bold text-[9.5px] text-slate-800 dark:text-slate-200">
                                  PJ {sec.code}
                                </span>
                                <span
                                  className="text-[8px] font-bold px-1 py-0.2 rounded text-white font-mono"
                                  style={{ backgroundColor: sec.color }}
                                >
                                  {sec.regime}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Direct Links */}
                      <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                        <a
                          href={`/vp-mp?vpj=${encodeURIComponent(hub.name)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 text-center text-[10px] font-semibold text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 py-0.5 px-1 rounded border border-cyan-200 dark:border-cyan-800/40 no-underline transition-colors flex items-center justify-center gap-1"
                        >
                          <span>VP &gt; MP</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                        </a>
                        <a
                          href={`/vip-kontrola-402?cd=${encodeURIComponent(hub.code)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 text-center text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 py-0.5 px-1 rounded border border-blue-200 dark:border-blue-800/40 no-underline transition-colors flex items-center justify-center gap-1"
                        >
                          <span>ViP-402</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        )}
      </div>
      {/* Optimus Session Modal */}
      {isSessionModalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-[#14151B] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Optimus GPS Sesija</h3>
                  <p className="text-[11px] text-slate-500">Povezivanje sa portal.optimus.ba</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsSessionModalOpen(false);
                  setSessionStatusMsg(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <p>
                Sistem je konfigurisan za <strong>automatsku prijavu</strong> u pozadini pomoću definisanih kredencijala korisnika.
              </p>
              <p className="text-[11px] text-slate-400">
                Trenutni status: <strong className={isVehiclesLive ? "text-emerald-500" : "text-amber-500"}>{isVehiclesLive ? "Povezano uživo (113 vozila)" : "Ažuriranje u toku..."}</strong>
              </p>
            </div>

            {sessionStatusMsg && (
              <div
                className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                  sessionStatusMsg.type === "success"
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200"
                    : "bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200"
                }`}
              >
                {sessionStatusMsg.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{sessionStatusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleUpdateSession} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Manual Session Cookie (Opcionalno)
                </label>
                <Input
                  type="text"
                  value={sessionInputCookie}
                  onChange={(e) => setSessionInputCookie(e.target.value)}
                  placeholder="ASP.NET_SessionId=...; __RequestVerificationToken=..."
                  className="text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSessionModalOpen(false)}
                  className="text-xs cursor-pointer"
                >
                  Zatvori
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSessionSubmitting || !sessionInputCookie.trim()}
                  className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                >
                  {isSessionSubmitting ? "Spremanje..." : "Spremi Cookie"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
