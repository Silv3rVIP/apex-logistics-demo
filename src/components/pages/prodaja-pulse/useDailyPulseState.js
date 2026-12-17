"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { ShoppingBag, Truck, Warehouse, ShieldAlert } from "lucide-react";
import { useShareableState } from "@/lib/use-shareable-state";
import { useRefresh } from "@/lib/refresh-context";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { useColumnSettings } from "@/lib/use-column-settings";
import { useDebouncedSearch, useShareAction } from "@/lib/use-analytical-helpers";
import { formatNumberEU, formatShortDateEU, getDefaultDateRange } from "@/lib/utils";
import { exportTableToExcel } from "@/lib/excel-export";
import { PRODAJA_PULSE_COLUMN_MAP } from "@/config/tables";
import { toast } from "sonner";

export const PULSE_TABS = [
  { id: "oos", label: "Prazna Polica (OOS)", shortLabel: "Prazna Polica", isTree: true },
  { id: "pulse", label: "Dnevni Trend (30D)", shortLabel: "Dnevni Trend", isTree: false },
  { id: "fresh", label: "Svježi Program", shortLabel: "Svježi Program", isTree: true },
  { id: "dow", label: "Dan-u-Sedmici & Plan", shortLabel: "Dan-u-Sedmici", isTree: true },
  { id: "lift", label: "Vikend Skokovi", shortLabel: "Vikend Skokovi", isTree: true },
];

export const PULSE_LDC_FILTERS = [
  { id: "all", label: "Svi LDC" },
  { id: "LDC Tuzla", label: "LDC Tuzla" },
  { id: "LDC Sarajevo", label: "LDC Sarajevo" },
  { id: "DC Krajina", label: "DC Krajina" },
  { id: "DC Mostar", label: "DC Mostar" },
];

