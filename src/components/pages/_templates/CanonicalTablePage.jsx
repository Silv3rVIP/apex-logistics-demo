"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Download, RefreshCw, Share2, Maximize2, Minimize2, Search } from "lucide-react";
import { PageContainer, TableActions, ReportFooter, KpiCardGrid } from "@/components/shared";
import { DataTable } from "@/components/table";
import { Button } from "@/components/ui/button";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { useShareableState } from "@/lib/use-shareable-state";
import { useFullscreenMode } from "@/lib/use-fullscreen-mode";
import { getDefaultDateRange, formatNumberEU } from "@/lib/utils";
import { toast } from "sonner";

/**
 * ============================================================================
 * KANONSKI ŠABLON ANALITIČKE STRANICE (Golden Template)
 * ============================================================================
 * 
 * Svaka nova analitička ili tabelarna stranica u aplikaciji TREBA pratiti
 * strukturu ovog šablona. Šablon 100% poštuje sve standarde iz .agents/AGENTS.md:
 * 
 * 1. NEMA redundantnih naslovnih kartica na vrhu (Layout Header već ima naslov).
 * 2. URL State sinhronizacija preko useShareableState sa 250ms debounce-om.
 * 3. TableActions redoslijed:
 *    - 1. Datumi Od - Do (kompaktni, single row)
 *    - 2. Brzi filter dugmići
 *    - 3. Pretraga i globalne akcije (Osvježi, Excel, Podijeli, Fullscreen)
 * 4. KpiCardGrid: 2 kolone na mobilnim uređajima, agregacija na nivou cijelog dataseta.
 * 5. DataTable: Progresivni scroll (infinite scroll), text-[9.5px] tipografija.
 * 6. Standardizovano ime eksporta: [NazivModula] (DD.MM.YYYY - DD.MM.YYYY).xlsx
 */

