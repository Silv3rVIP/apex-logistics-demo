"use client";

import React, { useState, useEffect, useCallback, useMemo, useTransition } from "react";
import {
  Calendar,
  Building2,
  AlertCircle,
  Truck,
  Package,
  Boxes,
  Search,
  FilterX,
  FileSpreadsheet,
  FileText,
  Maximize2,
  Minimize2,
  Loader2,
  Share2,
  WifiOff,
  RotateCcw,
  Plus,
  Minus,
  X,
  BarChart3,
  PieChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CdisMatrixVisual } from "@/components/cdis/CdisMatrixVisual";
import { CdisChartsPanel } from "@/components/cdis/CdisChartsPanel";
import { CdisToolbar } from "./cdis/CdisToolbar";
import { WmsZoneFilterControl } from "@/components/cdis/WmsZoneFilterControl";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { TableActions, ReportFooter, ActiveFiltersBar, QueryAlertBanner, PageContainer, DateRangeFilterGroup } from "@/components/shared";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { offlineStorage } from "@/lib/offline-storage";
import { clientDataCache } from "@/lib/client-data-cache";
import { exportCdisToExcel, exportCdisLandscapePdf } from "@/lib/cdis-export";
import { useColumnSettings } from "@/lib/use-column-settings";
import { getWmsZone, normalizeWmsZoneCode, getAllWmsZones } from "@/config/wmsZones";
import { unpackFromColumnar } from "@/lib/tabular-pack";

export const CDIS_COLUMNS = [
  { id: "CD_Art", key: "CD_Art", label: "CD: Artikli (kom)", defaultVisible: true },
  { id: "NV_CD", key: "NV_CD", label: "CD: NV (KM)", defaultVisible: true },
  { id: "MpI_CD", key: "MpI_CD", label: "CD: MpI (KM)", defaultVisible: false },
  { id: "CD_Pct", key: "CD_Pct", label: "CD: Učešće (%)", defaultVisible: true },
  { id: "Amb_Art", key: "Amb_Art", label: "Amb: Artikli (kom)", defaultVisible: true },
  { id: "NV_Amb", key: "NV_Amb", label: "Amb: NV (KM)", defaultVisible: true },
  { id: "MpI_Amb", key: "MpI_Amb", label: "Amb: MpI (KM)", defaultVisible: false },
  { id: "AMB_Pct", key: "AMB_Pct", label: "Amb: Učešće (%)", defaultVisible: true },
  { id: "Total_Art", key: "Total_Art", label: "Ukupno: Artikli (kom)", defaultVisible: true },
  { id: "Total_NV", key: "Total_NV", label: "Ukupno: NV (KM)", defaultVisible: true },
  { id: "Total_MpI", key: "Total_MpI", label: "Ukupno: MpI (KM)", defaultVisible: false },
  { id: "Total_Pct", key: "Total_Pct", label: "Ukupno: Učešće (%)", defaultVisible: true },
];

