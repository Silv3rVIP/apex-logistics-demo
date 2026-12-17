"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Truck,
  Warehouse,
  Boxes,
  Users,
  DollarSign,
  TrendingUp,
  Check,
  Search,
  Sliders,
  Calendar,
  Layers,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Clock,
  ShieldCheck,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Snowflake,
  Thermometer,
  Sun,
  Store,
  Building2,
  SlidersHorizontal,
  MapPin,
  Navigation,
  Eye,
  Map as MapIcon,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatNumberEU } from "@/lib/utils";
import { AMBULANT_SUPPLIERS_CATALOG, SUPPLIER_CLUSTERS } from "@/data/ambulantSuppliersCatalog";
import { DISTRIBUTION_PLAN_BY_PJ } from "@/lib/data/distribution-plan-by-pj";
import { WmsZoneBadge } from "@/components/shared";

let cachedMapaStores = null;
let cachedMapaPromise = null;

function loadMapaStoresOnce() {
  if (cachedMapaStores) return Promise.resolve(cachedMapaStores);
  if (cachedMapaPromise) return cachedMapaPromise;
  cachedMapaPromise = fetch("/api/kpi/mapa")
    .then((r) => (r.ok ? r.json() : null))
    .then((json) => {
      const list = Array.isArray(json?.stores) ? json.stores : [];
      cachedMapaStores = list;
      return list;
    })
    .catch(() => [])
    .finally(() => {
      cachedMapaPromise = null;
    });
  return cachedMapaPromise;
}

