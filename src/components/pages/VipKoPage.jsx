"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AlertTriangle, DollarSign, TrendingDown, WifiOff, RotateCcw } from "lucide-react";
import { SimpleMatrixTable } from "@/components/table/SimpleMatrixTable";
import { TableActions, ReportFooter, QueryAlertBanner, KpiCardGrid } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { Badge } from "@/components/ui/badge";
import { buildHierarchyTree } from "@/lib/pbiClient";
import { exportToExcel, exportHierarchyToExcel } from "@/lib/excel-export";
import { useMatrixData } from "@/lib/use-matrix-data";
import { formatKM } from "@/lib/utils";
import { useColumnSettings } from "@/lib/use-column-settings";

const COLUMNS_KO = [
  { key: "VisakKg", label: "Višak (kg)", format: "weight", align: "right", width: "w-28", highlightPositive: true },
  { key: "ManjakKg", label: "Manjak (kg)", format: "weight", align: "right", width: "w-28", highlightNegative: true },
  { key: "KoKg", label: "KO (kg)", format: "weight", align: "right", width: "w-28" },
  { key: "VisakManjakKM", label: "Višak+Manjak (NV)", format: "currency", align: "right", width: "w-36" },
  { key: "KreiranKO", label: "Kreiran KO (NV)", format: "currency", align: "right", width: "w-32" },
  { key: "UplacenoKM", label: "Uplaćeno (KM)", format: "currency", align: "right", width: "w-32" },
  { key: "RazlikaKM", label: "Razlika (KM)", format: "currency", align: "right", width: "w-32", highlightNegative: true, highlightPositive: true },
];

const KO_HEADER_GROUPS = [
  { label: "Količinska Odstupanja (Masa)", colSpan: 3 },
  { label: "Finansijska Vrijednost & Poravnanje (NV & KM)", colSpan: 4 },
];