export function CdisPage() {
  const { refreshIndex } = useRefresh();
  const { getParam, syncToUrl, copyShareLink } = useShareableState();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState(() => getParam("q", ""));
  const [debouncedSearch, setDebouncedSearch] = useState(() => getParam("q", ""));
  const [flowMode, setFlowMode] = useState(() => getParam("flow", "bruto"));
  const [activePreset, setActivePreset] = useState(() => getParam("preset", "2026"));
  const [dateFrom, setDateFrom] = useState(() => getParam("from", "2026-01-01"));
  const [dateTo, setDateTo] = useState(() => getParam("to", getParam("preset") === "custom" ? getParam("from", "2026-12-31") : "2026-12-31"));
  const [selectedSupplier, setSelectedSupplier] = useState(() => getParam("supplier", ""));
  const [selectedArticle, setSelectedArticle] = useState(() => getParam("art", ""));

  // Upravljanje vidljivošću kolona za CDIS matrice
  const {
    columns: allCdisColumns,
    hiddenKeys: hiddenCdisColumnKeys,
    toggleColumn: handleToggleCdisColumn,
    resetColumns: handleResetCdisColumns,
  } = useColumnSettings("cdis_matrix_cols_v2", CDIS_COLUMNS);

  // Column Multi-Filter state
  const [selectedSuppliers, setSelectedSuppliers] = useState(() => {
    const p = getParam("suppliers", "");
    return p ? p.split(",").map((s) => s.trim()).filter(Boolean) : [];
  });
  const [selectedArticles, setSelectedArticles] = useState(() => {
    const p = getParam("articles", "");
    return p ? p.split(",").map((s) => s.trim()).filter(Boolean) : [];
  });

  // WMS Zone Filter state
  const [selectedZones, setSelectedZones] = useState(() => {
    const p = getParam("zones", "") || getParam("zone", "");
    return p ? p.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean) : [];
  });

  // Zone Parent Rows expansion state for the right table
  const [expandedZoneIds, setExpandedZoneIds] = useState(() => new Set());
  const [serverZones, setServerZones] = useState([]);

  // Mobile active tab state (supplier, article, charts)
  const [mobileTab, setMobileTab] = useState("supplier");

  // Show / Hide 3 side visual charts
  const [showCharts, setShowCharts] = useState(true);

  // Fullscreen state
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();

  // In-memory keš ključ za trenutnu inicijalizaciju
  const primaryCacheKey = `matrix_cdis_v2_${flowMode}_both_${activePreset || "2026"}_${selectedZones.slice().sort().join("-") || "all"}`;

  // Loading & Error states
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [queryError, setQueryError] = useState(null);
  const [isOfflineData, setIsOfflineData] = useState(false);
  const [maxDate, setMaxDate] = useState("2026-09-30T00:00:00");

  // Data states
  const [suppliers, setSuppliers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [grandTotal, setGrandTotal] = useState(null);
  const [expandedSupplierIds, setExpandedSupplierIds] = useState(new Set());
  const [supplierArticlesCache, setSupplierArticlesCache] = useState({});

  // Klijentska hidratacija keša bez SSR hydration mismatch greške (#418)
  useEffect(() => {
    const cached = clientDataCache.get(primaryCacheKey)?.data || offlineStorage.getSync(primaryCacheKey)?.data;
    if (cached) {
      if (cached.suppliers?.length) setSuppliers(cached.suppliers);
      if (cached.articles?.length) setArticles(cached.articles);
      if (cached.zones?.length) setServerZones(cached.zones);
      if (cached.total) setGrandTotal(cached.total);
      if (cached.maxDate) setMaxDate(cached.maxDate);
      setIsLoading(false);
    }
  }, [primaryCacheKey]);

  // Delayed loading spinner (only show after 1000ms)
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

  // Debounce search input by 350ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Sync state to URL
  useEffect(() => {
    syncToUrl({
      q: debouncedSearch || null,
      flow: flowMode !== "bruto" ? flowMode : null,
      preset: activePreset !== "2026" ? activePreset : null,
      from: dateFrom !== "2026-01-01" ? dateFrom : null,
      to: dateTo !== "2026-12-31" ? dateTo : null,
      supplier: selectedSupplier || null,
      art: selectedArticle || null,
      suppliers: selectedSuppliers.length > 0 ? selectedSuppliers.join(",") : null,
      articles: selectedArticles.length > 0 ? selectedArticles.join(",") : null,
      zones: selectedZones.length > 0 ? selectedZones.join(",") : null,
    });
  }, [
    debouncedSearch,
    flowMode,
    activePreset,
    dateFrom,
    dateTo,
    selectedSupplier,
    selectedArticle,
    selectedSuppliers,
    selectedArticles,
    selectedZones,
    syncToUrl,
  ]);

  // Date preset handler
  const handlePresetChange = (preset) => {
    setActivePreset(preset);
    const now = new Date();
    const formatD = (d) => d.toISOString().split("T")[0];

    if (preset === "2026") {
      setDateFrom("2026-01-01");
      setDateTo("2026-12-31");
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
      setDateFrom("2021-01-01");
      setDateTo("2021-12-31");
    } else if (preset === "30d") {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      setDateFrom(formatD(d));
      setDateTo(formatD(now));
    } else if (preset === "90d") {
      const d = new Date();
      d.setDate(d.getDate() - 90);
      setDateFrom(formatD(d));
      setDateTo(formatD(now));
    } else if (preset === "all") {
      setDateFrom("");
      setDateTo("");
    }
  };

  const handleCustomDateChange = (from, to) => {
    setActivePreset("custom");
    if (from !== undefined) {
      setDateFrom(from);
      if (dateTo && from && from > dateTo) {
        setDateTo(from);
      }
    }
    if (to !== undefined) {
      setDateTo(to);
      if (dateFrom && to && to < dateFrom) {
        setDateFrom(to);
      }
    }
  };



  // 1. Initial / Filter Load: Fetch both suppliers and articles simultaneously
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent && !clientDataCache.has(primaryCacheKey)) {
      setIsLoading(true);
    }
    setQueryError(null);
    setIsOfflineData(false);
    setSupplierArticlesCache({});

    try {
      const qParams = new URLSearchParams({
        mode: "all",
        limit: "5000",
        flowMode,
        format: "tabular",
      });
      if (dateFrom) qParams.set("dateFrom", dateFrom);
      if (dateTo) qParams.set("dateTo", dateTo);
      if (!dateFrom && !dateTo) {
        if (activePreset === "2026" || activePreset === "2025" || activePreset === "2024") {
          qParams.set("year", activePreset);
        } else if (activePreset === "all") {
          qParams.set("year", "Sve");
        }
      }
      if (selectedZones.length > 0) {
        qParams.set("zones", selectedZones.join(","));
      }

      const res = await fetch(`/api/matrix/cdis?${qParams.toString()}`);
      if (!res.ok) {
        throw new Error(`Greška servera: ${res.status}`);
      }
      const rawApiData = await res.json();

      if (!rawApiData.success) {
        throw new Error(rawApiData.error || "Greška pri dohvatu CD'is podataka sa servera");
      }

      const apiData =
        rawApiData.format === "tabular"
          ? {
              ...rawApiData,
              suppliers: unpackFromColumnar(rawApiData.suppliers),
              articles: unpackFromColumnar(rawApiData.articles),
              zones: unpackFromColumnar(rawApiData.zones),
            }
          : rawApiData;

      // Pohrani u globalni in-memory keš za trenutni 0ms prikaz pri navigaciji
      clientDataCache.set(primaryCacheKey, apiData);

      const suppRows = apiData.suppliers || [];
      const artRows = apiData.articles || [];
      const zoneRowsServer = apiData.zones || [];
      const total = apiData.total || null;

      // Group loaded articles by Dobavljac for instant 0ms expansion of available suppliers
      const preloadedBySupplier = {};
      artRows.forEach((a) => {
        const suppKey = a.Dobavljac;
        if (suppKey) {
          if (!preloadedBySupplier[suppKey]) {
            preloadedBySupplier[suppKey] = [];
          }
          const cCd = Number(a.NV_CD || 0);
          const cAmb = Number(a.NV_Amb || 0);
          const cTotal = cCd + cAmb;
          const cMpiCd = Number(a.MpI_CD || 0);
          const cMpiAmb = Number(a.MpI_Amb || 0);
          const cTotalMpi = Number(a.Total_MpI ?? (cMpiCd + cMpiAmb)) || 0;
          preloadedBySupplier[suppKey].push({
            ...a,
            NV_CD: cCd,
            NV_Amb: cAmb,
            Total_NV: cTotal,
            MpI_CD: cMpiCd,
            MpI_Amb: cMpiAmb,
            Total_MpI: cTotalMpi,
            CD_Pct: cTotal > 0 ? cCd / cTotal : 0,
            AMB_Pct: cTotal > 0 ? cAmb / cTotal : 0,
            id: `${suppKey}__${a.label || a.Artikal}`,
          });
        }
      });

      // Calculate CD_Pct, AMB_Pct, Total_Pct per supplier for preloaded articles
      Object.keys(preloadedBySupplier).forEach((suppKey) => {
        const items = preloadedBySupplier[suppKey];
        const suppCdNv = items.reduce((sum, it) => sum + it.NV_CD, 0);
        const suppAmbNv = items.reduce((sum, it) => sum + it.NV_Amb, 0);
        const suppTotalNv = items.reduce((sum, it) => sum + it.Total_NV, 0);
        items.forEach((it) => {
          it.CD_Pct = suppCdNv > 0 ? it.NV_CD / suppCdNv : 0;
          it.AMB_Pct = suppAmbNv > 0 ? it.NV_Amb / suppAmbNv : 0;
          it.Total_Pct = suppTotalNv > 0 ? it.Total_NV / suppTotalNv : 0;
        });
      });

      // Pre-fill cache for suppliers whose articles are fully covered in initial payload
      const initialCache = {};
      const enrichedSuppliers = suppRows.map((s) => {
        const available = preloadedBySupplier[s.id] || [];
        const totalExpected = Number(s.Total_Art || 0);
        if (available.length > 0 && (totalExpected === 0 || available.length >= totalExpected)) {
          initialCache[s.id] = available;
          return {
            ...s,
            children: available,
            hasChildren: true,
          };
        }
        return s;
      });

      const storageKey = `cdis_data_v2_${activePreset}_${dateFrom}_${dateTo}_${flowMode}_${selectedZones.slice().sort().join("-") || "all"}`;
      offlineStorage.save(storageKey, {
        suppliers: enrichedSuppliers,
        articles: artRows,
        zones: zoneRowsServer,
        total,
      });

      startTransition(() => {
        setSuppliers(enrichedSuppliers);
        setArticles(artRows);
        setServerZones(zoneRowsServer);
        setGrandTotal(total);
        setSupplierArticlesCache(initialCache);
        if (apiData.maxDate) setMaxDate(apiData.maxDate);
      });
    } catch (err) {
      console.error("Error loading CD'is data, checking offline fallback:", err);
      const storageKey = `cdis_data_v2_${activePreset}_${dateFrom}_${dateTo}_${flowMode}_${selectedZones.slice().sort().join("-") || "all"}`;
      const fallback = offlineStorage.getSync(storageKey) || await offlineStorage.get(storageKey);
      if (fallback && fallback.data) {
        setIsOfflineData(true);
        startTransition(() => {
          setSuppliers(fallback.data.suppliers || []);
          setArticles(fallback.data.articles || []);
          setServerZones(fallback.data.zones || []);
          setGrandTotal(fallback.data.total || null);
        });
      } else {
        setQueryError(err.message || "Greška pri povezivanju sa Azure Semantic Modelom");
      }
    } finally {
      setIsLoading(false);
    }
  }, [activePreset, dateFrom, dateTo, flowMode, selectedZones, refreshIndex, primaryCacheKey]);

  useEffect(() => {
    const hasCached = clientDataCache.has(primaryCacheKey);
    loadData(hasCached);
  }, [loadData, primaryCacheKey]);

  // 2. On-Demand Supplier Drilldown (Fetch articles for expanded supplier node with instant cache lookup)
  const handleToggleExpand = useCallback(
    async (supplierId) => {
      const isAlreadyExpanded = expandedSupplierIds.has(supplierId);

      if (isAlreadyExpanded) {
        setExpandedSupplierIds((prev) => {
          const next = new Set(prev);
          next.delete(supplierId);
          return next;
        });
        return;
      }

      // Add to expanded set immediately
      setExpandedSupplierIds((prev) => new Set(prev).add(supplierId));

      // 1. If articles are already cached in memory, populate immediately (0 ms!)
      if (supplierArticlesCache[supplierId] && supplierArticlesCache[supplierId].length > 0) {
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === supplierId
              ? { ...s, children: supplierArticlesCache[supplierId], isLoadingChildren: false }
              : s
          )
        );
        return;
      }

      // 2. Check offlineStorage (IndexedDB / localStorage)
      const offlineKey = `cdis_drilldown_v2_${activePreset}_${dateFrom}_${dateTo}_${flowMode}_${supplierId}`;
      const offlineItem = offlineStorage.getSync(offlineKey) || await offlineStorage.get(offlineKey);
      if (offlineItem && Array.isArray(offlineItem.data) && offlineItem.data.length > 0) {
        const cachedArticles = offlineItem.data;
        setSupplierArticlesCache((prev) => ({ ...prev, [supplierId]: cachedArticles }));
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === supplierId
              ? { ...s, children: cachedArticles, isLoadingChildren: false, hasChildren: true }
              : s
          )
        );
        return;
      }

      // 3. Mark supplier as loading
      setSuppliers((prev) =>
        prev.map((s) => (s.id === supplierId ? { ...s, isLoadingChildren: true } : s))
      );

      try {
        const qParams = new URLSearchParams({
          supplier: supplierId,
          flowMode,
        });
        if (dateFrom && dateTo) {
          qParams.set("dateFrom", dateFrom);
          qParams.set("dateTo", dateTo);
        } else if (activePreset === "2026" || activePreset === "2025" || activePreset === "2024") {
          qParams.set("year", activePreset);
        } else if (activePreset === "all") {
          qParams.set("year", "Sve");
        }
        if (selectedZones && selectedZones.length > 0) {
          qParams.set("zones", selectedZones.join(","));
        }

        const res = await fetch(`/api/matrix/cdis?${qParams.toString()}`);
        const apiData = await res.json();

        if (apiData.success && Array.isArray(apiData.rows)) {
          const childArticles = apiData.rows;
          setSupplierArticlesCache((prev) => ({ ...prev, [supplierId]: childArticles }));
          offlineStorage.save(offlineKey, childArticles);

          setSuppliers((prev) =>
            prev.map((s) =>
              s.id === supplierId
                ? {
                    ...s,
                    isLoadingChildren: false,
                    hasChildren: childArticles.length > 0,
                    children: childArticles,
                  }
                : s
            )
          );
        } else {
          setSuppliers((prev) =>
            prev.map((s) => (s.id === supplierId ? { ...s, isLoadingChildren: false } : s))
          );
        }
      } catch (err) {
        console.error("Error fetching articles for supplier:", err);
        setSuppliers((prev) =>
          prev.map((s) => (s.id === supplierId ? { ...s, isLoadingChildren: false } : s))
        );
      }
    },
    [expandedSupplierIds, supplierArticlesCache, dateFrom, dateTo, activePreset, flowMode, selectedZones]
  );

  // 3. Optimized Expand All Handler using single BATCH DAX request
  const handleExpandAll = useCallback(async () => {
    // Expand all zones in the right articles table
    const allZoneIds = getAllWmsZones().map((z) => `zona_${z.code}`);
    setExpandedZoneIds(new Set(allZoneIds));

    // Determine target IDs: if filtered, target all filtered suppliers; otherwise top 20
    const targetSuppliers =
      selectedSuppliers.length > 0
        ? suppliers.filter(
            (s) =>
              selectedSuppliers.includes(s.id) ||
              selectedSuppliers.includes(s.label) ||
              selectedSuppliers.includes(s.Dobavljac)
          )
        : suppliers.slice(0, 20);

    const targetIds = targetSuppliers.map((s) => s.id);
    setExpandedSupplierIds(new Set(targetIds));

    // Determine which suppliers are missing from cache or have incomplete articles
    const missingSupplierIds = targetIds.filter((id) => {
      const cached = supplierArticlesCache[id];
      const suppObj = suppliers.find((s) => s.id === id);
      if (!suppObj) return false;
      const expectedTotal = Number(suppObj.Total_Art || 0);
      if (cached && (expectedTotal === 0 || cached.length >= expectedTotal)) {
        return false;
      }
      return true;
    });

    if (missingSupplierIds.length === 0) {
      setSuppliers((prev) =>
        prev.map((s) =>
          targetIds.includes(s.id) && supplierArticlesCache[s.id]
            ? { ...s, children: supplierArticlesCache[s.id], isLoadingChildren: false }
            : s
        )
      );
      return;
    }

    setSuppliers((prev) =>
      prev.map((s) =>
        missingSupplierIds.includes(s.id) ? { ...s, isLoadingChildren: true } : s
      )
    );

    try {
      const res = await fetch("/api/matrix/cdis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          suppliers: missingSupplierIds,
          dateFrom,
          dateTo,
          year: activePreset,
          flowMode,
          zones: selectedZones,
        }),
      });
      const apiData = await res.json();

      if (apiData.success && apiData.bySupplier) {
        const batchMap = apiData.bySupplier;

        Object.entries(batchMap).forEach(([suppId, items]) => {
          const offlineKey = `cdis_drilldown_v2_${activePreset}_${dateFrom}_${dateTo}_${flowMode}_${suppId}`;
          offlineStorage.save(offlineKey, items);
        });

        startTransition(() => {
          setSupplierArticlesCache((prev) => ({
            ...prev,
            ...batchMap,
          }));

          setSuppliers((prev) =>
            prev.map((s) => {
              const children = batchMap[s.id] || supplierArticlesCache[s.id] || s.children;
              return {
                ...s,
                isLoadingChildren: false,
                hasChildren: (children && children.length > 0) || s.hasChildren,
                children: children || [],
              };
            })
          );
        });
      } else {
        setSuppliers((prev) =>
          prev.map((s) =>
            missingSupplierIds.includes(s.id) ? { ...s, isLoadingChildren: false } : s
          )
        );
      }
    } catch (err) {
      console.error("Batch Expand All failed:", err);
      setSuppliers((prev) =>
        prev.map((s) =>
          missingSupplierIds.includes(s.id) ? { ...s, isLoadingChildren: false } : s
        )
      );
    }
  }, [suppliers, selectedSuppliers, supplierArticlesCache, dateFrom, dateTo, activePreset, selectedZones, flowMode]);

  const handleCollapseAll = useCallback(() => {
    setExpandedSupplierIds(new Set());
    setExpandedZoneIds(new Set());
  }, []);

  // Filtered Suppliers based on Search, Selected Supplier(s) multi-filter & Selected Article cross-filter
  const filteredSuppliers = useMemo(() => {
    let list = suppliers;

    // 0. WMS Zone Filter: if user selected specific WMS zones
    if (selectedZones && selectedZones.length > 0) {
      const zoneSet = new Set(selectedZones.map((z) => z.toUpperCase()));
      list = list.filter((s) => {
        const cached = supplierArticlesCache[s.id] || s.children;
        if (cached && cached.length > 0) {
          return cached.some((a) => zoneSet.has(normalizeWmsZoneCode(a.WMSZona)));
        }
        return articles.some(
          (a) =>
            (a.Dobavljac || "").toLowerCase() === (s.id || s.label || "").toLowerCase() &&
            zoneSet.has(normalizeWmsZoneCode(a.WMSZona))
        );
      });
    }

    // 1. Column Multi-Filter: if user selected specific suppliers in column filter
    if (selectedSuppliers && selectedSuppliers.length > 0) {
      const suppSet = new Set(selectedSuppliers.map((s) => s.toLowerCase()));
      list = list.filter(
        (s) =>
          suppSet.has((s.id || "").toLowerCase()) ||
          suppSet.has((s.label || "").toLowerCase()) ||
          suppSet.has((s.Dobavljac || "").toLowerCase())
      );
    }

    // 2. Cross-filter: If an article is selected in right table, filter left table to that article's supplier
    if (selectedArticle) {
      const artObj = articles.find((a) => a.id === selectedArticle || a.label === selectedArticle);
      const supplierName = artObj?.Dobavljac;
      if (supplierName) {
        list = list.filter(
          (s) =>
            s.id.toLowerCase() === supplierName.toLowerCase() ||
            s.label.toLowerCase() === supplierName.toLowerCase() ||
            (s.Dobavljac && s.Dobavljac.toLowerCase() === supplierName.toLowerCase())
        );
      } else {
        list = list.filter(
          (s) =>
            (s.children && s.children.some((c) => c.id === selectedArticle || c.label === selectedArticle)) ||
            (supplierArticlesCache[s.id] &&
              supplierArticlesCache[s.id].some((c) => c.id === selectedArticle || c.label === selectedArticle))
        );
      }
    }

    // 3. Multi-filter by selected articles
    if (selectedArticles && selectedArticles.length > 0) {
      const artSet = new Set(selectedArticles.map((a) => a.toLowerCase()));
      list = list.filter(
        (s) =>
          (s.children && s.children.some((c) => artSet.has((c.id || c.label || "").toLowerCase()))) ||
          (supplierArticlesCache[s.id] &&
            supplierArticlesCache[s.id].some((c) => artSet.has((c.id || c.label || "").toLowerCase()))) ||
          articles.some(
            (a) =>
              artSet.has((a.id || a.label || "").toLowerCase()) &&
              (a.Dobavljac || "").toLowerCase() === (s.id || s.label || "").toLowerCase()
          )
      );
    }

    // 4. Global Search query
    if (!debouncedSearch) return list;
    const lower = debouncedSearch.toLowerCase();
    return list.filter(
      (s) =>
        s.label.toLowerCase().includes(lower) ||
        (s.children && s.children.some((c) => c.label.toLowerCase().includes(lower)))
    );
  }, [
    suppliers,
    selectedSuppliers,
    selectedArticle,
    selectedArticles,
    articles,
    supplierArticlesCache,
    debouncedSearch,
    selectedZones,
  ]);

  // Auto-fetch missing full articles for selected suppliers (URL parameter or filter selection)
  useEffect(() => {
    const targets = [];
    if (selectedSuppliers && selectedSuppliers.length > 0) {
      selectedSuppliers.forEach((s) => {
        if (!targets.includes(s)) targets.push(s);
      });
    }
    if (selectedSupplier && !targets.includes(selectedSupplier)) {
      targets.push(selectedSupplier);
    }

    if (targets.length === 0) return;

    // Check which targets are missing or incomplete in cache
    const missing = targets.filter((targetId) => {
      const cached = supplierArticlesCache[targetId];
      const suppObj = suppliers.find(
        (s) =>
          (s.id || s.label || s.Dobavljac || "").toLowerCase() === targetId.toLowerCase()
      );
      const expectedTotal = Number(suppObj?.Total_Art || 0);
      if (cached && cached.length > 0 && (expectedTotal === 0 || cached.length >= expectedTotal)) {
        return false;
      }
      return true;
    });

    if (missing.length === 0) return;

    let isMounted = true;
    const fetchMissing = async () => {
      try {
        if (missing.length === 1) {
          const qParams = new URLSearchParams({ supplier: missing[0], flowMode });
          if (dateFrom && dateTo) {
            qParams.set("dateFrom", dateFrom);
            qParams.set("dateTo", dateTo);
          } else if (["2026", "2025", "2024", "2023", "2022", "2021"].includes(activePreset)) {
            qParams.set("year", activePreset);
          } else if (activePreset === "all") {
            qParams.set("year", "Sve");
          }

          const res = await fetch(`/api/matrix/cdis?${qParams.toString()}`);
          const apiData = await res.json();
          if (isMounted && apiData.success && Array.isArray(apiData.rows)) {
            const rows = apiData.rows;
            const targetId = missing[0];
            const offlineKey = `cdis_drilldown_v2_${activePreset}_${dateFrom}_${dateTo}_${flowMode}_${targetId}`;
            offlineStorage.save(offlineKey, rows);

            startTransition(() => {
              setSupplierArticlesCache((prev) => ({ ...prev, [targetId]: rows }));
              setSuppliers((prev) =>
                prev.map((s) =>
                  (s.id || s.label || s.Dobavljac || "").toLowerCase() === targetId.toLowerCase()
                    ? { ...s, children: rows, hasChildren: rows.length > 0, isLoadingChildren: false }
                    : s
                )
              );
            });
          }
        } else {
          // Batch fetch
          const res = await fetch("/api/matrix/cdis", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              suppliers: missing,
              dateFrom,
              dateTo,
              year: activePreset,
              flowMode,
            }),
          });
          const apiData = await res.json();
          if (isMounted && apiData.success && apiData.bySupplier) {
            const batchMap = apiData.bySupplier;
            Object.entries(batchMap).forEach(([suppId, items]) => {
              const offlineKey = `cdis_drilldown_v2_${activePreset}_${dateFrom}_${dateTo}_${flowMode}_${suppId}`;
              offlineStorage.save(offlineKey, items);
            });

            startTransition(() => {
              setSupplierArticlesCache((prev) => ({ ...prev, ...batchMap }));
              setSuppliers((prev) =>
                prev.map((s) => {
                  const items = batchMap[s.id] || batchMap[s.label];
                  if (items) {
                    return { ...s, children: items, hasChildren: items.length > 0, isLoadingChildren: false };
                  }
                  return s;
                })
              );
            });
          }
        }
      } catch (err) {
        console.error("Auto-fetch missing supplier articles error:", err);
      }
    };

    fetchMissing();
    return () => {
      isMounted = false;
    };
  }, [selectedSuppliers, selectedSupplier, suppliers, supplierArticlesCache, dateFrom, dateTo, activePreset, flowMode]);

  // Filtered Articles based on Search, Selected Supplier(s) & Selected Article(s)
  const filteredArticles = useMemo(() => {
    let list = [];

    // 1. If multi-selected suppliers exist
    if (selectedSuppliers && selectedSuppliers.length > 0) {
      const gathered = [];
      const suppSet = new Set(selectedSuppliers.map((s) => s.toLowerCase()));

      selectedSuppliers.forEach((sId) => {
        const cached =
          supplierArticlesCache[sId] ||
          Object.entries(supplierArticlesCache).find(([k]) => k.toLowerCase() === sId.toLowerCase())?.[1];

        if (cached && cached.length > 0) {
          gathered.push(...cached);
        } else {
          const suppObj = suppliers.find(
            (s) => (s.id || s.label || s.Dobavljac || "").toLowerCase() === sId.toLowerCase()
          );
          if (suppObj && suppObj.children && suppObj.children.length > 0) {
            gathered.push(...suppObj.children);
          }
        }
      });

      if (gathered.length > 0) {
        list = gathered;
      } else {
        list = articles.filter((a) => suppSet.has((a.Dobavljac || "").toLowerCase()));
      }
    } else if (selectedSupplier) {
      // 2. Single selected supplier drilldown (clicking on supplier row)
      const cached =
        supplierArticlesCache[selectedSupplier] ||
        Object.entries(supplierArticlesCache).find(([k]) => k.toLowerCase() === selectedSupplier.toLowerCase())?.[1];

      if (cached && cached.length > 0) {
        list = cached;
      } else {
        const suppObj = suppliers.find(
          (s) => (s.id || s.label || s.Dobavljac || "").toLowerCase() === selectedSupplier.toLowerCase()
        );
        if (suppObj && suppObj.children && suppObj.children.length > 0) {
          list = suppObj.children;
        } else {
          list = articles.filter(
            (a) =>
              a.Dobavljac &&
              a.Dobavljac.toLowerCase() === selectedSupplier.toLowerCase()
          );
        }
      }
    } else {
      list = articles;
    }

    // 3. WMS Zone Filter for articles
    if (selectedZones && selectedZones.length > 0) {
      const zoneSet = new Set(selectedZones.map((z) => z.toUpperCase()));
      list = list.filter((a) => zoneSet.has(normalizeWmsZoneCode(a.WMSZona)));
    }

    // 4. Column Multi-Filter for articles
    if (selectedArticles && selectedArticles.length > 0) {
      const artSet = new Set(selectedArticles.map((a) => a.toLowerCase()));
      list = list.filter(
        (a) =>
          artSet.has((a.id || "").toLowerCase()) ||
          artSet.has((a.label || "").toLowerCase()) ||
          artSet.has((a.Artikal || "").toLowerCase())
      );
    }

    // 5. Global Search query
    if (!debouncedSearch) return list;
    const lower = debouncedSearch.toLowerCase();
    return list.filter((a) => (a.label || a.Artikal || "").toLowerCase().includes(lower));
  }, [
    articles,
    selectedSuppliers,
    selectedSupplier,
    selectedArticles,
    selectedZones,
    supplierArticlesCache,
    suppliers,
    debouncedSearch,
  ]);

  // Dynamically calculate effective Grand Total based on filtered suppliers
  const effectiveGrandTotal = useMemo(() => {
    // Client-side drilldown / multi-filters that bypass server pre-aggregated total
    const hasClientFilter = Boolean(
      (selectedSuppliers && selectedSuppliers.length > 0) ||
      selectedSupplier ||
      (selectedArticles && selectedArticles.length > 0) ||
      selectedArticle ||
      debouncedSearch
    );

    // If no client-side drilldown/search filter is active, grandTotal from the server
    // (which already includes date and zone filters via DAX) is the authoritative truth!
    if (!hasClientFilter && grandTotal) {
      return grandTotal;
    }

    if (!filteredSuppliers || filteredSuppliers.length === 0) {
      return grandTotal || null;
    }

    let sumCdArt = 0;
    let sumCdNv = 0;
    let sumCdMpi = 0;
    let sumAmbArt = 0;
    let sumAmbNv = 0;
    let sumAmbMpi = 0;
    let sumTotalArt = 0;

    for (const s of filteredSuppliers) {
      sumCdArt += Number(s.CD_Art || 0);
      sumCdNv += Number(s.NV_CD || 0);
      sumCdMpi += Number(s.MpI_CD || 0);
      sumAmbArt += Number(s.Amb_Art || 0);
      sumAmbNv += Number(s.NV_Amb || 0);
      sumAmbMpi += Number(s.MpI_Amb || 0);
      sumTotalArt += Number(s.Total_Art || 0);
    }
    const sumTotalNv = sumCdNv + sumAmbNv;
    const sumTotalMpi = sumCdMpi + sumAmbMpi;

    return {
      CD_Art: sumCdArt,
      NV_CD: sumCdNv,
      MpI_CD: sumCdMpi,
      CD_Pct: sumTotalNv > 0 ? sumCdNv / sumTotalNv : 0,
      Amb_Art: sumAmbArt,
      NV_Amb: sumAmbNv,
      MpI_Amb: sumAmbMpi,
      AMB_Pct: sumTotalNv > 0 ? sumAmbNv / sumTotalNv : 0,
      Total_Art: sumTotalArt,
      Total_NV: sumTotalNv,
      Total_MpI: sumTotalMpi,
      Total_Pct: 1.0,
    };
  }, [filteredSuppliers, grandTotal, selectedSuppliers, selectedSupplier, selectedArticles, selectedArticle, debouncedSearch]);

  // Group Articles into WMS Zone PARENT ROWS for hierarchical tree display
  // In global view, zone parent rows use true server-aggregated counts and totals from serverZones!
  const zoneRows = useMemo(() => {
    const isDrilldownOrSearchActive = Boolean(
      selectedSupplier ||
      (selectedSuppliers && selectedSuppliers.length > 0) ||
      selectedArticle ||
      (selectedArticles && selectedArticles.length > 0) ||
      debouncedSearch
    );

    // Group loaded child articles by normalized WMS zone
    const zoneArticlesMap = new Map();
    if (filteredArticles && filteredArticles.length > 0) {
      for (const art of filteredArticles) {
        const rawZ = art.WMSZona || "OSTALO";
        const normZ = normalizeWmsZoneCode(rawZ);
        if (!zoneArticlesMap.has(normZ)) {
          zoneArticlesMap.set(normZ, []);
        }
        zoneArticlesMap.get(normZ).push(art);
      }
    }

    const grandNv = Number(effectiveGrandTotal?.Total_NV || 0);

    // Case A: Global / Zone view without supplier drilldown or search
    // Authoritative counts and sums come from serverZones (exact total from Semantic Model)!
    if (!isDrilldownOrSearchActive && serverZones && serverZones.length > 0) {
      const result = [];
      const processedCodes = new Set();

      for (const sz of serverZones) {
        const rawCode = sz.code || sz.WMSZona || sz.label || "OSTALO";
        const normZ = normalizeWmsZoneCode(rawCode);
        processedCodes.add(normZ);

        const zoneMeta = getWmsZone(normZ);
        const zId = `zona_${normZ}`;

        const zCdArt = Number(sz.CD_Art || 0);
        const zCdNv = Number(sz.NV_CD || 0);
        const zCdMpi = Number(sz.MpI_CD || 0);
        const zAmbArt = Number(sz.Amb_Art || 0);
        const zAmbNv = Number(sz.NV_Amb || 0);
        const zAmbMpi = Number(sz.MpI_Amb || 0);
        const zTotalArt = Number(sz.Total_Art || 0);
        const zTotalNv = Number(sz.Total_NV || (zCdNv + zAmbNv) || 0);
        const zTotalMpi = Number(sz.Total_MpI ?? (zCdMpi + zAmbMpi)) || 0;
        const absSum = Math.abs(zCdNv) + Math.abs(zAmbNv);

        // Child articles from loaded sample
        const items = zoneArticlesMap.get(normZ) || [];
        const sortedItems = [...items].sort((a, b) => (b.Total_NV || 0) - (a.Total_NV || 0));

        const enrichedChildren = sortedItems.map((it) => {
          const cTotal = Number(it.Total_NV || 0);
          const cCd = Number(it.NV_CD || 0);
          const cAmb = Number(it.NV_Amb || 0);
          return {
            ...it,
            level: 1,
            isChild: true,
            CD_Pct: zCdNv > 0 ? cCd / zCdNv : (it.CD_Pct || 0),
            AMB_Pct: zAmbNv > 0 ? cAmb / zAmbNv : (it.AMB_Pct || 0),
            Total_Pct: zTotalNv > 0 ? cTotal / zTotalNv : (grandNv > 0 ? cTotal / grandNv : 0),
          };
        });

        result.push({
          id: zId,
          code: normZ,
          zoneCode: normZ,
          label: zoneMeta.fullName || `ZONA ${normZ}`,
          shortLabel: zoneMeta.shortName || normZ,
          zoneColor: zoneMeta.color,
          zoneTextColor: zoneMeta.textColor || "#0f172a",
          zoneBorderColor: zoneMeta.borderColor,
          isZone: true,
          level: 0,
          hasChildren: enrichedChildren.length > 0,
          isLoadingChildren: false,
          children: enrichedChildren,
          CD_Art: zCdArt,
          NV_CD: zCdNv,
          MpI_CD: zCdMpi,
          CD_Pct: absSum > 0 ? Math.abs(zCdNv) / absSum : (sz.CD_Pct || 0),
          Amb_Art: zAmbArt,
          NV_Amb: zAmbNv,
          MpI_Amb: zAmbMpi,
          AMB_Pct: absSum > 0 ? Math.abs(zAmbNv) / absSum : (sz.AMB_Pct || 0),
          Total_Art: zTotalArt,
          Total_NV: zTotalNv,
          Total_MpI: zTotalMpi,
          Total_Pct: grandNv > 0 ? zTotalNv / grandNv : (sz.Total_Pct || 0),
          redoslijed: zoneMeta.redoslijed ?? 99,
        });
      }

      // Fallback for any zones present in articles but missing from serverZones
      for (const [zCode, items] of zoneArticlesMap.entries()) {
        if (!processedCodes.has(zCode)) {
          const zoneMeta = getWmsZone(zCode);
          const zId = `zona_${zCode}`;
          let zCdNv = 0, zAmbNv = 0, zCdMpi = 0, zAmbMpi = 0, zCdArt = 0, zAmbArt = 0;
          for (const it of items) {
            const cd = Number(it.NV_CD || 0);
            const amb = Number(it.NV_Amb || 0);
            zCdNv += cd;
            zAmbNv += amb;
            zCdMpi += Number(it.MpI_CD || 0);
            zAmbMpi += Number(it.MpI_Amb || 0);
            if (cd > 0) zCdArt++;
            if (amb > 0) zAmbArt++;
          }
          const zTotalNv = zCdNv + zAmbNv;
          const zTotalMpi = zCdMpi + zAmbMpi;
          const absSum = Math.abs(zCdNv) + Math.abs(zAmbNv);
          const sortedItems = [...items].sort((a, b) => (b.Total_NV || 0) - (a.Total_NV || 0));
          const enrichedChildren = sortedItems.map((it) => ({
            ...it,
            level: 1,
            isChild: true,
            CD_Pct: zCdNv > 0 ? Number(it.NV_CD || 0) / zCdNv : 0,
            AMB_Pct: zAmbNv > 0 ? Number(it.NV_Amb || 0) / zAmbNv : 0,
            Total_Pct: zTotalNv > 0 ? Number(it.Total_NV || 0) / zTotalNv : 0,
          }));
          result.push({
            id: zId,
            code: zCode,
            zoneCode: zCode,
            label: zoneMeta.fullName || `ZONA ${zCode}`,
            shortLabel: zoneMeta.shortName || zCode,
            zoneColor: zoneMeta.color,
            zoneTextColor: zoneMeta.textColor || "#0f172a",
            zoneBorderColor: zoneMeta.borderColor,
            isZone: true,
            level: 0,
            hasChildren: enrichedChildren.length > 0,
            isLoadingChildren: false,
            children: enrichedChildren,
            CD_Art: zCdArt,
            NV_CD: zCdNv,
            MpI_CD: zCdMpi,
            CD_Pct: absSum > 0 ? Math.abs(zCdNv) / absSum : 0,
            Amb_Art: zAmbArt,
            NV_Amb: zAmbNv,
            MpI_Amb: zAmbMpi,
            AMB_Pct: absSum > 0 ? Math.abs(zAmbNv) / absSum : 0,
            Total_Art: items.length,
            Total_NV: zTotalNv,
            Total_MpI: zTotalMpi,
            Total_Pct: grandNv > 0 ? zTotalNv / grandNv : 0,
            redoslijed: zoneMeta.redoslijed ?? 99,
          });
        }
      }

      result.sort((a, b) => b.Total_NV - a.Total_NV);
      return result;
    }

    // Case B: Filtered by Supplier, Article selection or Search Query
    // Calculate zone totals from the filtered subset articles
    if (!filteredArticles || filteredArticles.length === 0) {
      return [];
    }

    const result = [];
    for (const [zCode, items] of zoneArticlesMap.entries()) {
      const zoneMeta = getWmsZone(zCode);
      const zId = `zona_${zCode}`;

      let zCdNv = 0;
      let zAmbNv = 0;
      let zCdMpi = 0;
      let zAmbMpi = 0;
      let zCdArt = 0;
      let zAmbArt = 0;

      for (const it of items) {
        const cd = Number(it.NV_CD || 0);
        const amb = Number(it.NV_Amb || 0);
        zCdNv += cd;
        zAmbNv += amb;
        zCdMpi += Number(it.MpI_CD || 0);
        zAmbMpi += Number(it.MpI_Amb || 0);
        if (cd > 0) zCdArt++;
        if (amb > 0) zAmbArt++;
      }
      const zTotalNv = zCdNv + zAmbNv;
      const zTotalMpi = zCdMpi + zAmbMpi;
      const absSum = Math.abs(zCdNv) + Math.abs(zAmbNv);

      const sortedItems = [...items].sort((a, b) => (b.Total_NV || 0) - (a.Total_NV || 0));

      const enrichedChildren = sortedItems.map((it) => {
        const cTotal = Number(it.Total_NV || 0);
        const cCd = Number(it.NV_CD || 0);
        const cAmb = Number(it.NV_Amb || 0);
        return {
          ...it,
          level: 1,
          isChild: true,
          CD_Pct: zCdNv > 0 ? cCd / zCdNv : (it.CD_Pct || 0),
          AMB_Pct: zAmbNv > 0 ? cAmb / zAmbNv : (it.AMB_Pct || 0),
          Total_Pct: zTotalNv > 0 ? cTotal / zTotalNv : (grandNv > 0 ? cTotal / grandNv : 0),
        };
      });

      result.push({
        id: zId,
        code: zCode,
        zoneCode: zCode,
        label: zoneMeta.fullName || `ZONA ${zCode}`,
        shortLabel: zoneMeta.shortName || zCode,
        zoneColor: zoneMeta.color,
        zoneTextColor: zoneMeta.textColor || "#0f172a",
        zoneBorderColor: zoneMeta.borderColor,
        isZone: true,
        level: 0,
        hasChildren: enrichedChildren.length > 0,
        isLoadingChildren: false,
        children: enrichedChildren,
        CD_Art: zCdArt,
        NV_CD: zCdNv,
        MpI_CD: zCdMpi,
        CD_Pct: absSum > 0 ? Math.abs(zCdNv) / absSum : 0,
        Amb_Art: zAmbArt,
        NV_Amb: zAmbNv,
        MpI_Amb: zAmbMpi,
        AMB_Pct: absSum > 0 ? Math.abs(zAmbNv) / absSum : 0,
        Total_Art: items.length,
        Total_NV: zTotalNv,
        Total_MpI: zTotalMpi,
        Total_Pct: grandNv > 0 ? zTotalNv / grandNv : 0,
        redoslijed: zoneMeta.redoslijed ?? 99,
      });
    }

    result.sort((a, b) => b.Total_NV - a.Total_NV);
    return result;
  }, [
    filteredArticles,
    effectiveGrandTotal,
    serverZones,
    selectedSupplier,
    selectedSuppliers,
    selectedArticle,
    selectedArticles,
    debouncedSearch,
  ]);

  const handleToggleZoneExpand = useCallback((zoneId) => {
    setExpandedZoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(zoneId)) {
        next.delete(zoneId);
      } else {
        next.add(zoneId);
      }
      return next;
    });
  }, []);

  // Auto-expand zones if search query is entered
  useEffect(() => {
    if (debouncedSearch && zoneRows.length > 0) {
      setExpandedZoneIds(new Set(zoneRows.map((z) => z.id)));
    }
  }, [debouncedSearch, zoneRows]);

  // Selection Handler: clicking a supplier cross-filters or highlights
  const handleSelectSupplier = (row) => {
    const targetKey = row.id || row.label;
    if (selectedSupplier === targetKey) {
      setSelectedSupplier("");
    } else {
      setSelectedSupplier(targetKey);
    }
  };

  // Selection Handler: clicking an article in the right table cross-filters the left table
  const handleSelectArticle = (row) => {
    const targetKey = row.id || row.label;
    if (selectedArticle === targetKey) {
      setSelectedArticle("");
    } else {
      setSelectedArticle(targetKey);
    }
  };

  // Reset all filters handler
  const handleResetAllFilters = () => {
    setSelectedSuppliers([]);
    setSelectedArticles([]);
    setSelectedZones([]);
    setSelectedSupplier("");
    setSelectedArticle("");
    setSearchTerm("");
    setDebouncedSearch("");
    setFlowMode("bruto");
    handlePresetChange("2026");
  };

  const hasActiveFilters = Boolean(
    selectedSuppliers.length > 0 ||
      selectedArticles.length > 0 ||
      selectedZones.length > 0 ||
      selectedSupplier ||
      selectedArticle ||
      debouncedSearch ||
      activePreset !== "2026"
  );

  const activeFilterItems = useMemo(() => {
    const list = [];

    // WMS Zones Multi-Filter
    if (selectedZones.length > 0) {
      if (selectedZones.length <= 3) {
        selectedZones.forEach((zCode) => {
          const zMeta = getWmsZone(zCode);
          list.push({
            id: `zone_${zCode}`,
            label: "Zona",
            value: `${zMeta.shortName} (${zCode})`,
            color: "amber",
            onRemove: () => setSelectedZones((prev) => prev.filter((z) => z !== zCode)),
          });
        });
      } else {
        list.push({
          id: "zones_multi",
          label: "WMS Zone",
          value: `${selectedZones.length} odabrano`,
          color: "amber",
          onRemove: () => setSelectedZones([]),
        });
      }
    }

    // Multi-selected Suppliers
    if (selectedSuppliers.length > 0) {
      if (selectedSuppliers.length <= 3) {
        selectedSuppliers.forEach((supp) => {
          list.push({
            id: `supp_${supp}`,
            label: "",
            value: supp,
            color: "blue",
            onRemove: () => setSelectedSuppliers((prev) => prev.filter((s) => s !== supp)),
          });
        });
      } else {
        list.push({
          id: "suppliers_multi",
          label: "Dobavljači",
          value: `${selectedSuppliers.length} odabrano`,
          color: "blue",
          onRemove: () => setSelectedSuppliers([]),
        });
      }
    }

    // Active Supplier (Row Click Drilldown)
    if (selectedSupplier) {
      list.push({
        id: "supplier",
        label: "",
        value: selectedSupplier,
        color: "cyan",
        onRemove: () => setSelectedSupplier(""),
      });
    }

    // Multi-selected Articles
    if (selectedArticles.length > 0) {
      if (selectedArticles.length <= 3) {
        selectedArticles.forEach((art) => {
          list.push({
            id: `art_${art}`,
            label: "",
            value: art,
            color: "emerald",
            onRemove: () => setSelectedArticles((prev) => prev.filter((a) => a !== art)),
          });
        });
      } else {
        list.push({
          id: "articles_multi",
          label: "Artikli",
          value: `${selectedArticles.length} odabrano`,
          color: "emerald",
          onRemove: () => setSelectedArticles([]),
        });
      }
    }

    // Active Article (Row Click Drilldown)
    if (selectedArticle) {
      list.push({
        id: "art",
        label: "",
        value: selectedArticle,
        color: "purple",
        onRemove: () => setSelectedArticle(""),
      });
    }

    return list;
  }, [selectedSuppliers, selectedSupplier, selectedArticles, selectedArticle, selectedZones]);

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="justify-between animate-fadeIn"
    >
      {/* Unified Command & Filter Toolbar using shared TableActions */}
      {/* Unified Command & Filter Toolbar (Modularized) */}
      <CdisToolbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        allCdisColumns={allCdisColumns}
        hiddenCdisColumnKeys={hiddenCdisColumnKeys}
        handleToggleCdisColumn={handleToggleCdisColumn}
        handleResetCdisColumns={handleResetCdisColumns}
        handleExpandAll={handleExpandAll}
        handleCollapseAll={handleCollapseAll}
        onExportExcel={() => {
          const enrichedSuppliers = filteredSuppliers.map((s) => {
            const suppKey = (s.id || s.label || s.Dobavljac || "").toLowerCase();
            const cached =
              supplierArticlesCache[s.id] ||
              supplierArticlesCache[s.label] ||
              supplierArticlesCache[s.Dobavljac] ||
              (s.children && s.children.length > 0 ? s.children : null) ||
              articles.filter((a) => (a.Dobavljac || "").toLowerCase() === suppKey);

            if (cached && cached.length > 0) {
              return { ...s, children: cached };
            }
            return s;
          });
          const formatShortDate = (iso) => {
            if (!iso) return "";
            const parts = iso.split("-");
            return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
          };
          const dateFilterLabel = dateFrom && dateTo
            ? `${formatShortDate(dateFrom)} - ${formatShortDate(dateTo)}`
            : dateFrom
            ? `Od ${formatShortDate(dateFrom)}`
            : dateTo
            ? `Do ${formatShortDate(dateTo)}`
            : (activePreset || "Sve");

          exportCdisToExcel({
            suppliers: enrichedSuppliers,
            articles: filteredArticles,
            total: effectiveGrandTotal,
            hiddenColumnKeys: hiddenCdisColumnKeys,
            fileName: `CDis (${dateFilterLabel})`,
          });
        }}
        onExportPdf={() => {
          const formatShortDate = (iso) => {
            if (!iso) return "";
            const parts = iso.split("-");
            return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
          };
          const dateFilterLabel = dateFrom && dateTo
            ? `${formatShortDate(dateFrom)} - ${formatShortDate(dateTo)}`
            : dateFrom
            ? `Od ${formatShortDate(dateFrom)}`
            : dateTo
            ? `Do ${formatShortDate(dateTo)}`
            : (activePreset || "Sve");

          exportCdisLandscapePdf({
            suppliers: filteredSuppliers,
            articles: filteredArticles,
            total: effectiveGrandTotal,
            activePreset,
            dateFrom,
            dateTo,
            selectedSuppliers,
            hiddenColumnKeys: hiddenCdisColumnKeys,
            fileName: `CDis (${dateFilterLabel})`,
          });
        }}
        onShare={async () => {
          const ok = await copyShareLink();
          if (ok) alert("Link sa trenutnim filterima je kopiran u međuspremnik!");
        }}
        loadData={loadData}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        handleResetAllFilters={handleResetAllFilters}
        isFullscreen={isFullscreen}
        toggleFullscreen={toggleFullscreen}
        dateFrom={dateFrom}
        dateTo={dateTo}
        handleCustomDateChange={handleCustomDateChange}
        handlePresetChange={handlePresetChange}
        activePreset={activePreset}
        showCharts={showCharts}
        setShowCharts={setShowCharts}
        selectedZones={selectedZones}
        setSelectedZones={setSelectedZones}
        mobileTab={mobileTab}
        setMobileTab={setMobileTab}
      />

      {/* Active Filter Chips Bar */}
      <ActiveFiltersBar
        filters={activeFilterItems}
        onClearAll={handleResetAllFilters}
      />

      {/* Error alert */}
      <QueryAlertBanner error={queryError} onRetry={loadData} />

      {/* 
        Interactive Side-by-Side Matrix Visuals & Charts Grid
        1. Dobavljači (Left Table with Column Multi-Filter)
        2. Artikli (Right Table with Column Multi-Filter)
        3. Grafikoni (Side Analytics Panel with 3 Distribution Charts)
      */}
      <div className="relative flex flex-col lg:flex-row gap-2 w-full flex-1 min-h-0 overflow-hidden">
        {/* Loading Spinner Overlay - ONLY shown if query delay is longer than 1000ms */}
        {showDelayedSpinner && (
          <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/60 backdrop-blur-[1.5px] z-40 flex items-center justify-center rounded-xl transition-all">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md text-slate-800 dark:text-slate-200 text-xs font-semibold animate-pulse">
              <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
              <span>Učitavanje CD&apos;is distribucije iz Azure Fabric Semantic Modela...</span>
            </div>
          </div>
        )}

        {/* Left Table: 1. Dobavljači → Artikli (Tree View with Column Multi-Filter) */}
        <div
          className={`flex-col min-h-0 h-full overflow-hidden ${
            showCharts
              ? "w-full lg:flex-[1.28] xl:flex-[1.32] 2xl:flex-[1.35]"
              : "w-full lg:w-[58%]"
          } ${mobileTab === "supplier" ? "flex" : "hidden lg:flex"}`}
        >
          <CdisMatrixVisual
            title="1. Dobavljači → Artikli"
            mobileTitle="1. Dobavljači"
            subtitle="Centralna (CD) vs Ambulantna (Amb) distribucija"
            icon={Truck}
            type="supplier"
            rows={filteredSuppliers}
            totalRow={effectiveGrandTotal}
            selectedKey={selectedSupplier}
            onSelect={handleSelectSupplier}
            onClearSelection={() => setSelectedSupplier("")}
            isTree={true}
            controlledExpanded={expandedSupplierIds}
            onToggleExpand={handleToggleExpand}
            defaultSort={{ field: "Total_NV", direction: "desc" }}
            heightClass="w-full h-full min-h-0"
            isLoading={isLoading}
            hiddenColumnKeys={hiddenCdisColumnKeys}
            multiFilter={{
              filterTitle: "Dobavljači",
              activeValues: selectedSuppliers,
              allOptions: suppliers,
              onFilterChange: (newSupps) => setSelectedSuppliers(newSupps),
            }}
          />
        </div>

        {/* Right Table: 2. Artikli po WMS Zonama (Hierarchical Zone Parent Rows -> Articles) */}
        <div
          className={`flex-col min-h-0 h-full overflow-hidden ${
            showCharts
              ? "w-full lg:flex-[0.92] xl:flex-[0.95] 2xl:flex-[0.98]"
              : "w-full lg:w-[42%]"
          } ${mobileTab === "article" ? "flex" : "hidden lg:flex"}`}
        >
          <CdisMatrixVisual
            title={
              selectedSupplier
                ? `2. Artikli po WMS zonama (${selectedSupplier})`
                : selectedSuppliers.length > 0
                ? `2. Artikli po WMS zonama (${selectedSuppliers.length} dob.)`
                : selectedZones.length > 0
                ? `2. Artikli po WMS zonama (${selectedZones.join(", ")})`
                : "2. Artikli po WMS zonama"
            }
            mobileTitle="2. Artikli po zonama"
            subtitle={
              selectedSupplier
                ? `Obračun po WMS zonama za odabranog dobavljača`
                : selectedSuppliers.length > 0
                ? `Obračun po WMS zonama za odabrane dobavljače`
                : "Obračun po WMS zonama i artiklima (kliknite za prikaz artikala unutar zone)"
            }
            icon={Boxes}
            type="article"
            rows={zoneRows}
            totalRow={effectiveGrandTotal}
            selectedKey={selectedArticle}
            onSelect={handleSelectArticle}
            onClearSelection={selectedArticle ? () => setSelectedArticle("") : null}
            isTree={true}
            controlledExpanded={expandedZoneIds}
            onToggleExpand={handleToggleZoneExpand}
            defaultSort={{ field: "Total_NV", direction: "desc" }}
            heightClass="w-full h-full min-h-0"
            isLoading={isLoading}
            hiddenColumnKeys={hiddenCdisColumnKeys}
            isPartial={
              !selectedSupplier &&
              selectedSuppliers.length === 0 &&
              (!selectedArticles || selectedArticles.length === 0) &&
              filteredArticles.length >= 5000 &&
              (effectiveGrandTotal?.Total_Art || 0) > filteredArticles.length
            }
            partialTooltip="Prikazano je prvih 5.000 artikala (Top SKU uzorak) po nabavnoj vrijednosti. Za prikaz 100% artikala i tačnog zbira, filtrirajte ili odaberite pojedinačnog dobavljača."
            multiFilter={{
              filterTitle: "Artikli",
              activeValues: selectedArticles,
              allOptions: articles,
              onFilterChange: (newArts) => setSelectedArticles(newArts),
            }}
          />
        </div>

        {/* Side Panel: 4 Interactive KPI Charts & CD Candidates */}
        {showCharts && (
          <div
            className={`w-full lg:w-[280px] xl:w-[320px] 2xl:w-[360px] shrink-0 flex-col min-h-0 h-full overflow-hidden ${
              mobileTab === "charts" ? "flex" : "hidden lg:flex"
            }`}
          >
            <CdisChartsPanel
              grandTotal={effectiveGrandTotal}
              suppliers={filteredSuppliers}
              articles={filteredArticles}
              selectedSupplier={selectedSupplier}
              onSelectSupplier={handleSelectSupplier}
            />
          </div>
        )}
      </div>

      {/* Footer Info (Pinned to bottom) */}
      <ReportFooter
        isFullscreen={isFullscreen}
        lastRefreshedAt={maxDate}
        tipText="Savjet: Kliknite na ikonu filtera u zaglavlju kolone za multifiltriranje dobavljača i artikala. Export u XLSX i PDF automatski primjenjuje odabrane filtere."
      />
    </PageContainer>
  );
}
