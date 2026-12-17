"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Truck,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FilterX,
  Share2,
  Maximize2,
  Minimize2,
  RotateCcw,
  SquareSplitHorizontal,
  ClipboardList,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown,
  Navigation,
  FileText,
  Warehouse,
  Layers,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableActions, PageContainer } from "@/components/shared";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { useShareableState } from "@/lib/use-shareable-state";
import { unpackFromColumnar } from "@/lib/tabular-pack";
import { useRefresh } from "@/lib/refresh-context";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import {
  useDebouncedSearch,
  useShareAction,
  useHiddenColumnsSet,
} from "@/lib/use-analytical-helpers";
import { formatNumberEU } from "@/lib/utils";
import { RouteDetailsModal } from "@/components/otprema/RouteDetailsModal";
import {
  ALL_OTPREMA_COLUMNS,
  DEFAULT_HIDDEN_COLUMN_KEYS_OTPREMA,
  ROUTE_COLUMNS_OTPREMA as ROUTE_COLUMNS,
} from "@/config/tables";

// Dinamički import Leaflet mape sa isključenim SSR-om
const OtpremaRuteMap = dynamic(
  () => import("@/components/otprema/OtpremaRuteMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[420px] rounded-xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center text-xs text-slate-500 animate-pulse border border-slate-200 dark:border-slate-800">
        Učitavanje interaktivne Leaflet BiH karte...
      </div>
    ),
  }
);