function buildOosHierarchy(alerts, expandedKeys, autoExpandAll) {
  if (!Array.isArray(alerts) || alerts.length === 0) return [];

  const vpjMap = new Map();
  for (const r of alerts) {
    const vpjCode = r.VPJ || 1050;
    const vpjKey = `vpj:${vpjCode}`;
    if (!vpjMap.has(vpjKey)) {
      vpjMap.set(vpjKey, {
        id: vpjKey,
        VPJ: vpjCode,
        NazivVPJ: r.NazivVPJ || `VPJ ${vpjCode}`,
        RegionLDC_VPJ: r.RegionLDC_VPJ || "LDC Tuzla",
        articles: new Map(),
        mpjCount: 0,
        totalQty: 0,
        totalLoss: 0,
      });
    }
    const vpjNode = vpjMap.get(vpjKey);
    const artCode = r.Artikal || "";
    const artKey = `${vpjKey}|art:${artCode}`;
    if (!vpjNode.articles.has(artKey)) {
      vpjNode.articles.set(artKey, {
        id: artKey,
        VPJ: vpjCode,
        NazivVPJ: vpjNode.NazivVPJ,
        RegionLDC_VPJ: vpjNode.RegionLDC_VPJ,
        Artikal: artCode,
        NazivArtikla: r.NazivArtikla || artCode,
        WMSZona: r.WMSZona || "-",
        NazivGrupe: r.NazivGrupe || "-",
        Dobavljac: r.Dobavljac || "-",
        stores: [],
        totalQty: 0,
        totalLoss: 0,
      });
    }
    const artNode = vpjNode.articles.get(artKey);
    const qty = Number(r.ProsjecnaDnevnaKolicina) || 0;
    const loss = Number(r.ProcijenjeniDnevniGubitakKM) || 0;
    artNode.stores.push(r);
    artNode.totalQty += qty;
    artNode.totalLoss += loss;
    vpjNode.mpjCount += 1;
    vpjNode.totalQty += qty;
    vpjNode.totalLoss += loss;
  }

  const flat = [];
  const sortedVpjs = Array.from(vpjMap.values()).sort((a, b) => b.totalLoss - a.totalLoss);

  for (const vpj of sortedVpjs) {
    const isVpjOpen = autoExpandAll || expandedKeys.has(vpj.id);
    flat.push({
      id: vpj.id,
      level: 0,
      isParent: true,
      hasChildren: true,
      HijerarhijaLabel: `VPJ ${vpj.VPJ} ${vpj.NazivVPJ}`,
      VPJ: vpj.VPJ,
      NazivVPJ: vpj.NazivVPJ,
      RegionLDC_VPJ: vpj.RegionLDC_VPJ,
      Grad: "-",
      WMSZona: null,
      NazivGrupe: `${vpj.articles.size} artikala`,
      Dobavljac: "-",
      articleCount: vpj.articles.size,
      mpjCount: vpj.mpjCount,
      ProsjecnaDnevnaKolicina: Number(vpj.totalQty.toFixed(1)),
      ProcijenjeniDnevniGubitakKM: Number(vpj.totalLoss.toFixed(2)),
    });

    if (!isVpjOpen) continue;

    const sortedArts = Array.from(vpj.articles.values()).sort((a, b) => b.totalLoss - a.totalLoss);
    for (const art of sortedArts) {
      const isArtOpen = autoExpandAll || expandedKeys.has(art.id);
      flat.push({
        id: art.id,
        level: 1,
        isParent: true,
        hasChildren: true,
        HijerarhijaLabel: `${art.Artikal} ${art.NazivArtikla}`,
        VPJ: art.VPJ,
        NazivVPJ: art.NazivVPJ,
        RegionLDC_VPJ: art.RegionLDC_VPJ,
        Artikal: art.Artikal,
        NazivArtikla: art.NazivArtikla,
        Grad: `${art.stores.length} MPJ`,
        WMSZona: art.WMSZona,
        NazivGrupe: art.NazivGrupe,
        Dobavljac: art.Dobavljac,
        mpjCount: art.stores.length,
        ProsjecnaDnevnaKolicina: Number(art.totalQty.toFixed(1)),
        ProcijenjeniDnevniGubitakKM: Number(art.totalLoss.toFixed(2)),
      });

      if (!isArtOpen) continue;

      const sortedStores = [...art.stores].sort(
        (a, b) => (Number(b.ProcijenjeniDnevniGubitakKM) || 0) - (Number(a.ProcijenjeniDnevniGubitakKM) || 0)
      );
      for (const st of sortedStores) {
        flat.push({
          ...st,
          id: `${art.id}|pj:${st.PJ}`,
          level: 2,
          isParent: false,
          hasChildren: false,
          HijerarhijaLabel: `[${st.PJ}] ${st.NazivObjekta}`,
        });
      }
    }
  }

  return flat;
}

