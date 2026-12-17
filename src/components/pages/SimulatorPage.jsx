"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Cpu,
  RefreshCw,
  TrendingUp,
  AlertCircle,
  Download,
  RotateCcw,
  Search,
  Filter,
  Warehouse,
  MapPin,
  Store,
  Layers,
  X,
  Check,
  Truck,
  DollarSign,
  Calculator,
} from "lucide-react";
import { TableActions, QueryAlertBanner, ReportFooter, PageContainer } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NvKolSwitch } from "../pbi/NvKolSwitch";
import { exportToExcel } from "@/lib/excel-export";
import { formatNumberEU } from "@/lib/utils";
import {
  WMS_ZONES,
  WMS_ZONES_MAP,
  getAllWmsZones,
  getWmsZone,
  normalizeWmsZoneCode,
} from "@/config/wmsZones";
import { WmsZoneBadge } from "@/components/shared";
import { SimulatorTimelineView } from "@/components/simulator/SimulatorTimelineView";
import { SimulatorSupplierTransitionView } from "@/components/simulator/SimulatorSupplierTransitionView";
import { useShareableState } from "@/lib/use-shareable-state";
import { DataTable } from "@/components/table";
import { REGIONAL_COST_COLUMNS } from "@/config/tables";
import { useColumnSettings } from "@/lib/use-column-settings";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { useShareAction } from "@/lib/use-analytical-helpers";
import { clientDataCache } from "@/lib/client-data-cache";

