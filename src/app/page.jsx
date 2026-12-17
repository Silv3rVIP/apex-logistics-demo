"use client";

import React, { useState, useEffect, useCallback } from "react";
import { DollarSign, Truck, Users, LayoutDashboard, FileText, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FinanceSection } from "@/components/FinanceSection";
import { OperationsSection } from "@/components/OperationsSection";
import { WorkforceSection } from "@/components/WorkforceSection";
import { DataTable } from "@/components/table";
import { SKU_TABLE_COLUMNS } from "@/config/tables";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGlobalFilter } from "@/lib/global-filter-context";
import { useRefresh } from "@/lib/refresh-context";
import { useShareableState } from "@/lib/use-shareable-state";
import { ReportFooter } from "@/components/shared";
import { AnomalySummarySection } from "@/components/shared/AnomalySummarySection";
import { MorningBriefSection } from "@/components/shared/MorningBriefSection";
import { formatNumberEU } from "@/lib/utils";
import { clientDataCache } from "@/lib/client-data-cache";

export default function DashboardPage() {
  const { selectedRegion, selectedTimeWindow } = useGlobalFilter();
  const { refreshIndex } = useRefresh();
  const { getParam, syncToUrl } = useShareableState();
  const [activeTab, setActiveTab] = useState(() => getParam("tab", "all"));

  const handleTabChange = useCallback((val) => {
    setActiveTab(val);
    syncToUrl({ tab: val === "all" ? null : val });
  }, [syncToUrl]);

  const summaryCacheKey = `dashboard_summary_${selectedRegion}_${selectedTimeWindow}`;
  const skuCacheKey = "dashboard_sku_2000";

  const cachedSummary = clientDataCache.get(summaryCacheKey)?.data;
  const cachedSku = clientDataCache.get(skuCacheKey)?.data;

  const [summaryData, setSummaryData] = useState(() => cachedSummary || null);
  const [tableRows, setTableRows] = useState(() => cachedSku?.rows || []);
  const [isLoading, setIsLoading] = useState(() => !cachedSummary);
  const [loadError, setLoadError] = useState(null);

  const fetchDashboardData = useCallback(async (isSilent = false) => {
    if (!isSilent) {
      setIsLoading(true);
    }
    setLoadError(null);
    try {
      const [summaryRes, skuRes] = await Promise.allSettled([
        fetch(`/api/kpi/summary?region=${encodeURIComponent(selectedRegion)}&timeWindow=${encodeURIComponent(selectedTimeWindow)}`),
        fetch(`/api/kpi/sku-table?count=2000`),
      ]);

      if (summaryRes.status === "fulfilled" && summaryRes.value.ok) {
        const data = await summaryRes.value.json();
        clientDataCache.set(summaryCacheKey, data);
        setSummaryData(data);
      } else {
        const status = summaryRes.status === "fulfilled" ? summaryRes.value.status : "mrežna greška";
        setLoadError(`Učitavanje izvršnih KPI pokazatelja nije uspjelo (${status}).`);
      }

      if (skuRes.status === "fulfilled" && skuRes.value.ok) {
        const sData = await skuRes.value.json();
        clientDataCache.set(skuCacheKey, sData);
        setTableRows(sData.rows || []);
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
      setLoadError(err?.message || "Došlo je do neočekivane greške pri učitavanju podataka.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedRegion, selectedTimeWindow, summaryCacheKey]);

  useEffect(() => {
    const hasCached = Boolean(clientDataCache.get(summaryCacheKey)?.data);
    fetchDashboardData(hasCached);
  }, [refreshIndex, summaryCacheKey, fetchDashboardData]);

  if (!isLoading && !summaryData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[55vh] p-6 text-center animate-fadeIn">
        <div className="max-w-md w-full p-6 rounded-2xl border border-rose-500/25 bg-[var(--surface-card)] shadow-sm space-y-3">
          <div className="w-11 h-11 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Izvršni podaci trenutno nisu dostupni
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {loadError || "Veza sa Azure Fabric / KPI servisom nije uspjela."}
          </p>
          <Button
            size="sm"
            onClick={() => fetchDashboardData(false)}
            className="gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Pokušaj ponovo
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading && !summaryData) {
    return (
      <div className="space-y-5 animate-fadeIn">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex gap-2">
            <Skeleton className="h-8 w-36 rounded-xl" />
            <Skeleton className="h-8 w-24 rounded-xl" />
            <Skeleton className="h-8 w-24 rounded-xl" />
          </div>
          <Skeleton className="h-8 w-36 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2.5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-28 rounded-md" />
                <Skeleton className="h-4 w-12 rounded" />
              </div>
              <Skeleton className="h-3 w-full rounded" />
              <Skeleton className="h-5 w-2/3 rounded mt-2" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
              <Skeleton className="h-3 w-1/2 rounded" />
              <Skeleton className="h-7 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/3 rounded" />
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3">
          <Skeleton className="h-4 w-48 rounded" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6 animate-fadeIn">
        {/* Executive Header & Navigation */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div className="w-full sm:w-auto max-w-full">
            <TabsList className="flex items-center gap-1 overflow-x-auto no-scrollbar w-full sm:w-auto p-1 bg-[var(--surface-elevated)] rounded-xl max-w-full">
              <TabsTrigger value="all" className="flex items-center gap-1.5 text-xs shrink-0 whitespace-nowrap px-3 py-1.5">
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Executive Pregled</span>
              </TabsTrigger>
              <TabsTrigger value="finance" className="flex items-center gap-1.5 text-xs shrink-0 whitespace-nowrap px-3 py-1.5">
                <DollarSign className="w-3.5 h-3.5" />
                <span>Finansije</span>
              </TabsTrigger>
              <TabsTrigger value="operations" className="flex items-center gap-1.5 text-xs shrink-0 whitespace-nowrap px-3 py-1.5">
                <Truck className="w-3.5 h-3.5" />
                <span>Logistika</span>
              </TabsTrigger>
              <TabsTrigger value="workforce" className="flex items-center gap-1.5 text-xs shrink-0 whitespace-nowrap px-3 py-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Radna Snaga</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="w-full sm:w-auto h-8 px-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 border-[var(--border-subtle)] hover:bg-rose-50 dark:hover:bg-rose-950/30 bg-[var(--surface-card)]"
              onClick={async () => {
                const { generateExecutiveSummaryPdf } = await import("@/lib/executive-pdf-generator");
                generateExecutiveSummaryPdf({
                  reportTitle: "EXECUTIVE LOGISTIČKI IZVJEŠTAJ",
                  dateRange: `${selectedRegion || "Sve Regije"} • ${selectedTimeWindow || "MTD"}`,
                  kpis: [
                    { label: "Ukupan Prihod", value: `${formatNumberEU(summaryData?.finance?.totalRevenueKM || 0, 0)} KM`, subtext: "Realizovana prodaja" },
                    { label: "Bruto Marža", value: `${summaryData?.finance?.grossMarginPct || 0}%`, subtext: `${formatNumberEU(summaryData?.finance?.grossMarginKM || 0, 0)} KM` },
                    { label: "Ulaz Robe (NV)", value: `${formatNumberEU(summaryData?.finance?.cogsKM || 0, 0)} KM`, subtext: "Veleprodajni prijem" },
                    { label: "Isporučene Palete", value: formatNumberEU(summaryData?.operations?.totalPalletsShipped || 0, 0), subtext: "LDC / DC protok" },
                    { label: "OTIF Isporuka", value: `${summaryData?.operations?.otifDeliveryRate || 0}%`, subtext: "Tačnost i kompletnost" },
                    { label: "Aktivna Radna Snaga", value: `${summaryData?.workforce?.activePickersCount || 0} radnika`, subtext: `${summaryData?.workforce?.packagesPerHourPerHead || 0} pak/h učinak` },
                  ],
                  topTables: [
                    {
                      title: "Top 15 Najprodavanijih Artikala",
                      columns: [
                        { key: "sku", label: "Šifra" },
                        { key: "name", label: "Naziv Artikla" },
                        { key: "category", label: "Odjel" },
                        { key: "revenueKM", label: "Prihod (KM)", format: "currency" },
                        { key: "volumeUnits", label: "Količina (kom)", format: "integer" },
                      ],
                      rows: tableRows,
                    },
                  ],
                });
              }}
            >
              <FileText className="w-3.5 h-3.5 mr-1" />
              Executive A4 PDF
            </Button>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <Badge variant="outline" className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                {summaryData.dataFreshness || "Azure Cloud Semantic Model"}
              </Badge>
            </div>
          </div>
        </div>

        {/* 0. Proaktivni Alarmni Centar za Anomalije */}
        <AnomalySummarySection />

        {/* 1. Jutarnji Komandni Brief — Šta zahtijeva pažnju danas (Live signali) */}
        <MorningBriefSection summaryData={summaryData} />

        {/* Tab 1: All Sections */}
        <TabsContent value="all" className="space-y-8 animate-fadeIn mt-0">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5 text-blue-500" />
                  Finansijski Pokazatelji & Komercijalne Marže
                </h2>
              </div>
              <FinanceSection data={summaryData.finance} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-purple-500" />
                  Logistika, Vozni Park & Skladišne Operacije
                </h2>
              </div>
              <OperationsSection data={summaryData.operations} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  Produktivnost Radnika & Efikasnost Smjena
                </h2>
              </div>
              <WorkforceSection data={summaryData.workforce} />
            </div>

            <div className="pt-2">
              <DataTable
                title="Najprodavaniji Artikli (Top SKU)"
                rows={tableRows}
                columns={SKU_TABLE_COLUMNS}
                searchPlaceholder="Pretraži šifru, naziv ili odjel artikla..."
                exportFilename="Executive Pregled (Top SKU)"
                isLoading={isLoading}
              />
            </div>
        </TabsContent>

        {/* Tab 2: Finance */}
        <TabsContent value="finance" className="space-y-6 animate-fadeIn mt-0">
            <FinanceSection data={summaryData.finance} />
            <DataTable
              title="Finansijski Pregled Artikala"
              rows={tableRows}
              columns={SKU_TABLE_COLUMNS}
              exportFilename="Finansije (SKU Artikli)"
              isLoading={isLoading}
            />
        </TabsContent>

        {/* Tab 3: Operations */}
        <TabsContent value="operations" className="space-y-6 animate-fadeIn mt-0">
            <OperationsSection data={summaryData.operations} />
            <DataTable
              title="Operativni Pregled Artikala"
              rows={tableRows}
              columns={SKU_TABLE_COLUMNS}
              exportFilename="Logistika (SKU Artikli)"
              isLoading={isLoading}
            />
        </TabsContent>

        {/* Tab 4: Workforce */}
        <TabsContent value="workforce" className="space-y-6 animate-fadeIn mt-0">
            <WorkforceSection data={summaryData.workforce} />
            <DataTable
              title="SKU Distribucija po Radnim Zonama"
              rows={tableRows}
              columns={SKU_TABLE_COLUMNS}
              exportFilename="Radna Snaga (SKU Artikli)"
              isLoading={isLoading}
            />
        </TabsContent>

        {/* Footer Info */}
        <ReportFooter
          lastRefreshedAt={summaryData?.maxDate || null}
          tipText="Savjet: Koristite tabove za prebacivanje između Finansijskih, Logističkih i Radnih KPI pokazatelja."
        />
      </Tabs>
  );
}