export function SimulatorSupplierTransitionView({
  costPerPallet = 3.40,
  costPerKm = 2.15,
  suppliers: propSuppliers = [],
  supplierClusters: propClusters = [],
  regionsData = [],
  mpjList = [],
  isLoading = false,
}) {
  const activeSuppliers = useMemo(() => {
    return propSuppliers && propSuppliers.length > 0 ? propSuppliers : AMBULANT_SUPPLIERS_CATALOG;
  }, [propSuppliers]);

  const activeClusters = useMemo(() => {
    return propClusters && propClusters.length > 0 ? propClusters : SUPPLIER_CLUSTERS;
  }, [propClusters]);

  // Stanje odabranih dobavljača (default: Meggle)
  const [selectedSupplierIds, setSelectedSupplierIds] = useState(["432004537"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCluster, setSelectedCluster] = useState("all");
  const [sortBy, setSortBy] = useState("nv"); // 'nv' | 'pallets' | 'name' | 'stores'

  // Način rada sa parametrima: 'global' (svi dijele iste klizače) ili 'individual' (svaki dobavljač zasebno)
  const [settingsMode, setSettingsMode] = useState("global"); // 'global' | 'individual'

  // Globalni parametri Tranzicije & Faza
  const [transitionPhasePct, setTransitionPhasePct] = useState(100); // 100% u fazi, ili 33%, 50%, 75%
  const [consolidationRatePct, setConsolidationRatePct] = useState(70); // % konsolidacije paleta
  const [safetyStockDays, setSafetyStockDays] = useState(10); // dani sigurnosne zalihe u skladištu
  const [logisticsDiscountPct, setLogisticsDiscountPct] = useState(4.0); // % logističkog rabata od dobavljača
  const [pickingNormBoxesPerHour, setPickingNormBoxesPerHour] = useState(70); // norma komisionara u kutijama/sat

  // Individualni parametri po dobavljaču: { [supplierId]: { phasePct, consolidationPct, discountPct, safetyStockDays } }
  const [supplierOverrides, setSupplierOverrides] = useState({});

  // Helper za ažuriranje parametra pojedinačnog dobavljača
  const updateSupplierParam = (id, paramKey, value) => {
    setSupplierOverrides((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        [paramKey]: value,
      },
    }));
  };

  // Helper za reset individualnih parametara na defaultne vrijednosti dobavljača
  const resetSupplierParams = (id) => {
    setSupplierOverrides((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  // Poslovne jedinice iz /api/kpi/mapa (dbo.Info_PJ / PJ_INFO) umjesto statičkog 200KB bundlea
  const [pjStores, setPjStores] = useState(() => cachedMapaStores || []);
  useEffect(() => {
    let active = true;
    loadMapaStoresOnce().then((list) => {
      if (active && Array.isArray(list) && list.length > 0) setPjStores(list);
    });
    return () => {
      active = false;
    };
  }, []);

  // Stanje za interaktivni prikaz Transportnih Režima po LDC i MPJ
  const [expandedLdc, setExpandedLdc] = useState({ "LDC Tuzla": true, "LDC Sarajevo": false });
  const [expandedRoutes, setExpandedRoutes] = useState({ "TZ-R1": true, "SA-R1": false });
  const [activeMapRoute, setActiveMapRoute] = useState(null); // ruta koja se prikazuje u vizuelnoj mapi
  const [regimeFilter, setRegimeFilter] = useState("all"); // 'all' | 'ambijent' | 'svjeze' | 'zaledjeno'
  const [mpjSearchQuery, setMpjSearchQuery] = useState("");

  const toggleLdcExpand = (ldcName) => {
    setExpandedLdc((prev) => ({
      ...prev,
      [ldcName]: !prev[ldcName],
    }));
  };

  const toggleRouteExpand = (routeId) => {
    setExpandedRoutes((prev) => ({
      ...prev,
      [routeId]: !prev[routeId],
    }));
  };

  // Filtrirani katalog dobavljača za pretragu i sortiranje
  const filteredCatalog = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = activeSuppliers.filter((s) => {
      const matchesSearch =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.shortName || "").toLowerCase().includes(q) ||
        (s.category || "").toLowerCase().includes(q) ||
        (s.city || "").toLowerCase().includes(q) ||
        String(s.id || "").includes(q);

      if (!matchesSearch) return false;
      if (selectedCluster === "all") return true;
      return s.cluster === selectedCluster;
    });

    if (sortBy === "pallets") {
      list.sort((a, b) => (b.estPalletsPerYear || 0) - (a.estPalletsPerYear || 0));
    } else if (sortBy === "name") {
      list.sort((a, b) => (a.shortName || a.name || "").localeCompare(b.shortName || b.name || ""));
    } else if (sortBy === "stores") {
      list.sort((a, b) => (b.storesCount || 0) - (a.storesCount || 0));
    } else {
      list.sort((a, b) => (b.annualNvAmb || 0) - (a.annualNvAmb || 0));
    }

    return list;
  }, [activeSuppliers, searchQuery, selectedCluster, sortBy]);

  // Odabrani dobavljači podaci
  const selectedSuppliers = useMemo(() => {
    const list = activeSuppliers.filter((s) => selectedSupplierIds.includes(s.id));
    return list.length > 0 ? list : [activeSuppliers[0]].filter(Boolean);
  }, [activeSuppliers, selectedSupplierIds]);

  // Brzi odabir klastera dobavljača
  const handleSelectCluster = (cluster) => {
    if (selectedCluster === cluster.id) {
      setSelectedCluster("all");
    } else {
      setSelectedCluster(cluster.id);
      if (cluster.supplierIds && cluster.supplierIds.length > 0) {
        setSelectedSupplierIds(cluster.supplierIds);
      }
    }
  };

  // Brzi odabir n dobavljača
  const handleSelectTopN = (n) => {
    const topIds = activeSuppliers.slice(0, n).map((s) => s.id);
    setSelectedSupplierIds(topIds);
  };

  // Toggle pojedinačnog dobavljača
  const handleToggleSupplier = (id) => {
    setSelectedSupplierIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // zadrži barem jednog
        return prev.filter((sId) => sId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Helper funkcija za dohvat efektivnih parametara za zadatog dobavljača
  const getSupplierParams = (s) => {
    if (settingsMode === "individual") {
      const override = supplierOverrides[s.id] || {};
      return {
        phasePct: override.phasePct !== undefined ? override.phasePct : (s.defaultPhasePct || transitionPhasePct),
        consolidationPct: override.consolidationPct !== undefined ? override.consolidationPct : (s.defaultConsolidationPct || consolidationRatePct),
        discountPct: override.discountPct !== undefined ? override.discountPct : (s.defaultDiscountPct || logisticsDiscountPct),
        safetyStockDays: override.safetyStockDays !== undefined ? override.safetyStockDays : (s.defaultSafetyStockDays || safetyStockDays),
      };
    }
    // Global mode: svi koriste globalne klizače
    return {
      phasePct: transitionPhasePct,
      consolidationPct: consolidationRatePct,
      discountPct: logisticsDiscountPct,
      safetyStockDays: safetyStockDays,
    };
  };

  // Kalkulacije simulacije preuzimanja sa podrškom za individualne parametre i 3 transportna režima
  const simulationMetrics = useMemo(() => {
    let totalNv = 0;
    let totalKol = 0;
    let totalBoxes = 0;
    let totalGrossPalletsYear = 0;
    let annualConsolidatedPallets = 0;
    let annualNetNewPallets = 0;
    let annualDiscountRevenue = 0;
    let safetyStockPalletPlaces = 0;
    const primaryZonesSet = new Set();

    // Akumulatori po 3 transportna režima (godišnje i sedmično)
    const regimesSummary = {
      ambijent: { grossPalletsYear: 0, netNewPalletsYear: 0, nv: 0, suppliersCount: 0 },
      svjeze: { grossPalletsYear: 0, netNewPalletsYear: 0, nv: 0, suppliersCount: 0 },
      zaledjeno: { grossPalletsYear: 0, netNewPalletsYear: 0, nv: 0, suppliersCount: 0 },
    };

    selectedSuppliers.forEach((s) => {
      const p = getSupplierParams(s);
      const factor = p.phasePct / 100;
      const sNv = s.annualNvAmb * factor;
      const sKol = s.annualKolAmb * factor;
      const sBoxes = (s.estBoxesPerYear || 0) * factor;
      const sGrossPallets = (s.estPalletsPerYear || 0) * factor;
      const sConsolidated = sGrossPallets * (p.consolidationPct / 100);
      const sNetNew = Math.max(0, sGrossPallets - sConsolidated);
      const sDiscountRev = sNv * (p.discountPct / 100);
      const sSSPlaces = (sGrossPallets / 365) * p.safetyStockDays;

      totalNv += sNv;
      totalKol += sKol;
      totalBoxes += sBoxes;
      totalGrossPalletsYear += sGrossPallets;
      annualConsolidatedPallets += sConsolidated;
      annualNetNewPallets += sNetNew;
      annualDiscountRevenue += sDiscountRev;
      safetyStockPalletPlaces += sSSPlaces;

      if (s.primaryZone) primaryZonesSet.add(s.primaryZone);

      const regimeKey = s.transportRegime || (
        s.cluster === "mlijecni" ||
        s.cluster === "meso" ||
        s.primaryZone === "S" ||
        s.primaryZone === "M" ||
        s.primaryZone === "V" ||
        s.primaryZone === "J"
          ? "svjeze"
          : (s.cluster === "zamrznuto" || s.primaryZone === "Z" || s.primaryZone === "G" || (s.storageTemp && s.storageTemp.includes("-18")))
          ? "zaledjeno"
          : "ambijent"
      );

      if (regimesSummary[regimeKey]) {
        regimesSummary[regimeKey].grossPalletsYear += sGrossPallets;
        regimesSummary[regimeKey].netNewPalletsYear += sNetNew;
        regimesSummary[regimeKey].nv += sNv;
        regimesSummary[regimeKey].suppliersCount += 1;
      }
    });

    const totalArticles = selectedSuppliers.reduce((acc, s) => acc + (s.articlesCount || 0), 0);
    const maxStores = Math.max(...selectedSuppliers.map((s) => s.storesCount || 0), 218);

    // Mjesečne i sedmične vrijednosti
    const monthlyNv = totalNv / 12;
    const monthlyBoxes = totalBoxes / 12;
    const monthlyGrossPallets = Math.round(totalGrossPalletsYear / 12);
    const monthlyConsolidatedPallets = Math.round(annualConsolidatedPallets / 12);
    const monthlyNetNewPallets = Math.round(annualNetNewPallets / 12);

    const weeklyGrossPallets = +(totalGrossPalletsYear / 52).toFixed(1);
    const weeklyNetNewPallets = +(annualNetNewPallets / 52).toFixed(1);

    // 1. ULAZ / RAMPA LDC
    const palletsPerInboundTruck = 33;
    const monthlyInboundTrucks = Math.ceil(monthlyGrossPallets / palletsPerInboundTruck);
    const weeklyInboundTrucks = (monthlyInboundTrucks / 4.3).toFixed(1);
    const dailyInboundPallets = Math.round(monthlyGrossPallets / 25);

    // 2. SKLADIŠTE & ZALIHE (Regali)
    safetyStockPalletPlaces = Math.round(safetyStockPalletPlaces);
    const primaryStorageZones = [...primaryZonesSet].join(", ");

    // 3. RADNA SNAGA & HEADCOUNT
    const monthlyPickingHours = Math.round(monthlyBoxes / pickingNormBoxesPerHour);
    const requiredFTE = (monthlyPickingHours / 168).toFixed(1);

    // 4. FINANSIJSKI BILANS & ROI
    annualDiscountRevenue = Math.round(annualDiscountRevenue);
    const monthlyDiscountRevenue = Math.round(annualDiscountRevenue / 12);
    const annualWarehouseHandlingCost = Math.round(totalGrossPalletsYear * costPerPallet);

    // Trošak transporta prema radnjama (samo za NETO NOVE palete zahvaljujući konsolidaciji!)
    const estimatedKmPerNetPallet = 12.5; // marginalni km po dodatnoj paleti
    const annualTransportCost = Math.round(annualNetNewPallets * estimatedKmPerNetPallet * costPerKm);

    const annualTotalLogisticsCost = annualWarehouseHandlingCost + annualTransportCost;
    const annualNetBenefit = annualDiscountRevenue - annualTotalLogisticsCost;
    const monthlyNetBenefit = Math.round(annualNetBenefit / 12);
    const roiMarginPct = totalNv > 0 ? (annualNetBenefit / totalNv) * 100 : 0;

    // Sedmični obračun po 3 režima
    const weeklyRegimes = {
      ambijent: {
        newWeeklyGrossPallets: +(regimesSummary.ambijent.grossPalletsYear / 52).toFixed(1),
        newWeeklyNetPallets: +(regimesSummary.ambijent.netNewPalletsYear / 52).toFixed(1),
        truckCapacity: 33,
        suppliersCount: regimesSummary.ambijent.suppliersCount,
      },
      svjeze: {
        newWeeklyGrossPallets: +(regimesSummary.svjeze.grossPalletsYear / 52).toFixed(1),
        newWeeklyNetPallets: +(regimesSummary.svjeze.netNewPalletsYear / 52).toFixed(1),
        truckCapacity: 26,
        suppliersCount: regimesSummary.svjeze.suppliersCount,
      },
      zaledjeno: {
        newWeeklyGrossPallets: +(regimesSummary.zaledjeno.grossPalletsYear / 52).toFixed(1),
        newWeeklyNetPallets: +(regimesSummary.zaledjeno.netNewPalletsYear / 52).toFixed(1),
        truckCapacity: 22,
        suppliersCount: regimesSummary.zaledjeno.suppliersCount,
      },
    };

    return {
      totalNv,
      totalKol,
      totalBoxes,
      totalGrossPalletsYear,
      totalArticles,
      maxStores,
      monthlyNv,
      monthlyBoxes,
      monthlyGrossPallets,
      monthlyConsolidatedPallets,
      monthlyNetNewPallets,
      annualNetNewPallets,
      weeklyGrossPallets,
      weeklyNetNewPallets,
      weeklyRegimes,
      regimesSummary,
      monthlyInboundTrucks,
      weeklyInboundTrucks,
      dailyInboundPallets,
      safetyStockPalletPlaces,
      primaryStorageZones,
      monthlyPickingHours,
      requiredFTE,
      annualDiscountRevenue,
      monthlyDiscountRevenue,
      annualWarehouseHandlingCost,
      annualTransportCost,
      annualTotalLogisticsCost,
      annualNetBenefit,
      monthlyNetBenefit,
      roiMarginPct,
    };
  }, [
    selectedSuppliers,
    settingsMode,
    transitionPhasePct,
    consolidationRatePct,
    safetyStockDays,
    logisticsDiscountPct,
    supplierOverrides,
    pickingNormBoxesPerHour,
    costPerPallet,
    costPerKm,
  ]);

  return (
    <div className="h-full overflow-y-auto space-y-4 p-2 sm:p-3 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800 animate-fadeIn">
      {/* Zaglavlje Modula Tranzicije */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              Modul Tranzicije Dobavljača: Prelazak sa Ambulante na CD
              <Badge variant="outline" className="text-[10px] font-mono text-purple-600 border-purple-500/30">
                Preuzimanje Artikala & Konsolidacija Paleta
              </Badge>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Simulacija preuzimanja distribucije odabranih dobavljača, popuna postojećih paleta ka PJ i projekcija potrebnih resursa
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="text-[10px] font-mono text-purple-600 border-purple-500/30">
            {activeSuppliers.length > 20 ? `Live Model: ${activeSuppliers.length} dobavljača` : "Katalog Dobavljača"}
          </Badge>
          <span className="text-xs font-mono text-slate-500">
            Odabrano: <strong className="text-purple-600 font-bold">{selectedSuppliers.length}</strong>
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleSelectTopN(5)}
              className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950/50 text-slate-700 dark:text-slate-300 transition-colors font-mono"
            >
              Top 5
            </button>
            <button
              type="button"
              onClick={() => handleSelectTopN(10)}
              className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950/50 text-slate-700 dark:text-slate-300 transition-colors font-mono"
            >
              Top 10
            </button>
            <button
              type="button"
              onClick={() => handleSelectTopN(20)}
              className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-purple-950/50 text-slate-700 dark:text-slate-300 transition-colors font-mono"
            >
              Top 20
            </button>
            {selectedSuppliers.length > 1 && (
              <button
                type="button"
                onClick={() => setSelectedSupplierIds(["432004537"])}
                className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-600 transition-colors font-mono flex items-center gap-1"
                title="Vrati na samo Meggle"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Brzi Klasteri Dobavljača */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {activeClusters.map((c) => {
          const isSelected = selectedCluster === c.id;
          const countInCluster = (c.supplierIds || []).length;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectCluster(c)}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-800"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-bold ${isSelected ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                  {c.label.split("(")[0].trim()}
                </span>
                <div className="flex items-center gap-1">
                  {countInCluster > 0 && (
                    <span className={`text-[9px] font-mono px-1 rounded ${isSelected ? "bg-purple-700 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>
                      {countInCluster}
                    </span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </div>
              </div>
              <p className={`text-[10px] line-clamp-2 leading-tight ${isSelected ? "text-purple-100" : "text-slate-500 dark:text-slate-400"}`}>
                {c.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Lista i Odabir Dobavljača sa Pretragom */}
      <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Pretraži dobavljača (npr. Meggle, Dukat, Violeta, Ataco, Nelt, Semko)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <span>Sortiraj:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-slate-700 dark:text-slate-200 focus:outline-none"
              >
                <option value="nv">Promet (NV) ↓</option>
                <option value="pallets">Palete godišnje ↓</option>
                <option value="stores">Broj MPJ ↓</option>
                <option value="name">Naziv (A-Z)</option>
              </select>
            </div>
            <span>
              Prikazano: <strong className="text-slate-800 dark:text-slate-200">{filteredCatalog.length}</strong> od {activeSuppliers.length}
            </span>
          </div>
        </div>

        {/* Mreža kartica dobavljača za odabir */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
          {filteredCatalog.map((s, sIdx) => {
            const isChecked = selectedSupplierIds.includes(s.id);
            return (
              <div
                key={`${s.id}_${sIdx}`}
                onClick={() => handleToggleSupplier(s.id)}
                className={`p-2.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isChecked
                    ? "bg-purple-50/80 dark:bg-purple-950/40 border-purple-500 shadow-sm"
                    : "bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60 hover:bg-white dark:hover:bg-slate-800"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-1.5 mb-1">
                    <span className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1" title={s.name}>
                      {s.shortName}
                    </span>
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                        isChecked ? "bg-purple-600 text-white" : "border border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block line-clamp-1">
                      {s.category}
                    </span>
                    {s.city && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-slate-200/70 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 font-mono">
                        {s.city}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2 font-mono">
                    <span>{s.storesCount} MPJ</span>
                    <span>•</span>
                    <span>{s.articlesCount} art.</span>
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-purple-600 dark:text-purple-400 font-bold">
                    {formatNumberEU(s.annualNvAmb, 0)} KM
                  </span>
                  <span className="text-slate-500">{formatNumberEU(s.estPalletsPerYear, 0)} pal/g</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kontrolni Klizači Parametara Tranzicije */}
      <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-purple-600" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Parametri Tranzicije, Faza i Konsolidacije Paleta
            </h4>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Global vs Individual Mode */}
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]">
              <button
                type="button"
                onClick={() => setSettingsMode("global")}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  settingsMode === "global"
                    ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                Globalni Parametri (Svi)
              </button>
              <button
                type="button"
                onClick={() => setSettingsMode("individual")}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all flex items-center gap-1 ${
                  settingsMode === "individual"
                    ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                <SlidersHorizontal className="w-3 h-3 text-purple-600" />
                Individualno po Dobavljaču ({selectedSuppliers.length})
              </button>
            </div>

            <Badge variant="outline" className="text-[10px] font-mono text-purple-600 border-purple-500/30">
              Marginal Cost Engine
            </Badge>
          </div>
        </div>

        {settingsMode === "global" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 1. Obim Preuzimanja (Fazni Interval) */}
            <div className="space-y-1.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Fazni Obim Preuzimanja:</span>
                <strong className="font-mono text-purple-600 dark:text-purple-400">{transitionPhasePct}%</strong>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                step="5"
                value={transitionPhasePct}
                onChange={(e) => setTransitionPhasePct(parseInt(e.target.value, 10))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>Faza 1 (20%)</span>
                <span>Faza 2 (50%)</span>
                <span>Full (100%)</span>
              </div>
            </div>

            {/* 2. Faktor Konsolidacije Paleta ka PJ */}
            <div className="space-y-1.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1" title="Kutije koje popunjavaju postojeće poluprazne palete ka PJ bez novog mjesta u kamionu">
                  Konsolidacija Paleta: <Info className="w-3 h-3 text-cyan-500" />
                </span>
                <strong className="font-mono text-cyan-600 dark:text-cyan-400">{consolidationRatePct}%</strong>
              </div>
              <input
                type="range"
                min="20"
                max="95"
                step="5"
                value={consolidationRatePct}
                onChange={(e) => setConsolidationRatePct(parseInt(e.target.value, 10))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>20% (Nova pal.)</span>
                <span className="text-cyan-600 font-bold">70% (Mlijeko/Prehr.)</span>
                <span>95% (Kutije)</span>
              </div>
            </div>

            {/* 3. Logistički Rabat Dobavljača */}
            <div className="space-y-1.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Logistički Rabat Dobavljača:</span>
                <strong className="font-mono text-emerald-600 dark:text-emerald-400">+{logisticsDiscountPct.toFixed(1)}%</strong>
              </div>
              <input
                type="range"
                min="1.5"
                max="8.0"
                step="0.1"
                value={logisticsDiscountPct}
                onChange={(e) => setLogisticsDiscountPct(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>1.5%</span>
                <span>4.0% (Prosjek)</span>
                <span>8.0%</span>
              </div>
            </div>

            {/* 4. Dani Sigurnosne Zalihe (Safety Stock) */}
            <div className="space-y-1.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Sigurnosna Zaliha (LDC):</span>
                <strong className="font-mono text-amber-600 dark:text-amber-400">{safetyStockDays} dana</strong>
              </div>
              <input
                type="range"
                min="3"
                max="30"
                step="1"
                value={safetyStockDays}
                onChange={(e) => setSafetyStockDays(parseInt(e.target.value, 10))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                <span>3 dana (JIT)</span>
                <span>10 dana</span>
                <span>30 dana</span>
              </div>
            </div>
          </div>
        ) : (
          /* INDIVIDUAL MODE: Lista kartica za svakog selektovanog dobavljača sa zasebnim klizačima */
          <div className="space-y-3">
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/40 text-[11px] text-purple-800 dark:text-purple-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                Podešavate specifične logističke i komercijalne parametre za svakog od {selectedSuppliers.length} odabranih dobavljača pojedinačno.
              </span>
              <button
                type="button"
                onClick={() => setSupplierOverrides({})}
                className="text-[10px] px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 font-mono border border-purple-300 dark:border-purple-700 hover:bg-purple-100"
              >
                Vrati sve na preporučene vrijednosti
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {selectedSuppliers.map((s, sIdx) => {
                const params = getSupplierParams(s);
                const hasCustomOverride = Boolean(supplierOverrides[s.id]);
                const regime = s.transportRegime || (
                  s.cluster === "mlijecni" || s.cluster === "meso" || s.primaryZone === "S" || s.primaryZone === "M" || s.primaryZone === "V" || s.primaryZone === "J" ? "svjeze" :
                  s.cluster === "zamrznuto" || s.primaryZone === "Z" ? "zaledjeno" : "ambijent"
                );

                return (
                  <div
                    key={`${s.id}_${sIdx}`}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-1.5 border-b border-slate-200/70 dark:border-slate-700 pb-1.5">
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                          {s.shortName || s.name}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Badge variant="outline" className="text-[9px] font-mono px-1 py-0">
                            {regime === "svjeze" ? "Plus" : regime === "zaledjeno" ? "Minus" : "Ambijent"}
                          </Badge>
                          <span>{s.storesCount} MPJ</span>
                          <span>•</span>
                          <span className="font-mono text-purple-600 dark:text-purple-400 font-semibold">
                            {formatNumberEU(s.annualNvAmb, 0)} KM
                          </span>
                        </div>
                      </div>

                      {hasCustomOverride && (
                        <button
                          type="button"
                          onClick={() => resetSupplierParams(s.id)}
                          title="Vrati na default ovog dobavljača"
                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono hover:text-red-600"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 text-[11px]">
                      {/* Faza % */}
                      <div>
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-slate-600 dark:text-slate-400">Obim Faze:</span>
                          <strong className="font-mono text-purple-600 dark:text-purple-400">{params.phasePct}%</strong>
                        </div>
                        <input
                          type="range"
                          min="20"
                          max="100"
                          step="5"
                          value={params.phasePct}
                          onChange={(e) => updateSupplierParam(s.id, "phasePct", parseInt(e.target.value, 10))}
                          className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                        />
                      </div>

                      {/* Konsolidacija % */}
                      <div>
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-slate-600 dark:text-slate-400">Konsolidacija Paleta:</span>
                          <strong className="font-mono text-cyan-600 dark:text-cyan-400">{params.consolidationPct}%</strong>
                        </div>
                        <input
                          type="range"
                          min="20"
                          max="95"
                          step="5"
                          value={params.consolidationPct}
                          onChange={(e) => updateSupplierParam(s.id, "consolidationPct", parseInt(e.target.value, 10))}
                          className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                        />
                      </div>

                      {/* Rabat % */}
                      <div>
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-slate-600 dark:text-slate-400">Logistički Rabat:</span>
                          <strong className="font-mono text-emerald-600 dark:text-emerald-400">+{params.discountPct.toFixed(1)}%</strong>
                        </div>
                        <input
                          type="range"
                          min="1.5"
                          max="8.0"
                          step="0.1"
                          value={params.discountPct}
                          onChange={(e) => updateSupplierParam(s.id, "discountPct", parseFloat(e.target.value))}
                          className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                        />
                      </div>

                      {/* Safety Stock */}
                      <div>
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-slate-600 dark:text-slate-400">Sigurnosna Zaliha:</span>
                          <strong className="font-mono text-amber-600 dark:text-amber-400">{params.safetyStockDays} dana</strong>
                        </div>
                        <input
                          type="range"
                          min="2"
                          max="30"
                          step="1"
                          value={params.safetyStockDays}
                          onChange={(e) => updateSupplierParam(s.id, "safetyStockDays", parseInt(e.target.value, 10))}
                          className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Objašnjenje Konsolidacije Paleta na bazi korisnikovog primjera */}
        <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong>Pravilo marginalne popune paleta:</strong> U simulaciji, od ukupno{" "}
            <strong className="font-mono text-slate-900 dark:text-white">
              {formatNumberEU(simulationMetrics.monthlyGrossPallets, 0)} bruto paleta/mj.
            </strong>{" "}
            odabranih artikala, čak{" "}
            <strong className="font-mono text-cyan-600 dark:text-cyan-400">
              {formatNumberEU(simulationMetrics.monthlyConsolidatedPallets, 0)} paleta
            </strong>{" "}
            se popunjava u već postojeći neiskorišteni prostor na polupraznim paletama prema objektima. Za te kutije{" "}
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              transportni trošak iznosi 0 KM jer ne zauzimaju novo kamionsko mjesto!
            </span>{" "}
            Samo preostalih{" "}
            <strong className="font-mono text-purple-600 dark:text-purple-400">
              {formatNumberEU(simulationMetrics.monthlyNetNewPallets, 0)} neto paleta/mj.
            </strong>{" "}
            stvara fizički novo mjesto u kamionu.
          </div>
        </div>
      </div>

      {/* 4 Ključna Bloka Projekcije Potreba za Realizaciju */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* BLOK 1: Rampa & Prijem u LDC */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-blue-600" /> 1. Ulazna Rampa LDC
            </span>
            <Badge variant="outline" className="text-[10px] font-mono text-blue-600 border-blue-500/30">
              Centralni Prijem
            </Badge>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Mjesečno šlepera (LDC):</span>
              <strong className="font-mono text-blue-600 dark:text-blue-400">
                ~{simulationMetrics.monthlyInboundTrucks} šlepera
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Sedmična frekvencija:</span>
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {simulationMetrics.weeklyInboundTrucks} šlepera/sedm.
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Dnevni prijem paleta:</span>
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                ~{simulationMetrics.dailyInboundPallets} pal/dan
              </strong>
            </div>
            <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 font-mono">
              Zamjenjuje stotine pojedinačnih ambulantnih dostava u {simulationMetrics.maxStores} objekata
            </div>
          </div>
        </div>

        {/* BLOK 2: Skladište & Zalihe */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Warehouse className="w-4 h-4 text-cyan-600" /> 2. Kapacitet Regala
            </span>
            <Badge variant="outline" className="text-[10px] font-mono text-cyan-600 border-cyan-500/30">
              Buffer Zalihe
            </Badge>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Paletnih mjesta (Regali):</span>
              <strong className="font-mono text-cyan-600 dark:text-cyan-400">
                {simulationMetrics.safetyStockPalletPlaces} mjesta
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Buffer sigurnosne zalihe:</span>
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {safetyStockDays} dana pokrivenosti
              </strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Primarne WMS Zone:</span>
              <div className="flex items-center gap-1">
                {(simulationMetrics.primaryStorageZones || "")
                  .split(",")
                  .map((z) => z.trim())
                  .filter(Boolean)
                  .map((z) => (
                    <WmsZoneBadge key={z} code={z} size="md" />
                  ))}
              </div>
            </div>
            <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 font-mono">
              Zahtijeva praćenje rokova i FIFO/FEFO režima u LDC
            </div>
          </div>
        </div>

        {/* BLOK 3: Headcount & Komisioniranje */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-600" /> 3. Radna Snaga (LDC)
            </span>
            <Badge variant="outline" className="text-[10px] font-mono text-amber-600 border-amber-500/30">
              Headcount
            </Badge>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Dodatnih komisionara (FTE):</span>
              <strong className="font-mono text-amber-600 dark:text-amber-400">
                +{simulationMetrics.requiredFTE} radnika
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Radnih sati komisioniranja:</span>
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {formatNumberEU(simulationMetrics.monthlyPickingHours, 0)} h/mj.
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Planirana norma:</span>
              <strong className="font-mono text-slate-800 dark:text-slate-200">
                {pickingNormBoxesPerHour} pak/sat
              </strong>
            </div>
            <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 font-mono">
              Obuhvata picking u LDC i slaganje na prenosnice za MPJ
            </div>
          </div>
        </div>

        {/* BLOK 4: Finansijski Bilans & Dobit */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-emerald-600" /> 4. Finansijski Bilans
            </span>
            <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 border-emerald-500/30">
              Godišnji ROI
            </Badge>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Rabat dobavljača (+{logisticsDiscountPct}%):</span>
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                +{formatNumberEU(simulationMetrics.annualDiscountRevenue, 0)} KM
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Trošak skladišta ({costPerPallet} KM/pal):</span>
              <span className="font-mono text-rose-500">
                -{formatNumberEU(simulationMetrics.annualWarehouseHandlingCost, 0)} KM
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Neto transport ({costPerKm} KM/km):</span>
              <span className="font-mono text-rose-500">
                -{formatNumberEU(simulationMetrics.annualTransportCost, 0)} KM
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 flex justify-between font-bold">
              <span className="text-slate-900 dark:text-white">Neto EBITDA Korist:</span>
              <strong className="font-mono text-emerald-600 dark:text-emerald-400 text-sm">
                +{formatNumberEU(simulationMetrics.annualNetBenefit, 0)} KM/god
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Detaljna Analitička Matrica Odabranih Dobavljača */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#14151B] border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Boxes className="w-4 h-4 text-purple-600" />
            Pregled Preuzetih Artikala i Logističke Karakteristike Dobavljača
          </span>
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
            <span>Režim parametara: <strong className="text-purple-600 font-bold">{settingsMode === "individual" ? "Individualni" : "Globalni"}</strong></span>
            <span>•</span>
            <span>Ukupno preuzeto: {formatNumberEU(simulationMetrics.totalNv, 0)} KM</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-mono text-[11px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Dobavljač & Program</th>
                <th className="py-2.5 px-3">Režim / Zona</th>
                <th className="py-2.5 px-3 text-center">Faza %</th>
                <th className="py-2.5 px-3 text-center">Art / MPJ</th>
                <th className="py-2.5 px-3 text-right">Godišnja Vrijednost</th>
                <th className="py-2.5 px-3 text-right">Bruto Paleta/god</th>
                <th className="py-2.5 px-3 text-right">Apsorpcija (Konsolidacija)</th>
                <th className="py-2.5 px-3 text-right">Neto Nove Palete</th>
                <th className="py-2.5 px-3 text-right">Procijenjeni Rabat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
              {selectedSuppliers.map((s, sIdx) => {
                const params = getSupplierParams(s);
                const factor = params.phasePct / 100;
                const sNv = s.annualNvAmb * factor;
                const sGrossPallets = Math.round((s.estPalletsPerYear || 0) * factor);
                const sConsolidated = Math.round(sGrossPallets * (params.consolidationPct / 100));
                const sNetNew = Math.max(0, sGrossPallets - sConsolidated);
                const sRabat = Math.round(sNv * (params.discountPct / 100));
                const regime = s.transportRegime || (
                  s.cluster === "mlijecni" || s.cluster === "meso" || s.primaryZone === "S" || s.primaryZone === "M" || s.primaryZone === "V" || s.primaryZone === "J" ? "svjeze" :
                  s.cluster === "zamrznuto" || s.primaryZone === "Z" ? "zaledjeno" : "ambijent"
                );

                return (
                  <tr key={`${s.id}_${sIdx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-800 dark:text-slate-100">{s.name}</div>
                      <span className="text-[10px] text-slate-500">{s.category} • Režim: {s.storageTemp}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1">
                        <Badge
                          variant="outline"
                          className={`text-[9px] font-mono ${
                            regime === "svjeze"
                              ? "text-blue-600 border-blue-400 bg-blue-50/50 dark:bg-blue-950/30"
                              : regime === "zaledjeno"
                              ? "text-cyan-600 border-cyan-400 bg-cyan-50/50 dark:bg-cyan-950/30"
                              : "text-amber-600 border-amber-400 bg-amber-50/50 dark:bg-amber-950/30"
                          }`}
                        >
                          {regime === "svjeze" ? "Plus" : regime === "zaledjeno" ? "Minus" : "Ambijent"}
                        </Badge>
                        {s.primaryZone && <WmsZoneBadge code={s.primaryZone} size="md" />}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">
                      <span className="font-semibold text-purple-600 dark:text-purple-400">{params.phasePct}%</span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-500">
                      {s.articlesCount} / {s.storesCount}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-purple-600 dark:text-purple-400">
                      {formatNumberEU(sNv, 0)} KM
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700 dark:text-slate-300">
                      {formatNumberEU(sGrossPallets, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-cyan-600 dark:text-cyan-400 font-bold">
                      {formatNumberEU(sConsolidated, 0)} pal ({params.consolidationPct}%)
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-amber-600 dark:text-amber-400 font-bold">
                      {formatNumberEU(sNetNew, 0)} pal
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatNumberEU(sRabat, 0)} KM ({params.discountPct}%)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* NOVI MODUL: Sedmični Obračun Transportnog Opterećenja ka MPJ (Ambijent, Plus, Minus) */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm space-y-3 p-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                Sedmično Opterećenje Transporta LDC prema MPJ: 3 Transportna Režima
                <Badge variant="outline" className="text-[10px] font-mono text-blue-600 border-blue-500/30">
                  TMS Route Planning Ready
                </Badge>
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Prikaz sedmičnog protoka paleta i potrebnih kamionskih tura po LDC centrima i maloprodajnim objektima (MPJ) sa mogućnošću provjere rasterećenja ruta
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500 font-medium">Režim:</span>
            <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold">
              <button
                type="button"
                onClick={() => setRegimeFilter("all")}
                className={`px-2 py-0.5 rounded ${regimeFilter === "all" ? "bg-white dark:bg-slate-900 text-blue-600 shadow-sm font-bold" : "text-slate-600 dark:text-slate-400"}`}
              >
                Svi Režimi
              </button>
              <button
                type="button"
                onClick={() => setRegimeFilter("ambijent")}
                className={`px-2 py-0.5 rounded flex items-center gap-1 ${regimeFilter === "ambijent" ? "bg-white dark:bg-slate-900 text-amber-600 shadow-sm font-bold" : "text-slate-600 dark:text-slate-400"}`}
              >
                <Sun className="w-2.5 h-2.5 text-amber-500" /> Ambijent
              </button>
              <button
                type="button"
                onClick={() => setRegimeFilter("svjeze")}
                className={`px-2 py-0.5 rounded flex items-center gap-1 ${regimeFilter === "svjeze" ? "bg-white dark:bg-slate-900 text-blue-600 shadow-sm font-bold" : "text-slate-600 dark:text-slate-400"}`}
              >
                <Flame className="w-2.5 h-2.5 text-blue-500" /> Plus
              </button>
              <button
                type="button"
                onClick={() => setRegimeFilter("zaledjeno")}
                className={`px-2 py-0.5 rounded flex items-center gap-1 ${regimeFilter === "zaledjeno" ? "bg-white dark:bg-slate-900 text-cyan-600 shadow-sm font-bold" : "text-slate-600 dark:text-slate-400"}`}
              >
                <Snowflake className="w-2.5 h-2.5 text-cyan-500" /> Minus
              </button>
            </div>
          </div>
        </div>

        {/* 3 KPI Kartice Režima Transporta */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Ambijentalni Transport */}
          <div className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 space-y-2">
            <div className="flex items-center justify-between border-b border-amber-200/60 dark:border-amber-900/40 pb-1.5">
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 uppercase tracking-wide">
                <Sun className="w-4 h-4 text-amber-500" /> Ambijent (Suha Hrana, Pića, Hemija)
              </span>
              <Badge variant="outline" className="text-[10px] font-mono text-amber-700 dark:text-amber-300 border-amber-300">
                15-25°C
              </Badge>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Nove sedmične palete (Bruto):</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  +{simulationMetrics.weeklyRegimes.ambijent.newWeeklyGrossPallets} pal/sedm.
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Neto novo opterećenje kamiona:</span>
                <strong className="font-mono text-amber-600 dark:text-amber-400">
                  +{simulationMetrics.weeklyRegimes.ambijent.newWeeklyNetPallets} pal/sedm.
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Ekvivalent dodatnih šlepera:</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  ~{(simulationMetrics.weeklyRegimes.ambijent.newWeeklyNetPallets / 33).toFixed(1)} tura/sedm. (kap. 33)
                </strong>
              </div>
              <div className="pt-1 border-t border-amber-200/50 dark:border-amber-900/40 text-[10px] text-amber-700/80 dark:text-amber-400 font-mono">
                {simulationMetrics.weeklyRegimes.ambijent.suppliersCount} odabranih dobavljača u ovom režimu
              </div>
            </div>
          </div>

          {/* 2. Režim Plus (2-4°C) */}
          <div className="p-3 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/50 space-y-2">
            <div className="flex items-center justify-between border-b border-blue-200/60 dark:border-blue-900/40 pb-1.5">
              <span className="text-xs font-bold text-blue-900 dark:text-blue-200 flex items-center gap-1.5 uppercase tracking-wide">
                <Flame className="w-4 h-4 text-blue-500" /> Plus (Mlijeko, Meso, Delikates)
              </span>
              <Badge variant="outline" className="text-[10px] font-mono text-blue-700 dark:text-blue-300 border-blue-300">
                2-4°C
              </Badge>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Nove sedmične palete (Bruto):</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  +{simulationMetrics.weeklyRegimes.svjeze.newWeeklyGrossPallets} pal/sedm.
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Neto novo opterećenje kamiona:</span>
                <strong className="font-mono text-blue-600 dark:text-blue-400">
                  +{simulationMetrics.weeklyRegimes.svjeze.newWeeklyNetPallets} pal/sedm.
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Ekvivalent termo kamiona:</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  ~{(simulationMetrics.weeklyRegimes.svjeze.newWeeklyNetPallets / 26).toFixed(1)} tura/sedm. (kap. 26)
                </strong>
              </div>
              <div className="pt-1 border-t border-blue-200/50 dark:border-blue-900/40 text-[10px] text-blue-700/80 dark:text-blue-400 font-mono">
                {simulationMetrics.weeklyRegimes.svjeze.suppliersCount} odabranih dobavljača u ovom režimu
              </div>
            </div>
          </div>

          {/* 3. Režim Minus (-18°C) */}
          <div className="p-3 rounded-xl bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200/80 dark:border-cyan-900/50 space-y-2">
            <div className="flex items-center justify-between border-b border-cyan-200/60 dark:border-cyan-900/40 pb-1.5">
              <span className="text-xs font-bold text-cyan-900 dark:text-cyan-200 flex items-center gap-1.5 uppercase tracking-wide">
                <Snowflake className="w-4 h-4 text-cyan-500" /> Minus (Ledo, Sladoled, Smrznuto)
              </span>
              <Badge variant="outline" className="text-[10px] font-mono text-cyan-700 dark:text-cyan-300 border-cyan-300">
                -18°C
              </Badge>
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Nove sedmične palete (Bruto):</span>
                <strong className="font-mono text-slate-900 dark:text-white">
                  +{simulationMetrics.weeklyRegimes.zaledjeno.newWeeklyGrossPallets} pal/sedm.
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Neto novo opterećenje kamiona:</span>
                <strong className="font-mono text-cyan-600 dark:text-cyan-400">
                  +{simulationMetrics.weeklyRegimes.zaledjeno.newWeeklyNetPallets} pal/sedm.
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Ekvivalent furgona/hladnjača:</span>
                <strong className="font-mono text-slate-800 dark:text-slate-200">
                  ~{(simulationMetrics.weeklyRegimes.zaledjeno.newWeeklyNetPallets / 22).toFixed(1)} tura/sedm. (kap. 22)
                </strong>
              </div>
              <div className="pt-1 border-t border-cyan-200/50 dark:border-cyan-900/40 text-[10px] text-cyan-700/80 dark:text-cyan-400 font-mono">
                {simulationMetrics.weeklyRegimes.zaledjeno.suppliersCount} odabranih dobavljača u ovom režimu
              </div>
            </div>
          </div>
        </div>

        {/* Tabelarni hijerarhijski prikaz po Distributivnim Centrima (LDC) sa predefinisanim rutama i objektima sa mape */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mt-2">
          <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-blue-600" />
                Operativna Distribucija: LDC Tuzla & LDC Sarajevo (Aktivna Mreža)
              </span>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Stvarna distribucija MPJ objekata vezanih na LDC Tuzla i LDC Sarajevo sa predefinisanim rutama za TMS analizu raspoloživog kapaciteta
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-xs">
                <Search className="w-3 h-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Pretraži rutu ili MPJ (npr. Ilidža, Kalesija, Zenica)..."
                  value={mpjSearchQuery}
                  onChange={(e) => setMpjSearchQuery(e.target.value)}
                  className="bg-transparent text-[11px] focus:outline-none w-48"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setExpandedLdc({ "LDC Tuzla": true, "LDC Sarajevo": true });
                  setExpandedRoutes({ "TZ-R1": true, "TZ-R2": true, "TZ-R3": true, "SA-R1": true, "SA-R2": true, "SA-R3": true });
                }}
                className="text-[10px] px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono"
              >
                Expand Sve
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpandedLdc({});
                  setExpandedRoutes({});
                }}
                className="text-[10px] px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono"
              >
                Kolabiraj
              </button>
            </div>
          </div>

          {/* LDC Centri: Isključivo LDC Tuzla i LDC Sarajevo */}
          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {[
              {
                id: "LDC Tuzla",
                name: "LDC Tuzla (Centralni LDC - Industrijska Zona Sjever)",
                city: "Tuzla",
                share: 0.65, // 149 aktivnih MPJ objekata (~65% mreže)
                baseTrucks: 132,
                basePalletsWeek: 3450,
                color: "#10b981",
                routes: [
                  {
                    id: "TZ-R1",
                    name: "Ruta TZ-01: Tuzla Grad & Spreča (Stupine, Šićki Brod, Tojšići, Kalesija)",
                    cities: ["TUZLA", "KALESIJA", "TOJŠIĆI"],
                    routeDistanceKm: 42,
                    standardTruckCapacity: 28,
                    baseWeeklyRuns: 24,
                  },
                  {
                    id: "TZ-R2",
                    name: "Ruta TZ-02: Sjever & Posavina (Srebrenik, Gradačac, Brčko, Orašje)",
                    cities: ["SREBRENIK", "GRADAČAC", "BRČKO", "ORAŠJE", "ČELIĆ"],
                    routeDistanceKm: 115,
                    standardTruckCapacity: 33,
                    baseWeeklyRuns: 18,
                  },
                  {
                    id: "TZ-R3",
                    name: "Ruta TZ-03: Majevica & Semberija (Bijeljina, Janja, Ugljevik, Teočak, Zvornik)",
                    cities: ["BIJELJINA", "JANJA", "UGLJEVIK", "TEOČAK", "ZVORNIK"],
                    routeDistanceKm: 140,
                    standardTruckCapacity: 33,
                    baseWeeklyRuns: 16,
                  },
                  {
                    id: "TZ-R4",
                    name: "Ruta TZ-04: Rudarska & Južna Regija (Živinice, Banovići, Kladanj, Olovo)",
                    cities: ["ŽIVINICE", "BANOVIĆI", "KLADANJ", "OLOVO"],
                    routeDistanceKm: 75,
                    standardTruckCapacity: 26,
                    baseWeeklyRuns: 20,
                  },
                  {
                    id: "TZ-R5",
                    name: "Ruta TZ-05: Zapadna Bosna & Doboj (Lukavac, Gračanica, Doboj, Maglaj, Teslić)",
                    cities: ["LUKAVAC", "GRAČANICA", "DOBOJ", "MAGLAJ", "TESLIĆ", "TEŠANJ"],
                    routeDistanceKm: 95,
                    standardTruckCapacity: 30,
                    baseWeeklyRuns: 22,
                  },
                  {
                    id: "TZ-R6",
                    name: "Ruta TZ-06: Krajina Tranzit (Bihać, Cazin, Bosanska Krupa, Prijedor)",
                    cities: ["BIHAĆ", "CAZIN", "BOSANSKA KRUPA", "VELIKA KLADUŠA", "PRIJEDOR", "SANSKI MOST", "KOZARSKA DUBICA"],
                    routeDistanceKm: 290,
                    standardTruckCapacity: 33,
                    baseWeeklyRuns: 14,
                  },
                ],
              },
              {
                id: "LDC Sarajevo",
                name: "LDC Sarajevo (Zapadni Terminal)",
                city: "Sarajevo",
                share: 0.35, // 76 aktivnih MPJ objekata (~35% mreže)
                baseTrucks: 88,
                basePalletsWeek: 2180,
                color: "#06b6d4",
                routes: [
                  {
                    id: "SA-R1",
                    name: "Ruta SA-01: Sarajevo Grad & Kanton (Ilidža, Hadžići, Vogošća, Ilijaš)",
                    cities: ["SARAJEVO", "ILIDŽA", "HADŽIĆI", "VOGOŠĆA", "ILIJAŠ", "HRASNICA", "DOBRINJA", "ISTOČNO SARAJEVO"],
                    routeDistanceKm: 38,
                    standardTruckCapacity: 28,
                    baseWeeklyRuns: 34,
                  },
                  {
                    id: "SA-R2",
                    name: "Ruta SA-02: Zenički Sliv & Lašva (Visoko, Kakanj, Zenica, Travnik, Vitez)",
                    cities: ["VISOKO", "BREZA", "KAKANJ", "ZENICA", "VITEZ", "BUSOVAČA", "TRAVNIK", "TURBE-TRAVNIK"],
                    routeDistanceKm: 85,
                    standardTruckCapacity: 30,
                    baseWeeklyRuns: 22,
                  },
                  {
                    id: "SA-R3",
                    name: "Ruta SA-03: Vrbas & Srednja Bosna (Kiseljak, Bugojno, Gornji Vakuf, Jajce)",
                    cities: ["KISELJAK", "BUGOJNO", "DONJI VAKUF", "GORNJI VAKUF USKOPLJE", "JAJCE"],
                    routeDistanceKm: 130,
                    standardTruckCapacity: 26,
                    baseWeeklyRuns: 12,
                  },
                  {
                    id: "SA-R4",
                    name: "Ruta SA-04: Hercegovina Koridor (Konjic, Jablanica, Mostar, Čitluk, Neum)",
                    cities: ["KONJIC", "JABLANICA", "MOSTAR", "ČITLUK", "NEUM", "TREBINJE"],
                    routeDistanceKm: 165,
                    standardTruckCapacity: 33,
                    baseWeeklyRuns: 14,
                  },
                  {
                    id: "SA-R5",
                    name: "Ruta SA-05: Podrinje Tranzit (Goražde)",
                    cities: ["GORAŽDE"],
                    routeDistanceKm: 98,
                    standardTruckCapacity: 22,
                    baseWeeklyRuns: 6,
                  },
                ],
              },
            ].map((ldc) => {
              const isExpanded = Boolean(expandedLdc[ldc.id]);

              // Sedmične palete po režimima za ovaj LDC
              const ldcAmbGross = +(simulationMetrics.weeklyRegimes.ambijent.newWeeklyGrossPallets * ldc.share).toFixed(1);
              const ldcAmbNet = +(simulationMetrics.weeklyRegimes.ambijent.newWeeklyNetPallets * ldc.share).toFixed(1);

              const ldcSvjezeGross = +(simulationMetrics.weeklyRegimes.svjeze.newWeeklyGrossPallets * ldc.share).toFixed(1);
              const ldcSvjezeNet = +(simulationMetrics.weeklyRegimes.svjeze.newWeeklyNetPallets * ldc.share).toFixed(1);

              const ldcZaledjenoGross = +(simulationMetrics.weeklyRegimes.zaledjeno.newWeeklyGrossPallets * ldc.share).toFixed(1);
              const ldcZaledjenoNet = +(simulationMetrics.weeklyRegimes.zaledjeno.newWeeklyNetPallets * ldc.share).toFixed(1);

              const totalNewNetPallets = +(ldcAmbNet + ldcSvjezeNet + ldcZaledjenoNet).toFixed(1);
              const totalNewGrossPallets = +(ldcAmbGross + ldcSvjezeGross + ldcZaledjenoGross).toFixed(1);
              const projWeeklyTrucks = +(ldc.baseTrucks + totalNewNetPallets / 26).toFixed(1);

              // Svi MPJ objekti koji pripadaju ovom LDC-u iz mape (dbo.Info_PJ)
              const storesInThisLdc = pjStores.filter(
                (s) => s.region === ldc.id && s.type === "MP" && s.isActive
              );

              return (
                <div key={ldc.id} className="bg-white dark:bg-slate-900 transition-colors">
                  {/* Glavno zaglavlje LDC-a */}
                  <div
                    onClick={() => toggleLdcExpand(ldc.id)}
                    className="p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {isExpanded ? <ChevronDown className="w-4 h-4 text-blue-600" /> : <ChevronRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ldc.color }} />
                          {ldc.name}
                          <Badge variant="outline" className="text-[10px] font-mono text-purple-600 border-purple-500/30">
                            {storesInThisLdc.length} aktivnih MPJ ({ldc.routes.length} ruta)
                          </Badge>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          Baza CD dostava: {ldc.basePalletsWeek} pal/sedm. • ~{ldc.baseTrucks} tura/sedm. ka {storesInThisLdc.length} objekata
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                      {/* Ambijent info */}
                      {(regimeFilter === "all" || regimeFilter === "ambijent") && (
                        <div className="text-right">
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 block font-sans">Ambijent Novo:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">+{ldcAmbNet} pal</span>
                          <span className="text-[10px] text-slate-400 block">({ldcAmbGross} bruto)</span>
                        </div>
                      )}

                      {/* Plus info */}
                      {(regimeFilter === "all" || regimeFilter === "svjeze") && (
                        <div className="text-right">
                          <span className="text-[10px] text-blue-600 dark:text-blue-400 block font-sans">Plus:</span>
                          <span className="font-bold text-blue-600 dark:text-blue-400">+{ldcSvjezeNet} pal</span>
                          <span className="text-[10px] text-slate-400 block">({ldcSvjezeGross} bruto)</span>
                        </div>
                      )}

                      {/* Minus info */}
                      {(regimeFilter === "all" || regimeFilter === "zaledjeno") && (
                        <div className="text-right">
                          <span className="text-[10px] text-cyan-600 dark:text-cyan-400 block font-sans">Minus:</span>
                          <span className="font-bold text-cyan-600 dark:text-cyan-400">+{ldcZaledjenoNet} pal</span>
                          <span className="text-[10px] text-slate-400 block">({ldcZaledjenoGross} bruto)</span>
                        </div>
                      )}

                      {/* Ukupni uticaj na kamione */}
                      <div className="text-right pl-2 border-l border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] text-emerald-600 block font-sans">Projicirano Ukupno:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                          {projWeeklyTrucks} tura/sedm.
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          +{totalNewNetPallets} neto pal/sedm.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Expandirani detalji sa Predefinisanim Rutama i MPJ objektima */}
                  {isExpanded && (
                    <div className="p-3 bg-slate-50/70 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 font-mono px-1 gap-1">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                          <Navigation className="w-3.5 h-3.5 text-blue-600" />
                          Predefinisane Rute Distribucije prema TMS rasporedu za {ldc.name}:
                        </span>
                        <span>Kliknite na rutu za prikaz njenih MPJ objekata i vizuelne mape</span>
                      </div>

                      {/* LISTA PREDEFINISANIH RUTA */}
                      <div className="space-y-2">
                        {ldc.routes.map((route) => {
                          const isRouteExpanded = Boolean(expandedRoutes[route.id]);
                          const isMapActive = activeMapRoute?.id === route.id;

                          // Filtriranje MPJ objekata koji pripadaju gradovima ove rute
                          const routeStores = storesInThisLdc.filter((s) => {
                            const inCity = route.cities.some((c) => (s.city || "").toUpperCase().includes(c));
                            const matchesSearch =
                              !mpjSearchQuery ||
                              (s.name || "").toLowerCase().includes(mpjSearchQuery.toLowerCase()) ||
                              (s.city || "").toLowerCase().includes(mpjSearchQuery.toLowerCase()) ||
                              String(s.id).includes(mpjSearchQuery);
                            return inCity && matchesSearch;
                          });

                          // Težinski udio rute unutar LDC-a
                          const routeWeight = +(routeStores.length / Math.max(storesInThisLdc.length, 1)).toFixed(2);
                          const routeNetPallets = +(totalNewNetPallets * (routeWeight || 0.15)).toFixed(1);
                          const routeGrossPallets = +(totalNewGrossPallets * (routeWeight || 0.15)).toFixed(1);
                          const routeAmbNet = +(ldcAmbNet * (routeWeight || 0.15)).toFixed(1);
                          const routeAmbGross = +(ldcAmbGross * (routeWeight || 0.15)).toFixed(1);
                          const routeSvjezeNet = +(ldcSvjezeNet * (routeWeight || 0.15)).toFixed(1);
                          const routeSvjezeGross = +(ldcSvjezeGross * (routeWeight || 0.15)).toFixed(1);
                          const routeZaledjenoNet = +(ldcZaledjenoNet * (routeWeight || 0.15)).toFixed(1);
                          const routeZaledjenoGross = +(ldcZaledjenoGross * (routeWeight || 0.15)).toFixed(1);

                          // Kalkulacija opterećenja kamiona po isporuci na ruti
                          const baseWeeklyRuns = route.baseWeeklyRuns || 18;
                          const avgPalletPerRun = +((routeNetPallets / baseWeeklyRuns) || 0).toFixed(1);
                          const truckCapacity = route.standardTruckCapacity || 30;
                          const estimatedTruckRunsNeeded = Math.ceil(routeNetPallets / (truckCapacity * 0.85));

                          // Procjena opterećenja rute u TMS-u i potrebe za dispečerskim rasterećenjem
                          const routeOverload = routeNetPallets > 14;
                          const routeHasCapacity = routeNetPallets <= 7;
                          const needsMoreRoutes = routeNetPallets > 18; // Preko 18 novih paleta sedmično zahtijeva razbijanje rute na više manjih

                          return (
                            <div
                              key={route.id}
                              className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
                            >
                              {/* Zaglavlje Pojedinačne Rute */}
                              <div className="p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/70 transition-colors">
                                <div
                                  onClick={() => toggleRouteExpand(route.id)}
                                  className="flex items-center gap-2 cursor-pointer flex-1"
                                >
                                  <div className="p-1 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                    {isRouteExpanded ? <ChevronDown className="w-3.5 h-3.5 text-blue-600" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                  </div>
                                  <div>
                                    <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                                      <span>{route.name}</span>
                                      <Badge variant="outline" className="text-[9px] font-mono">
                                        {routeStores.length} MPJ
                                      </Badge>
                                      <span className="text-[10px] text-slate-400 font-mono">~{route.routeDistanceKm} km</span>
                                      {needsMoreRoutes && (
                                        <Badge variant="outline" className="text-[9px] font-mono bg-amber-500/10 text-amber-600 border-amber-500/30">
                                          Preporuka: Podjela na +2 pod-rute
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="text-[10px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5 font-mono">
                                      <span>Frekvencija: <strong className="text-slate-700 dark:text-slate-300">{route.baseWeeklyRuns} tura/sedm.</strong></span>
                                      <span>•</span>
                                      <span>Kamion: <strong className="text-slate-700 dark:text-slate-300">{route.standardTruckCapacity} pal</strong></span>
                                      <span>•</span>
                                      <span>Dodatno opterećenje: <strong className="text-purple-600">+{routeNetPallets} neto ({routeGrossPallets} bruto) pal/sedm.</strong></span>
                                      <span>•</span>
                                      <span className="text-blue-600 font-semibold bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded">
                                        ~+{avgPalletPerRun} pal/turi kamiona
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 justify-end">
                                  {/* Dugme za vizuelni prikaz na mapi */}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveMapRoute(isMapActive ? null : { ...route, stores: routeStores, ldcId: ldc.id });
                                    }}
                                    className={`text-[10px] px-2 py-1 rounded-md font-mono flex items-center gap-1 transition-all ${
                                      isMapActive
                                        ? "bg-blue-600 text-white shadow-sm"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 border border-slate-200 dark:border-slate-700"
                                    }`}
                                    title="Prikaži vizuelnu mapu rute i njenih objekata"
                                  >
                                    <MapIcon className="w-3 h-3" />
                                    <span>{isMapActive ? "Sakrij Mapu Rute" : "Visual Mape Rute"}</span>
                                  </button>

                                  {/* Status kapaciteta rute za TMS */}
                                  <div className="font-mono text-right text-xs">
                                    {routeHasCapacity ? (
                                      <Badge variant="outline" className="text-[9px] text-emerald-600 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30">
                                        Raspoloživ kapacitet (+{routeNetPallets} pal)
                                      </Badge>
                                    ) : needsMoreRoutes ? (
                                      <Badge variant="outline" className="text-[9px] text-rose-600 border-rose-400 bg-rose-50 dark:bg-rose-950/30">
                                        Potrebno raslojavanje ruta (+{routeNetPallets} pal)
                                      </Badge>
                                    ) : routeOverload ? (
                                      <Badge variant="outline" className="text-[9px] text-amber-600 border-amber-400 bg-amber-50 dark:bg-amber-950/30">
                                        Re-routing / Popunjenost (+{routeNetPallets} pal)
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline" className="text-[9px] text-blue-600 border-blue-400 bg-blue-50 dark:bg-blue-950/30">
                                        Optimalna popuna (+{routeNetPallets} pal)
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* VIZUELNI PRIKAZ MAPE RUTE (INTERAKTIVNA MINI MAPA SA TAČKAMA OBJEKATA) */}
                              {isMapActive && (
                                <div className="p-3 bg-slate-900 text-slate-100 border-t border-slate-800 space-y-2 animate-fadeIn">
                                  <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-1.5">
                                    <div className="flex items-center gap-2">
                                      <MapPin className="w-3.5 h-3.5 text-blue-400" />
                                      <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                                        Vizuelna Ruta: {route.name}
                                      </span>
                                    </div>
                                    <span className="text-[10px] font-mono text-slate-400">
                                      {routeStores.filter((s) => s.lat && s.lng).length} geolociranih MPJ objekata duž trase
                                    </span>
                                  </div>

                                  {/* Interaktivna traka sa redoslijedom i vizuelnim tokom stanica na ruti */}
                                  <div className="flex items-center gap-1.5 overflow-x-auto py-2 px-1">
                                    {/* Početna tačka: LDC Hub */}
                                    <div className="flex items-center gap-1 shrink-0 px-2.5 py-1.5 rounded-lg bg-blue-950/80 border border-blue-700/60 text-blue-200 text-[10px] font-mono">
                                      <Warehouse className="w-3.5 h-3.5 text-blue-400" />
                                      <span className="font-bold">{ldc.id} (Polazna Rampa)</span>
                                    </div>
                                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />

                                    {/* Stanice / Objekti duž rute */}
                                    {routeStores.slice(0, 8).map((st, sIdx) => (
                                      <React.Fragment key={st.id}>
                                        <div className="flex flex-col shrink-0 px-2 py-1 rounded-md bg-slate-800/90 border border-slate-700 text-[10px]">
                                          <div className="flex items-center gap-1">
                                            <Store className="w-3 h-3 text-emerald-400" />
                                            <strong className="text-white line-clamp-1 max-w-[130px]" title={st.name}>
                                              {st.shortName || st.name}
                                            </strong>
                                          </div>
                                          <div className="text-[9px] text-slate-400 font-mono mt-0.5 flex items-center justify-between">
                                            <span>{st.city}</span>
                                            <span className="text-emerald-400">+{((routeNetPallets / routeStores.length) || 0.5).toFixed(1)} pal</span>
                                          </div>
                                        </div>
                                        {sIdx < Math.min(routeStores.length - 1, 7) && (
                                          <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />
                                        )}
                                      </React.Fragment>
                                    ))}

                                    {routeStores.length > 8 && (
                                      <span className="text-[10px] text-slate-400 font-mono shrink-0 pl-1">
                                        + još {routeStores.length - 8} objekata
                                      </span>
                                    )}
                                  </div>

                                  {/* Link ka punoj GIS mapi */}
                                  <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[10px] text-slate-400 font-mono">
                                    <span>Koordinate rute preuzete iz GIS registra `dbo.Info_PJ`</span>
                                    <a
                                      href={`/mapa?region=${encodeURIComponent(ldc.id)}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-blue-400 hover:text-blue-300 underline flex items-center gap-1"
                                    >
                                      Otvori cjelokupnu interaktivnu kartu BiH <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  </div>
                                </div>
                              )}

                              {/* TABELA MPJ OBJEKATA UNUTAR OVE RUTE */}
                              {isRouteExpanded && (
                                <div className="p-2.5 bg-slate-50/50 dark:bg-slate-950/30 border-t border-slate-200 dark:border-slate-800">
                                  <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                                    <table className="w-full text-[11px] text-left border-collapse">
                                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-700">
                                        <tr>
                                          <th className="py-1.5 px-2.5">Šifra & Objekat (MPJ)</th>
                                          <th className="py-1.5 px-2.5">Grad / Lokacija</th>
                                          <th className="py-1.5 px-2.5 text-center">Frekvencija Isporuka (sedm.)</th>
                                          <th className="py-1.5 px-2.5 text-right">Baza Pal/sedm</th>
                                          <th className="py-1.5 px-2.5 text-right text-amber-600">Ambijent (+novo)</th>
                                          <th className="py-1.5 px-2.5 text-right text-blue-600">Plus (+novo)</th>
                                          <th className="py-1.5 px-2.5 text-right text-cyan-600">Minus (+novo)</th>
                                          <th className="py-1.5 px-2.5 text-right text-purple-600 font-bold">Ukupno Novo/sedm</th>
                                          <th className="py-1.5 px-2.5 text-right font-bold text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/60">Prosječno Paleta / Isporuka</th>
                                          <th className="py-1.5 px-2.5 text-right">TMS Status Objekta</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                                        {routeStores.map((st) => {
                                          // Proračun srazmjernog prirasta za ovaj MPJ
                                          const storeShareInRoute = 1 / Math.max(routeStores.length, 1);
                                          const storeAmb = +(routeAmbNet * storeShareInRoute).toFixed(1);
                                          const storeSvjeze = +(routeSvjezeNet * storeShareInRoute).toFixed(1);
                                          const storeZaledjeno = +(routeZaledjenoNet * storeShareInRoute).toFixed(1);
                                          const storeTotalNew = +(storeAmb + storeSvjeze + storeZaledjeno).toFixed(1);
                                          const basePallet = Math.round(14 + (st.surfaceM2 || 400) / 70);

                                          // Modeliranje sedmične frekvencije isporuka po režimima za dati MPJ (ambijent, svježe, smrznuto)
                                          const storeNumericId = parseInt(st.id, 10);
                                          const storePlan = DISTRIBUTION_PLAN_BY_PJ[st.id] || DISTRIBUTION_PLAN_BY_PJ[storeNumericId];

                                          const isHiper = (st.surfaceM2 || 400) >= 1200;
                                          const isSuper = (st.surfaceM2 || 400) >= 600 && !isHiper;

                                          // Koristi stvarni plan distribucije ako postoji za objekat, inače fallback na profil površine
                                          const ambRuns = storePlan?.ambRuns ?? (isHiper ? 4 : isSuper ? 3 : 2);
                                          const svjezeRuns = storePlan?.svjezeRuns ?? (isHiper ? 3 : isSuper ? 2 : 2);
                                          const zaledjenoRuns = storePlan?.minusRuns ?? 1;
                                          const totalRuns = storePlan?.totalRuns ?? (ambRuns + svjezeRuns + zaledjenoRuns);

                                          // Raspodjela paleta po pojedinačnoj isporuci
                                          const basePerRun = +(basePallet / Math.max(totalRuns, 1)).toFixed(1);
                                          const newPerRun = +(storeTotalNew / Math.max(totalRuns, 1)).toFixed(1);
                                          const totalPerRun = +(basePerRun + newPerRun).toFixed(1);

                                          const hasCapacity = storeTotalNew <= 1.5;
                                          const isHigh = storeTotalNew > 3.0;

                                          return (
                                            <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                              <td className="py-1.5 px-2.5 font-medium text-slate-900 dark:text-slate-200 flex items-center gap-1.5">
                                                <Store className="w-3 h-3 text-slate-400" />
                                                <span className="font-mono text-slate-500 font-semibold">{st.id}</span>
                                                <span className="line-clamp-1">{st.name}</span>
                                              </td>
                                              <td className="py-1.5 px-2.5 text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                                                {st.city}
                                              </td>
                                              <td className="py-1.5 px-2.5 text-center font-mono text-[10px]">
                                                <div className="flex items-center justify-center gap-1 flex-wrap">
                                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold" title="Ambijentalne isporuke sedmično">
                                                    {ambRuns}x Amb
                                                  </span>
                                                  <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold" title="Isporuke u režimu Plus (+2°C do +4°C) sedmično">
                                                    {svjezeRuns}x Plus
                                                  </span>
                                                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-semibold" title="Isporuke u režimu Minus (-18°C) sedmično">
                                                    {zaledjenoRuns}x Minus
                                                  </span>
                                                  {storePlan && (
                                                    <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-300/40" title="Verifikovano iz zvaničnog Plana distribucije">
                                                      Plan
                                                    </span>
                                                  )}
                                                </div>
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                                                {basePallet} pal
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono text-amber-600 dark:text-amber-400">
                                                +{storeAmb}
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono text-blue-600 dark:text-blue-400 font-semibold">
                                                +{storeSvjeze}
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono text-cyan-600 dark:text-cyan-400">
                                                +{storeZaledjeno}
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono font-bold text-purple-600 dark:text-purple-400">
                                                +{storeTotalNew} pal/sedm.
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono bg-slate-50 dark:bg-slate-800/40">
                                                <div className="flex flex-col items-end">
                                                  <strong className="text-slate-900 dark:text-white font-bold">{totalPerRun} pal/isporuci</strong>
                                                  <span className="text-[9px] text-purple-600 font-semibold">({basePerRun} baza + {newPerRun} novo)</span>
                                                </div>
                                              </td>
                                              <td className="py-1.5 px-2.5 text-right font-mono">
                                                {hasCapacity ? (
                                                  <Badge variant="outline" className="text-[9px] text-emerald-600 border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30">
                                                    Raspoloživ kapacitet (+{storeTotalNew} pal)
                                                  </Badge>
                                                ) : isHigh ? (
                                                  <Badge variant="outline" className="text-[9px] text-amber-600 border-amber-400 bg-amber-50 dark:bg-amber-950/30">
                                                    Znatna dopuna (+{storeTotalNew} pal)
                                                  </Badge>
                                                ) : (
                                                  <Badge variant="outline" className="text-[9px] text-blue-600 border-blue-400 bg-blue-50 dark:bg-blue-950/30">
                                                    Popuna (+{storeTotalNew} pal)
                                                  </Badge>
                                                )}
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
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