export function SimulatorPage() {
  const { getParam, getNumberParam, syncToUrl, copyShareLink } = useShareableState();

  const { isCopied: copied, handleShare } = useShareAction(copyShareLink);

  // Inicijalizacija filtera i stanja iz URL parametara (deep linking)
  const [nvKol, setNvKol] = useState(() => getParam("nvKol", "NV"));
  const [selectedTab, setSelectedTab] = useState(() => {
    const rawTab = getParam("tab", "vremenska");
    return ["vremenska", "dobavljaci", "troskovi"].includes(rawTab) ? rawTab : "vremenska";
  });
  const [selectedZona, setSelectedZona] = useState(() => {
    const rawZ = getParam("zona");
    return rawZ ? normalizeWmsZoneCode(rawZ) : "Sve";
  });
  const [searchQuery, setSearchQuery] = useState(() => getParam("q", ""));

  // Simulator V2: Modeliranje Logističkih Troškova & Mreže
  const [costPerPallet, setCostPerPallet] = useState(() => getNumberParam("costPallet", 3.40)); // KM po manipulaciji palete
  const [costPerKm, setCostPerKm] = useState(() => getNumberParam("costKm", 2.15)); // KM po pređenom kilometru
  const [newStoresCount, setNewStoresCount] = useState(() => getNumberParam("stores", 6)); // broj novih MPJ objekata
  const [deliveryFrequency, setDeliveryFrequency] = useState(() => getNumberParam("freq", 4)); // dana dostave sedmično

  // Upravljanje kolonama regionalne tabele troškova
  const {
    columns: allCostColumns,
    visibleColumns: visibleCostColumns,
    hiddenKeys: hiddenCostKeys,
    toggleColumn: handleToggleCostColumn,
    resetColumns: handleResetCostColumns,
  } = useColumnSettings("simulator_cost_table", REGIONAL_COST_COLUMNS);
  const [cdShiftPct, setCdShiftPct] = useState(() => getNumberParam("shift", 15)); // % preusmjeravanja na CD skladište

  // Reaktivna sinhronizacija svih filtera i stanja sa URL parametrima (dinamički link)
  useEffect(() => {
    syncToUrl({
      tab: selectedTab !== "vremenska" ? selectedTab : null,
      zona: selectedZona !== "Sve" ? selectedZona : null,
      nvKol: nvKol !== "NV" ? nvKol : null,
      costPallet: costPerPallet !== 3.40 ? costPerPallet : null,
      costKm: costPerKm !== 2.15 ? costPerKm : null,
      stores: newStoresCount !== 6 ? newStoresCount : null,
      freq: deliveryFrequency !== 4 ? deliveryFrequency : null,
      shift: cdShiftPct !== 15 ? cdShiftPct : null,
      q: searchQuery || null,
    });
  }, [
    selectedTab,
    selectedZona,
    nvKol,
    costPerPallet,
    costPerKm,
    newStoresCount,
    deliveryFrequency,
    cdShiftPct,
    searchQuery,
    syncToUrl,
  ]);

  const hasActiveFilters = useMemo(() => {
    return (
      selectedTab !== "vremenska" ||
      selectedZona !== "Sve" ||
      nvKol !== "NV" ||
      costPerPallet !== 3.40 ||
      costPerKm !== 2.15 ||
      newStoresCount !== 6 ||
      deliveryFrequency !== 4 ||
      cdShiftPct !== 15 ||
      Boolean(searchQuery)
    );
  }, [
    selectedTab,
    selectedZona,
    nvKol,
    costPerPallet,
    costPerKm,
    newStoresCount,
    deliveryFrequency,
    cdShiftPct,
    searchQuery,
  ]);

  const handleResetFilters = useCallback(() => {
    setSelectedTab("vremenska");
    setSelectedZona("Sve");
    setNvKol("NV");
    setCostPerPallet(3.40);
    setCostPerKm(2.15);
    setNewStoresCount(6);
    setDeliveryFrequency(4);
    setCdShiftPct(15);
    setSearchQuery("");
  }, []);

  // Fullscreen state (centralizovani hook)
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();

  const primaryCacheKey =
    selectedZona === "Sve" && nvKol === "NV"
      ? "simulator_default"
      : `simulator_${selectedZona}_${nvKol}`;
  const initialCached = clientDataCache.get(primaryCacheKey);
  const hasCachedData = Boolean(initialCached && Array.isArray(initialCached.timeline) && initialCached.timeline.length > 0);

  const [isLoading, setIsLoading] = useState(!hasCachedData);
  const [queryError, setQueryError] = useState(null);

  const [timeline, setTimeline] = useState(() => initialCached?.timeline || []);
  const [suppliers, setSuppliers] = useState(() => initialCached?.suppliers || []);
  const [supplierClusters, setSupplierClusters] = useState(() => initialCached?.supplierClusters || []);
  const [regionsData, setRegionsData] = useState(() => initialCached?.regions || []);
  const [mpjList, setMpjList] = useState(() => initialCached?.mpj || []);
  const [kpis, setKpis] = useState(() => initialCached?.kpis || { TotalCD: 0, TotalAmb: 0, TotalProdaja: 0 });

  const isNV = nvKol === "NV";

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent && !clientDataCache.has(primaryCacheKey)) {
      setIsLoading(true);
    }
    setQueryError(null);

    try {
      const res = await fetch("/api/matrix/simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: "2026",
          region: "Sve",
          zona: selectedZona,
          nvKol,
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Greška pri učitavanju simulator podataka");

      const timelineData = json.data?.timeline || json.timeline || [];
      const suppliersData = json.data?.suppliers || json.suppliers || [];
      const clustersData = json.data?.supplierClusters || json.supplierClusters || [];
      const regions = json.data?.regions || json.regions || [];
      const mpj = json.data?.mpj || json.mpj || [];
      const kpisData = json.kpis || { TotalCD: 0, TotalAmb: 0, TotalProdaja: 0 };

      clientDataCache.set(primaryCacheKey, {
        timeline: timelineData,
        suppliers: suppliersData,
        supplierClusters: clustersData,
        regions,
        mpj,
        kpis: kpisData,
      });

      setTimeline(timelineData);
      setSuppliers(suppliersData);
      setSupplierClusters(clustersData);
      setRegionsData(regions);
      setMpjList(mpj);
      setKpis(kpisData);
    } catch (err) {
      console.error("Greška pri dohvatu simulator podataka:", err);
      setQueryError("Greška pri dohvatu simulator podataka iz Azure Semantičkog Modela.");
    } finally {
      setIsLoading(false);
    }
  }, [primaryCacheKey, selectedZona, nvKol]);

  useEffect(() => {
    const hasCached = clientDataCache.has(primaryCacheKey);
    loadData(hasCached);
  }, [loadData, primaryCacheKey]);

  const costSimMetrics = useMemo(() => {
    const basePalletsYear = Math.round((Number(kpis.TotalCD) || 3800000) / 450);
    const baseKmYear = 1420000;
    const baseStores = 264;

    const addedStoresFactor = (baseStores + newStoresCount) / baseStores;
    const freqFactor = deliveryFrequency / 3.5;
    const cdFactor = 1 + cdShiftPct / 100;

    const simPallets = Math.round(basePalletsYear * 1.065 * addedStoresFactor * cdFactor);
    const simKm = Math.round(baseKmYear * addedStoresFactor * freqFactor);

    const totalPalletCost = Math.round(simPallets * costPerPallet);
    const totalTransportCost = Math.round(simKm * costPerKm);
    const totalLogisticsCost = totalPalletCost + totalTransportCost;

    const baseTotalCost = Math.round(basePalletsYear * costPerPallet + baseKmYear * costPerKm);
    const costDelta = totalLogisticsCost - baseTotalCost;

    return {
      basePalletsYear,
      baseKmYear,
      simPallets,
      simKm,
      totalPalletCost,
      totalTransportCost,
      totalLogisticsCost,
      baseTotalCost,
      costDelta,
    };
  }, [kpis, costPerPallet, costPerKm, newStoresCount, deliveryFrequency, cdShiftPct]);

  const regionalCostData = useMemo(() => {
    const regions = [
      { name: "LDC Tuzla (Tuzlanski Kanton & Posavina)", stores: 94, kmShare: 0.35, palletShare: 0.38 },
      { name: "LDC Sarajevo (Sarajevo & Centralna BiH)", stores: 88, kmShare: 0.32, palletShare: 0.34 },
      { name: "DC Bihać (Krajina & Zapadna BiH)", stores: 42, kmShare: 0.18, palletShare: 0.15 },
      { name: "DC Mostar (Hercegovina & Jug)", stores: 40, kmShare: 0.15, palletShare: 0.13 },
    ];

    return regions.map((r) => {
      const addedStores = Math.round((newStoresCount * r.stores) / 264);
      const regPallets = Math.round(costSimMetrics.simPallets * r.palletShare);
      const regKm = Math.round(costSimMetrics.simKm * r.kmShare);
      const regCost = Math.round(regPallets * costPerPallet + regKm * costPerKm);
      return {
        ...r,
        addedStores,
        totalStores: r.stores + addedStores,
        regPallets,
        regKm,
        regCost,
      };
    });
  }, [costSimMetrics, newStoresCount, costPerPallet, costPerKm]);

  const activeZoneMeta = selectedZona !== "Sve" ? getWmsZone(selectedZona) : null;

  const handleExportExcel = () => {
    if (selectedTab === "vremenska") {
      exportToExcel(timeline || [], `Simulator_Vremenska_${selectedZona}`);
    } else if (selectedTab === "dobavljaci") {
      exportToExcel(suppliers || [], "Simulator_Tranzicija_Dobavljaca");
    } else {
      exportToExcel(regionalCostData || [], "Simulator_Troskovi_V2");
    }
  };

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="justify-between animate-fadeIn"
    >
      {/* Consolidated Table Actions Toolbar */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži zonu ili simulaciju..."
        columnPicker={selectedTab === "troskovi"}
        columns={allCostColumns}
        hiddenColumnKeys={hiddenCostKeys}
        onToggleColumn={handleToggleCostColumn}
        onResetColumns={handleResetCostColumns}
        refresh={true}
        onRefresh={loadData}
        isRefreshing={isLoading}
        share={true}
        onShare={handleShare}
        copied={copied}
        fullscreen={true}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        excel={true}
        onExportExcel={handleExportExcel}
        pdf={true}
        onExportPdf={handleExportPdf}
        commandPalette={true}
      >
        <div className="flex items-center gap-2 flex-wrap">
          {/* Tabs: Historija & +3g / Tranzicija Dobavljača / Troškovi V2 */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="flex items-center gap-0.5 h-6 p-0.5 max-w-full overflow-x-auto bg-slate-100 dark:bg-slate-800 rounded-lg">
              <TabsTrigger value="vremenska" className="text-[11px] h-5 py-0 px-2 font-semibold text-cyan-600 dark:text-cyan-400">
                Historija & +3g
              </TabsTrigger>
              <TabsTrigger value="dobavljaci" className="text-[11px] h-5 py-0 px-2 font-semibold text-emerald-600 dark:text-emerald-400">
                Tranzicija Dobavljača
              </TabsTrigger>
              <TabsTrigger value="troskovi" className="text-[11px] h-5 py-0 px-2 font-semibold text-purple-600 dark:text-purple-400">
                Troškovi V2
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* WMS Zone Filter Dropdown (prikazano na vremenskoj seriji) */}
          {selectedTab === "vremenska" && (
            <div className="flex items-center gap-1">
              <select
                value={selectedZona}
                onChange={(e) => setSelectedZona(e.target.value)}
                className="h-6 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-0 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer max-w-[190px] truncate"
                title="Filtriraj po WMS zoni"
              >
                <option value="Sve">Sve WMS Zone (14 Kanonskih)</option>
                {WMS_ZONES.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.code}: {z.opis || z.name} ({z.logistickiTip})
                  </option>
                ))}
              </select>

              {activeZoneMeta && (
                <WmsZoneBadge
                  code={activeZoneMeta.code}
                  size="md"
                  onClose={() => setSelectedZona("Sve")}
                  title={`Poništi filter zone: ${activeZoneMeta.fullName}`}
                />
              )}
            </div>
          )}

          {selectedTab === "vremenska" && (
            <NvKolSwitch value={nvKol} onChange={setNvKol} size="sm" />
          )}
        </div>
      </TableActions>

      <QueryAlertBanner error={queryError} onRetry={loadData} />

      {/* Main Content Area */}
      <div className="flex-1 min-h-[400px] lg:min-h-0 w-full overflow-hidden">
        {selectedTab === "vremenska" ? (
          <SimulatorTimelineView
            timeline={timeline}
            nvKol={nvKol}
            selectedZona={selectedZona}
            selectedRegion="Sve"
          />
        ) : selectedTab === "dobavljaci" ? (
          <SimulatorSupplierTransitionView
            costPerPallet={costPerPallet}
            costPerKm={costPerKm}
            suppliers={suppliers}
            supplierClusters={supplierClusters}
            regionsData={regionsData}
            mpjList={mpjList}
            isLoading={isLoading}
          />
        ) : selectedTab === "troskovi" ? (
          <div className="h-full overflow-y-auto space-y-4 p-2 sm:p-3 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800">
            {/* Simulator V2 Sliders */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Simulator V2: Parametri Logističkih Troškova & Mreže
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Podešavanje jediničnih troškova skladišta, kilometraže i simulacija ekspanzije mreže
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono text-purple-600 border-purple-500/30">
                  Model V2.4
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
                {/* 1. Trošak po paleti */}
                <div className="space-y-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Manipulacija / Paleti:</span>
                    <strong className="font-mono text-cyan-600 dark:text-cyan-400">{costPerPallet.toFixed(2)} KM</strong>
                  </div>
                  <input
                    type="range"
                    min="1.50"
                    max="6.00"
                    step="0.10"
                    value={costPerPallet}
                    onChange={(e) => setCostPerPallet(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>1.5 KM</span>
                    <span>6.0 KM</span>
                  </div>
                </div>

                {/* 2. Trošak po km */}
                <div className="space-y-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Transport / km:</span>
                    <strong className="font-mono text-blue-600 dark:text-blue-400">{costPerKm.toFixed(2)} KM</strong>
                  </div>
                  <input
                    type="range"
                    min="1.20"
                    max="4.00"
                    step="0.05"
                    value={costPerKm}
                    onChange={(e) => setCostPerKm(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>1.2 KM</span>
                    <span>4.0 KM</span>
                  </div>
                </div>

                {/* 3. Novi MPJ */}
                <div className="space-y-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Novi MPJ Objekti:</span>
                    <strong className="font-mono text-emerald-600 dark:text-emerald-400">+{newStoresCount} MPJ</strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="25"
                    step="1"
                    value={newStoresCount}
                    onChange={(e) => setNewStoresCount(parseInt(e.target.value, 10))}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>0 MPJ</span>
                    <span>25 MPJ</span>
                  </div>
                </div>

                {/* 4. Frekvencija dostava */}
                <div className="space-y-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Frekvencija Dostave:</span>
                    <strong className="font-mono text-amber-600 dark:text-amber-400">{deliveryFrequency}x / sedm.</strong>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="6"
                    step="1"
                    value={deliveryFrequency}
                    onChange={(e) => setDeliveryFrequency(parseInt(e.target.value, 10))}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>2x</span>
                    <span>6x</span>
                  </div>
                </div>

                {/* 5. Preusmjeravanje sa Amb na CD */}
                <div className="space-y-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">CD Centralizacija:</span>
                    <strong className="font-mono text-purple-600 dark:text-purple-400">+{cdShiftPct}%</strong>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="5"
                    value={cdShiftPct}
                    onChange={(e) => setCdShiftPct(parseInt(e.target.value, 10))}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>0%</span>
                    <span>40%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulator V2 KPI Output Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Projektovane Palete / God</span>
                  <div className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                    {new Intl.NumberFormat("bs-BA").format(costSimMetrics.simPallets)}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Baza: {new Intl.NumberFormat("bs-BA").format(costSimMetrics.basePalletsYear)}</span>
                </div>
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600">
                  <Warehouse className="w-5 h-5" />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Transportna Kilometraža</span>
                  <div className="text-base font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                    {new Intl.NumberFormat("bs-BA").format(costSimMetrics.simKm)} km
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Baza: {new Intl.NumberFormat("bs-BA").format(costSimMetrics.baseKmYear)} km</span>
                </div>
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600">
                  <Truck className="w-5 h-5" />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Ukupni Logistički Trošak</span>
                  <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(costSimMetrics.totalLogisticsCost)} KM
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Palete: {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(costSimMetrics.totalPalletCost)} KM</span>
                </div>
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Odstupanje od Baze</span>
                  <div className={`text-base font-bold font-mono mt-0.5 ${costSimMetrics.costDelta > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600"}`}>
                    {costSimMetrics.costDelta >= 0 ? "+" : ""}{new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(costSimMetrics.costDelta)} KM
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {costSimMetrics.baseTotalCost > 0 ? `${((costSimMetrics.costDelta / costSimMetrics.baseTotalCost) * 100).toFixed(1)}% promjena` : "—"}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Regional Network Breakdown Table */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#14151B] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Regionalna Projekcija Mreže & Troškovi po Distributivnim Centrima
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Ukupno objekata: {264 + newStoresCount} MPJ
                </span>
              </div>
              <DataTable
                columns={visibleCostColumns}
                data={regionalCostData}
                showControls={false}
                pagination={false}
                compact={true}
                tableId="simulator-regional-cost-table"
                emptyMessage="Nema podataka za regionalnu projekciju."
              />
            </div>
          </div>
        ) : (
          <SimulatorTimelineView
            timeline={timeline}
            nvKol={nvKol}
            selectedZona={selectedZona}
            selectedRegion="Sve"
          />
        )}
      </div>

      {/* Footer Info */}
      <ReportFooter
        isFullscreen={isFullscreen}
        tipText={
          activeZoneMeta
            ? `Aktivna WMS Zona: ${activeZoneMeta.fullName} (${activeZoneMeta.logistickiTip} • ${activeZoneMeta.kategorija}). Pomjerajte klizače za CD i Ambijentalni rast radi simulacije potrebnih kapaciteta.`
            : "Savjet: Koristite padajući meni za WMS zone kako biste izolovali pojedinačnu zonu (npr. ZONA CI, ZONA P, ZONA S) i analizirali vremenske serije i projekcije."
        }
      />
    </PageContainer>
  );
}