function buildVpjArticleHierarchy(rows, expandedKeys, autoExpandAll, metricKey) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const vpjMap = new Map();

  for (const r of rows) {
    const vpjCode = r.VPJ || 1050;
    const vpjKey = `vpj:${vpjCode}`;
    if (!vpjMap.has(vpjKey)) {
      vpjMap.set(vpjKey, {
        id: vpjKey,
        VPJ: vpjCode,
        NazivVPJ: r.NazivVPJ || `VPJ ${vpjCode}`,
        RegionLDC_VPJ: r.RegionLDC_VPJ || "LDC Tuzla",
        items: [],
        sumMetric: 0,
        sumRunRate7: 0,
        sumJucer: 0,
        sumTuzla: 0,
        sumSarajevo: 0,
        sumTotalLdc: 0,
      });
    }
    const g = vpjMap.get(vpjKey);
    g.items.push(r);
    g.sumMetric += Number(r[metricKey]) || 0;
    g.sumRunRate7 += Number(r.DnevniRunRate7D) || 0;
    g.sumJucer += Number(r.KolicinaJucer) || 0;
    g.sumTuzla += Number(r.ZalihaLDC_Tuzla) || 0;
    g.sumSarajevo += Number(r.ZalihaLDC_Sarajevo) || 0;
    g.sumTotalLdc += Number(r.UkupnaZalihaLDC) || 0;
  }

  const flat = [];
  const sortedGroups = Array.from(vpjMap.values()).sort((a, b) => b.sumMetric - a.sumMetric);

  for (const grp of sortedGroups) {
    const isOpen = autoExpandAll || expandedKeys.has(grp.id);
    flat.push({
      id: grp.id,
      level: 0,
      isParent: true,
      hasChildren: true,
      HijerarhijaLabel: `VPJ ${grp.VPJ} ${grp.NazivVPJ}`,
      VPJ: grp.VPJ,
      NazivVPJ: grp.NazivVPJ,
      RegionLDC_VPJ: grp.RegionLDC_VPJ,
      articleCount: grp.items.length,
      NazivZone: `${grp.items.length} artikala`,
      DnevniRunRate7D: Number(grp.sumRunRate7.toFixed(1)),
      KolicinaJucer: Number(grp.sumJucer.toFixed(1)),
      ZalihaLDC_Tuzla: Math.round(grp.sumTuzla),
      ZalihaLDC_Sarajevo: Math.round(grp.sumSarajevo),
      UkupnaZalihaLDC: Math.round(grp.sumTotalLdc),
      UkupanPromet: Math.round(grp.sumMetric),
    });

    if (!isOpen) continue;

    for (const item of grp.items) {
      flat.push({
        ...item,
        id: `${grp.id}|art:${item.Artikal}`,
        level: 1,
        isParent: false,
        hasChildren: false,
        HijerarhijaLabel: `${item.Artikal} ${item.NazivArtikla}`,
      });
    }
  }
  return flat;
}

function buildDowHierarchy(rows, expandedKeys, autoExpandAll) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const ldcMap = new Map();

  for (const r of rows) {
    const ldcName = r.LDC || r.Regija || "LDC Tuzla";
    const key = `ldc:${ldcName}`;
    if (!ldcMap.has(key)) {
      ldcMap.set(key, { id: key, LDC: ldcName, items: [], sumSales: 0 });
    }
    const g = ldcMap.get(key);
    g.items.push(r);
    g.sumSales += Number(r.PrometUkupno) || 0;
  }

  const flat = [];
  for (const grp of Array.from(ldcMap.values()).sort((a, b) => b.sumSales - a.sumSales)) {
    const isOpen = autoExpandAll || expandedKeys.has(grp.id);
    flat.push({
      id: grp.id,
      level: 0,
      isParent: true,
      hasChildren: true,
      HijerarhijaLabel: grp.LDC,
      LDC: grp.LDC,
      mpjCount: grp.items.length,
      Grad: "-",
      PrometUkupno: Math.round(grp.sumSales),
    });

    if (!isOpen) continue;

    for (const item of grp.items) {
      flat.push({
        ...item,
        id: `${grp.id}|pj:${item.PJ}`,
        level: 1,
        isParent: false,
        hasChildren: false,
        HijerarhijaLabel: `[${item.PJ}] ${item.NazivObjekta}`,
      });
    }
  }
  return flat;
}