export function OtpremaRutePage() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const { refreshIndex } = useRefresh();

  // URL Stanja
  const [dateFrom, setDateFrom] = useState(() => getParam("from", getParam("date", "2026-10-18")));
  const [dateTo, setDateTo] = useState(() => getParam("to", ""));
  const [centar, setCentar] = useState(() => getParam("centar", "all"));
  const [status, setStatus] = useState(() => getParam("status", "all"));
  const [vozilo, setVozilo] = useState(() => getParam("vozilo", "all"));
  const [viewMode, setViewMode] = useState(() => getParam("view", "split")); // "split" | "table" | "map"
  const [selectedRouteId, setSelectedRouteId] = useState(() => getParam("rutaId", ""));
  const [sortCol, setSortCol] = useState(() => getParam("sortCol", "vrijemePolaskaPlan"));
  const [sortDir, setSortDir] = useState(() => getParam("sortDir", "asc"));

  const { searchQuery, setSearchQuery, debouncedSearch, resetSearch } = useDebouncedSearch({
    initialValue: () => getParam("q", ""),
    syncToUrl,
  });
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const { isCopied, handleShare } = useShareAction(copyShareLink);
  const { hiddenColumns, setHiddenColumns, toggleColumn } = useHiddenColumnsSet(
    DEFAULT_HIDDEN_COLUMN_KEYS_OTPREMA
  );

  // UI Stanja
  const [routes, setRoutes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [showVehicles, setShowVehicles] = useState(true);

  // Dohvat aktivne GPS flote sa Optimus servera
  useEffect(() => {
    let isMounted = true;
    async function loadGpsVehicles() {
      try {
        const res = await fetch("/api/tracking/vehicles");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && Array.isArray(data.vehicles)) {
            setVehicles(data.vehicles);
          }
        }
      } catch (err) {
        console.warn("Otprema rute GPS load error:", err);
      }
    }
    loadGpsVehicles();
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      loadGpsVehicles();
    }, 25000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Modal za detalje ture
  const [modalRoute, setModalRoute] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Dohvat podataka sa API-ja
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ format: "tabular" });
      if (dateFrom) params.set("from", dateFrom);
      if (dateTo) params.set("to", dateTo);
      if (centar !== "all") params.set("centar", centar);
      if (status !== "all") params.set("status", status);
      if (vozilo !== "all") params.set("vozilo", vozilo);
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (sortCol) params.set("sortCol", sortCol);
      if (sortDir) params.set("sortDir", sortDir);

      const res = await fetch(`/api/matrix/otprema?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        const unpackedRoutes = unpackFromColumnar(data.routes || data.data || []);
        setRoutes(unpackedRoutes);
        setSummary(data.summary || null);

        // Ako u URL-u postoji rutaId ili ako je prazno, postavi prvu
        if (!selectedRouteId && unpackedRoutes.length > 0) {
          setSelectedRouteId(unpackedRoutes[0].turaID);
        }
      }
    } catch (err) {
      console.error("Greška pri dohvatu tura:", err);
    } finally {
      setIsLoading(false);
    }
  }, [dateFrom, dateTo, centar, status, vozilo, debouncedSearch, sortCol, sortDir, selectedRouteId]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshIndex]);

  // Reset svih filtera
  const handleResetFilters = () => {
    setDateFrom("2026-10-18");
    setDateTo("");
    setCentar("all");
    setStatus("all");
    setVozilo("all");
    setViewMode("split");
    resetSearch();
    setSelectedRouteId("");
    syncToUrl({
      from: null,
      to: null,
      date: null,
      centar: null,
      status: null,
      vozilo: null,
      view: null,
      rutaId: null,
      q: null,
    });
  };

  const hasActiveFilters = Boolean(
    (dateFrom && dateFrom !== "2026-10-18") ||
    dateTo ||
    centar !== "all" ||
    status !== "all" ||
    vozilo !== "all" ||
    viewMode !== "split" ||
    searchQuery
  );

  // Odabir ture za fokus na mapi
  const handleSelectRoute = (rId) => {
    setSelectedRouteId(rId);
    syncToUrl({ rutaId: rId });
  };

  // Otvaranje modalnog prozora sa detaljima ture
  const handleOpenDetails = (r, e) => {
    if (e) e.stopPropagation();
    setModalRoute(r);
    setIsModalOpen(true);
  };

  // Izvoz (dinamički uvoz tek pri kliku + standardno ime fajla)
  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const { exportRoutesToExcel } = await import("@/lib/otprema-export");
      exportRoutesToExcel({
        routes,
        summary,
        fileName: `Otprema i Rute (${dateFrom}, ${centar})`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    const { exportDispatchManifestPdf } = await import("@/lib/otprema-export");
    const selectedRouteObj = routes.find((r) => r.turaID === selectedRouteId);
    exportDispatchManifestPdf({
      route: selectedRouteObj || routes[0],
      routes,
      summary,
      fileName: `Dispečerski Nalog (${dateFrom})`,
    });
  };

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      scrollable={true}
      className="space-y-4 pb-6"
    >
      {/* 2. Mreža od 5 KPI kartica */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Kartica 1: Ukupno Tura (Plava) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Planirane Ture</span>
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {summary.ukupnoTura} <span className="text-xs font-normal text-slate-400">tura</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                {dateFrom || "Svi datumi"}
              </span>
            </div>
          </div>

          {/* Kartica 2: Aktivna Vozila na Cesti (Smaragdna) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Aktivna Vozila</span>
              <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                <Truck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {vehicles.length > 0 ? vehicles.length : summary.aktivnihVozila} <span className="text-xs font-normal">kamiona</span>
              </div>
              <span className="text-[11px] text-emerald-600/80 font-medium block mt-0.5">
                {vehicles.length > 0
                  ? `${vehicles.filter((v) => v.speed > 0).length} u pokretu • Optimus GPS`
                  : "U tranzitu & na rampi"}
              </span>
            </div>
          </div>

          {/* Kartica 3: Popunjenost Tovara (Cijan) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Popunjenost Tovara</span>
              <div className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {summary.prosjecnaPopunjenostPaletaPct}% <span className="text-xs font-normal text-slate-400">pal.</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                Nosivost: {summary.prosjecnaPopunjenostTezinePct}% kg
              </span>
            </div>
          </div>

          {/* Kartica 4: OTIF Indeks (Amber) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400">OTIF Indeks</span>
              <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-amber-600 dark:text-amber-400">
                {summary.otifIndeksPct}%
              </div>
              <span className="text-[11px] text-amber-600/80 font-medium block mt-0.5">
                Isporuka na vrijeme & u cjelosti
              </span>
            </div>
          </div>

          {/* Kartica 5: Kašnjenja (Rose/Crvena) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/60 shadow-sm flex flex-col justify-between col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-400">Ture sa Kašnjenjem</span>
              <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-rose-600 dark:text-rose-400">
                {summary.brojTuraSaKasnjenjem} <span className="text-xs font-normal">ture</span>
              </div>
              <span className="text-[11px] text-rose-600/80 font-medium block mt-0.5">
                Odgađanje &gt; 20 min
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Komandna traka (TableActions) */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži po broju ture, vozaču, reg. tablicama ili MPJ..."
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        columnPicker={true}
        columns={ROUTE_COLUMNS}
        hiddenColumnKeys={hiddenColumns}
        onToggleColumn={toggleColumn}
        onResetColumns={() => setHiddenColumns(new Set())}
        excel={true}
        onExportExcel={handleExportExcel}
        isExportingExcel={isExporting}
        pdf={true}
        onExportPdf={handleExportPdf}
        share={true}
        onShare={handleShare}
        copied={isCopied}
        refresh={true}
        onRefresh={fetchData}
        isRefreshing={isLoading}
        fullscreen={true}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Datum Od - Do */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-semibold text-slate-500 uppercase px-1">Od:</span>
            <DateInputEU
              value={dateFrom}
              onChange={(val) => {
                setDateFrom(val);
                syncToUrl({ from: val || null });
              }}
              className="text-xs h-7 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-[10px] font-semibold text-slate-500 uppercase px-1">Do:</span>
            <DateInputEU
              value={dateTo}
              onChange={(val) => {
                setDateTo(val);
                syncToUrl({ to: val || null });
              }}
              className="text-xs h-7 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
            />
          </div>

          {/* Birač režima izgleda radne površine (Split, Tabela, Mapa) */}
          <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {[
              { id: "split", label: "Split", icon: <SquareSplitHorizontal className="w-3.5 h-3.5" /> },
              { id: "table", label: "Tabela", icon: <ClipboardList className="w-3.5 h-3.5" /> },
              { id: "map", label: "Mapa", icon: <MapPin className="w-3.5 h-3.5" /> },
            ].map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setViewMode(v.id);
                  syncToUrl({ view: v.id });
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === v.id
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                {v.icon}
                {v.label}
              </button>
            ))}
          </div>

          {/* Filter skladišta / LDC */}
          <select
            value={centar}
            onChange={(e) => {
              setCentar(e.target.value);
              syncToUrl({ centar: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Svi LDC Centri</option>
            <option value="1050">1050 - LDC Tuzla</option>
            <option value="1024">1024 - LDC Sarajevo</option>
          </select>

          {/* Filter statusa */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              syncToUrl({ status: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Svi Statusi</option>
            <option value="en_route">U tranzitu</option>
            <option value="loading">Utovar na rampi</option>
            <option value="delayed">Kašnjenje (&gt;20m)</option>
            <option value="plan">Planirano</option>
            <option value="completed">Završeno</option>
          </select>

          {/* Filter tipa vozila */}
          <select
            value={vozilo}
            onChange={(e) => {
              setVozilo(e.target.value);
              syncToUrl({ vozilo: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Sva Vozila</option>
            <option value="sleper">Šleper (33 pal.)</option>
            <option value="kamion">Kamion (20 pal.)</option>
            <option value="solo">Solo (10 pal.)</option>
          </select>
        </div>
      </TableActions>

      {/* 4. Glavna radna površina (Split / Tabela / Mapa) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[520px]">
        {/* Lijeva strana: Lista / Tabela tura */}
        {(viewMode === "split" || viewMode === "table") && (
          <div className={`${viewMode === "split" ? "lg:col-span-6 xl:col-span-5" : "lg:col-span-12"} space-y-3`}>
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Prikazano <strong>{routes.length}</strong> tura</span>
              <span className="text-[11px]">Kliknite za fokus na mapi</span>
            </div>

            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {isLoading ? (
                <div className="p-8 text-center text-xs text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  Učitavanje dispečerskih tura i statusa vozila...
                </div>
              ) : routes.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                  Nema planiranih tura za odabrane kriterije.
                </div>
              ) : (
                routes.map((r) => {
                  const isSelected = r.turaID === selectedRouteId;
                  const isDelayed = r.statusTure === "KASNJENJE" || r.kasnjenjeMinuta > 20;

                  return (
                    <div
                      key={r.turaID}
                      onClick={() => handleSelectRoute(r.turaID)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer bg-white dark:bg-slate-900 shadow-sm hover:border-blue-400 ${
                        isSelected
                          ? "border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20"
                          : isDelayed
                          ? "border-rose-300 dark:border-rose-900/60"
                          : "border-slate-200/80 dark:border-slate-800"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                              {r.turaID}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-[9px] uppercase font-bold ${
                                r.statusTure === "U_TRANZITU"
                                  ? "bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-300"
                                  : r.statusTure === "KASNJENJE"
                                  ? "bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950 dark:text-rose-300"
                                  : r.statusTure === "ZAVRSENO"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300"
                                  : r.statusTure === "UTOVAR"
                                  ? "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300"
                                  : "bg-slate-100 text-slate-700 border-slate-300"
                              }`}
                            >
                              {r.statusTure}
                            </Badge>
                            <span className="text-[10px] text-slate-500 font-semibold">
                              {r.voziloRegistracija} ({r.voziloTip})
                            </span>
                          </div>

                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-1">
                            {r.polaznoSkladisteNaziv?.replace(" - LDC", "")} &bull; Vozač: {r.vozacImePrezime}
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleOpenDetails(r, e)}
                          className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950 flex items-center gap-1"
                        >
                          Detalji <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      {/* Stajališta */}
                      <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                        {r.stavke?.map((st) => (
                          <span
                            key={st.redoslijedIstovara}
                            className={`text-[10px] px-1.5 py-0.5 rounded border ${
                              st.statusIstovara === "ISPORUCENO"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                                : st.statusIstovara === "ISTOVAR_U_TOKU"
                                ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400 font-bold"
                                : "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                            }`}
                          >
                            #{st.redoslijedIstovara} {st.grad} ({st.brojPaleta}p)
                          </span>
                        ))}
                      </div>

                      {/* Dvostruki Progress Bar za popunjenost */}
                      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 gap-3 text-[11px]">
                        <div>
                          <div className="flex justify-between items-center text-slate-500 mb-0.5">
                            <span>Palete:</span>
                            <strong className="text-slate-700 dark:text-slate-200">
                              {r.ukupnoPaleta}/{r.kapacitetPaleta} ({r.iskoristivostPaletaPct}%)
                            </strong>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-blue-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, r.iskoristivostPaletaPct)}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between items-center text-slate-500 mb-0.5">
                            <span>Nosivost:</span>
                            <strong className="text-slate-700 dark:text-slate-200">
                              {formatNumberEU(r.ukupnaTezinaKg)} kg ({r.iskoristivostTezinePct}%)
                            </strong>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, r.iskoristivostTezinePct)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Rampa & Kašnjenje */}
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Rampa: <strong className="text-slate-600 dark:text-slate-300">{r.rampaBroj || "-"}</strong> &bull; Polazak: {r.vrijemePolaskaPlan}h</span>
                        {isDelayed && (
                          <span className="text-rose-600 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Kašnjenje: {r.kasnjenjeMinuta} min
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Desna strana: Leaflet BiH Karta */}
        {(viewMode === "split" || viewMode === "map") && (
          <div className={`${viewMode === "split" ? "lg:col-span-6 xl:col-span-7" : "lg:col-span-12"} h-full min-h-[500px]`}>
            <OtpremaRuteMap
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={handleSelectRoute}
              vehicles={vehicles}
              showVehicles={showVehicles}
              onToggleVehicles={() => setShowVehicles((prev) => !prev)}
            />
          </div>
        )}
      </div>

      {/* 5. Modal sa detaljima ture i stavkama */}
      <RouteDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        route={modalRoute}
      />
    </PageContainer>
  );
}