export function CanonicalTablePage({
  title = "Analitički Pregled",
  moduleName = "Analitika",
  columns = [],
  headerGroups = [],
  fetchData = null,
}) {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const { isFullscreen, toggleFullscreen } = useFullscreenMode();
  const defaultDates = useMemo(() => getDefaultDateRange(), []);

  // 1. Reaktivno stanje filtera (hidrirano iz URL-a)
  const [dateFrom, setDateFrom] = useState(() => getParam("od", defaultDates.dateFrom));
  const [dateTo, setDateTo] = useState(() => getParam("do", defaultDates.dateTo));
  const [searchQuery, setSearchQuery] = useState(() => getParam("q", ""));
  const [activeZone, setActiveZone] = useState(() => getParam("zona", "all"));

  // Lokalno stanje podataka i učitavanja
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // 2. Debounced URL sinhronizacija za pretragu (250ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      syncToUrl({
        od: dateFrom,
        do: dateTo,
        q: searchQuery || undefined,
        zona: activeZone !== "all" ? activeZone : undefined,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [dateFrom, dateTo, searchQuery, activeZone, syncToUrl]);

  // 3. Učitavanje podataka sa servera / API-ja
  const loadData = useCallback(async (bypassCache = false) => {
    setIsLoading(true);
    try {
      if (typeof fetchData === "function") {
        const result = await fetchData({ dateFrom, dateTo, bypassCache });
        setData(result || []);
      }
    } catch (err) {
      console.error("Greška pri učitavanju podataka:", err);
      toast.error("Neuspjelo učitavanje podataka sa servera.");
    } finally {
      setIsLoading(false);
    }
  }, [dateFrom, dateTo, fetchData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 4. Filtriranje podataka u memoriji (za trenutni prikaz)
  const filteredData = useMemo(() => {
    let result = data;
    if (activeZone && activeZone !== "all") {
      result = result.filter((row) => row.Zona === activeZone);
    }
    if (searchQuery && searchQuery.trim().length >= 2) {
      const q = searchQuery.trim().toLowerCase().replace(/^[#№]/, "");
      result = result.filter((row) =>
        Object.values(row).some((val) =>
          String(val || "").toLowerCase().includes(q)
        )
      );
    }
    return result;
  }, [data, activeZone, searchQuery]);

  // 5. Dataset-level KPI agregacija (nikada sumiranjem samo virtualizovanih redova)
  const kpiItems = useMemo(() => {
    const totalRows = filteredData.length;
    const totalValue = filteredData.reduce((acc, r) => acc + (Number(r.Vrijednost) || 0), 0);
    const totalQuantity = filteredData.reduce((acc, r) => acc + (Number(r.Kolicina) || 0), 0);

    return [
      {
        id: "total-rows",
        title: "Ukupno stavki",
        value: formatNumberEU(totalRows, 0),
        subtitle: `od ukupno ${formatNumberEU(data.length, 0)}`,
      },
      {
        id: "total-value",
        title: "Ukupna vrijednost",
        value: `${formatNumberEU(totalValue, 2)} KM`,
        subtitle: "Dataset suma",
      },
      {
        id: "total-quantity",
        title: "Ukupna količina",
        value: formatNumberEU(Math.round(totalQuantity), 0),
        subtitle: "Cijeli paketi/komadi",
      },
    ];
  }, [filteredData, data.length]);

  // 6. Standardizovani Excel eksport (dinamički uvoz pri kliku)
  const handleExportExcel = useCallback(async () => {
    if (!filteredData.length) {
      toast.warning("Nema podataka za izvoz.");
      return;
    }
    try {
      const { exportTableToExcel } = await import("@/lib/excel-export");
      const filename = `${moduleName} (${dateFrom} - ${dateTo})`;
      exportTableToExcel({
        data: filteredData,
        columns,
        filename,
        sheetName: "Podaci",
      });
      toast.success(`Uspješno izvezeno: ${filename}.xlsx`);
    } catch (err) {
      console.error("Greška pri izvozu u Excel:", err);
      toast.error("Greška pri generisanju Excel datoteke.");
    }
  }, [filteredData, columns, moduleName, dateFrom, dateTo]);

  // 7. Dijeljenje linka jednim klikom
  const handleShare = useCallback(() => {
    copyShareLink();
    toast.success("Link sa aktivnim filterima je kopiran u međuspremnik!");
  }, [copyShareLink]);

  return (
    <PageContainer isFullscreen={isFullscreen} className="space-y-3 pb-8">
      {/* KPI KARTICE: 2 kolone na mobitelu, responsive grid */}
      <KpiCardGrid items={kpiItems} columns={3} isLoading={isLoading && !data.length} />

      {/* TRAKA AKCIJA (TableActions) - Strogo definisan raspored */}
      <TableActions
        search={true}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži po šifri, nazivu..."
        refresh={true}
        onRefresh={() => loadData(true)}
        isRefreshing={isLoading}
        excel={true}
        onExportExcel={handleExportExcel}
        excelLabel="Excel"
        share={true}
        onShare={handleShare}
        fullscreen={true}
        onToggleFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
      >
        {/* 1. Datumi Od - Do (uvijek prvi) + 2. Brzi filter dugmići */}
        <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto whitespace-nowrap">
          <DateInputEU label="Od:" value={dateFrom} onChange={(val) => val && setDateFrom(val)} />
          <DateInputEU label="Do:" value={dateTo} onChange={(val) => val && setDateTo(val)} />
          <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 shrink-0" />
          {["all", "A", "B", "C"].map((zone) => (
            <Button
              key={zone}
              size="sm"
              variant={activeZone === zone ? "default" : "outline"}
              className="h-7 text-[10px] px-2.5 font-medium"
              onClick={() => setActiveZone(zone)}
            >
              {zone === "all" ? "Sve zone" : `Zona ${zone}`}
            </Button>
          ))}
        </div>
      </TableActions>

      {/* DATA TABLE: Unified infinite scroll, text-[9.5px] ćelije */}
      <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        <DataTable
          data={filteredData}
          columns={columns}
          headerGroups={headerGroups}
          isLoading={isLoading}
          showControls={false}
          infiniteScroll={true}
          initialBatchSize={100}
          batchIncrement={50}
          pagination={false}
          className="text-[9.5px] sm:text-[10px]"
        />
      </div>

      {/* FOOTER SA VERZIJOM I METAPODACIMA */}
      <ReportFooter
        recordCount={filteredData.length}
        totalCount={data.length}
        lastUpdated={new Date().toLocaleTimeString("bs-BA")}
      />
    </PageContainer>
  );
}

export default CanonicalTablePage;
