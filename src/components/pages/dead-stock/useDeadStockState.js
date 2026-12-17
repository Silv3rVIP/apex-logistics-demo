"use client";

import { useState, useMemo } from "react";
import { AlertOctagon, Clock, Layers, DollarSign, Boxes } from "lucide-react";
import { useMatrixData } from "@/lib/use-matrix-data";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import {
  useDebouncedSearch,
  useShareAction,
  useHiddenColumnsSet,
} from "@/lib/use-analytical-helpers";
import { formatNumberEU, formatKM } from "@/lib/utils";
import { exportTableToExcel } from "@/lib/excel-export";
import {
  ALL_DEAD_STOCK_COLUMNS,
  DEFAULT_HIDDEN_COLUMN_KEYS_DEAD_STOCK,
} from "@/config/tables";

/**
 * Custom state hook za Dead Stock LDC modul:
 * URL sinhronizacija, SWR keširanje preko useMatrixData, KPI agregacija, Excel i drawer stanje.
 */
export function useDeadStockState({ getParam, syncToUrl, copyShareLink }) {
  const [category, setCategory] = useState(() => getParam("category", "all"));
  const [minCapital, setMinCapital] = useState(() => getParam("minCapital", ""));
  const [warehouse, setWarehouse] = useState(() => getParam("vpj", "all"));
  const [klasifikacija, setKlasifikacija] = useState(() => getParam("klasifikacija", "all"));
  const [sortCol] = useState(() => getParam("sortCol", "nabavnaVrijednostKM"));
  const [sortDir] = useState(() => getParam("sortDir", "desc"));

  const {
    searchQuery,
    setSearchQuery,
    debouncedSearch,
    resetSearch,
  } = useDebouncedSearch({
    initialValue: () => getParam("q", ""),
    syncToUrl,
  });

  const { isFullscreen, toggleFullscreen, setIsFullscreen } = useFullscreenMode();
  const { isCopied, handleShare } = useShareAction(copyShareLink, {
    showToast: true,
    toastMessage: "Link uspješno kopiran u međuspremnik!",
    resetDelayMs: 2000,
  });
  const {
    hiddenColumns,
    setHiddenColumns,
    toggleColumn,
  } = useHiddenColumnsSet(DEFAULT_HIDDEN_COLUMN_KEYS_DEAD_STOCK);

  const [selectedItem, setSelectedItem] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const queryPayload = useMemo(() => {
    const p = { format: "tabular" };
    if (category !== "all") p.category = category;
    if (minCapital) p.minCapital = minCapital;
    if (warehouse !== "all") p.warehouse = warehouse;
    if (klasifikacija !== "all") p.klasifikacija = klasifikacija;
    if (debouncedSearch) p.q = debouncedSearch;
    if (sortCol) p.sortCol = sortCol;
    if (sortDir) p.sortDir = sortDir;
    return p;
  }, [category, minCapital, warehouse, klasifikacija, debouncedSearch, sortCol, sortDir]);

  const {
    data: matrixRows,
    summary,
    isLoading,
    reload: fetchData,
  } = useMatrixData({
    endpoint: "/api/matrix/dead-stock",
    method: "GET",
    payload: queryPayload,
    deps: [queryPayload],
  });

  const rows = useMemo(() => matrixRows || [], [matrixRows]);

  const summaryRow = useMemo(() => {
    if (!summary || !rows.length) return null;
    return {
      artikal: "UKUPNO:",
      naziv: `${rows.length} artikala`,
      klasifikacija: "-",
      agingKategorija: "-",
      trenutnoStanje: rows.reduce((s, r) => s + (Number(r.trenutnoStanje) || 0), 0),
      nabavnaVrijednostKM: rows.reduce((s, r) => s + (Number(r.nabavnaVrijednostKM) || 0), 0),
      danaBezIzlaza: null,
      zadnjiDatumIzlaza: "-",
      paletnaMjestaProcijenjeno: rows.reduce((s, r) => s + (Number(r.paletnaMjestaProcijenjeno) || 0), 0),
    };
  }, [summary, rows]);

  const kpiItems = useMemo(() => {
    const totalCap = summary?.ukupnoBlokiraniKapitalKM ?? 0;
    const deadCount = summary?.mrtviSkuCount ?? 0;
    const slowCount = summary?.usporeniSkuCount ?? 0;
    const pallets = summary?.zauzetaPaletnaMjestaProcijenjeno ?? 0;
    const totalQty = summary?.ukupnoStanjeKolicina ?? 0;

    return [
      {
        title: "Ukupno Blokirani Kapital",
        value: formatKM(totalCap, 0),
        unit: "KM",
        icon: DollarSign,
        color: "rose",
        subtitle: "Zarobljeno u sporohodnoj robi",
      },
      {
        title: "Mrtve Zalihe (>90 dana)",
        value: deadCount,
        unit: "SKU",
        icon: AlertOctagon,
        color: "rose",
        subtitle: "Bez ijedne prenosnice PL",
      },
      {
        title: "Usporene Zalihe (60-90d)",
        value: slowCount,
        unit: "SKU",
        icon: Clock,
        color: "amber",
        subtitle: "Smanjen obrt prema trgovinama",
      },
      {
        title: "Zauzeta Paletna Mjesta",
        value: formatNumberEU(pallets, 0),
        unit: "pal",
        icon: Layers,
        color: "purple",
        subtitle: "Visokoregalne pozicije LDC",
      },
      {
        title: "Ukupna Količina na Stanju",
        value: formatNumberEU(totalQty, 0),
        unit: "kom",
        icon: Boxes,
        color: "blue",
        subtitle: `${summary?.totalSkuCount || 0} artikala u prikazu`,
      },
    ];
  }, [summary]);

  const handleExportExcel = () => {
    let kategorija = "Sve";
    if (category === "dead90" || category === "90+") kategorija = "90+ dana";
    else if (category === "slow60" || category === "60-90") kategorija = "60-90 dana";
    else if (category === "active") kategorija = "Aktivne";

    exportTableToExcel({
      data: rows,
      columns: ALL_DEAD_STOCK_COLUMNS,
      moduleName: "Dead Stock LDC",
      period: kategorija,
      hiddenKeys: hiddenColumns,
    });
  };

  const handleResetFilters = () => {
    setCategory("all");
    setMinCapital("");
    setWarehouse("all");
    setKlasifikacija("all");
    resetSearch();
    syncToUrl({
      category: null,
      minCapital: null,
      vpj: null,
      klasifikacija: null,
      q: null,
    });
  };

  const hasActiveFilters =
    category !== "all" ||
    Boolean(minCapital) ||
    warehouse !== "all" ||
    klasifikacija !== "all" ||
    Boolean(searchQuery);

  const handleRowClick = (row) => {
    setSelectedItem(row);
    setIsDrawerOpen(true);
  };

  return {
    category,
    setCategory,
    minCapital,
    setMinCapital,
    warehouse,
    setWarehouse,
    searchQuery,
    setSearchQuery,
    rows,
    summaryRow,
    kpiItems,
    isLoading,
    isFullscreen,
    toggleFullscreen,
    setIsFullscreen,
    isCopied,
    hiddenColumns,
    setHiddenColumns,
    toggleColumn,
    selectedItem,
    isDrawerOpen,
    setIsDrawerOpen,
    hasActiveFilters,
    fetchData,
    handleExportExcel,
    handleShare,
    handleResetFilters,
    handleRowClick,
  };
}
