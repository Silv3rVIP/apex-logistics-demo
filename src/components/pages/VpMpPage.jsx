"use client";

import React, { useState, useEffect, useCallback, useMemo, useTransition } from "react";
import {
  Calendar,
  Building2,
  AlertCircle,
  Warehouse,
  Package,
  Search,
  Layers,
  FileSpreadsheet,
  FileText,
  Maximize2,
  Minimize2,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { VpMpMatrixVisual } from "../vpmp/VpMpMatrixVisual";
import { TableActions, ReportFooter, ActiveFiltersBar, QueryAlertBanner, PageContainer } from "@/components/shared";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { offlineStorage } from "@/lib/offline-storage";
import { clientDataCache } from "@/lib/client-data-cache";
import { Share2, WifiOff, RotateCcw } from "lucide-react";
import { DrillThroughModal } from "@/components/modals/DrillThroughModal";
import {
  exportVpMpMultiSheetExcel,
  exportVpMpLandscapePdf,
} from "@/lib/vp-export";
import { useColumnSettings } from "@/lib/use-column-settings";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";

export const VP_MP_COLUMNS = [
  { id: "Paleta", key: "Paleta", label: "Palete", defaultVisible: true },
  { id: "Stavki", key: "Stavki", label: "Stavke", defaultVisible: true },
  { id: "Paketa", key: "Paketa", label: "Paketi", defaultVisible: true },
  { id: "Komada", key: "Komada", label: "Komadi", defaultVisible: true },
  { id: "BrMasa", key: "BrMasa", label: "Bruto Masa (kg)", defaultVisible: true },
  { id: "NV", key: "NV", label: "Nabavna Vrijednost (KM)", defaultVisible: true },
];

const DRILL_COLUMNS = [
  { key: "brojDokumenta", label: "Broj Dokumenta", align: "left" },
  { key: "datum", label: "Datum", align: "center" },
  { key: "vrijeme", label: "Vrijeme", align: "center" },
  { key: "skladiste", label: "Skladište / LDC", align: "left" },
  { key: "sifraArtikla", label: "Šifra", align: "center" },
  { key: "nazivArtikla", label: "Naziv Artikla", align: "left" },
  { key: "kolicina", label: "Količina", align: "right", format: "integer" },
  { key: "nabavnaVrijednost", label: "NV (KM)", align: "right", format: "currency" },
  { key: "maloprodajnaVrijednost", label: "MPV (KM)", align: "right", format: "currency" },
];

const BOOKMARKS = [
  { id: "PL", label: "IZLAZ IZ VPJ (PL)", shortLabel: "IZLAZ (PL)", description: "Prenosnice / Otprema iz veleprodajnih skladišta" },
  { id: "KALK", label: "ULAZ U MPJ (KALK)", shortLabel: "ULAZ (KALK)", description: "Kalkulacije - Ulaz u maloprodajne objekte" },
];

export function VpMpPage() {
  const { refreshIndex } = useRefresh();
  const { getParam, getArrayParam, syncToUrl, copyShareLink } = useShareableState();

  // Date range filter state (Od: / Do:) - Standard #1
  const [dateFrom, setDateFrom] = useState(() => getParam("from", ""));
  const [dateTo, setDateTo] = useState(() => getParam("to", ""));

  // 1. Bookmark Switcher state
  const [activeBookmark, setActiveBookmark] = useState(() => getParam("source", "PL"));

  // Mobile active tab state (1: vpj, 2: mpj, 3: year, 4: art)
  const [mobileTab, setMobileTab] = useState("vpj");

  // Search input and debounced term for backend DAX query
  const [searchInput, setSearchInput] = useState(() => getParam("q", ""));
  const [debouncedSearch, setDebouncedSearch] = useState(() => getParam("q", ""));

  // Upravljanje vidljivošću kolona za VP-MP matrice
  const {
    columns: allVpMpColumns,
    hiddenKeys: hiddenVpMpColumnKeys,
    toggleColumn: handleToggleVpMpColumn,
    resetColumns: handleResetVpMpColumns,
  } = useColumnSettings("vp_mp_matrix_cols", VP_MP_COLUMNS);

  // Fullscreen state (centralizovani hook)
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();

  // Cross-filtering selection state (default active filter: 2026 if nothing passed in URL)
  const [selectedVpj, setSelectedVpj] = useState(() => getArrayParam("vpj"));
  const [selectedRegions, setSelectedRegions] = useState(() => getArrayParam("reg"));
  const [selectedMpj, setSelectedMpj] = useState(() => getArrayParam("mpj"));
  const [selectedYears, setSelectedYears] = useState(() => {
    const raw = getArrayParam("yr");
    return raw.length > 0 ? raw.map(Number).filter(Boolean) : [2026];
  });
  const [selectedMonths, setSelectedMonths] = useState(() => getArrayParam("m").map(Number).filter(Boolean));
  const [selectedGr7, setSelectedGr7] = useState(() => getArrayParam("gr7"));
  const [selectedArticles, setSelectedArticles] = useState(() => getArrayParam("art"));

  // Offline status indicator
  const [isOfflineData, setIsOfflineData] = useState(false);

  // Drill-through modal state
  const [drillModalOpen, setDrillModalOpen] = useState(false);
  const [drillTitle, setDrillTitle] = useState("");
  const [drillContext, setDrillContext] = useState(null);
  const [drillRecords, setDrillRecords] = useState([]);

  const handleDrillThrough = useCallback(
    async (dimensionKey, rowKey, row) => {
      const label = row?.label || rowKey;
      setDrillTitle(`Pojedinačne Stavke i Dokumenti: ${label}`);
      setDrillContext({
        Entitet: label,
        Izvor: activeBookmark === "PL" ? "Prenosnice (PL)" : "Kalkulacije (KALK)",
        "Ukupno (NV)": `${new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(row?.NV || 0)} KM`,
        Godina: selectedYears[0] || 2026,
      });
      setDrillModalOpen(true);

      try {
        const res = await fetch(
          `/api/kpi/drillthrough?source=${activeBookmark}&entityType=${dimensionKey}&entityId=${encodeURIComponent(rowKey)}&year=${selectedYears[0] || 2026}`
        );
        if (res.ok) {
          const json = await res.json();
          setDrillRecords(json.records || []);
        }
      } catch (err) {
        console.warn("Greška pri dohvatu drill-through stavki:", err);
      }
    },
    [activeBookmark, selectedYears]
  );

  // Synchronize state with URL parameters
  useEffect(() => {
    syncToUrl({
      source: activeBookmark !== "PL" ? activeBookmark : null,
      from: dateFrom || null,
      to: dateTo || null,
      vpj: selectedVpj.length > 0 ? selectedVpj : null,
      reg: selectedRegions.length > 0 ? selectedRegions : null,
      mpj: selectedMpj.length > 0 ? selectedMpj : null,
      yr: selectedYears.length === 1 && selectedYears[0] === 2026 ? null : (selectedYears.length > 0 ? selectedYears : null),
      m: selectedMonths.length > 0 ? selectedMonths : null,
      gr7: selectedGr7.length > 0 ? selectedGr7 : null,
      art: selectedArticles.length > 0 ? selectedArticles : null,
      q: debouncedSearch || null,
    });
  }, [
    activeBookmark,
    dateFrom,
    dateTo,
    selectedVpj,
    selectedRegions,
    selectedMpj,
    selectedYears,
    selectedMonths,
    selectedGr7,
    selectedArticles,
    debouncedSearch,
    syncToUrl,
  ]);

  // 3. Controlled tree expansion with default expansions:
  // - Table 3 (Godina x Mjesec): automatically expand 2026
  // - Table 2 (MPJ): automatically expand both LDCs
  const [mpjExpanded, setMpjExpanded] = useState(
    () => new Set(["reg_LDC Tuzla", "reg_LDC Sarajevo", "reg_Džananović", "reg_Emka"])
  );
  const [yearExpanded, setYearExpanded] = useState(() => new Set(["yr_2026"]));
  const [artExpanded, setArtExpanded] = useState(() => new Set());

  const primaryCacheKey = `matrix_vpmp_${activeBookmark}_${dateFrom}_${dateTo}_${selectedYears.join("_")}_${debouncedSearch || ""}`;
  const initialCached = clientDataCache.get(primaryCacheKey) || offlineStorage.getSync(primaryCacheKey)?.data;
  const hasCachedData = Boolean(initialCached && Array.isArray(initialCached.vpj) && initialCached.vpj.length > 0);

  // Data state
  const [isLoading, setIsLoading] = useState(() => !hasCachedData);
  const [isPending, startTransition] = useTransition();
  const [queryError, setQueryError] = useState(null);
  const [data, setData] = useState(() => ({
    vpj: initialCached?.vpj || [],
    mpj: initialCached?.mpj || [],
    year: initialCached?.year || [],
    art: initialCached?.art || [],
    total: initialCached?.total || null,
  }));

  // Delay loading spinner by 1000ms so fast clicks/filters feel instant without blocking the UI
  const [showDelayedSpinner, setShowDelayedSpinner] = useState(false);

  useEffect(() => {
    let timer;
    if (isLoading || isPending) {
      timer = setTimeout(() => {
        setShowDelayedSpinner(true);
      }, 1000);
    } else {
      setShowDelayedSpinner(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading, isPending]);

  // Debounce search input changes by 350ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Fetch all 4 tables in parallel
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent && !clientDataCache.has(primaryCacheKey)) {
      setIsLoading(true);
    }
    setQueryError(null);
    setIsOfflineData(false);

    try {
      const res = await fetch("/api/matrix/vpmp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: activeBookmark,
          searchTerm: debouncedSearch,
          selectedVpj,
          selectedRegions,
          selectedMpj,
          selectedYears,
          selectedMonths,
          selectedGr7,
          selectedArticles,
          dateFrom,
          dateTo,
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Greška pri dohvatu podataka");

      clientDataCache.set(primaryCacheKey, json.data);
      offlineStorage.save(`vpmp_${activeBookmark}_${dateFrom}_${dateTo}_${selectedYears.join("_")}`, json.data);

      startTransition(() => {
        const artList = json.data?.art || [];
        setData({
          vpj: json.data?.vpj || [],
          mpj: json.data?.mpj || [],
          year: json.data?.year || [],
          art: artList,
          total: json.data?.total || null,
          maxDate: json.data?.maxDate || null,
        });

        // Kada korisnik unese pretragu (npr. šifra artikla), automatski proširi pronađene robne grupe
        if (debouncedSearch && artList.length > 0 && artList.length <= 10) {
          setArtExpanded(new Set(artList.map((g) => g.id)));
        }
      });
    } catch (err) {
      console.error("Error loading VP>MP data, checking offline cache:", err);
      const fallback = offlineStorage.getSync(`vpmp_${activeBookmark}_${dateFrom}_${dateTo}_${selectedYears.join("_")}`) || await offlineStorage.get(`vpmp_${activeBookmark}_${dateFrom}_${dateTo}_${selectedYears.join("_")}`);
      if (fallback && fallback.data) {
        setIsOfflineData(true);
        startTransition(() => {
          const artList = fallback.data?.art || [];
          setData({
            vpj: fallback.data?.vpj || [],
            mpj: fallback.data?.mpj || [],
            year: fallback.data?.year || [],
            art: artList,
            total: fallback.data?.total || null,
          });
          if (debouncedSearch && artList.length > 0 && artList.length <= 10) {
            setArtExpanded(new Set(artList.map((g) => g.id)));
          }
        });
      } else {
        setQueryError(err.message || "Greška pri dohvatu podataka iz Azure Fabric Semantic Modela");
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    activeBookmark,
    debouncedSearch,
    dateFrom,
    dateTo,
    selectedVpj,
    selectedRegions,
    selectedMpj,
    selectedYears,
    selectedMonths,
    selectedGr7,
    selectedArticles,
    primaryCacheKey,
  ]);

  // Reload data on filter change OR when universal "Osvježi" button in Header is clicked
  useEffect(() => {
    const hasCached = clientDataCache.has(primaryCacheKey);
    loadData(hasCached);
  }, [loadData, primaryCacheKey, refreshIndex]);

  // Tree Expand / Collapse All handlers
  const handleExpandAll = () => {
    const mpjIds = new Set();
    (data.mpj || []).forEach((m) => mpjIds.add(m.id));
    setMpjExpanded(mpjIds);

    const yrIds = new Set();
    (data.year || []).forEach((y) => yrIds.add(y.id));
    setYearExpanded(yrIds);

    const artIds = new Set();
    (data.art || []).forEach((a) => artIds.add(a.id));
    setArtExpanded(artIds);
  };

  const handleCollapseAll = () => {
    setMpjExpanded(new Set());
    setYearExpanded(new Set());
    setArtExpanded(new Set());
  };

  const allExpanded =
    (mpjExpanded?.size || 0) > 0 ||
    (yearExpanded?.size || 0) > 0 ||
    (artExpanded?.size || 0) > 0;

  const maxDataDate = useMemo(() => {
    if (data.maxDate) return data.maxDate;
    return "2026-09-17T21:50:51";
  }, [data.maxDate]);

  // Unified selection handler supporting CTRL multi-selection across tables
  const handleSelect = (dimension, key, event) => {
    const isCtrl = event?.ctrlKey || event?.metaKey;

    switch (dimension) {
      case "vpj":
        setSelectedVpj((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      case "mpj": // Region parent (e.g. LDC Tuzla)
        setSelectedRegions((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      case "mpj_store": // Specific store child (e.g. 0002 - PJ 0002)
        setSelectedMpj((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      case "year": // Year parent
        setSelectedYears((prev) => {
          const yr = Number(key);
          if (!yr) return prev;
          const exists = prev.includes(yr);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== yr) : [...prev, yr];
          }
          return exists && prev.length === 1 ? [] : [yr];
        });
        break;

      case "month": // Specific month child
        setSelectedMonths((prev) => {
          const m = Number(key);
          if (!m) return prev;
          const exists = prev.includes(m);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== m) : [...prev, m];
          }
          return exists && prev.length === 1 ? [] : [m];
        });
        break;

      case "gr7": // Gr.7 parent
        setSelectedGr7((prev) => {
          const str = String(key);
          const exists = prev.includes(str);
          if (isCtrl) {
            return exists ? prev.filter((k) => k !== str) : [...prev, str];
          }
          return exists && prev.length === 1 ? [] : [str];
        });
        break;

      case "artikal": // Specific SKU child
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
    setSelectedVpj([]);
    setSelectedRegions([]);
    setSelectedMpj([]);
    setSelectedYears([]);
    setSelectedMonths([]);
    setSelectedGr7([]);
    setSelectedArticles([]);
    setSearchInput("");
    setDebouncedSearch("");
    setDateFrom("");
    setDateTo("");
  };

  const hasActiveFilters =
    selectedVpj.length > 0 ||
    selectedRegions.length > 0 ||
    selectedMpj.length > 0 ||
    selectedYears.length > 0 ||
    selectedMonths.length > 0 ||
    selectedGr7.length > 0 ||
    selectedArticles.length > 0 ||
    debouncedSearch.length > 0 ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  // Export handlers
  const handleExportExcel = () => {
    exportVpMpMultiSheetExcel({
      vpj: data.vpj,
      mpj: data.mpj,
      year: data.year,
      art: data.art,
      total: data.total,
      source: activeBookmark,
    });
  };

  const handleExportPdf = () => {
    exportVpMpLandscapePdf({
      vpj: data.vpj,
      mpj: data.mpj,
      year: data.year,
      art: data.art,
      total: data.total,
      source: activeBookmark,
    });
  };

  const activeFilterItems = useMemo(() => {
    const list = [];
    selectedVpj.forEach((v) => {
      list.push({
        id: `vpj_${v}`,
        label: "VPJ",
        value: v,
        color: "blue",
        maxW: "max-w-[180px]",
        onRemove: () => setSelectedVpj((prev) => prev.filter((k) => k !== v)),
      });
    });
    selectedRegions.forEach((r) => {
      list.push({
        id: `reg_${r}`,
        label: "Regija",
        value: r,
        color: "purple",
        maxW: "max-w-[180px]",
        onRemove: () => setSelectedRegions((prev) => prev.filter((k) => k !== r)),
      });
    });
    selectedMpj.forEach((m) => {
      list.push({
        id: `mpj_${m}`,
        label: "Objekat",
        value: m,
        color: "indigo",
        maxW: "max-w-[180px]",
        onRemove: () => setSelectedMpj((prev) => prev.filter((k) => k !== m)),
      });
    });
    selectedYears.forEach((y) => {
      list.push({
        id: `yr_${y}`,
        label: "Godina",
        value: String(y),
        color: "cyan",
        onRemove: () => setSelectedYears((prev) => prev.filter((k) => k !== y)),
      });
    });
    selectedMonths.forEach((m) => {
      list.push({
        id: `m_${m}`,
        label: "Mjesec",
        value: String(m),
        color: "cyan",
        onRemove: () => setSelectedMonths((prev) => prev.filter((k) => k !== m)),
      });
    });
    selectedGr7.forEach((g) => {
      list.push({
        id: `gr7_${g}`,
        label: "Grupa",
        value: g,
        color: "emerald",
        maxW: "max-w-[180px]",
        onRemove: () => setSelectedGr7((prev) => prev.filter((k) => k !== g)),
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
  }, [
    selectedVpj,
    selectedRegions,
    selectedMpj,
    selectedYears,
    selectedMonths,
    selectedGr7,
    selectedArticles,
    debouncedSearch,
    dateFrom,
    dateTo,
  ]);

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="justify-between animate-fadeIn"
    >
      {/* 
        Top Filter Bar / Toolbar
        Consolidates: Bookmarks, Proširi/Skupi, Excel (4), PDF (4), Browser Fullscreen, and Universal Smart Search
      */}
      <div className="flex flex-col gap-1 shrink-0">
        <TableActions
          searchQuery={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Pretraži (2024, LDC)..."
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetAllFilters}
          columnPicker={true}
          columns={allVpMpColumns}
          hiddenColumnKeys={hiddenVpMpColumnKeys}
          onToggleColumn={handleToggleVpMpColumn}
          onResetColumns={handleResetVpMpColumns}
          expandCollapse={true}
          allExpanded={allExpanded}
          onExpandAll={handleExpandAll}
          onCollapseAll={handleCollapseAll}
          onExportExcel={handleExportExcel}
          onExportPdf={handleExportPdf}
          share={true}
          onShare={async () => {
            const ok = await copyShareLink();
            if (ok) alert("Link sa trenutno odabranim filterima je kopiran u međuspremnik!");
          }}
          fullscreen={true}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          extraActions={
            <>
              {(isLoading || isPending) && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 text-[11px] text-blue-600 dark:text-blue-400 animate-pulse font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span className="hidden sm:inline">Učitavanje...</span>
                </div>
              )}
              {isOfflineData && (
                <Badge variant="outline" className="h-7 sm:h-8 px-1.5 text-[10px] font-mono text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 gap-1">
                  <WifiOff className="w-3 h-3" />
                  <span className="hidden sm:inline">Offline</span>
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

          {/* Bookmark Switcher */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
            {BOOKMARKS.map((bm) => (
              <button
                key={bm.id}
                type="button"
                onClick={() => setActiveBookmark(bm.id)}
                className={`px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-xs font-semibold rounded-md transition-all ${
                  activeBookmark === bm.id
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                title={bm.description}
              >
                <span className="hidden sm:inline">{bm.label}</span>
                <span className="sm:hidden">{bm.shortLabel}</span>
              </button>
            ))}
          </div>
        </TableActions>

        {/* Mobile Segmented Tab Switcher (Visible on < lg mobile/tablet screens) */}
        <div className="flex lg:hidden items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 w-full justify-between gap-0.5 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setMobileTab("vpj")}
            className={`flex-1 py-1 px-1.5 text-center text-xs font-semibold rounded-md transition-all truncate ${
              mobileTab === "vpj"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            1. VPJ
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
            2. MPJ
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("year")}
            className={`flex-1 py-1 px-1.5 text-center text-xs font-semibold rounded-md transition-all truncate ${
              mobileTab === "year"
                ? "bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            3. YYYY-MM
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
            4. G7-Artikli
          </button>
        </div>
      </div>

      {/* Active Cross-Filters Badges Bar */}
      <ActiveFiltersBar filters={activeFilterItems} onClearAll={handleResetAllFilters} />

      {/* Error alert */}
      <QueryAlertBanner error={queryError} onRetry={loadData} />

      {/* 
        Interactive 2x2 Simultaneous Matrix Visuals Grid on Desktop
        AND 100% full-height single active tab visual on Mobile/Tablet
      */}
      <div className="relative flex flex-col lg:flex-row gap-2 w-full flex-1 min-h-0 overflow-hidden">
        {/* Loading Spinner Overlay - ONLY shown if query delay is longer than 1000ms */}
        {showDelayedSpinner && (
          <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/60 backdrop-blur-[1.5px] z-40 flex items-center justify-center rounded-xl transition-all">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md text-slate-800 dark:text-slate-200 text-xs font-semibold animate-pulse">
              <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
              <span>Učitavanje logističkih tokova iz Azure Fabric Semantic Modela...</span>
            </div>
          </div>
        )}

        {/* Left Column (Desktop 50%/50% split; Mobile: shows only if active mobile tab) */}
        <div className={`w-full lg:w-1/2 flex-col gap-2 min-h-0 h-full overflow-hidden ${
          mobileTab === "vpj" || mobileTab === "mpj" ? "flex" : "hidden lg:flex"
        }`}>
          {/* 1. Izlazna skladišta (VPJ) */}
          <div className={`w-full ${
            mobileTab === "vpj" ? "flex flex-1 h-full min-h-0" : "hidden lg:flex flex-1 min-h-0 h-1/2"
          }`}>
            <VpMpMatrixVisual
              title="1. Izlazna skladišta (VPJ)"
              mobileTitle="1. VPJ"
              subtitle="Distributivni centri i centralna skladišta"
              icon={Warehouse}
              dimensionKey="vpj"
              rows={data.vpj}
              totalRow={data.total}
              source={activeBookmark}
              selectedKeys={selectedVpj}
              onSelect={handleSelect}
              onDrillThrough={handleDrillThrough}
              defaultSort={{ field: "NV", direction: "desc" }}
              heightClass="w-full h-full min-h-0"
              isLoading={isLoading}
              hiddenColumnKeys={hiddenVpMpColumnKeys}
            />
          </div>

          {/* 2. Maloprodajni objekti (MPJ) */}
          <div className={`w-full ${
            mobileTab === "mpj" ? "flex flex-1 h-full min-h-0" : "hidden lg:flex flex-1 min-h-0 h-1/2"
          }`}>
            <VpMpMatrixVisual
              title="2. Maloprodajni objekti (MPJ)"
              mobileTitle="2. MPJ"
              subtitle="Hijerarhijski prikaz po regijama i objektima"
              icon={Building2}
              dimensionKey="mpj"
              rows={data.mpj}
              totalRow={data.total}
              source={activeBookmark}
              selectedKeys={[...selectedRegions, ...selectedMpj]}
              onSelect={handleSelect}
              onDrillThrough={handleDrillThrough}
              isTree={true}
              controlledExpanded={mpjExpanded}
              onToggleExpand={(id) => {
                setMpjExpanded((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                });
              }}
              defaultSort={{ field: "NV", direction: "desc" }}
              heightClass="w-full h-full min-h-0"
              isLoading={isLoading}
              hiddenColumnKeys={hiddenVpMpColumnKeys}
            />
          </div>
        </div>

        {/* Right Column (Desktop: Flexible Table 3 up to 70%, Table 4 remaining space; Mobile: shows only if active tab) */}
        <div className={`w-full lg:w-1/2 flex-col gap-2 min-h-0 h-full overflow-hidden ${
          mobileTab === "year" || mobileTab === "art" ? "flex" : "hidden lg:flex"
        }`}>
          {/* 3. Godina x Mjesec */}
          <div className={`w-full ${
            mobileTab === "year" ? "flex flex-1 h-full min-h-0" : "hidden lg:flex h-auto shrink-0 max-h-[70%]"
          }`}>
            <VpMpMatrixVisual
              title="3. Godina x Mjesec"
              mobileTitle="3. YYYY-MM"
              subtitle="Vremenska dinamika po godinama i mjesecima"
              icon={Calendar}
              dimensionKey="year"
              rows={data.year}
              totalRow={data.total}
              source={activeBookmark}
              selectedKeys={[...selectedYears, ...selectedMonths]}
              onSelect={handleSelect}
              onDrillThrough={handleDrillThrough}
              isTree={true}
              controlledExpanded={yearExpanded}
              onToggleExpand={(id) => {
                setYearExpanded((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                });
              }}
              defaultSort={{ field: "yearNum", direction: "asc" }}
              heightClass="w-full h-full min-h-0"
              isLoading={isLoading}
              hiddenColumnKeys={hiddenVpMpColumnKeys}
            />
          </div>

          {/* 4. Robne grupe (G7) x Artikli */}
          <div className={`w-full ${
            mobileTab === "art" ? "flex flex-1 h-full min-h-0" : "hidden lg:flex flex-1 min-h-[30%]"
          }`}>
            <VpMpMatrixVisual
              title="4. Robne grupe (G7) x Artikli"
              mobileTitle="4. G7-Artikli"
              subtitle="Asortiman po robnim grupama i artiklima"
              icon={Package}
              dimensionKey="gr7"
              rows={data.art}
              totalRow={data.total}
              source={activeBookmark}
              selectedKeys={[...selectedGr7, ...selectedArticles]}
              onSelect={handleSelect}
              onDrillThrough={handleDrillThrough}
              isTree={true}
              controlledExpanded={artExpanded}
              onToggleExpand={(id) => {
                setArtExpanded((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                });
              }}
              defaultSort={{ field: "NV", direction: "desc" }}
              heightClass="w-full h-full min-h-0"
              hidePaleta={true}
              isLoading={isLoading}
              hiddenColumnKeys={hiddenVpMpColumnKeys}
            />
          </div>
        </div>
      </div>

      {/* Footer Info (Pinned to bottom) */}
      <ReportFooter
        isFullscreen={isFullscreen}
        lastRefreshedAt={maxDataDate}
      />

      {/* Drill-Through Modal */}
      <DrillThroughModal
        isOpen={drillModalOpen}
        onClose={() => setDrillModalOpen(false)}
        title={drillTitle}
        subtitle="Analitički pregled pojedinačnih stavki i dokumenata iz Azure Semantic Modela"
        contextData={drillContext}
        records={drillRecords}
        columns={DRILL_COLUMNS}
        relatedLinks={[
          { label: "Otvori OTP sistem", href: "/otp?tab=live" },
          { label: "Otvori ViP-Kontrola 402", href: "/vip-kontrola-402" },
        ]}
      />
    </PageContainer>
  );
}
