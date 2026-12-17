"use client";

import React, { useState, useEffect, useCallback, useMemo, useTransition } from "react";
import {
  Calendar,
  Building2,
  AlertCircle,
  Warehouse,
  Package,
  Search,
  Filter,
  Layers,
  FileText,
  Maximize2,
  Minimize2,
  Loader2,
  SlidersHorizontal,
  X,
  Share2,
  Check,
  WifiOff,
  RotateCcw,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { Tooltip } from "@/components/ui/tooltip";
import { NvKolSwitch } from "../pbi/NvKolSwitch";
import { Vip402MatrixVisual } from "../vip/Vip402MatrixVisual";
import { VipKontrolaKoComparisonVisual } from "../vip/VipKontrolaKoComparisonVisual";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";
import { TableActions, ReportFooter, ActiveFiltersBar, QueryAlertBanner, PageContainer } from "@/components/shared";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { useColumnSettings } from "@/lib/use-column-settings";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { offlineStorage } from "@/lib/offline-storage";
import { clientDataCache } from "@/lib/client-data-cache";

const BOOKMARKS = [
  { id: "402", label: "ViP Kontrola 402", shortLabel: "402" },
  { id: "KO", label: "402 + KO", shortLabel: "402 + KO" },
  { id: "KK_KO", label: "Kontrola vs Zapisnik vs KO", shortLabel: "Kontrola vs KO" },
  { id: "KK_SHORT", label: "Kontrola vs Zapisnik (skraćeni pregled)", shortLabel: "Kontrola vs Zap. (skraćeno)" },
];

export const VIP_402_COLUMNS = [
  { id: "Ulaz", key: "Ulaz", label: "Ulaz", defaultVisible: true },
  { id: "Otpis", key: "Otpis", label: "Otpis", defaultVisible: true },
  { id: "OU_Pct", key: "OU_Pct", label: "O/U % (Otpis/Ulaz)", defaultVisible: true },
  { id: "Povrat", key: "Povrat", label: "Povrat", defaultVisible: true },
  { id: "PU_Pct", key: "PU_Pct", label: "P/U % (Povrat/Ulaz)", defaultVisible: true },
  { id: "POSum", key: "POSum", label: "P+O (Povrat + Otpis)", defaultVisible: true },
  { id: "POU_Pct", key: "POU_Pct", label: "PO/U % ((P+O)/Ulaz)", defaultVisible: true },
  { id: "KO", key: "KO", label: "KO (Knjižno Odobrenje)", defaultVisible: true },
  { id: "PO_KO", key: "PO_KO", label: "PO - KO", defaultVisible: true },
  { id: "PO_KO_U_Pct", key: "PO_KO_U_Pct", label: "(PO-KO)/U %", defaultVisible: true },
];

const AVAILABLE_YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

function renderKkKoTooltip(title, status, formula, izvor) {
  return (
    <div className="flex flex-col gap-1 max-w-xs text-xs text-left p-1">
      <div className="font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 pb-1 flex items-center justify-between gap-2">
        <span>{title}</span>
        <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">Status u sistemu</span>
      </div>
      <div className="text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
        {status}
      </div>
      {formula && (
        <div className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800/80 p-1 rounded text-slate-600 dark:text-slate-300">
          <span className="font-bold">Izračun:</span> {formula}
        </div>
      )}
      {izvor && (
        <div className="text-[10px] text-slate-400 dark:text-slate-500 italic mt-0.5">
          Izvor: {izvor}
        </div>
      )}
    </div>
  );
}

export function VipKontrola402Page() {
  const { getParam, getArrayParam, getNumberParam, syncToUrl, copyShareLink } = useShareableState();

  const [activeBookmark, setActiveBookmark] = useState(() => getParam("bm", "402"));
  const isKkKo = activeBookmark === "KK_KO" || activeBookmark === "KK_SHORT";
  const isKkShort = activeBookmark === "KK_SHORT";
  const [warehouse, setWarehouse] = useState(() => {
    const p = (getParam("wh", "all") || "all").toLowerCase();
    if (p === "tuzla") return "tuzla";
    if (p === "sarajevo") return "sarajevo";
    return "all";
  });
  const [onlyDetections, setOnlyDetections] = useState(() => getParam("det", "") === "1");
  const [nvKol, setNvKol] = useState(() => getParam("nvKol", "Kol")); // Default Kol
  const isNV = nvKol === "NV";

  // Date range filter state (Od: / Do:) - Standard #1
  const [dateFrom, setDateFrom] = useState(() => getParam("from", ""));
  const [dateTo, setDateTo] = useState(() => getParam("to", ""));

  // Mobile active tab state (1: monthCd, 2: art, 3: cd, 4: mpj)
  const [mobileTab, setMobileTab] = useState("monthCd");

  // Mobile filter overlay modal state
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Two independent YoY year selectors: baseYear (Od) and targetYear (Do)
  const [baseYear, setBaseYear] = useState(() => getNumberParam("yBase", 2025));
  const [targetYear, setTargetYear] = useState(() => getNumberParam("yTarget", 2026));

  // Search input and debounced term for backend DAX query
  const [searchInput, setSearchInput] = useState(() => getParam("q", ""));
  const [debouncedSearch, setDebouncedSearch] = useState(() => getParam("q", ""));

  // Column settings for ViP 402 Matrix visuals
  const allVipColumns = useMemo(() => {
    if (activeBookmark === "KO") return VIP_402_COLUMNS;
    return VIP_402_COLUMNS.filter((c) => !["KO", "PO_KO", "PO_KO_U_Pct"].includes(c.id));
  }, [activeBookmark]);

  const {
    hiddenKeys: hiddenVipColumnKeys,
    toggleColumn: handleToggleVipColumn,
    resetColumns: handleResetVipColumns,
  } = useColumnSettings("vip_402_matrix_cols", VIP_402_COLUMNS);

  // U tabeli 4 (MPJ) kolona KO je uvijek skrivena jer su KO zapisi na nivou LDC-a (MPJ = NULL)
  const hiddenVipMpjColumnKeys = useMemo(() => {
    const next = new Set(hiddenVipColumnKeys || []);
    next.add("KO");
    return next;
  }, [hiddenVipColumnKeys]);

  // Column config for KK_KO and KK_SHORT views (dynamically passed from VipKontrolaKoComparisonVisual)
  const [kkKoColumnConfig, setKkKoColumnConfig] = useState(null);

  // Fullscreen state (centralizovani hook)
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();

  // Cross-filtering selection state
  const [selectedMonths, setSelectedMonths] = useState(() => getArrayParam("months").map(Number).filter(Boolean));
  const [selectedCd, setSelectedCd] = useState(() => getArrayParam("cd"));
  const [selectedMpj, setSelectedMpj] = useState(() => getArrayParam("mpj"));
  const [selectedArticles, setSelectedArticles] = useState(() => getArrayParam("art"));

  // Offline status indicator
  const [isOfflineData, setIsOfflineData] = useState(false);

  // Synchronize state with URL parameters
  useEffect(() => {
    syncToUrl({
      bm: activeBookmark !== "402" ? activeBookmark : null,
      wh: isKkKo && warehouse !== "all" ? warehouse : null,
      det: isKkKo && onlyDetections ? "1" : null,
      nvKol: nvKol !== "Kol" ? nvKol : null,
      from: dateFrom || null,
      to: dateTo || null,
      yBase: !isKkKo && baseYear !== 2025 ? baseYear : null,
      yTarget: !isKkKo && targetYear !== 2026 ? targetYear : null,
      months: !isKkKo && selectedMonths.length > 0 ? selectedMonths : null,
      cd: !isKkKo && selectedCd.length > 0 ? selectedCd : null,
      mpj: !isKkKo && selectedMpj.length > 0 ? selectedMpj : null,
      art: !isKkKo && selectedArticles.length > 0 ? selectedArticles : null,
      q: debouncedSearch || null,
    });
  }, [
    activeBookmark,
    warehouse,
    isKkKo,
    onlyDetections,
    nvKol,
    dateFrom,
    dateTo,
    baseYear,
    targetYear,
    selectedMonths,
    selectedCd,
    selectedMpj,
    selectedArticles,
    debouncedSearch,
    syncToUrl,
  ]);

  // Controlled tree expansion for Month x CD matrix
  const [treeExpanded, setTreeExpanded] = useState(() => new Set());

  // Data state
  const primaryCacheKey = `vip402_${activeBookmark}_${warehouse}_${nvKol}_${baseYear}_${targetYear}_${dateFrom}_${dateTo}`;
  const initialCached = clientDataCache.get(primaryCacheKey) || offlineStorage.getSync(primaryCacheKey)?.data;
  const hasCachedData = Boolean(initialCached && Array.isArray(initialCached.monthCd) && initialCached.monthCd.length > 0);

  const [isLoading, setIsLoading] = useState(!hasCachedData);
  const [isPending, startTransition] = useTransition();
  const [queryError, setQueryError] = useState(null);
  const [data, setData] = useState(() => ({
    monthCd: initialCached?.monthCd || [],
    cdVip: initialCached?.cdVip || [],
    mpj: initialCached?.mpj || [],
    artikli: initialCached?.artikli || [],
    total: initialCached?.total || null,
    maxDate: initialCached?.maxDate || null,
  }));

  // State for Kontrola vs Zapisnik vs KO (KK_KO)
  const [kkKoData, setKkKoData] = useState({
    summary: {},
    dobavljaci: [],
    artikli: [],
    trend: [],
    records: [],
    totalRecords: 0,
  });
  const [kkKoPage, setKkKoPage] = useState(1);

  // Debounce search input changes by 350ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { refreshIndex } = useRefresh();

  // Load all 4 tables with cross-filtering and smart article text search
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent && !clientDataCache.has(primaryCacheKey)) {
      setIsLoading(true);
    }
    setQueryError(null);
    setIsOfflineData(false);

    try {
      if (isKkKo) {
        const res = await fetch("/api/matrix/vip/kontrola-ko", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            warehouse,
            search: debouncedSearch,
            dateFrom,
            dateTo,
            nvKol,
            onlyDetections: isKkShort ? false : onlyDetections,
            onlyDeviations: isKkShort,
            page: kkKoPage,
            pageSize: 50,
          }),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || "Greška pri dohvatu podataka kontrole kvaliteta");
        setKkKoData(json);
        setIsLoading(false);
        return;
      }

      const res = await fetch("/api/matrix/vip/402", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookmark: activeBookmark,
          nvKol,
          baseYear,
          targetYear,
          dateFrom,
          dateTo,
          searchTerm: debouncedSearch,
          selectedMonths,
          selectedCd,
          selectedMpj,
          selectedArticles,
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Greška pri dohvatu podataka");

      // Save to client in-memory cache & offline storage
      clientDataCache.set(primaryCacheKey, json.data);
      offlineStorage.save(primaryCacheKey, json.data);

      startTransition(() => {
        setData({
          monthCd: json.data?.monthCd || [],
          cdVip: json.data?.cdVip || [],
          mpj: json.data?.mpj || [],
          artikli: json.data?.artikli || [],
          total: json.data?.total || null,
          maxDate: json.data?.maxDate || null,
        });
      });
    } catch (err) {
      console.error("Error loading ViP 402 data, checking offline cache:", err);
      const fallback = offlineStorage.getSync(primaryCacheKey) || await offlineStorage.get(primaryCacheKey);
      if (fallback && fallback.data) {
        setIsOfflineData(true);
        startTransition(() => {
          setData({
            monthCd: fallback.data?.monthCd || [],
            cdVip: fallback.data?.cdVip || [],
            mpj: fallback.data?.mpj || [],
            artikli: fallback.data?.artikli || [],
            total: fallback.data?.total || null,
          });
        });
      } else {
        setQueryError(err.message || "Greška pri dohvatu podataka iz Azure Fabric Semantic Modela");
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    activeBookmark,
    warehouse,
    nvKol,
    baseYear,
    targetYear,
    dateFrom,
    dateTo,
    debouncedSearch,
    selectedMonths,
    selectedCd,
    selectedMpj,
    selectedArticles,
    isKkKo,
    isKkShort,
    primaryCacheKey,
    kkKoPage,
    onlyDetections,
  ]);

  useEffect(() => {
    const hasCached = clientDataCache.has(primaryCacheKey);
    loadData(hasCached);
  }, [loadData, primaryCacheKey, refreshIndex]);

  // Expand / Collapse all handlers
  const handleExpandAll = () => {
    const allIds = new Set();
    data.monthCd.forEach((m) => allIds.add(m.id));
    setTreeExpanded(allIds);
  };

  const handleCollapseAll = () => {
    setTreeExpanded(new Set());
  };

  const handleToggleTreeNode = (nodeId) => {
    setTreeExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  // Cross-filtering selection handler supporting CTRL multi-select
  const handleSelect = (dimension, key, event) => {
    const isCtrl = event?.ctrlKey || event?.metaKey;

    switch (dimension) {
      case "months":
        setSelectedMonths((prev) => {
          const num = Number(key);
          const exists = prev.includes(num);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== num) : [...prev, num];
          }
          return exists && prev.length === 1 ? [] : [num];
        });
        break;

      case "cd":
        setSelectedCd((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      case "mpj":
        setSelectedMpj((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      case "articles":
        setSelectedArticles((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      default:
        break;
    }
  };

  const handleResetAllFilters = () => {
    setSelectedMonths([]);
    setSelectedCd([]);
    setSelectedMpj([]);
    setSelectedArticles([]);
    setSearchInput("");
    setDebouncedSearch("");
    setBaseYear(2025);
    setTargetYear(2026);
    setDateFrom("");
    setDateTo("");
  };

  const hasActivePeriodFilters =
    (!isKkKo && (baseYear !== 2025 || targetYear !== 2026)) ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const hasActiveFilters =
    hasActivePeriodFilters ||
    (!isKkKo && (selectedMpj.length > 0 || selectedArticles.length > 0)) ||
    debouncedSearch.length > 0;

  // Deviation and intake metrics specifically computed for KK_SHORT view
  const devMetrics = useMemo(() => {
    const recs = kkKoData.records || [];
    const devRecs = recs.filter((r) => Math.abs(r.devZapProcNv || 0) > 10);
    const devUlazKg =
      kkKoData.summary?.totalDevUlazKg !== undefined
        ? Number(kkKoData.summary.totalDevUlazKg)
        : devRecs.reduce((s, r) => s + (Number(r.ulaz) || 0), 0);
    const devUlazNv =
      kkKoData.summary?.totalDevUlazNv !== undefined
        ? Number(kkKoData.summary.totalDevUlazNv)
        : devRecs.reduce((s, r) => s + (Number(r.ulazNv) || (Number(r.ulaz) * Number(r.nc || 1.15))), 0);
    const posRecs = devRecs.filter((r) => (r.devZapProcKg || 0) > 0.01);
    const negRecs = devRecs.filter((r) => (r.devZapProcKg || 0) < -0.01);
    const totalUlazBase = Number(isNV ? kkKoData.summary?.totalUlazNv : kkKoData.summary?.totalUlaz) || 0;
    const devUlazCurrent = isNV ? devUlazNv : devUlazKg;
    const devShare = totalUlazBase > 0 ? (devUlazCurrent / totalUlazBase) * 100 : 0;

    return {
      totalDevCount: kkKoData.summary?.totalDevCount ?? devRecs.length,
      devUlazKg,
      devUlazNv,
      devShare,
      posDevKg: kkKoData.summary?.posDevKg ?? posRecs.reduce((s, r) => s + (r.devZapProcKg || 0), 0),
      negDevKg: kkKoData.summary?.negDevKg ?? negRecs.reduce((s, r) => s + (r.devZapProcKg || 0), 0),
      posDevCount: kkKoData.summary?.posDevCount ?? posRecs.length,
      negDevCount: kkKoData.summary?.negDevCount ?? negRecs.length,
    };
  }, [kkKoData, isNV]);

  // Multi-sheet Excel export handler (dinamički uvoz tek pri kliku — uklanja exceljs/xlsx iz inicijalnog bundlea)
  const handleExportExcel = async () => {
    const vipExport = await import("@/lib/vip-export");
    if (activeBookmark === "KK_SHORT") {
      vipExport.exportVipKontrolaShortExcel({
        kkKoData,
        nvKol,
        warehouse,
      });
      return;
    }
    if (isKkKo) {
      vipExport.exportVipKontrolaKoExcel({
        kkKoData,
        nvKol,
      });
      return;
    }
    vipExport.exportVip402MultiSheetExcel({
      monthCd: data.monthCd,
      cdVip: data.cdVip,
      mpj: data.mpj,
      artikli: data.artikli,
      total: data.total,
      bookmark: activeBookmark,
      nvKol,
      baseYear,
      targetYear,
    });
  };

  // 4-page Landscape PDF export handler (dinamički uvoz tek pri kliku — uklanja jspdf iz inicijalnog bundlea)
  const handleExportPdf = async () => {
    const vipExport = await import("@/lib/vip-export");
    if (activeBookmark === "KK_SHORT") {
      vipExport.exportVipKontrolaShortPdf({
        kkKoData,
        nvKol,
      });
      return;
    }
    if (isKkKo) {
      vipExport.exportVipKontrolaKoPdf({
        kkKoData,
        nvKol,
      });
      return;
    }
    vipExport.exportVip402LandscapePdf({
      monthCd: data.monthCd,
      cdVip: data.cdVip,
      mpj: data.mpj,
      artikli: data.artikli,
      total: data.total,
      bookmark: activeBookmark,
      nvKol,
      baseYear,
      targetYear,
    });
  };

  const activeFilterItems = useMemo(() => {
    const list = [];
    if (!isKkKo) {
      selectedMonths.forEach((m) => {
        list.push({
          id: `m_${m}`,
          label: "Mjesec",
          value: String(m),
          color: "cyan",
          onRemove: () => setSelectedMonths((prev) => prev.filter((k) => k !== m)),
        });
      });
      selectedCd.forEach((cd) => {
        list.push({
          id: `cd_${cd}`,
          label: "CD",
          value: cd,
          color: "blue",
          onRemove: () => setSelectedCd((prev) => prev.filter((k) => k !== cd)),
        });
      });
      selectedMpj.forEach((mpj) => {
        list.push({
          id: `mpj_${mpj}`,
          label: "MPJ",
          value: mpj,
          color: "purple",
          maxW: "max-w-[180px]",
          onRemove: () => setSelectedMpj((prev) => prev.filter((k) => k !== mpj)),
        });
      });
      selectedArticles.forEach((art) => {
        list.push({
          id: `art_${art}`,
          label: "Artikal",
          value: art,
          color: "emerald",
          maxW: "max-w-[200px]",
          onRemove: () => setSelectedArticles((prev) => prev.filter((k) => k !== art)),
        });
      });
    }
    if (dateFrom && dateTo) {
      list.push({
        id: "period",
        label: "Period",
        value: `${dateFrom} - ${dateTo}`,
        color: "blue",
        onRemove: () => {
          setDateFrom("");
          setDateTo("");
        },
      });
    } else if (dateFrom) {
      list.push({
        id: "date_from",
        label: "Od",
        value: dateFrom,
        color: "blue",
        onRemove: () => setDateFrom(""),
      });
    } else if (dateTo) {
      list.push({
        id: "date_to",
        label: "Do",
        value: dateTo,
        color: "blue",
        onRemove: () => setDateTo(""),
      });
    }
    if (debouncedSearch) {
      list.push({
        id: "search",
        label: "Pretraga",
        value: `"${debouncedSearch}"`,
        color: "amber",
        onRemove: () => {
          setSearchInput("");
          setDebouncedSearch("");
        },
      });
    }
    return list;
  }, [isKkKo, selectedMonths, selectedCd, selectedMpj, selectedArticles, debouncedSearch, dateFrom, dateTo]);

  const hasExpandedMonths = Boolean(treeExpanded && treeExpanded.size > 0);

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="justify-between animate-fadeIn"
    >
      {/* Top Filter Bar / Toolbar using TableActions */}
      <TableActions
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder={isKkKo ? "Pretraži prijem, račun, dobavljača..." : "Pretraži artikle..."}
        columnPicker={isKkKo ? Boolean(kkKoColumnConfig?.columns?.length) : true}
        columns={isKkKo ? (kkKoColumnConfig?.columns || []) : allVipColumns}
        hiddenColumnKeys={isKkKo ? (kkKoColumnConfig?.hiddenKeys || new Set()) : hiddenVipColumnKeys}
        onToggleColumn={isKkKo ? kkKoColumnConfig?.toggleColumn : handleToggleVipColumn}
        onResetColumns={isKkKo ? kkKoColumnConfig?.resetColumns : handleResetVipColumns}
        expandCollapse={!isKkKo}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        excel={true}
        onExportExcel={handleExportExcel}
        pdf={true}
        onExportPdf={handleExportPdf}
        share={true}
        onShare={async () => {
          const ok = await copyShareLink();
          if (ok) alert("Link sa trenutno odabranim filterima je kopiran u međuspremnik!");
        }}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetAllFilters}
        fullscreen={true}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        extraActions={
          <>
            {isOfflineData && (
              <Badge variant="outline" className="h-7 px-1.5 text-[10px] font-mono text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 gap-1">
                <WifiOff className="w-3 h-3" />
                <span className="hidden sm:inline">Offline Keš</span>
              </Badge>
            )}
          </>
        }
      >
        {/* 1. Date Range Inputs (Od - Do) - Standard position #1 */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 flex-nowrap">
          <DateInputEU
            label="Od:"
            value={dateFrom}
            onChange={(val) => setDateFrom(val || "")}
          />
          <DateInputEU
            label="Do:"
            value={dateTo}
            onChange={(val) => setDateTo(val || "")}
          />
          {(dateFrom || dateTo) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDateFrom("");
                setDateTo("");
              }}
              className="h-6 px-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer"
              title="Poništi filter datuma"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              <span className="text-[10px]">Poništi</span>
            </Button>
          )}
        </div>

        {/* Desktop Bookmark Switcher */}
        <div className="hidden lg:flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          {BOOKMARKS.map((bm) => (
            <button
              key={bm.id}
              type="button"
              onClick={() => setActiveBookmark(bm.id)}
              className={`px-2.5 py-0.5 text-xs font-semibold rounded-md transition-all ${
                activeBookmark === bm.id
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {bm.label}
            </button>
          ))}
        </div>

        {/* Desktop NV / Kol Switcher */}
        <div className="hidden lg:flex">
          <NvKolSwitch value={nvKol} onChange={setNvKol} />
        </div>

        {/* Desktop Warehouse Switcher (Sve / LDC Tuzla / LDC Sarajevo) - Samo za KK_KO i KK_SHORT */}
        {isKkKo && (
          <div className="hidden lg:flex items-center p-0.5 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 shadow-sm">
            <button
              type="button"
              onClick={() => setWarehouse("all")}
              className={`px-2.5 py-0.5 text-xs rounded-md transition-all font-semibold ${
                warehouse === "all"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white"
              }`}
            >
              {kkKoData.summary?.warehouseTotals?.all > 0
                ? `Sve (${formatNumberEU(kkKoData.summary.warehouseTotals.all / 1_000_000, 1)}M)`
                : "Sve"}
            </button>
            <button
              type="button"
              onClick={() => setWarehouse("tuzla")}
              className={`px-2.5 py-0.5 text-xs rounded-md transition-all font-semibold ${
                warehouse === "tuzla"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white"
              }`}
            >
              {kkKoData.summary?.warehouseTotals?.tuzla > 0
                ? `LDC Tuzla (${formatNumberEU(kkKoData.summary.warehouseTotals.tuzla / 1_000_000, 1)}M)`
                : "LDC Tuzla"}
            </button>
            <button
              type="button"
              onClick={() => setWarehouse("sarajevo")}
              className={`px-2.5 py-0.5 text-xs rounded-md transition-all font-semibold ${
                warehouse === "sarajevo"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-emerald-800 dark:text-emerald-300 hover:text-emerald-950 dark:hover:text-white"
              }`}
            >
              {kkKoData.summary?.warehouseTotals?.sarajevo > 0
                ? `LDC Sarajevo (${formatNumberEU(kkKoData.summary.warehouseTotals.sarajevo / 1_000_000, 1)}M)`
                : "LDC Sarajevo"}
            </button>
          </div>
        )}

        {/* Desktop YoY Dual Year Dropdown Selectors - Only for 402 and 402 + KO */}
        {!isKkKo && (
          <div className="hidden lg:flex items-center gap-1 p-0.5 px-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium text-[11px]">YoY:</span>
            
            <select
              value={baseYear}
              onChange={(e) => {
                const val = Number(e.target.value);
                setBaseYear(val);
                if (val >= targetYear) {
                  const nextTarget = AVAILABLE_YEARS.find((y) => y > val) || val + 1;
                  setTargetYear(nextTarget);
                }
              }}
              className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              title="Bazna godina za poređenje (lijevo u tabelama)"
            >
              {AVAILABLE_YEARS.map((y) => (
                <option key={`base_${y}`} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <span className="text-slate-400 font-bold text-[10px]">→</span>

            <select
              value={targetYear}
              onChange={(e) => {
                const val = Number(e.target.value);
                setTargetYear(val);
                if (val <= baseYear) {
                  const prevBase = [...AVAILABLE_YEARS].reverse().find((y) => y < val) || val - 1;
                  setBaseYear(prevBase);
                }
              }}
              className="bg-blue-50 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-700 rounded px-1.5 py-0.5 text-[11px] font-bold text-blue-900 dark:text-blue-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              title="Ciljna godina za poređenje (desno u tabelama)"
            >
              {AVAILABLE_YEARS.map((y) => (
                <option key={`target_${y}`} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Mobile Filter Modal Trigger Button - Only for 402 and 402 + KO */}
        {!isKkKo && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFilterModalOpen(true)}
            className={`lg:hidden h-7 px-2 text-[11px] font-medium border-slate-300 dark:border-slate-700 ${
              hasActivePeriodFilters ? "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40 font-bold" : ""
            }`}
            title="Otvori YoY filtere za period"
          >
            <SlidersHorizontal className="w-3 h-3 mr-1 text-blue-600 dark:text-blue-400" />
            Filteri
            {hasActivePeriodFilters && <span className="ml-1 w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />}
          </Button>
        )}
      </TableActions>

        {/* 
          Mobile Switchers Row:
          402 / 402 + KO on Left & NV / Kol on Right in 2 flex containers side-by-side in one row directly above Table Selector
        */}
        <div className="flex lg:hidden items-center justify-between gap-1.5 w-full shrink-0 pt-0.5">
          {/* Left container: Bookmark Switcher */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-1 min-w-0">
            {BOOKMARKS.map((bm) => (
              <button
                key={`mob_bm_${bm.id}`}
                type="button"
                onClick={() => setActiveBookmark(bm.id)}
                className={`flex-1 py-1 px-1.5 text-center text-[11px] font-semibold rounded-md transition-all truncate ${
                  activeBookmark === bm.id
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                {bm.shortLabel}
              </button>
            ))}
          </div>

          {/* Right container: NV / Kol Switcher */}
          <div className="shrink-0">
            <NvKolSwitch value={nvKol} onChange={setNvKol} />
          </div>
        </div>

        {/* Mobile Warehouse Switcher - Only for KK_KO and KK_SHORT */}
        {isKkKo && (
          <div className="flex lg:hidden items-center p-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 w-full justify-between gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setWarehouse("all")}
              className={`flex-1 py-1 px-1.5 text-center text-xs rounded-md transition-all ${
                warehouse === "all"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-emerald-800 dark:text-emerald-300"
              }`}
            >
              {kkKoData.summary?.warehouseTotals?.all > 0
                ? `Sve (${formatNumberEU(kkKoData.summary.warehouseTotals.all / 1_000_000, 1)}M)`
                : "Sve"}
            </button>
            <button
              type="button"
              onClick={() => setWarehouse("tuzla")}
              className={`flex-1 py-1 px-1.5 text-center text-xs rounded-md transition-all ${
                warehouse === "tuzla"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-emerald-800 dark:text-emerald-300"
              }`}
            >
              {kkKoData.summary?.warehouseTotals?.tuzla > 0
                ? `Tuzla (${formatNumberEU(kkKoData.summary.warehouseTotals.tuzla / 1_000_000, 1)}M)`
                : "Tuzla"}
            </button>
            <button
              type="button"
              onClick={() => setWarehouse("sarajevo")}
              className={`flex-1 py-1 px-1.5 text-center text-xs rounded-md transition-all ${
                warehouse === "sarajevo"
                  ? "bg-emerald-600 text-white shadow-sm font-bold"
                  : "text-emerald-800 dark:text-emerald-300"
              }`}
            >
              {kkKoData.summary?.warehouseTotals?.sarajevo > 0
                ? `Sarajevo (${formatNumberEU(kkKoData.summary.warehouseTotals.sarajevo / 1_000_000, 1)}M)`
                : "Sarajevo"}
            </button>
          </div>
        )}

        {/* Mobile Segmented Tab Switcher - Only for 402 and 402 + KO */}
        {!isKkKo && (
          <div className="flex lg:hidden items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 w-full justify-between gap-0.5 shrink-0 overflow-x-auto">
            <button
              type="button"
              onClick={() => setMobileTab("monthCd")}
              className={`flex-1 py-1 px-1.5 text-center text-xs font-semibold rounded-md transition-all truncate ${
                mobileTab === "monthCd"
                  ? "bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              1. MM x CD
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("art")}
              className={`flex-1 py-1 px-1.5 text-center text-xs font-semibold rounded-md transition-all truncate ${
                mobileTab === "art"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              2. Artikli
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("cd")}
              className={`flex-1 py-1 px-1.5 text-center text-xs font-semibold rounded-md transition-all truncate ${
                mobileTab === "cd"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              3. CD-ViP
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("mpj")}
              className={`flex-1 py-1 px-1.5 text-center text-xs font-semibold rounded-md transition-all truncate ${
                mobileTab === "mpj"
                  ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              4. MPJ
            </button>
          </div>
        )}

      {/* Mobile Filter Modal / Drawer Overlay */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-sm p-4 flex flex-col gap-3.5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-white">
                <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Period & Filteri (ViP Kontrola)</span>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Date Range (Od - Do) */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Raspon Datuma (Od - Do):
              </label>
              <div className="grid grid-cols-2 gap-2">
                <DateInputEU
                  label="Od:"
                  value={dateFrom}
                  onChange={(val) => setDateFrom(val || "")}
                />
                <DateInputEU
                  label="Do:"
                  value={dateTo}
                  onChange={(val) => setDateTo(val || "")}
                />
              </div>
            </div>

            {/* 2. YoY Godine */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                YoY Poređenje Godina (Od → Do):
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400">Bazna godina (Od):</span>
                  <select
                    value={baseYear}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setBaseYear(val);
                      if (val >= targetYear) {
                        const nextTarget = AVAILABLE_YEARS.find((y) => y > val) || val + 1;
                        setTargetYear(nextTarget);
                      }
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5"
                  >
                    {AVAILABLE_YEARS.map((y) => (
                      <option key={`m_base_${y}`} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400">Ciljna godina (Do):</span>
                  <select
                    value={targetYear}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setTargetYear(val);
                      if (val <= baseYear) {
                        const prevBase = [...AVAILABLE_YEARS].reverse().find((y) => y < val) || val - 1;
                        setBaseYear(prevBase);
                      }
                    }}
                    className="w-full bg-blue-50/60 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-700 rounded-lg p-2 text-xs font-bold text-blue-900 dark:text-blue-200 mt-0.5"
                  >
                    {AVAILABLE_YEARS.map((y) => (
                      <option key={`m_target_${y}`} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedMonths([]);
                  setSelectedCd([]);
                  setBaseYear(2025);
                  setTargetYear(2026);
                  setDateFrom("");
                  setDateTo("");
                }}
                className="text-xs h-8 text-rose-600"
              >
                Resetuj
              </Button>
              <Button
                size="sm"
                onClick={() => setIsFilterModalOpen(false)}
                className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Primijeni
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Active Cross-Filters Badges Bar */}
      <ActiveFiltersBar filters={activeFilterItems} onClearAll={handleResetAllFilters} />

      {/* Error alert */}
      <QueryAlertBanner error={queryError} onRetry={loadData} />

      {/* 
        View Branching:
        - If isKkKo: Kontrola Kvaliteta vs Zapisnik vs KO (ili skraćeni pregled samo devijacija)
        - Otherwise: Interactive 2x2 Simultaneous Matrix Visuals Grid on Desktop (402 or 402 + KO)
      */}
      {isKkKo ? (
        <div className="flex flex-col gap-2 w-full flex-1 min-h-0 overflow-hidden">
          {/* KPI Summary Cards */}
          {isKkShort ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 xl:grid-cols-8 gap-1.5 shrink-0">
              {/* 1. Prijemi sa devijacijom */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Prijemi sa materijalnom devijacijom",
                  "Ukupan broj pojedinačnih prijema na kojima je utvrđeno materijalno odstupanje veće od ±10 KM između reklamacionog zapisnika i procjene tehnologa. Manja odstupanja unutar ±10 KM su isključena kao redovna tolerancija.",
                  "Math.abs(Neto Devijacija) > 10 KM",
                  "Kontrola kvaliteta"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border-2 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/40 shadow-sm hover:border-amber-400 dark:hover:border-amber-600 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider flex items-center gap-1 truncate">
                      <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" /> Prijemi sa Devijacijom
                    </span>
                    <Info className="w-3 h-3 text-amber-600 hover:text-amber-800 dark:hover:text-amber-200 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-extrabold font-mono text-amber-900 dark:text-amber-100 leading-tight truncate">
                      {formatNumberEU(devMetrics.totalDevCount, 0)}
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-amber-700 dark:text-amber-300 leading-tight truncate">
                      od ukupno {formatNumberEU(kkKoData.summary?.totalPrijema || 0, 0)} prijema
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 block font-semibold truncate mt-1">
                    Prijemi unutar &plusmn;10 KM isključeni
                  </span>
                </div>
              </Tooltip>

              {/* 2. Total Ulaz */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Total Ulaz robe",
                  warehouse === "all"
                    ? "Svi ulazi svježeg voća i povrća u tekućoj godini za LDC Tuzla i LDC Sarajevo (bez Emke i Džananovića). Predstavlja 100% LDC baze prijema."
                    : warehouse === "sarajevo"
                    ? "Svi ulazi svježeg voća i povrća u tekućoj godini za LDC Sarajevo (VP 1013)."
                    : "Svi ulazi svježeg voća i povrća u tekućoj godini za LDC Tuzla (VP 1004).",
                  "Suma svih kalkulacija 402",
                  "Kalkulacije-VIP"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
                      Total Ulaz
                    </span>
                    <Info className="w-3 h-3 text-slate-400 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-mono text-slate-900 dark:text-white leading-tight truncate">
                      {formatNumberEU(isNV ? (kkKoData.summary?.totalUlazNv || 0) : (kkKoData.summary?.totalUlaz || 0))} {isNV ? "KM" : "kg"}
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-slate-500 dark:text-slate-400 leading-tight truncate">
                      {formatNumberEU(isNV ? (kkKoData.summary?.totalUlaz || 0) : (kkKoData.summary?.totalUlazNv || 0))} {isNV ? "kg" : "KM"}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium block truncate mt-1">
                    Ukupna baza prijema
                  </span>
                </div>
              </Tooltip>

              {/* 3. Ulaz sa Devijacijom */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Ulaz na prijemima sa devijacijom",
                  "Ukupna količina i nabavna vrijednost robe zaprimljene isključivo na prijemima gdje je došlo do materijalnog odstupanja većeg od ±10 KM između reklamacionog zapisnika i procjene.",
                  "Suma ulaza za devijantne prijeme",
                  "Kalkulacije-VIP (2026)"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/20 shadow-sm hover:border-amber-300 dark:hover:border-amber-700 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wider block truncate">
                      Ulaz sa Devijacijom
                    </span>
                    <Info className="w-3 h-3 text-amber-500/70 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-mono text-amber-900 dark:text-amber-100 leading-tight truncate">
                      {formatNumberEU(isNV ? devMetrics.devUlazNv : devMetrics.devUlazKg)} {isNV ? "KM" : "kg"}
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-amber-700/80 dark:text-amber-400 leading-tight truncate">
                      {formatNumberEU(isNV ? devMetrics.devUlazKg : devMetrics.devUlazNv)} {isNV ? "kg" : "KM"}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 block truncate mt-1">
                    {formatPercentEU(devMetrics.devShare / 100)} ukupnog ulaza
                  </span>
                </div>
              </Tooltip>

              {/* 4. Procjena Tehnologa */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Procjena Tehnologa",
                  "Procjena neuslovnosti robe evidentirana od strane tehnologa kontrole kvaliteta pri prijemu pošiljke.",
                  "Procjena sa prijemne rampe",
                  "Kontrola kvaliteta"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border border-purple-200 dark:border-purple-900/40 bg-purple-50/20 dark:bg-purple-950/20 shadow-sm hover:border-purple-300 dark:hover:border-purple-800 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wider block truncate">
                      Procjena Tehnologa
                    </span>
                    <Info className="w-3 h-3 text-purple-400 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-mono text-purple-700 dark:text-purple-300 leading-tight truncate">
                      {formatNumberEU(isNV ? (kkKoData.summary?.totalProcNv || 0) : (kkKoData.summary?.totalProcKg || 0))} {isNV ? "KM" : "kg"}
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-purple-500 dark:text-purple-400 leading-tight truncate">
                      {formatNumberEU(isNV ? (kkKoData.summary?.totalProcKg || 0) : (kkKoData.summary?.totalProcNv || 0))} {isNV ? "kg" : "KM"}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 block truncate mt-1">
                    {formatPercentEU(((isNV ? kkKoData.summary?.totalProcNvPct : kkKoData.summary?.totalProcPct) || 0) / 100)} ulaza
                  </span>
                </div>
              </Tooltip>

              {/* 5. Zapisnik Dobavljaču */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Zapisnik Dobavljaču",
                  "Zvanični reklamacioni zapisnik ispostavljen dobavljaču za robu sa devijacijom.",
                  "Količina / Iznos po zapisniku",
                  "Zapisnici reklamacija"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border border-purple-200 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/20 shadow-sm hover:border-purple-300 dark:hover:border-purple-800 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider block truncate">
                      Zapisnik Dobavljaču
                    </span>
                    <Info className="w-3 h-3 text-purple-400 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-mono text-purple-700 dark:text-purple-300 leading-tight truncate">
                      {formatNumberEU(isNV ? (kkKoData.summary?.totalZapNv || 0) : (kkKoData.summary?.totalZapKg || 0))} {isNV ? "KM" : "kg"}
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-purple-500 dark:text-purple-400 leading-tight truncate">
                      {formatNumberEU(isNV ? (kkKoData.summary?.totalZapKg || 0) : (kkKoData.summary?.totalZapNv || 0))} {isNV ? "kg" : "KM"}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-purple-500 block truncate mt-1">
                    {formatPercentEU(((isNV ? kkKoData.summary?.totalZapNvPct : kkKoData.summary?.totalZapPct) || 0) / 100)} ulaza
                  </span>
                </div>
              </Tooltip>

              {/* 6. PRIORITET KORISNIKA: Neto Devijacija */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Neto Devijacija (Zapisnik - Procjena)",
                  "Neto razlika između ispostavljenih zapisnika i procjena kontrole. Negativna vrijednost označava da je ukupno traženo manje od procijenjene neuslovnosti.",
                  "Zapisnik - Procjena",
                  "Analiza odstupanja kontrole"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border-2 border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/40 shadow-sm hover:border-rose-400 dark:hover:border-rose-600 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold text-rose-900 dark:text-rose-200 uppercase tracking-wider flex items-center gap-1 truncate">
                      <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" /> Neto Devijacija
                    </span>
                    <Info className="w-3 h-3 text-rose-600 hover:text-rose-800 dark:hover:text-rose-200 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-extrabold font-mono text-rose-900 dark:text-rose-100 leading-tight truncate">
                      {((isNV ? kkKoData.summary?.totalDevZapProcNv : kkKoData.summary?.totalDevZapProcKg) || 0) > 0 ? "+ " : ""}
                      {formatNumberEU((isNV ? kkKoData.summary?.totalDevZapProcNv : kkKoData.summary?.totalDevZapProcKg) || 0)} {isNV ? "KM" : "kg"}
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-rose-700 dark:text-rose-300 leading-tight truncate">
                      {((isNV ? kkKoData.summary?.totalDevZapProcKg : kkKoData.summary?.totalDevZapProcNv) || 0) > 0 ? "+ " : ""}
                      {formatNumberEU((isNV ? kkKoData.summary?.totalDevZapProcKg : kkKoData.summary?.totalDevZapProcNv) || 0)} {isNV ? "kg" : "KM"}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-rose-700 dark:text-rose-300 block font-semibold truncate mt-1">
                    {((isNV ? kkKoData.summary?.totalDevZapProcNvPct : kkKoData.summary?.totalDevZapProcPct) || 0) > 0 ? "+" : ""}
                    {formatPercentEU(((isNV ? kkKoData.summary?.totalDevZapProcNvPct : kkKoData.summary?.totalDevZapProcPct) || 0) / 100)} ulaza
                  </span>
                </div>
              </Tooltip>

              {/* 7. Pozitivne devijacije (Zap > Proc) */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Zapisnik > Procjena (Pozitivna odstupanja)",
                  "Prijemi na kojima je zvaničnim zapisnikom prema dobavljaču traženo VIŠE od prvobitne procjene tehnologa na rampi.",
                  "Zapisnik > Procjena",
                  "Pozitivna odstupanja"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block truncate">
                      Zapisnik &gt; Procjena
                    </span>
                    <Info className="w-3 h-3 text-emerald-500/70 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-mono text-emerald-700 dark:text-emerald-300 leading-tight truncate">
                      +{formatNumberEU(kkKoData.summary?.posDevKg ?? devMetrics.posDevKg, 0)} kg
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-emerald-600 dark:text-emerald-400 leading-tight truncate">
                      {formatNumberEU(kkKoData.summary?.posDevCount ?? devMetrics.posDevCount, 0)} prijema
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 block font-semibold truncate mt-1">
                    Traženo više od procjene
                  </span>
                </div>
              </Tooltip>

              {/* 8. Negativne devijacije (Zap < Proc) */}
              <Tooltip
                content={renderKkKoTooltip(
                  "Zapisnik < Procjena (Negativna odstupanja)",
                  "Prijemi na kojima je zvaničnim zapisnikom traženo MANJE nego što je tehnolog procijenio (npr. naknadna selekcija, dogovor sa dobavljačem).",
                  "Zapisnik < Procjena",
                  "Negativna odstupanja"
                )}
                placement="bottom"
                delay={150}
              >
                <div className="p-2 rounded-lg border border-blue-200 dark:border-blue-900/40 bg-blue-50/30 dark:bg-blue-950/20 shadow-sm hover:border-blue-300 dark:hover:border-blue-800 transition-colors cursor-help flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider block truncate">
                      Zapisnik &lt; Procjena
                    </span>
                    <Info className="w-3 h-3 text-blue-500/70 shrink-0" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold font-mono text-blue-700 dark:text-blue-300 leading-tight truncate">
                      {formatNumberEU(kkKoData.summary?.negDevKg ?? devMetrics.negDevKg, 0)} kg
                    </span>
                    <span className="text-[11px] font-semibold font-mono text-blue-600 dark:text-blue-400 leading-tight truncate">
                      {formatNumberEU(kkKoData.summary?.negDevCount ?? devMetrics.negDevCount, 0)} prijema
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 block font-semibold truncate mt-1">
                    Traženo manje od procjene
                  </span>
                </div>
              </Tooltip>
            </div>
          ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-1.5 shrink-0">
            {/* 1. Total Ulaz */}
            <Tooltip
              content={renderKkKoTooltip(
                "Total Ulaz robe",
                warehouse === "all"
                  ? "Svi ulazi svježeg voća i povrća u tekućoj godini za LDC centre (LDC Tuzla + LDC Sarajevo, bez Emke i Džananovića). Predstavlja 100% LDC baze za proračun materijalnog bilansa."
                  : warehouse === "sarajevo"
                  ? "Svi ulazi svježeg voća i povrća u tekućoj godini za LDC Sarajevo (VP 1013) iz modela 'Kalkulacije-VIP'."
                  : "Svi ulazi svježeg voća i povrća u tekućoj godini za LDC Tuzla (VP 1004) iz modela 'Kalkulacije-VIP'.",
                warehouse === "all"
                  ? "Svi prijemi LDC SA + LDC TZ"
                  : warehouse === "sarajevo"
                  ? "Svi prijemi LDC Sarajevo"
                  : "Svi prijemi LDC Tuzla",
                "Kalkulacije-VIP & VIP_Kontrola_Balance_Aggregated"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
                    Total Ulaz
                  </span>
                  <Info className="w-3 h-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-slate-900 dark:text-white leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalUlazNv || 0) : (kkKoData.summary?.totalUlaz || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-slate-500 dark:text-slate-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalUlaz || 0) : (kkKoData.summary?.totalUlazNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium block truncate mt-1">
                  {warehouse === "all"
                    ? "LDC Tuzla + LDC Sarajevo"
                    : warehouse === "sarajevo"
                    ? "LDC Sarajevo (Svi ulazi)"
                    : "LDC Tuzla (Svi ulazi)"}
                </span>
              </div>
            </Tooltip>

            {/* 2. Stanje VP (LDC zaliha: VP 1013 za Sarajevo, VP 1004 za Tuzlu, Sve za oba) */}
            <Tooltip
              content={renderKkKoTooltip(
                warehouse === "all" ? "Stanje VP (LDC Tuzla + Sarajevo)" : warehouse === "sarajevo" ? "Stanje VP 1013 (LDC Sarajevo)" : "Stanje VP 1004 (LDC Tuzla)",
                warehouse === "all"
                  ? "Trenutno stanje zaliha svježeg voća i povrća u skladištima LDC Tuzla (VP 1004) i LDC Sarajevo (VP 1013) iz modela 'DeadStock_Aging_LDC'."
                  : warehouse === "sarajevo"
                  ? "Trenutno stanje zaliha svježeg voća i povrća u skladištu LDC Sarajevo (VP 1013) iz modela 'DeadStock_Aging_LDC'."
                  : "Trenutno stanje zaliha svježeg voća i povrća u skladištu LDC Tuzla (VP 1004) iz modela 'DeadStock_Aging_LDC'.",
                warehouse === "all" ? "TrenutnoStanje (VPJ 1004 + 1013)" : warehouse === "sarajevo" ? "TrenutnoStanje (VPJ 1013)" : "TrenutnoStanje (VPJ 1004)",
                "DeadStock_Aging_LDC"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-teal-200 dark:border-teal-900/40 bg-teal-50/50 dark:bg-teal-950/20 shadow-sm hover:border-teal-300 dark:hover:border-teal-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider block truncate">
                    {warehouse === "all" ? "Stanje VP (Sve)" : warehouse === "sarajevo" ? "Stanje VP 1013" : "Stanje VP 1004"}
                  </span>
                  <Info className="w-3 h-3 text-teal-500/70 hover:text-teal-700 dark:hover:text-teal-300 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-teal-900 dark:text-teal-200 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalStanjeVpNv || 0) : (kkKoData.summary?.totalStanjeVpKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-teal-700 dark:text-teal-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalStanjeVpKg || 0) : (kkKoData.summary?.totalStanjeVpNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400 block truncate font-semibold mt-1">
                  {formatPercentEU(((isNV ? kkKoData.summary?.totalStanjeVpNvPct : kkKoData.summary?.totalStanjeVpPct) || 0) / 100)} ulaza (LDC)
                </span>
              </div>
            </Tooltip>

            {/* 3. Prodaja MP - Premješteno poslije Stanja VP */}
            <Tooltip
              content={renderKkKoTooltip(
                `Prodaja MP (${kkKoData.summary?.servicedMpjCount || 0} objekata)`,
                `Stvarna maloprodajna prodaja kroz fiskalne kase ('ProdajaPJ') bez vještačkog rezanja, filtrirana isključivo za ${kkKoData.summary?.servicedMpjCount || 0} maloprodajnih objekata (MPJ) koji su u tekućoj godini primali robu sa skladišta ${warehouse === "all" ? "LDC Tuzla (VP 1004) i LDC Sarajevo (VP 1013)" : warehouse === "sarajevo" ? "VP 1013 LDC Sarajevo" : "VP 1004 LDC Tuzla"}. Maloprodajna vrijednost na kasama: ${formatNumberEU(kkKoData.summary?.totalProdatoMpNv || 0)} KM.`,
                `ProdajaPJ za objekte sa ulazom iz ${warehouse === "all" ? "VP 1004 i VP 1013" : warehouse === "sarajevo" ? "VP 1013" : "VP 1004"}`,
                "ProdajaPJ"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-blue-200 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-950/20 shadow-sm hover:border-blue-300 dark:hover:border-blue-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider block truncate">
                    Prodaja MP
                  </span>
                  <Info className="w-3 h-3 text-blue-500/70 hover:text-blue-700 dark:hover:text-blue-300 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-blue-900 dark:text-blue-200 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalProdatoNv || 0) : (kkKoData.summary?.totalProdatoKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-blue-700 dark:text-blue-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalProdatoKg || 0) : (kkKoData.summary?.totalProdatoNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 block truncate font-semibold mt-1">
                  {formatPercentEU(((isNV ? kkKoData.summary?.totalProdatoNvPct : kkKoData.summary?.totalProdatoPct) || 0) / 100)} ({kkKoData.summary?.servicedMpjCount || 0} MPJ)
                </span>
              </div>
            </Tooltip>

            {/* 4. Povrat + Otpis MP (Otpad) */}
            <Tooltip
              content={renderKkKoTooltip(
                "Povrat + Otpis MP (Dokumentovani Otpad u Maloprodaji)",
                `Ukupan dokumentovani otpis i povrat robe isključivo na nivou maloprodajnih objekata (${kkKoData.summary?.servicedMpjCount || 0} MPJ servisiranih iz ${warehouse === "all" ? "LDC Tuzla VP 1004 i LDC Sarajevo VP 1013" : warehouse === "sarajevo" ? "LDC Sarajevo VP 1013" : "LDC Tuzla VP 1004"}) u tekućoj godini iz tabele 'Kalkulacije-VIP'. Predstavlja kalo, oštećenja i kvarenje evidentirano na nivou maloprodaje.`,
                `Otpis MP + Povrat MP (${warehouse === "all" ? "VP 1004 + VP 1013" : warehouse === "sarajevo" ? "VP 1013" : "VP 1004"})`,
                `Kalkulacije-VIP (${kkKoData.summary?.servicedMpjCount || 0} MPJ)`
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-amber-200 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm hover:border-amber-300 dark:hover:border-amber-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider block truncate">
                    Povrat + Otpis MP
                  </span>
                  <Info className="w-3 h-3 text-amber-500/70 hover:text-amber-700 dark:hover:text-amber-300 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-amber-900 dark:text-amber-200 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalPoNv || 0) : (kkKoData.summary?.totalPoKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[10px] font-semibold font-mono text-amber-800/90 dark:text-amber-300/90 leading-tight truncate">
                    Otpis: {formatNumberEU(isNV ? (kkKoData.summary?.totalOtpisNv || 0) : (kkKoData.summary?.totalOtpisKg || 0))} | Povrat: {formatNumberEU(isNV ? (kkKoData.summary?.totalPovratNv || 0) : (kkKoData.summary?.totalPovratKg || 0))}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 block truncate font-semibold mt-1">
                  {formatPercentEU(((isNV ? kkKoData.summary?.totalPoNvPct : kkKoData.summary?.totalPoPct) || 0) / 100)} ulaza (Otpad)
                </span>
              </div>
            </Tooltip>

            {/* 5. Zatvoreno Bilansom (Prodaja + P+O + Stanje VP) */}
            <Tooltip
              content={renderKkKoTooltip(
                "Materijalni Bilans Ulaza",
                `Matematički zbir: Prodaja (${kkKoData.summary?.servicedMpjCount || 0} MPJ) + Povrat/Otpis MP + Stanje VP. Predstavlja procenat ulaza koji je 100% dokumentovan u sistemu. Preostala razlika (Delta) je operativna zaliha na policama radnji i u transportnim kamionima.`,
                "Prodaja + Otpad MP + Stanje VP",
                `Bilans ${warehouse === "all" ? "LDC Tuzla + Sarajevo" : warehouse === "sarajevo" ? "LDC Sarajevo" : "LDC Tuzla"} ↔ ${kkKoData.summary?.servicedMpjCount || 0} MPJ`
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 shadow-sm hover:border-emerald-400 dark:hover:border-emerald-600 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block truncate">
                    Zatvoreno Bilansom
                  </span>
                  <Info className="w-3 h-3 text-emerald-600 hover:text-emerald-800 dark:hover:text-emerald-200 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-extrabold font-mono text-emerald-900 dark:text-emerald-100 leading-tight truncate">
                    {formatPercentEU(((isNV ? kkKoData.summary?.totalZatvorenoNvPct : kkKoData.summary?.totalZatvorenoPct) || 0) / 100)} pokriveno
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-emerald-700 dark:text-emerald-300 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalZatvorenoNv || 0) : (kkKoData.summary?.totalZatvorenoKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 block truncate font-semibold mt-1">
                  Delta: {formatPercentEU(((isNV ? kkKoData.summary?.totalDeltaNvPct : kkKoData.summary?.totalDeltaPct) || 0) / 100)} ({formatNumberEU(isNV ? (kkKoData.summary?.totalDeltaNv || 0) : (kkKoData.summary?.totalDeltaKg || 0))} {isNV ? "KM" : "kg"})
                </span>
              </div>
            </Tooltip>

            {/* 6. Procjena Tehnologa */}
            <Tooltip
              content={renderKkKoTooltip(
                "Procjena Tehnologa (Kontrola Kvaliteta)",
                "Količina i nabavna vrijednost robe procijenjena kao neuslovna od strane tehnologa kontrole kvaliteta pri samom istovaru na rampi LDC Tuzla.",
                "Procjena sa prijemne rampe",
                "Kalkulacije-VIP (Kontrola)"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-purple-200 dark:border-purple-900/40 bg-purple-50/20 dark:bg-purple-950/20 shadow-sm hover:border-purple-300 dark:hover:border-purple-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wider block truncate">
                    Procjena Tehnologa
                  </span>
                  <Info className="w-3 h-3 text-purple-400 hover:text-purple-600 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-purple-700 dark:text-purple-300 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalProcNv || 0) : (kkKoData.summary?.totalProcKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-purple-500 dark:text-purple-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalProcKg || 0) : (kkKoData.summary?.totalProcNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 block truncate mt-1">
                  {formatPercentEU(((isNV ? kkKoData.summary?.totalProcNvPct : kkKoData.summary?.totalProcPct) || 0) / 100)} ulaza
                </span>
              </div>
            </Tooltip>

            {/* 7. Zapisnik Prema Dobavljaču */}
            <Tooltip
              content={renderKkKoTooltip(
                "Zvanični Reklamacioni Zapisnik",
                "Zvanični reklamacioni zapisnik ispostavljen dobavljačima pri prijemu pošiljke u LDC Tuzla (osnov za izdavanje knjižnog odobrenja).",
                "Količina / Iznos po zapisniku",
                "Kalkulacije-VIP (Zapisnici)"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-purple-200 dark:border-purple-900/40 bg-purple-50/30 dark:bg-purple-950/20 shadow-sm hover:border-purple-300 dark:hover:border-purple-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider block truncate">
                    Zapisnik Dobavljaču
                  </span>
                  <Info className="w-3 h-3 text-purple-400 hover:text-purple-600 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-purple-700 dark:text-purple-300 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalZapNv || 0) : (kkKoData.summary?.totalZapKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-purple-500 dark:text-purple-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalZapKg || 0) : (kkKoData.summary?.totalZapNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-purple-500 block truncate mt-1">
                  {formatPercentEU(((isNV ? kkKoData.summary?.totalZapNvPct : kkKoData.summary?.totalZapPct) || 0) / 100)} ulaza
                </span>
              </div>
            </Tooltip>

            {/* 8. PRIORITET KORISNIKA: Devijacija Zapisnik vs Procjena */}
            <Tooltip
              content={renderKkKoTooltip(
                "Devijacija Zapisnik vs Procjena",
                "Razlika između zvaničnog zapisnika i interne procjene kontrole (Zapisnik - Procjena). Pozitivna vrijednost znači da je dobavljaču zaračunato više od procijenjene neuslovnosti na rampi.",
                "Zapisnik - Procjena kontrole",
                "Analiza odstupanja kontrole"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border-2 border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/40 shadow-sm hover:border-amber-400 dark:hover:border-amber-600 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider flex items-center gap-1 truncate">
                    <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" /> Devijacija (Zap-Proc)
                  </span>
                  <Info className="w-3 h-3 text-amber-600 hover:text-amber-800 dark:hover:text-amber-200 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-extrabold font-mono text-amber-900 dark:text-amber-100 leading-tight truncate">
                    {((isNV ? kkKoData.summary?.totalDevZapProcNv : kkKoData.summary?.totalDevZapProcKg) || 0) > 0 ? "+ " : ""}
                    {formatNumberEU((isNV ? kkKoData.summary?.totalDevZapProcNv : kkKoData.summary?.totalDevZapProcKg) || 0)} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-amber-700 dark:text-amber-300 leading-tight truncate">
                    {((isNV ? kkKoData.summary?.totalDevZapProcKg : kkKoData.summary?.totalDevZapProcNv) || 0) > 0 ? "+ " : ""}
                    {formatNumberEU((isNV ? kkKoData.summary?.totalDevZapProcKg : kkKoData.summary?.totalDevZapProcNv) || 0)} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 block font-semibold truncate mt-1">
                  {((isNV ? kkKoData.summary?.totalDevZapProcNvPct : kkKoData.summary?.totalDevZapProcPct) || 0) > 0 ? "+" : ""}
                  {formatPercentEU(((isNV ? kkKoData.summary?.totalDevZapProcNvPct : kkKoData.summary?.totalDevZapProcPct) || 0) / 100)} ulaza
                </span>
              </div>
            </Tooltip>

            {/* 9. Kreirani KO */}
            <Tooltip
              content={renderKkKoTooltip(
                "Priznata Knjižna Odobrenja",
                "Knjižna odobrenja (KO) koja su dobavljači priznali i izdali u finansijskom sistemu. Realizacija % pokazuje procenat naplaćenosti u odnosu na ispostavljeni zapisnik.",
                "Priznati KO / Zapisnik",
                "Kalkulacije-VIP (Finansijski KO)"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/20 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block truncate">
                    Kreirani KO
                  </span>
                  <Info className="w-3 h-3 text-emerald-500/70 hover:text-emerald-700 dark:hover:text-emerald-300 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-emerald-700 dark:text-emerald-300 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalKoNv || 0) : (kkKoData.summary?.totalKoKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-emerald-600 dark:text-emerald-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalKoKg || 0) : (kkKoData.summary?.totalKoNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 block font-semibold truncate mt-1">
                  Realizacija: {formatPercentEU(((isNV ? kkKoData.summary?.totalRealizacijaKoNvPct : kkKoData.summary?.totalRealizacijaKoPct) || 0) / 100)}
                </span>
              </div>
            </Tooltip>

            {/* 10. Razlika (Zap - KO) */}
            <Tooltip
              content={renderKkKoTooltip(
                "Razlika (Zapisnik - KO)",
                "Preostali iznos po reklamacionim zapisnicima koji dobavljači još nisu pokrili kroz knjižna odobrenja (potencijalno sporni ili neusklađeni iznosi).",
                "Zapisnik - Kreirani KO",
                "Finansijsko sravnjenje KO"
              )}
              placement="bottom"
              delay={150}
            >
              <div className="p-2 rounded-lg border border-rose-200 dark:border-rose-900/40 bg-rose-50/30 dark:bg-rose-950/20 shadow-sm hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-help flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider block truncate">
                    Razlika (Zap-KO)
                  </span>
                  <Info className="w-3 h-3 text-rose-400 hover:text-rose-600 shrink-0" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold font-mono text-rose-700 dark:text-rose-300 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalDevZapKoNv || 0) : (kkKoData.summary?.totalDevZapKoKg || 0))} {isNV ? "KM" : "kg"}
                  </span>
                  <span className="text-[11px] font-semibold font-mono text-rose-500 dark:text-rose-400 leading-tight truncate">
                    {formatNumberEU(isNV ? (kkKoData.summary?.totalDevZapKoKg || 0) : (kkKoData.summary?.totalDevZapKoNv || 0))} {isNV ? "kg" : "KM"}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium block truncate mt-1">
                  Vezano: {formatNumberEU(isNV ? (kkKoData.summary?.totalKoNv || 0) : (kkKoData.summary?.totalKoVezanKg || 0))} {isNV ? "KM" : "kg"}
                </span>
              </div>
            </Tooltip>
          </div>
          )}

          {/* Visual comparison component */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <VipKontrolaKoComparisonVisual
              key={`visual_${activeBookmark}_${warehouse}_${nvKol}`}
              warehouse={warehouse}
              summary={kkKoData.summary}
              dobavljaci={kkKoData.dobavljaci}
              artikli={kkKoData.artikli}
              trend={kkKoData.trend}
              records={kkKoData.records}
              totalRecords={kkKoData.totalRecords}
              page={kkKoPage}
              pageSize={50}
              onPageChange={(p) => setKkKoPage(p)}
              isLoading={isLoading}
              searchTerm={debouncedSearch}
              nvKol={nvKol}
              onlyDetections={onlyDetections}
              onToggleOnlyDetections={setOnlyDetections}
              mode={isKkShort ? "short" : "full"}
              onColumnConfigChange={setKkKoColumnConfig}
            />
          </div>
        </div>
      ) : (
      <div className="flex flex-col lg:flex-row gap-2 w-full flex-1 min-h-0 overflow-hidden">
        {/* Left Column: 1. Mjesec x CD-ViP & 2. Šifra - Naziv Artikla I */}
        <div className={`w-full lg:w-1/2 flex-col gap-2 min-h-0 h-full overflow-hidden ${
          mobileTab === "monthCd" || mobileTab === "art" ? "flex" : "hidden lg:flex"
        }`}>
          {/* 1. Mjesec x CD-ViP */}
          <div className={`w-full transition-all duration-200 ${
            mobileTab === "monthCd" ? "flex flex-1 h-full min-h-0" : "hidden"
          } lg:flex lg:flex-initial lg:h-fit lg:shrink-0 lg:max-h-[calc(100%-210px)]`}>
            <Vip402MatrixVisual
              title="1. Mjesec x CD-ViP"
              mobileTitle="1. MM x CD"
              subtitle="Hijerarhijski prikaz po mjesecima i skladištima"
              icon={Calendar}
              dimensionKey="months"
              rows={data.monthCd}
              totalRow={data.total}
              bookmark={activeBookmark}
              nvKol={nvKol}
              baseYear={baseYear}
              targetYear={targetYear}
              selectedKeys={selectedMonths}
              onSelect={handleSelect}
              isTree={true}
              controlledExpanded={treeExpanded}
              onToggleExpand={handleToggleTreeNode}
              defaultSort={{ year: null, field: "monthNum", direction: "asc" }}
              heightClass="w-full h-auto max-h-full shrink-0"
              hiddenColumnKeys={hiddenVipColumnKeys}
            />
          </div>

          {/* 2. Šifra - Naziv Artikla I (Popunjava sav preostali prostor uz garantovani minimum od 200px) */}
          <div className={`w-full transition-all duration-200 ${
            mobileTab === "art" ? "flex flex-1 h-full min-h-0" : "hidden"
          } lg:flex lg:flex-1 lg:min-h-[200px] lg:h-full lg:min-h-0`}>
            <Vip402MatrixVisual
              title="2. Šifra - Naziv Artikla I"
              mobileTitle="2. Artikli"
              subtitle="ViP asortiman sortiran po prometu"
              icon={Package}
              dimensionKey="articles"
              rows={data.artikli}
              totalRow={data.total}
              bookmark={activeBookmark}
              nvKol={nvKol}
              baseYear={baseYear}
              targetYear={targetYear}
              selectedKeys={selectedArticles}
              onSelect={handleSelect}
              defaultSort={{ year: targetYear, field: "Ulaz", direction: "desc" }}
              heightClass="w-full h-full min-h-0"
              hiddenColumnKeys={hiddenVipColumnKeys}
            />
          </div>
        </div>

        {/* Right Column: 3. CD-ViP & 4. Šifra - Naziv PJ (MPJ) */}
        <div className={`w-full lg:w-1/2 flex-col gap-2 min-h-0 h-full overflow-hidden ${
          mobileTab === "cd" || mobileTab === "mpj" ? "flex" : "hidden lg:flex"
        }`}>
          {/* 3. CD-ViP (Kompaktna visina prilagođena skladištima) */}
          <div className={`w-full ${
            mobileTab === "cd" ? "flex flex-1 h-full min-h-0" : "hidden"
          } lg:flex lg:h-auto lg:shrink-0 lg:max-h-fit`}>
            <Vip402MatrixVisual
              title="3. CD-ViP"
              mobileTitle="3. CD-ViP"
              subtitle="Distributivni centri i skladišta"
              icon={Warehouse}
              dimensionKey="cd"
              rows={data.cdVip}
              totalRow={data.total}
              bookmark={activeBookmark}
              nvKol={nvKol}
              baseYear={baseYear}
              targetYear={targetYear}
              selectedKeys={selectedCd}
              onSelect={handleSelect}
              defaultSort={{ year: targetYear, field: "Ulaz", direction: "desc" }}
              heightClass="w-full h-auto shrink-0"
              hiddenColumnKeys={hiddenVipColumnKeys}
            />
          </div>

          {/* 4. Šifra - Naziv PJ (MPJ) (Popunjava sav preostali prostor) */}
          <div className={`w-full ${
            mobileTab === "mpj" ? "flex flex-1 h-full min-h-0" : "hidden"
          } lg:flex lg:flex-1 lg:min-h-0 lg:h-full`}>
            <Vip402MatrixVisual
              title="4. Šifra - Naziv PJ"
              mobileTitle="4. MPJ"
              subtitle="Maloprodajni objekti sortirani po obimu"
              icon={Building2}
              dimensionKey="mpj"
              rows={data.mpj}
              totalRow={data.total}
              bookmark={activeBookmark}
              nvKol={nvKol}
              baseYear={baseYear}
              targetYear={targetYear}
              selectedKeys={selectedMpj}
              onSelect={handleSelect}
              defaultSort={{ year: null, field: "label", direction: "asc" }}
              heightClass="w-full h-full min-h-0"
              hiddenColumnKeys={hiddenVipMpjColumnKeys}
            />
          </div>
        </div>
      </div>
      )}

      {/* Footer Info (Pinned to bottom) */}
      <ReportFooter
        isFullscreen={isFullscreen}
        lastRefreshedAt={data?.maxDate}
      />
    </PageContainer>
  );
}