export function useDailyPulseState() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const { refreshIndex } = useRefresh();
  const defaultRange = useMemo(() => getDefaultDateRange(), []);

  const [activeTab, setActiveTab] = useState(() => getParam("tab", "oos"));
  const [ldcFilter, setLdcFilter] = useState(() => getParam("ldc", "all"));
  const [dateFrom, setDateFrom] = useState(() => getParam("od", ""));
  const [dateTo, setDateTo] = useState(() => getParam("do", ""));
  const [expandedKeys, setExpandedKeys] = useState(() => new Set());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { searchQuery, setSearchQuery, debouncedSearch, resetSearch } = useDebouncedSearch({
    initialValue: () => getParam("q", ""),
    syncToUrl,
  });
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const { isCopied, handleShare } = useShareAction(copyShareLink, {
    showToast: true,
    toastMessage: "Link sa aktivnim filterima je kopiran u clipboard",
  });

  useEffect(() => {
    syncToUrl({
      tab: activeTab !== "oos" ? activeTab : null,
      ldc: ldcFilter !== "all" ? ldcFilter : null,
      od: dateFrom || null,
      do: dateTo || null,
    });
  }, [activeTab, ldcFilter, dateFrom, dateTo, syncToUrl]);

  const loadData = useCallback(async (bypassCache = false) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (bypassCache) params.set("refresh", "1");
      if (ldcFilter !== "all") params.set("ldc", ldcFilter);
      if (dateFrom) params.set("od", dateFrom);
      if (dateTo) params.set("do", dateTo);
      if (debouncedSearch) params.set("q", debouncedSearch);

      const qs = params.toString();
      const res = await fetch(`/api/matrix/prodaja-pulse${qs ? `?${qs}` : ""}`, {
        cache: bypassCache ? "no-store" : "default",
      });
      if (!res.ok) throw new Error("Neuspješno učitavanje podataka dnevnog pulsa.");
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        throw new Error(json.error || "Greška pri dohvatu podataka.");
      }
    } catch (err) {
      console.error("Greška pri učitavanju pulsa prodaje:", err);
      setError(err.message);
      toast.error("Neuspjelo učitavanje podataka dnevnog pulsa.");
    } finally {
      setLoading(false);
    }
  }, [ldcFilter, dateFrom, dateTo, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshIndex]);

  const tabColumns = useMemo(
    () => PRODAJA_PULSE_COLUMN_MAP[activeTab] || PRODAJA_PULSE_COLUMN_MAP.oos,
    [activeTab]
  );

  const {
    columns: allTabColumns,
    hiddenKeys: hiddenColumnKeys,
    toggleColumn: handleToggleColumn,
    resetColumns: handleResetColumns,
  } = useColumnSettings(`prodaja_pulse_${activeTab}_cols`, tabColumns);

  const rawTabData = useMemo(() => {
    if (!data) return [];
    switch (activeTab) {
      case "oos":
        return data.oosAlerts || [];
      case "pulse":
        return data.dailyPulse || [];
      case "fresh":
        return data.freshDynamics || [];
      case "dow":
        return data.dowProfiles || [];
      case "lift":
        return data.weekendLifts || [];
      default:
        return data.oosAlerts || [];
    }
  }, [data, activeTab]);

  const activeRows = useMemo(() => {
    const autoExpandAll = Boolean(searchQuery && searchQuery.trim().length >= 2);
    if (activeTab === "oos") {
      return buildOosHierarchy(rawTabData, expandedKeys, autoExpandAll);
    }
    if (activeTab === "fresh") {
      return buildVpjArticleHierarchy(rawTabData, expandedKeys, autoExpandAll, "DnevniRunRate7D");
    }
    if (activeTab === "lift") {
      return buildVpjArticleHierarchy(rawTabData, expandedKeys, autoExpandAll, "UkupanPromet");
    }
    if (activeTab === "dow") {
      return buildDowHierarchy(rawTabData, expandedKeys, autoExpandAll);
    }
    return rawTabData;
  }, [activeTab, rawTabData, expandedKeys, searchQuery]);

  const toggleExpand = useCallback((rowKey) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(rowKey)) next.delete(rowKey);
      else next.add(rowKey);
      return next;
    });
  }, []);

  const expandToDepth = useCallback(
    (depth) => {
      if (depth <= 0) {
        setExpandedKeys(new Set());
        return;
      }
      const next = new Set();
      if (activeTab === "oos") {
        for (const r of rawTabData) {
          const vpjKey = `vpj:${r.VPJ || 1050}`;
          next.add(vpjKey);
          if (depth >= 2) {
            next.add(`${vpjKey}|art:${r.Artikal || ""}`);
          }
        }
      } else if (activeTab === "fresh" || activeTab === "lift") {
        for (const r of rawTabData) {
          next.add(`vpj:${r.VPJ || 1050}`);
        }
      } else if (activeTab === "dow") {
        for (const r of rawTabData) {
          next.add(`ldc:${r.LDC || r.Regija || "LDC Tuzla"}`);
        }
      }
      setExpandedKeys(next);
    },
    [activeTab, rawTabData]
  );

  const kpiItems = useMemo(() => {
    const summary = data?.summary || {};
    return [
      {
        id: "kpi-promet-jucer",
        title: "CD Promet (Zadnji Dan)",
        value: `${formatNumberEU(summary.prometJucerKM, 0)} KM`,
        subtitle: `${summary.danZadnji || "Zadnji dan"} (${formatShortDateEU(summary.datumZadnji) || "-"}) • ${formatNumberEU(summary.kolicinaJucerKom, 0)} kom`,
        color: "cyan",
        icon: ShoppingBag,
      },
      {
        id: "kpi-otprema-ldc",
        title: "Otpremljeno iz LDC-a",
        value: `${formatNumberEU(summary.otpremljenoPaletaLDC, 0)} pal`,
        subtitle: "Centralna distribucija (LDC mreža)",
        color: "blue",
        icon: Truck,
      },
      {
        id: "kpi-aktivne-pj",
        title: "Aktivne Prodavnice",
        value: `${summary.aktivnihObjekata || 0} PJ`,
        subtitle: "Objekti sa CD prometom zadnji dan",
        color: "emerald",
        icon: Warehouse,
      },
      {
        id: "kpi-oos-alarmi",
        title: "CD Prazna Polica (OOS)",
        value: `${summary.brojOosAlarma || 0} alarma`,
        subtitle: `${summary.brojVpjCentaraOos || 0} VPJ • ${summary.brojArtikalaOos || 0} art. (~${formatNumberEU(summary.procijenjeniDnevniGubitakKM, 0)} KM/d)`,
        color: "amber",
        icon: ShieldAlert,
      },
    ];
  }, [data]);

  const tabCounts = useMemo(
    () => ({
      oos: data?.oosAlerts?.length || 0,
      pulse: data?.dailyPulse?.length || 0,
      fresh: data?.freshDynamics?.length || 0,
      dow: data?.dowProfiles?.length || 0,
      lift: data?.weekendLifts?.length || 0,
    }),
    [data]
  );

  const handleExportExcel = useCallback(() => {
    if (!rawTabData.length) {
      toast.warning("Nema podataka za izvoz.");
      return;
    }
    const currentTabObj = PULSE_TABS.find((t) => t.id === activeTab);
    const tabLabel = currentTabObj?.shortLabel || activeTab;
    const period =
      dateFrom && dateTo
        ? `${formatShortDateEU(dateFrom)} - ${formatShortDateEU(dateTo)}`
        : formatShortDateEU(data?.summary?.datumZadnji) || formatShortDateEU(defaultRange.to);

    exportTableToExcel({
      data: rawTabData,
      columns: allTabColumns,
      moduleName: `Prodaja-Pulse (${tabLabel})`,
      period,
      hiddenKeys: hiddenColumnKeys,
    });
  }, [rawTabData, allTabColumns, activeTab, dateFrom, dateTo, data, defaultRange, hiddenColumnKeys]);

  const handleResetFilters = useCallback(() => {
    resetSearch();
    setLdcFilter("all");
    setDateFrom("");
    setDateTo("");
    setActiveTab("oos");
    setExpandedKeys(new Set());
  }, [resetSearch]);

  const hasActiveFilters = Boolean(
    searchQuery || ldcFilter !== "all" || dateFrom || dateTo || activeTab !== "oos"
  );

  return {
    activeTab,
    setActiveTab,
    ldcFilter,
    setLdcFilter,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    searchQuery,
    setSearchQuery,
    isFullscreen,
    toggleFullscreen,
    setIsFullscreen,
    isCopied,
    expandedKeys,
    toggleExpand,
    expandToDepth,
    allTabColumns,
    hiddenColumnKeys,
    handleToggleColumn,
    handleResetColumns,
    data,
    loading,
    error,
    activeRows,
    activeColumns: tabColumns,
    rawTabData,
    kpiItems,
    tabCounts,
    hasActiveFilters,
    handleResetFilters,
    loadData,
    handleExportExcel,
    handleShare,
  };
}
