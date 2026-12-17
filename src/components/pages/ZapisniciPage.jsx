"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  FileText,
  Package,
  Layers,
  Search,
  RefreshCw,
  Download,
  Filter,
  ArrowUpDown,
  Building2,
  Box,
  ChevronDown,
  ChevronRight,
  WifiOff,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { TableActions, ReportFooter, QueryAlertBanner } from "@/components/shared";
import { DataTable } from "@/components/table";
import { useShareableState } from "@/lib/use-shareable-state";
import { clientDataCache } from "@/lib/client-data-cache";
import {
  ZAPISNICI_AMB_COLUMNS,
  ZAPISNICI_RAZLOG_COLUMNS,
  ZAPISNICI_PJ_COLUMNS,
  ZAPISNICI_ARTIKAL_COLUMNS,
} from "@/config/tables";
import { formatNumberEU, formatKM } from "@/lib/utils";
import { exportToExcel } from "@/lib/excel-export";
import { useColumnSettings } from "@/lib/use-column-settings";

const METRIC_COLUMNS_CONFIG = [
  { id: "stavki", label: "Broj Stavki" },
  { id: "kolicina", label: "Količina (kom)" },
  { id: "nv", label: "Nabavna Vrijednost (KM)" },
];

export function ZapisniciPage() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const [metricMode, setMetricMode] = useState(() => getParam("mode", "NV")); // "NV" | "Kolicina" | "Stavki"
  const [selectedAmbRoba, setSelectedAmbRoba] = useState(() => getParam("amb", "Sve"));
  const [dateFrom, setDateFrom] = useState(() => getParam("from", ""));
  const [dateTo, setDateTo] = useState(() => getParam("to", ""));
  const [searchQuery, setSearchQuery] = useState(() => getParam("q", ""));
  const [pjSearch, setPjSearch] = useState("");
  const [artikalSearch, setArtikalSearch] = useState("");
  const [mobileTab, setMobileTab] = useState("matrix"); // "matrix" | "analytics"

  // Upravljanje vidljivošću kolona u tabelama
  const {
    columns: allMetricColumns,
    hiddenKeys: hiddenMetricKeys,
    toggleColumn: handleToggleMetricColumn,
    resetColumns: handleResetMetricColumns,
    isColumnVisible,
  } = useColumnSettings("zapisnici_metric_cols", METRIC_COLUMNS_CONFIG);

  const filteredAmbCols = useMemo(
    () => ZAPISNICI_AMB_COLUMNS.filter((c) => c.id === "name" || isColumnVisible(c.id)),
    [isColumnVisible]
  );
  const filteredRazlogCols = useMemo(
    () => ZAPISNICI_RAZLOG_COLUMNS.filter((c) => c.id === "name" || isColumnVisible(c.id)),
    [isColumnVisible]
  );
  const filteredPjCols = useMemo(
    () => ZAPISNICI_PJ_COLUMNS.filter((c) => c.id === "name" || isColumnVisible(c.id)),
    [isColumnVisible]
  );
  const filteredArtikalCols = useMemo(
    () => ZAPISNICI_ARTIKAL_COLUMNS.filter((c) => c.id === "name" || isColumnVisible(c.id)),
    [isColumnVisible]
  );

  const cacheKey = `matrix_zapisnici_${selectedAmbRoba}_${dateFrom}_${dateTo}`;
  const initialCached = clientDataCache.get(cacheKey)?.data;

  const [isLoading, setIsLoading] = useState(() => !initialCached);
  const [queryError, setQueryError] = useState(null);
  const [data, setData] = useState(() => initialCached?.data || null);

  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent && !clientDataCache.has(cacheKey)) {
      setIsLoading(true);
    }
    setQueryError(null);
    try {
      const params = new URLSearchParams({ ambRoba: selectedAmbRoba });
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await fetch(`/api/matrix/zapisnici?${params.toString()}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Greška pri dohvatu zapisnika");
      clientDataCache.set(cacheKey, json);
      setData(json.data);
    } catch (err) {
      console.error("Zapisnici fetch error:", err);
      setQueryError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [selectedAmbRoba, dateFrom, dateTo, cacheKey]);

  useEffect(() => {
    const hasCached = clientDataCache.has(cacheKey);
    fetchData(hasCached);
  }, [fetchData, cacheKey]);

  useEffect(() => {
    syncToUrl({
      from: dateFrom || null,
      to: dateTo || null,
      amb: selectedAmbRoba !== "Sve" ? selectedAmbRoba : null,
      mode: metricMode !== "NV" ? metricMode : null,
      q: searchQuery || null,
    });
  }, [dateFrom, dateTo, selectedAmbRoba, metricMode, searchQuery, syncToUrl]);

  // Pivot data for the left cross-tab matrix
  const { vpjColumns, matrixRows, grandTotalByVpj, grandTotalAll } = useMemo(() => {
    if (!data?.rawCross) {
      return { vpjColumns: [], matrixRows: [], grandTotalByVpj: {}, grandTotalAll: { stavki: 0, kolicina: 0, nv: 0 } };
    }

    const vpjCols = data.vpjList || [];
    const cross = data.rawCross || [];

    // Distinct groups and reasons
    const groups = ["Amb", "Roba"];
    const reasonSet = new Set();
    cross.forEach((r) => {
      if (r.razlog) reasonSet.add(r.razlog);
    });
    const sortedReasons = Array.from(reasonSet).sort((a, b) => a.localeCompare(b));

    // Map lookup: [group][reason][vpj] => { stavki, kolicina, nv }
    const lookup = {};
    const groupTotals = { Amb: {}, Roba: {} };
    const vpjTotals = {};
    const totalAll = { stavki: 0, kolicina: 0, nv: 0 };

    cross.forEach((r) => {
      const g = r.ambRoba;
      const rz = r.razlog;
      const v = r.vpj;

      if (!lookup[g]) lookup[g] = {};
      if (!lookup[g][rz]) lookup[g][rz] = {};
      if (!lookup[g][rz][v]) lookup[g][rz][v] = { stavki: 0, kolicina: 0, nv: 0 };

      lookup[g][rz][v].stavki += r.stavki;
      lookup[g][rz][v].kolicina += r.kolicina;
      lookup[g][rz][v].nv += r.nv;

      // Group totals
      if (!groupTotals[g]) groupTotals[g] = {};
      if (!groupTotals[g][v]) groupTotals[g][v] = { stavki: 0, kolicina: 0, nv: 0 };
      groupTotals[g][v].stavki += r.stavki;
      groupTotals[g][v].kolicina += r.kolicina;
      groupTotals[g][v].nv += r.nv;

      // VPJ totals
      if (!vpjTotals[v]) vpjTotals[v] = { stavki: 0, kolicina: 0, nv: 0 };
      vpjTotals[v].stavki += r.stavki;
      vpjTotals[v].kolicina += r.kolicina;
      vpjTotals[v].nv += r.nv;

      // Total all
      totalAll.stavki += r.stavki;
      totalAll.kolicina += r.kolicina;
      totalAll.nv += r.nv;
    });

    const rows = [];
    groups.forEach((g) => {
      if (selectedAmbRoba !== "Sve" && selectedAmbRoba !== g) return;

      // Group header row (e.g. Amb Ukupno)
      rows.push({
        isGroupHeader: true,
        group: g,
        title: g,
        values: groupTotals[g] || {},
      });

      // Subrows for reasons
      sortedReasons.forEach((rz) => {
        const valMap = lookup[g]?.[rz];
        if (valMap) {
          rows.push({
            isGroupHeader: false,
            group: g,
            title: rz,
            values: valMap,
          });
        }
      });
    });

    return {
      vpjColumns: vpjCols,
      matrixRows: rows,
      grandTotalByVpj: vpjTotals,
      grandTotalAll: totalAll,
    };
  }, [data, selectedAmbRoba]);

  const formatVal = (valObj) => {
    if (!valObj) return "";
    let val = 0;
    if (metricMode === "NV") {
      val = valObj.nv;
      if (val === 0 || val == null) return "";
      return `${formatNumberEU(val, 0)} KM`;
    }
    if (metricMode === "Kolicina") {
      val = valObj.kolicina;
      if (val === 0 || val == null) return "";
      return formatNumberEU(val, 0);
    }
    val = valObj.stavki;
    if (val === 0 || val == null) return "";
    return formatNumberEU(val, 0);
  };

  const formatSummaryRow = (item) => {
    if (metricMode === "NV") return `${formatNumberEU(item.nv || 0, 0)} KM`;
    if (metricMode === "Kolicina") return formatNumberEU(item.kolicina || 0, 0);
    return formatNumberEU(item.stavki || 0, 0);
  };

  const filteredPjList = useMemo(() => {
    const list = data?.pjList || [];
    if (!pjSearch.trim()) return list;
    const q = pjSearch.toLowerCase().trim();
    return list.filter((p) => p.name.toLowerCase().includes(q));
  }, [data?.pjList, pjSearch]);

  const filteredArtikalList = useMemo(() => {
    const list = data?.artikalList || [];
    if (!artikalSearch.trim()) return list;
    const q = artikalSearch.toLowerCase().trim();
    return list.filter((a) => a.name.toLowerCase().includes(q));
  }, [data?.artikalList, artikalSearch]);

  const handleExport = () => {
    if (!matrixRows || matrixRows.length === 0) return;
    const exportData = matrixRows.map((r) => {
      const rowObj = {
        "Grupa": r.group,
        "Stavka": r.title,
      };
      vpjColumns.forEach((col) => {
        const valObj = r.values?.[col];
        rowObj[`VPJ_${col}`] = valObj ? (metricMode === "NV" ? valObj.nv : metricMode === "Kolicina" ? valObj.kolicina : valObj.stavki) : 0;
      });
      return rowObj;
    });

    const ambLabel = selectedAmbRoba === "sve" ? "Sve" : selectedAmbRoba === "roba" ? "Roba" : "Ambalaža";
    exportToExcel(exportData, {
      fileName: `Zapisnici (${metricMode}, ${ambLabel})`,
      sheetName: "Zapisnici",
    });
  };

  return (
    <div className="flex flex-col h-full max-h-full w-full min-h-0 justify-between gap-1.5 animate-fadeIn overflow-hidden">
      {/* Top Controls Toolbar */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži..."
        hasActiveFilters={Boolean(dateFrom) || Boolean(dateTo) || selectedAmbRoba !== "Sve" || Boolean(searchQuery)}
        onResetFilters={() => {
          setDateFrom("");
          setDateTo("");
          setSelectedAmbRoba("Sve");
          setSearchQuery("");
        }}
        columnPicker={true}
        columns={allMetricColumns}
        hiddenColumnKeys={hiddenMetricKeys}
        onToggleColumn={handleToggleMetricColumn}
        onResetColumns={handleResetMetricColumns}
        refresh={true}
        onRefresh={fetchData}
        isRefreshing={isLoading}
        share={true}
        onShare={copyShareLink}
        excel={true}
        onExportExcel={handleExport}
        pdf={true}
        onExportPdf={() => window.print()}
        commandPalette={true}
      >
        <div className="flex items-center gap-2 flex-wrap">
          {/* 1. Filter po periodu (Od: / Do:) - na prvom mjestu u Action Baru po standardu */}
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

          {/* Mode Switcher: NV | KOLIČINA | STAVKI */}
          <div className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setMetricMode("NV")}
              className={`px-2.5 py-0.5 text-xs font-bold rounded-md transition-all ${
                metricMode === "NV"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              NV (KM)
            </button>
            <button
              onClick={() => setMetricMode("Kolicina")}
              className={`px-2.5 py-0.5 text-xs font-bold rounded-md transition-all ${
                metricMode === "Kolicina"
                  ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              KOLIČINA
            </button>
            <button
              onClick={() => setMetricMode("Stavki")}
              className={`px-2.5 py-0.5 text-xs font-bold rounded-md transition-all ${
                metricMode === "Stavki"
                  ? "bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              STAVKI
            </button>
          </div>

          {/* Filter Amb/Roba */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px]">Filter:</span>
            <select
              value={selectedAmbRoba}
              onChange={(e) => setSelectedAmbRoba(e.target.value)}
              className="h-6 sm:h-6.5 px-2 text-[11px] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
            >
              <option value="Sve">Sve (Amb + Roba)</option>
              <option value="Amb">Ambijentalno (Amb)</option>
              <option value="Roba">Roba</option>
            </select>
          </div>

          {/* Mobile View Switcher (Visible only on < lg screens) */}
          <div className="inline-flex lg:hidden p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0">
            <button
              onClick={() => setMobileTab("matrix")}
              className={`px-2 py-0.5 text-[11px] font-bold rounded-md transition-all ${
                mobileTab === "matrix"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              1. Unakrsna Matrica
            </button>
            <button
              onClick={() => setMobileTab("analytics")}
              className={`px-2 py-0.5 text-[11px] font-bold rounded-md transition-all ${
                mobileTab === "analytics"
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              2. Analitika (4 Tabele)
            </button>
          </div>
        </div>
      </TableActions>

      {/* Query Error */}
      <QueryAlertBanner error={queryError} onRetry={fetchData} />

      {/* Main Split Layout: Left Cross-tab Matrix (56%), Right 4 Analytical Tables (44%) */}
      <div className="flex-1 min-h-0 w-full grid grid-cols-1 lg:grid-cols-12 gap-2 overflow-hidden">
        {/* LEFT: Cross-tab Matrix by VPJ */}
        <div className={`lg:col-span-7 min-h-0 bg-white dark:bg-[#12131a] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden ${
          mobileTab === "matrix" ? "flex flex-col h-full" : "hidden lg:flex lg:flex-col lg:h-full"
        }`}>
          <div className="px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/50">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                Zapisnici Unakrsna Matrica po VPJ Skladištima
              </span>
              <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 h-4">
                Prikaz: {metricMode}
              </Badge>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full text-[11px] border-collapse text-left font-mono">
              <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#181922] text-slate-700 dark:text-slate-300 font-bold border-b border-slate-300 dark:border-slate-700">
                <tr>
                  <th className="sticky left-0 z-30 p-1.5 pl-3 border-r border-slate-200 dark:border-slate-800 min-w-[130px] sm:min-w-[160px] max-w-[170px] sm:max-w-none bg-slate-100 dark:bg-[#181922]">
                    {metricMode}
                  </th>
                  {vpjColumns.map((col) => (
                    <th
                      key={col}
                      className="p-1.5 px-2 text-right border-r border-slate-200 dark:border-slate-800 min-w-[75px] bg-slate-100 dark:bg-[#181922]"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Grand Total Row on Top (like in Power BI screenshot) */}
                <tr className="bg-slate-200/80 dark:bg-slate-800/80 font-bold text-slate-900 dark:text-white border-b-2 border-slate-300 dark:border-slate-700">
                  <td className="sticky left-0 z-20 p-1.5 pl-3 border-r border-slate-300 dark:border-slate-700 bg-slate-200/95 dark:bg-slate-800/95 min-w-[130px] sm:min-w-[160px] max-w-[170px] sm:max-w-none">Ukupno</td>
                  {vpjColumns.map((col) => (
                    <td key={col} className="p-1.5 px-2 text-right border-r border-slate-300 dark:border-slate-700">
                      {formatVal(grandTotalByVpj[col])}
                    </td>
                  ))}
                </tr>

                {/* Matrix Rows */}
                {matrixRows.map((r, idx) => {
                  if (r.isGroupHeader) {
                    return (
                      <tr
                        key={`grp-${r.group}-${idx}`}
                        className="bg-slate-100/90 dark:bg-slate-800/50 font-bold text-slate-800 dark:text-slate-200 border-t border-b border-slate-200 dark:border-slate-700"
                      >
                        <td className="sticky left-0 z-10 p-1.5 pl-3 border-r border-slate-200 dark:border-slate-800 text-blue-600 dark:text-blue-400 bg-slate-100/95 dark:bg-slate-800/95 min-w-[130px] sm:min-w-[160px] max-w-[170px] sm:max-w-none">
                          {r.title} Ukupno
                        </td>
                        {vpjColumns.map((col) => (
                          <td key={col} className="p-1.5 px-2 text-right border-r border-slate-200 dark:border-slate-800">
                            {formatVal(r.values?.[col])}
                          </td>
                        ))}
                      </tr>
                    );
                  }

                  const isMatch = !searchQuery || r.title.toLowerCase().includes(searchQuery.toLowerCase());
                  if (!isMatch) return null;

                  return (
                    <tr
                      key={`row-${r.group}-${r.title}-${idx}`}
                      className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="sticky left-0 z-10 p-1 pl-5 text-slate-600 dark:text-slate-400 border-r border-slate-200 dark:border-slate-800 whitespace-nowrap bg-white dark:bg-[#12131a] min-w-[130px] sm:min-w-[160px] max-w-[170px] sm:max-w-none truncate">
                        {r.title}
                      </td>
                      {vpjColumns.map((col) => {
                        const valObj = r.values?.[col];
                        const valStr = formatVal(valObj);
                        const isNeg = valObj?.nv < 0;
                        return (
                          <td
                            key={col}
                            className={`p-1 px-2 text-right border-r border-slate-200 dark:border-slate-800 whitespace-nowrap ${
                              isNeg ? "text-rose-600 dark:text-rose-400 font-semibold" : "text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {valStr}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: 4 Analytical Summary Tables (2x2 Grid) */}
        <div className={`lg:col-span-5 min-h-0 gap-2 overflow-y-auto lg:overflow-hidden ${
          mobileTab === "analytics" ? "flex flex-col h-full" : "hidden lg:flex lg:flex-col lg:h-full"
        }`}>
          {/* Top Half: Amb/Roba + Razlog */}
          <div className="shrink-0 lg:flex-1 min-h-[220px] lg:min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-hidden">
            {/* Table 1: Amb/Roba */}
            <div className="flex flex-col h-full min-h-0 bg-white dark:bg-[#12131a] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-2.5 py-1 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                  Amb/Roba
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                  Ukupno: {formatNumberEU(grandTotalAll.nv, 0)} KM
                </span>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <DataTable
                  columns={filteredAmbCols}
                  data={data?.ambRobaList || []}
                  showControls={false}
                  pagination={false}
                  compact={true}
                  className="h-full"
                />
              </div>
            </div>

            {/* Table 2: Razlog */}
            <div className="flex flex-col h-full min-h-0 bg-white dark:bg-[#12131a] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-2.5 py-1 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                  Razlog Reklamacije
                </span>
                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                  Ukupno: {formatNumberEU(grandTotalAll.nv, 0)} KM
                </span>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <DataTable
                  columns={filteredRazlogCols}
                  data={data?.razlogList || []}
                  showControls={false}
                  pagination={false}
                  compact={true}
                  className="h-full"
                />
              </div>
            </div>
          </div>

          {/* Bottom Half: Šifra - Naziv PJ + Šifra - Naziv Artikla */}
          <div className="shrink-0 lg:flex-1 min-h-[240px] lg:min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-hidden">
            {/* Table 3: Šifra - Naziv PJ */}
            <div className="flex flex-col h-full min-h-0 bg-white dark:bg-[#12131a] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-2.5 py-1 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide truncate">
                  Šifra - Naziv PJ
                </span>
                <input
                  type="text"
                  placeholder="Traži PJ..."
                  value={pjSearch}
                  onChange={(e) => setPjSearch(e.target.value)}
                  className="w-24 h-5 px-1 text-[10px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <DataTable
                  columns={filteredPjCols}
                  data={filteredPjList}
                  showControls={false}
                  pagination={false}
                  compact={true}
                  className="h-full"
                />
              </div>
            </div>

            {/* Table 4: Šifra - Naziv Artikla */}
            <div className="flex flex-col h-full min-h-0 bg-white dark:bg-[#12131a] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-2.5 py-1 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide truncate">
                  Šifra - Naziv Artikla
                </span>
                <input
                  type="text"
                  placeholder="Traži Artikal..."
                  value={artikalSearch}
                  onChange={(e) => setArtikalSearch(e.target.value)}
                  className="w-24 h-5 px-1 text-[10px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                />
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <DataTable
                  columns={filteredArtikalCols}
                  data={filteredArtikalList}
                  showControls={false}
                  pagination={false}
                  compact={true}
                  className="h-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <ReportFooter
        lastRefreshedAt={data?.maxDate || null}
        tipText="Pregled zapisnika usklađen sa zvaničnim Power BI modelom: unakrsni prikaz VPJ skladišta i analitički breakdown po kategoriji, razlogu, objektu i artiklu."
      />
    </div>
  );
}
