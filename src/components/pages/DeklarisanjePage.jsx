"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { CheckCircle, TrendingUp, DollarSign, WifiOff, RotateCcw } from "lucide-react";
import { SimpleMatrixTable } from "@/components/table/SimpleMatrixTable";
import { TableActions, ReportFooter, QueryAlertBanner, KpiCardGrid } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { Badge } from "@/components/ui/badge";
import { PowerBiBookmarkNav } from "../pbi/PowerBiBookmarkNav";
import { buildHierarchyTree } from "@/lib/pbiClient";
import { useMatrixData } from "@/lib/use-matrix-data";
import { exportToExcel } from "@/lib/excel-export";
import { formatNumberEU, formatPercentEU, formatKM } from "@/lib/utils";
import { useColumnSettings } from "@/lib/use-column-settings";

const BOOKMARKS = [
  { id: "uposlenik", label: "UPOSLENIK (DEKLARANT)" },
  { id: "grupovodja", label: "GRUPOVOĐA" },
  { id: "lokacija", label: "LOKACIJA DEKLARISANJA" },
  { id: "grupe", label: "GRUPE ARTIKALA (GR. 1-9)" },
  { id: "data", label: "DETALJNI DATA ZAPISI" },
];

const COLUMNS_DEK = [
  { key: "Frekvencija", label: "Frekvencija", format: "integer", align: "right", width: "w-24" },
  { key: "Kolicina", label: "Količina (kom)", format: "integer", align: "right", width: "w-28" },
  { key: "VrijemeMin", label: "Vrijeme (min)", format: "integer", align: "right", width: "w-28" },
  { key: "KomH", label: "kom/h", format: "integer", align: "right", width: "w-24" },
  { key: "Kompleksnost", label: "Kompleksnost", format: "integer", align: "right", width: "w-28" },
  { key: "Ucinak", label: "Učinak", format: "barPercent", align: "right", width: "w-24" },
  { key: "VrijednostPlus", label: "Vrijednost +", format: "currency", align: "right", width: "w-28" },
  { key: "VrijednostMinus", label: "Vrijednost -", format: "currency", align: "right", width: "w-28" },
  { key: "VrijednostTotal", label: "TOTAL (KM)", format: "currency", align: "right", width: "w-32" },
];

