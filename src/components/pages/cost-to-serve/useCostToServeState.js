"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { DollarSign, Truck, Percent, Package, AlertTriangle } from "lucide-react";
import { useRefresh } from "@/lib/refresh-context";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import {
  useDebouncedSearch,
  useShareAction,
  useHiddenColumnsSet,
} from "@/lib/use-analytical-helpers";
import { formatKM } from "@/lib/utils";
import { exportToExcel } from "@/lib/excel-export";
import { formatShortDateEU } from "@/lib/utils";
import { toast } from "sonner";
import { unpackFromColumnar } from "@/lib/tabular-pack";
import {
  DEFAULT_HIDDEN_COLUMN_KEYS_COST_TO_SERVE,
  getCostBadge,
} from "@/config/tables";

/**
 * Custom state hook za Cost-to-Serve analitiku:
 * URL sinhronizacija, dohvat podataka, KPI agregacija, Excel izvoz i drawer stanje.
 */
export function useCostToServeState({ getParam, syncToUrl, copyShareLink }) {
  const { refreshIndex } = useRefresh();

  const [dateFrom, setDateFrom] = useState(() => getParam("od", "2026-09-01"));
  const [dateTo, setDateTo] = useState(() => getParam("do", "2026-09-30"));
  const [regija, setRegija] = useState(() => getParam("regija", "all"));
  const [riskFilter, setRiskFilter] = useState(() => getParam("risk", "all"));
  const [sortCol] = useState(() => getParam("sortCol", "costToServePct"));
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

  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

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
  } = useHiddenColumnsSet(DEFAULT_HIDDEN_COLUMN_KEYS_COST_TO_SERVE);

  const [selectedStore, setSelectedStore] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ format: "tabular" });
      if (dateFrom) params.set("od", dateFrom);
      if (dateTo) params.set("do", dateTo);
      if (regija !== "all") params.set("regija", regija);
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (sortCol) params.set("sortCol", sortCol);
      if (sortDir) params.set("sortDir", sortDir);

      const res = await fetch(`/api/matrix/cost-to-serve?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setRows(unpackFromColumnar(data.rows || data.data || []));
        setSummary(data.summary || null);
      }
    } catch (err) {
      console.error("Greška pri dohvatu Cost-to-Serve podataka:", err);
      toast.error("Greška pri učitavanju podataka", {
        description: err.message,
      });
    } finally {
      setIsLoading(false);
    }
  }, [dateFrom, dateTo, regija, debouncedSearch, sortCol, sortDir]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshIndex]);

  const displayedRows = useMemo(() => {
    if (!rows || rows.length === 0) return [];
    if (riskFilter === "all") return rows;

    return rows.filter((r) => {
      const pct = Number(r.costToServePct ?? 0);
      if (riskFilter === "critical") return pct > 0.50;
      if (riskFilter === "warning") return pct > 0.35 && pct <= 0.50;
      if (riskFilter === "optimal") return pct <= 0.35;
      return true;
    });
  }, [rows, riskFilter]);

  const summaryRow = useMemo(() => {
    if (!summary || !displayedRows.length) return null;
    return {
      sifraPJ: "UKUPNO:",
      nazivPJ: `${displayedRows.length} trgovina`,
      regija: "-",
      grad: "-",
      brojTura: displayedRows.reduce((s, r) => s + (Number(r.brojTura) || 0), 0),
      ukupnoPaleta: displayedRows.reduce((s, r) => s + (Number(r.ukupnoPaleta) || 0), 0),
      predjeniKm: displayedRows.reduce((s, r) => s + (Number(r.predjeniKm) || 0), 0),
      ukupniTrosakDostaveKM: displayedRows.reduce((s, r) => s + (Number(r.ukupniTrosakDostaveKM) || 0), 0),
      prihodMPJKM: displayedRows.reduce((s, r) => s + (Number(r.prihodMPJKM) || 0), 0),
      costToServePct: summary.prosjecanCostToServePct,
      trosakPoPaletiKM: summary.prosjecanTrosakPoPaletiKM,
    };
  }, [summary, displayedRows]);

  const kpiItems = useMemo(() => {
    const totalRev = summary?.ukupnoPrihodKM ?? 0;
    const totalCost = summary?.ukupnoTrosakDostaveKM ?? 0;
    const avgPct = summary?.prosjecanCostToServePct ?? 0;
    const avgPalCost = summary?.prosjecanTrosakPoPaletiKM ?? 0;
    const riskCount = summary?.visokoRizicneTrgovineCount ?? 0;

    return [
      {
        title: "Ukupni Prihod Trgovina",
        value: formatKM(totalRev, 0),
        unit: "KM",
        icon: DollarSign,
        color: "emerald",
        subtitle: `${summary?.brojTrgovina || 0} aktivnih objekata`,
      },
      {
        title: "Ukupni Trošak Dostave",
        value: formatKM(totalCost, 0),
        unit: "KM",
        icon: Truck,
        color: "blue",
        subtitle: "Gorivo + troškovi vozača",
      },
      {
        title: "Prosječni Cost-to-Serve",
        value: `${avgPct.toFixed(2)}%`,
        unit: "prihoda",
        icon: Percent,
        color: avgPct > 0.5 ? "rose" : avgPct >= 0.35 ? "amber" : "cyan",
        subtitle: "Ciljni prag ≤ 0,35%",
      },
      {
        title: "Trošak po Paleti",
        value: formatKM(avgPalCost, 2),
        unit: "KM/pal",
        icon: Package,
        color: "purple",
        subtitle: "Ponderisani prosjek ture",
      },
      {
        title: "Kritične Trgovine (>0,5%)",
        value: riskCount,
        unit: "objekata",
        icon: AlertTriangle,
        color: riskCount > 0 ? "rose" : "emerald",
        subtitle: "Visok udio logistike u prihodu",
      },
    ];
  }, [summary]);

  const getStandardizedExportFileName = useCallback(() => {
    const periodFromFormatted = dateFrom ? formatShortDateEU(dateFrom) : "01.09.2026";
    const periodToFormatted = dateTo ? formatShortDateEU(dateTo) : "30.09.2026";
    return `Store Cost-to-Serve (${periodFromFormatted} - ${periodToFormatted}).xlsx`;
  }, [dateFrom, dateTo]);

  const handleExportExcel = async () => {
    setIsExportingExcel(true);
    try {
      const fileName = getStandardizedExportFileName();
      const exportData = displayedRows.map((r) => ({
        "Šifra PJ": r.sifraPJ,
        "Naziv Trgovine": r.nazivPJ,
        "Regija LDC": r.regija,
        "Grad": r.grad,
        "Broj Tura": r.brojTura,
        "Isporučeno Paleta": r.ukupnoPaleta,
        "Pređeni Kilometri": r.predjeniKm,
        "Trošak Goriva KM": r.trosakGorivaKM,
        "Trošak Vozača KM": r.trosakVozacaKM,
        "Ukupni Trošak Dostave KM": r.ukupniTrosakDostaveKM,
        "Prihod Prodaje MPJ KM": r.prihodMPJKM,
        "Cost-to-Serve %": r.costToServePct ? `${r.costToServePct}%` : "-",
        "Status Troška": getCostBadge(r.costToServePct),
        "Trošak po Paleti KM": r.trosakPoPaletiKM,
        "Trošak po km KM": r.trosakPoKmKM,
        "Prodana Količina": r.prodanaKolicina,
        "Kvadratura m²": r.kvadraturaM2,
        "Broj Kasa": r.brojKasa,
      }));

      exportToExcel(exportData, fileName, {
        sheetName: "Cost-to-Serve",
        appendDate: false,
      });

      toast.success("Excel uspješno generisan", { description: fileName });
    } catch (err) {
      console.error("Greška pri izvozu u Excel:", err);
      toast.error("Greška pri izvozu u Excel");
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleResetFilters = () => {
    setDateFrom("2026-09-01");
    setDateTo("2026-09-30");
    setRegija("all");
    setRiskFilter("all");
    resetSearch();
    syncToUrl({
      od: "2026-09-01",
      do: "2026-09-30",
      regija: null,
      risk: null,
      q: null,
    });
  };

  const hasActiveFilters =
    regija !== "all" ||
    riskFilter !== "all" ||
    Boolean(searchQuery) ||
    dateFrom !== "2026-09-01" ||
    dateTo !== "2026-09-30";

  const handleRowClick = (row) => {
    setSelectedStore(row);
    setIsDrawerOpen(true);
  };

  return {
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    regija,
    setRegija,
    riskFilter,
    setRiskFilter,
    searchQuery,
    setSearchQuery,
    displayedRows,
    summaryRow,
    kpiItems,
    isLoading,
    isExportingExcel,
    isFullscreen,
    toggleFullscreen,
    setIsFullscreen,
    isCopied,
    hiddenColumns,
    setHiddenColumns,
    toggleColumn,
    selectedStore,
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