export function VipKoPage() {
  const [selectedStatus, setSelectedStatus] = useState("Sve");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    columns: allKoColumns,
    visibleColumns: koTableColumns,
    hiddenKeys: hiddenKoKeys,
    toggleColumn: handleToggleKoColumn,
    resetColumns: handleResetKoColumns,
  } = useColumnSettings("vip_ko_table", COLUMNS_KO);

  const transformTree = useCallback((items) => {
    const tree = buildHierarchyTree(
      items || [],
      [
        { key: "DobavljacNaziv" },
        { key: "StatusKO" },
        { key: "VPJKr" },
        { key: "BrojKALK" },
      ],
      ["VisakKg", "ManjakKg", "KoKg", "VisakManjakKM", "KreiranKO", "UplacenoKM", "RazlikaKM"],
      "ko"
    );

    const normalize = (nodes) =>
      nodes.map((n) => ({
        id: n.id,
        label: n.label,
        level: n.level,
        isExpanded: n.level === 0,
        data: {
          VisakKg: n.data?.VisakKg || 0,
          ManjakKg: n.data?.ManjakKg || 0,
          KoKg: n.data?.KoKg || 0,
          VisakManjakKM: n.data?.VisakManjakKM || 0,
          KreiranKO: n.data?.KreiranKO || 0,
          UplacenoKM: n.data?.UplacenoKM || 0,
          RazlikaKM: n.data?.RazlikaKM || 0,
        },
        children: n.children ? normalize(n.children) : [],
      }));

    return normalize(tree);
  }, []);

  const {
    data,
    kpis,
    totalRow,
    maxDate,
    isLoading,
    isOfflineData,
    queryError,
    reload,
    handleShare,
    getParam,
    syncToUrl,
  } = useMatrixData({
    endpoint: "/api/matrix/vip/ko",
    cacheKey: `vip_ko_${selectedYear}_${selectedStatus}_${dateFrom}_${dateTo}`,
    payload: { year: selectedYear, status: selectedStatus, dateFrom, dateTo },
    transformData: transformTree,
    deps: [selectedYear, selectedStatus, dateFrom, dateTo],
  });

  // Sync state to URL
  useEffect(() => {
    const initialYear = getParam("year", "2026");
    const initialStatus = getParam("status", "Sve");
    const initialFrom = getParam("from", "");
    const initialTo = getParam("to", "");
    const initialQ = getParam("q", "");
    if (initialYear) setSelectedYear(initialYear);
    if (initialStatus) setSelectedStatus(initialStatus);
    if (initialFrom) setDateFrom(initialFrom);
    if (initialTo) setDateTo(initialTo);
    if (initialQ) setSearchQuery(initialQ);
  }, []);

  useEffect(() => {
    syncToUrl({
      year: selectedYear !== "2026" ? selectedYear : null,
      status: selectedStatus !== "Sve" ? selectedStatus : null,
      from: dateFrom || null,
      to: dateTo || null,
      q: searchQuery || null,
    });
  }, [selectedYear, selectedStatus, dateFrom, dateTo, searchQuery, syncToUrl]);

  const kpiItems = useMemo(
    () => [
      {
        title: "Ukupno Višak+Manjak",
        value: formatKM(kpis.TotalVisakManjak || 0),
        color: "indigo",
        icon: AlertTriangle,
      },
      {
        title: "Kreiran KO",
        value: formatKM(kpis.TotalKreiranKO || 0),
        color: "amber",
        icon: DollarSign,
      },
      {
        title: "Ukupna Razlika",
        value: formatKM(kpis.TotalRazlika || 0),
        color: "rose",
        icon: TrendingDown,
      },
    ],
    [kpis]
  );

  const handleExportExcel = () => {
    let filteredTree = data || [];
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const filterNodes = (nodes) =>
        nodes
          .map((n) => {
            const matchSelf = n.label?.toLowerCase().includes(q);
            const filteredChildren = n.children ? filterNodes(n.children) : [];
            if (matchSelf) return n;
            if (filteredChildren.length > 0) {
              return { ...n, children: filteredChildren };
            }
            return null;
          })
          .filter(Boolean);
      filteredTree = filterNodes(filteredTree);
    }

    exportHierarchyToExcel(filteredTree, {
      fileName: `ViP_KO_Obracun_${selectedStatus}_${selectedYear}`,
      sheetName: "KO Obracun",
      columns: COLUMNS_KO,
      rowHeaderTitle: "Dobavljač → Status KO → VPJ → KALK",
      grandTotal: totalRow,
      grandTotalLabel: "UKUPNO KO ODSTUPANJA",
    });
  };

  return (
    <div className="flex flex-col h-full w-full min-h-0 justify-between gap-1.5 animate-fadeIn lg:overflow-hidden">
      {/* KPI Row */}
      <div className="shrink-0">
        <KpiCardGrid items={kpiItems} columns={3} isLoading={isLoading} />
      </div>

      {/* Unified Command & Filter Toolbar */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži dobavljača, status, kalkulaciju..."
        hasActiveFilters={Boolean(dateFrom) || Boolean(dateTo) || selectedYear !== "2026" || selectedStatus !== "Sve" || Boolean(searchQuery)}
        onResetFilters={() => {
          setDateFrom("");
          setDateTo("");
          setSelectedYear("2026");
          setSelectedStatus("Sve");
          setSearchQuery("");
        }}
        columnPicker={true}
        columns={allKoColumns}
        hiddenColumnKeys={hiddenKoKeys}
        onToggleColumn={handleToggleKoColumn}
        onResetColumns={handleResetKoColumns}
        excel={true}
        onExportExcel={handleExportExcel}
        pdf={true}
        onExportPdf={() => window.print()}
        share={true}
        onShare={handleShare}
        refresh={true}
        onRefresh={reload}
        isRefreshing={isLoading}
        commandPalette={true}
        extraActions={
          isOfflineData && (
            <Badge variant="outline" className="h-6 px-1.5 text-[10px] font-mono text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 gap-1">
              <WifiOff className="w-3 h-3" />
              <span className="hidden sm:inline">Offline Keš</span>
            </Badge>
          )
        }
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

          <div className="flex items-center gap-1.5 bg-white dark:bg-[#181920] px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Godina:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="2026" className="dark:bg-slate-900">2026</option>
              <option value="2025" className="dark:bg-slate-900">2025</option>
              <option value="2024" className="dark:bg-slate-900">2024</option>
              <option value="2023" className="dark:bg-slate-900">2023</option>
              <option value="2022" className="dark:bg-slate-900">2022</option>
              <option value="2021" className="dark:bg-slate-900">2021</option>
              <option value="Sve" className="dark:bg-slate-900">Sve Godine</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-[#181920] px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Status KO:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="Sve" className="dark:bg-slate-900">Svi Statusi</option>
              <option value="Završeno" className="dark:bg-slate-900">Završeno</option>
              <option value="U Obradi" className="dark:bg-slate-900">U Obradi</option>
              <option value="Na Čekanju" className="dark:bg-slate-900">Na Čekanju</option>
            </select>
          </div>
        </div>
      </TableActions>

      {/* Error Alert */}
      <QueryAlertBanner error={queryError} onRetry={reload} />

      {/* Main Hierarchical Matrix Table: Fully scrollable inside */}
      <div className="flex-1 min-h-[350px] lg:min-h-0 w-full overflow-hidden">
        <SimpleMatrixTable
          columns={koTableColumns}
          headerGroups={KO_HEADER_GROUPS}
          data={data || []}
          customGrandTotal={totalRow}
          isLoading={isLoading}
          showControls={false}
          rowHeaderTitle="Šifra - Naziv Dobavljača"
          showGrandTotal={true}
          grandTotalLabel="UKUPNO KO ODSTUPANJA"
          filterText={searchQuery}
          defaultExpandAll={false}
          exportFilename={`ViP_KO_Obracun_${selectedStatus}_${selectedYear}`}
          className="h-full"
        />
      </div>

      {/* Footer Info */}
      <ReportFooter
        lastRefreshedAt={maxDate}
        tipText="Savjet: Kliknite na Dobavljača za uvid u odobrenja (KO), uplate i finansijska odstupanja."
      />
    </div>
  );
}