export function DeklarisanjePage() {
  const [activeBookmark, setActiveBookmark] = useState("uposlenik");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const {
    columns: allDekColumns,
    visibleColumns: dekTableColumns,
    hiddenKeys: hiddenDekKeys,
    toggleColumn: handleToggleDekColumn,
    resetColumns: handleResetDekColumns,
  } = useColumnSettings("deklarisanje_table", COLUMNS_DEK);

  const transformTree = useCallback(
    (rawData) => {
      let hierarchyLevels = [];
      if (activeBookmark === "uposlenik") {
        hierarchyLevels = [{ key: "Deklarant" }];
      } else if (activeBookmark === "grupovodja") {
        hierarchyLevels = [{ key: "Grupovođa" }, { key: "Deklarant" }];
      } else if (activeBookmark === "lokacija") {
        hierarchyLevels = [{ key: "Lokacija Deklarisanja" }, { key: "Grupovođa" }, { key: "Deklarant" }];
      } else if (activeBookmark === "grupe") {
        hierarchyLevels = [{ key: "Gr.1" }, { key: "Gr.3" }];
      } else if (activeBookmark === "data") {
        hierarchyLevels = [{ key: "Datum" }, { key: "Lokacija Deklarisanja" }, { key: "Deklarant" }];
      }

      const tree = buildHierarchyTree(
        rawData || [],
        hierarchyLevels,
        [
          "Frekvencija",
          "Kolicina",
          "VrijemeMin",
          "KomH",
          "Kompleksnost",
          "Ucinak",
          "VrijednostPlus",
          "VrijednostMinus",
          "VrijednostTotal",
        ],
        "dek"
      );

      const normalize = (nodes) =>
        nodes.map((n) => ({
          id: n.id,
          label: n.label,
          level: n.level,
          isExpanded: n.level === 0,
          data: {
            Frekvencija: n.data?.Frekvencija || 0,
            Kolicina: n.data?.Kolicina || 0,
            VrijemeMin: n.data?.VrijemeMin || 0,
            KomH: n.data?.KomH || 0,
            Kompleksnost: n.data?.Kompleksnost || 0,
            Ucinak: n.data?.Ucinak || 0,
            VrijednostPlus: n.data?.VrijednostPlus || 0,
            VrijednostMinus: n.data?.VrijednostMinus || 0,
            VrijednostTotal: n.data?.VrijednostTotal || 0,
          },
          children: n.children ? normalize(n.children) : [],
        }));

      return normalize(tree);
    },
    [activeBookmark]
  );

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
    endpoint: "/api/matrix/deklarisanje",
    cacheKey: `deklarisanje_${activeBookmark}_${dateFrom}_${dateTo}`,
    payload: { viewType: activeBookmark, searchQuery, dateFrom, dateTo },
    transformData: transformTree,
    deps: [activeBookmark, dateFrom, dateTo],
  });

  // Sync state to URL
  useEffect(() => {
    const initialView = getParam("view", "uposlenik");
    const initialQ = getParam("q", "");
    const initialFrom = getParam("from", "");
    const initialTo = getParam("to", "");
    if (initialView) setActiveBookmark(initialView);
    if (initialQ) setSearchQuery(initialQ);
    if (initialFrom) setDateFrom(initialFrom);
    if (initialTo) setDateTo(initialTo);
  }, []);

  useEffect(() => {
    syncToUrl({
      view: activeBookmark !== "uposlenik" ? activeBookmark : null,
      from: dateFrom || null,
      to: dateTo || null,
      q: searchQuery || null,
    });
  }, [activeBookmark, dateFrom, dateTo, searchQuery, syncToUrl]);

  const kpiItems = useMemo(
    () => [
      {
        title: "Ukupno Deklarisano",
        value: formatNumberEU(kpis.TotalKolicina || 0),
        unit: "kom",
        icon: CheckCircle,
        color: "amber",
      },
      {
        title: "Prosječan Učinak",
        value: formatPercentEU(kpis.AvgUcinak || 0, 1),
        icon: TrendingUp,
        color: "emerald",
      },
      {
        title: "Ukupna Vrijednost",
        value: formatKM(kpis.TotalVrijednost || 0),
        icon: DollarSign,
        color: "blue",
      },
    ],
    [kpis]
  );

  const rowHeaderTitle = useMemo(() => {
    switch (activeBookmark) {
      case "uposlenik":
        return "Deklarant";
      case "grupovodja":
        return "Grupovođa → Deklarant";
      case "lokacija":
        return "Lokacija → Grupovođa → Deklarant";
      case "grupe":
        return "Grupa 1 → Grupa 3";
      default:
        return "Datum → Lokacija → Deklarant";
    }
  }, [activeBookmark]);

  const handleExportExcel = () => {
    exportToExcel(data || [], `Deklarisanje_${activeBookmark}`);
  };

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-full w-full min-h-0 justify-between gap-1.5 animate-fadeIn lg:overflow-hidden">
      {/* Bookmark Views Navigation */}
      <div className="shrink-0">
        <PowerBiBookmarkNav bookmarks={BOOKMARKS} activeId={activeBookmark} onSelect={setActiveBookmark} />
      </div>

      {/* KPI Cards */}
      <div className="shrink-0">
        <KpiCardGrid items={kpiItems} columns={3} isLoading={isLoading} />
      </div>

      {/* Error Alert */}
      <QueryAlertBanner error={queryError} onRetry={reload} />

      {/* Table Actions Toolbar & Universal Search */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži deklaranta, artikal, lokaciju..."
        hasActiveFilters={Boolean(dateFrom) || Boolean(dateTo) || Boolean(searchQuery)}
        onResetFilters={() => {
          setDateFrom("");
          setDateTo("");
          setSearchQuery("");
        }}
        columnPicker={true}
        columns={allDekColumns}
        hiddenColumnKeys={hiddenDekKeys}
        onToggleColumn={handleToggleDekColumn}
        onResetColumns={handleResetDekColumns}
        refresh={true}
        onRefresh={reload}
        isRefreshing={isLoading}
        share={true}
        onShare={handleShare}
        excel={true}
        onExportExcel={handleExportExcel}
        pdf={true}
        onExportPdf={handleExportPdf}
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
      </TableActions>

      {/* Main Matrix Table: Fully scrollable inside */}
      <div className="flex-1 min-h-[350px] lg:min-h-0 w-full overflow-hidden">
        <SimpleMatrixTable
          columns={dekTableColumns}
          data={data || []}
          customGrandTotal={totalRow}
          isLoading={isLoading}
          showControls={false}
          filterText={searchQuery}
          rowHeaderTitle={rowHeaderTitle}
          exportFilename={`Deklarisanje_${activeBookmark}`}
          className="h-full"
        />
      </div>

      {/* Footer Info */}
      <ReportFooter
        lastRefreshedAt={maxDate}
        tipText="Savjet: Koristite prečice na vrhu za prebacivanje prikaza po Uposleniku, Grupovođi, Lokaciji ili Grupama artikala."
      />
    </div>
  );
}
