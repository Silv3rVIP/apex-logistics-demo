"use client";

import { useState, useEffect, useCallback } from "react";
import { useShareableState } from "@/lib/use-shareable-state";
import { useRefresh } from "@/lib/refresh-context";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { unpackFromColumnar } from "@/lib/tabular-pack";
import {
  useDebouncedSearch,
  useShareAction,
  useHiddenColumnsSet,
} from "@/lib/use-analytical-helpers";
import { DEFAULT_HIDDEN_COLUMN_KEYS_ZALIHE } from "@/config/tables";

export function useZaliheState() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const { refreshIndex } = useRefresh();

  // URL Stanja
  const [activeTab, setActiveTab] = useState(() => getParam("tab", "deficit"));
  const [skladiste, setSkladiste] = useState(() => getParam("skladiste", "all"));
  const [zona, setZona] = useState(() => getParam("zona", "all"));
  const [abc, setAbc] = useState(() => getParam("abc", "all"));
  const [dosFilter, setDosFilter] = useState(() => getParam("dos", "all"));
  const [sortCol, setSortCol] = useState(() => getParam("sortCol", "dos"));
  const [sortDir, setSortDir] = useState(() => getParam("sortDir", "asc"));
  const [selectedArtikalId, setSelectedArtikalId] = useState(() => getParam("artikalId", ""));

  const { searchQuery, setSearchQuery, debouncedSearch, resetSearch } = useDebouncedSearch({
    initialValue: () => getParam("q", ""),
    syncToUrl,
  });
  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const { isCopied, handleShare } = useShareAction(copyShareLink);
  const { hiddenColumns, setHiddenColumns, toggleColumn } = useHiddenColumnsSet(
    DEFAULT_HIDDEN_COLUMN_KEYS_ZALIHE
  );

  // UI Stanja
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Drawer podaci
  const [drawerArtikal, setDrawerArtikal] = useState(null);
  const [trendHistory, setTrendHistory] = useState([]);
  const [locationDistribution, setLocationDistribution] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Dohvat podataka sa API-ja (format=tabular)
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeTab) params.set("tab", activeTab);
      if (skladiste !== "all") params.set("skladiste", skladiste);
      if (zona !== "all") params.set("zona", zona);
      if (abc !== "all") params.set("abc", abc);
      if (dosFilter !== "all") params.set("dos", dosFilter);
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (sortCol) params.set("sortCol", sortCol);
      if (sortDir) params.set("sortDir", sortDir);
      params.set("format", "tabular");

      const res = await fetch(`/api/matrix/zalihe?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        const unpacked = data.format === "tabular" ? unpackFromColumnar(data) : (data.items || []);
        setItems(unpacked);
        setSummary(data.summary || null);
      }
    } catch (err) {
      console.error("Greška pri dohvatu zaliha:", err);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, skladiste, zona, abc, dosFilter, debouncedSearch, sortCol, sortDir]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshIndex]);

  // Dohvat detalja artikla za Drawer
  const fetchArticleDetails = useCallback(async (artId) => {
    if (!artId) return;
    try {
      const res = await fetch(`/api/matrix/zalihe?artikalId=${encodeURIComponent(artId)}`);
      const data = await res.json();
      if (data.success && data.artikal) {
        setDrawerArtikal(data.artikal);
        setTrendHistory(data.trendHistory || []);
        setLocationDistribution(data.locationDistribution || []);
        setIsDrawerOpen(true);
      }
    } catch (err) {
      console.error("Greška pri dohvatu detalja artikla:", err);
    }
  }, []);

  useEffect(() => {
    if (selectedArtikalId) {
      fetchArticleDetails(selectedArtikalId);
    }
  }, [selectedArtikalId, fetchArticleDetails]);

  const handleSort = (columnKey) => {
    let newDir = "asc";
    if (sortCol === columnKey) {
      newDir = sortDir === "asc" ? "desc" : "asc";
    }
    setSortCol(columnKey);
    setSortDir(newDir);
    syncToUrl({ sortCol: columnKey, sortDir: newDir });
  };

  const handleResetFilters = () => {
    setActiveTab("deficit");
    setSkladiste("all");
    setZona("all");
    setAbc("all");
    setDosFilter("all");
    resetSearch();
    setSortCol("dos");
    setSortDir("asc");
    setSelectedArtikalId("");
    setIsDrawerOpen(false);
    syncToUrl({
      tab: "deficit",
      skladiste: null,
      zona: null,
      abc: null,
      dos: null,
      q: null,
      sortCol: null,
      sortDir: null,
      artikalId: null,
    });
  };

  const hasActiveFilters = Boolean(
    activeTab !== "deficit" ||
      skladiste !== "all" ||
      zona !== "all" ||
      abc !== "all" ||
      dosFilter !== "all" ||
      searchQuery
  );

  const handleOpenArticle = (item) => {
    setSelectedArtikalId(item.artikal);
    syncToUrl({ artikalId: item.artikal });
    fetchArticleDetails(item.artikal);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedArtikalId("");
    syncToUrl({ artikalId: null });
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const { exportZaliheToExcel } = await import("@/lib/zalihe-export");
      exportZaliheToExcel({
        items,
        summary,
        fileName: `Zalihe (${activeTab}, ${skladiste})`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async () => {
    const { exportZaliheLandscapePdf } = await import("@/lib/zalihe-export");
    exportZaliheLandscapePdf({
      items,
      summary,
      activeTab,
      skladiste,
      fileName: `Zalihe (${activeTab}, ${skladiste})`,
    });
  };

  return {
    syncToUrl,
    activeTab,
    setActiveTab,
    skladiste,
    setSkladiste,
    zona,
    setZona,
    abc,
    setAbc,
    dosFilter,
    setDosFilter,
    sortCol,
    sortDir,
    searchQuery,
    setSearchQuery,
    isFullscreen,
    toggleFullscreen,
    setIsFullscreen,
    isCopied,
    handleShare,
    hiddenColumns,
    setHiddenColumns,
    toggleColumn,
    items,
    summary,
    isLoading,
    isExporting,
    drawerArtikal,
    trendHistory,
    locationDistribution,
    isDrawerOpen,
    fetchData,
    handleSort,
    handleResetFilters,
    hasActiveFilters,
    handleOpenArticle,
    handleCloseDrawer,
    handleExportExcel,
    handleExportPdf,
  };
}
