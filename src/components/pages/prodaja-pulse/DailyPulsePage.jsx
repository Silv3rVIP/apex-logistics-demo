"use client";

import React from "react";
import { ShieldAlert, AlertTriangle, RefreshCw, Layers } from "lucide-react";
import { PageContainer, KpiCardGrid, ReportFooter } from "@/components/shared";
import { DataTable } from "@/components/table";
import { useDailyPulseState, PULSE_TABS } from "./useDailyPulseState";
import { DailyPulseToolbar } from "./DailyPulseToolbar";

export function DailyPulsePage() {
  const state = useDailyPulseState();
  const activeTabMeta = PULSE_TABS.find((t) => t.id === state.activeTab);
  const isTreeTab = Boolean(activeTabMeta?.isTree);

  if (state.loading && !state.data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="w-7 h-7 text-cyan-600 animate-spin" />
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Učitavanje podataka dnevnog pulsa Centralne Distribucije...
        </span>
      </div>
    );
  }

  if (state.error && !state.data) {
    return (
      <div className="p-6 max-w-2xl mx-auto my-12 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl text-center space-y-2">
        <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
        <h3 className="text-base font-bold text-red-900 dark:text-red-200">Greška pri dohvatu podataka</h3>
        <p className="text-xs text-red-700 dark:text-red-300">{state.error || "Podaci nisu dostupni."}</p>
      </div>
    );
  }

  return (
    <PageContainer
      isFullscreen={state.isFullscreen}
      onExitFullscreen={() => state.setIsFullscreen(false)}
      className="space-y-3 pb-8"
    >
      {/* 1. KPI KARTICE: Kanonski KpiCardGrid (2 kolone mobitel, 4 kolone desktop) */}
      <KpiCardGrid items={state.kpiItems} columns={4} isLoading={state.loading && !state.data} />

      {/* 2. TRAKA AKCIJA (TableActions po kanonskom šablonu) */}
      <DailyPulseToolbar
        activeTab={state.activeTab}
        setActiveTab={state.setActiveTab}
        ldcFilter={state.ldcFilter}
        setLdcFilter={state.setLdcFilter}
        dateFrom={state.dateFrom}
        setDateFrom={state.setDateFrom}
        dateTo={state.dateTo}
        setDateTo={state.setDateTo}
        tabCounts={state.tabCounts}
        searchQuery={state.searchQuery}
        setSearchQuery={state.setSearchQuery}
        hasActiveFilters={state.hasActiveFilters}
        onResetFilters={state.handleResetFilters}
        columns={state.allTabColumns}
        hiddenColumnKeys={state.hiddenColumnKeys}
        onToggleColumn={state.handleToggleColumn}
        onResetColumns={state.handleResetColumns}
        onExpandDepth={state.expandToDepth}
        loading={state.loading}
        onRefresh={() => state.loadData(true)}
        onExportExcel={state.handleExportExcel}
        onShare={state.handleShare}
        isCopied={state.isCopied}
        isFullscreen={state.isFullscreen}
        onToggleFullscreen={state.toggleFullscreen}
      />

      {/* 3. KONTEKSTUALNI BANER OPSEGA I HIJERARHIJE */}
      {state.activeTab === "oos" ? (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5 shadow-sm">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <strong className="font-semibold">Centralna Distribucija (CD) • Hijerarhija LDC / VPJ → Artikal → MPJ:</strong>{" "}
            Uključeni su isključivo artikli koji se distribuiraju preko centralnih LDC/DC skladišta. Prikazani su artikli A-klase (&ge; 10 kom/dan) sa{" "}
            <strong className="font-bold underline decoration-amber-500/50">0 prodatih komada u zadnja 2 uzastopna dana</strong>{" "}
            zaključno sa zadnjim sinhronizovanim datumom ({state.data?.summary?.datumZadnji || "-"}).
          </div>
        </div>
      ) : (
        <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-900 dark:text-cyan-200 flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
          <span>
            Opseg analitike: <strong>isključivo artikli Centralne Distribucije (CD)</strong>, grupisano po nadležnom LDC / VPJ skladištu.
          </span>
        </div>
      )}

      {/* 4. UNIFICIRANA DATA TABELA (Progresivni infinite scroll, hijerarhijsko stablo, text-[9.5px]) */}
      <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        <DataTable
          data={state.activeRows}
          columns={state.activeColumns}
          tableId={`prodaja_pulse_${state.activeTab}_v3`}
          isLoading={state.loading}
          showControls={false}
          isTree={isTreeTab}
          treeExpanded={state.expandedKeys}
          onToggleTreeExpand={state.toggleExpand}
          infiniteScroll={true}
          initialBatchSize={100}
          batchIncrement={50}
          pagination={false}
          density="compact"
          stickyFirstColumn={true}
          exportFilename={`Prodaja-Pulse (${state.activeTab})`}
          getRowKey={(r, idx) => r.id || r.Datum || idx}
          className="text-[9.5px] sm:text-[10px]"
        />
      </div>

      {/* 5. REPORT FOOTER */}
      <ReportFooter
        recordCount={state.activeRows.length}
        totalCount={state.rawTabData.length}
        lastUpdated={state.data?.generatedAt}
        moduleId="prodaja_pulse"
      />
    </PageContainer>
  );
}

export default DailyPulsePage;
