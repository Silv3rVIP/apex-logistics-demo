"use client";

import React from "react";
import { PageContainer, KpiCardGrid, ReportFooter } from "@/components/shared";
import { DataTable } from "@/components/table/DataTable";
import { useShareableState } from "@/lib/use-shareable-state";
import { useFilterPresets } from "@/lib/use-filter-presets";
import { ALL_COST_TO_SERVE_COLUMNS, renderCostBadge } from "@/config/tables";
import { useCostToServeState } from "./cost-to-serve/useCostToServeState";
import { CostToServeToolbar } from "./cost-to-serve/CostToServeToolbar";
import { CostToServeDrawer } from "./cost-to-serve/CostToServeDrawer";

export function CostToServePage() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const state = useCostToServeState({ getParam, syncToUrl, copyShareLink });
  const { presets, savePreset, deletePreset } = useFilterPresets("cost_to_serve");

  const currentFilters = {
    dateFrom: state.dateFrom,
    dateTo: state.dateTo,
    regija: state.regija,
    riskFilter: state.riskFilter,
    searchQuery: state.searchQuery,
  };

  const handleApplyPreset = (preset) => {
    const f = preset?.filters || {};
    if (f.dateFrom !== undefined) state.setDateFrom(f.dateFrom);
    if (f.dateTo !== undefined) state.setDateTo(f.dateTo);
    if (f.regija !== undefined) state.setRegija(f.regija);
    if (f.riskFilter !== undefined) state.setRiskFilter(f.riskFilter);
    if (f.searchQuery !== undefined) state.setSearchQuery(f.searchQuery);
    syncToUrl({
      od: f.dateFrom || null,
      do: f.dateTo || null,
      regija: f.regija && f.regija !== "all" ? f.regija : null,
      risk: f.riskFilter && f.riskFilter !== "all" ? f.riskFilter : null,
      q: f.searchQuery || null,
    });
  };

  return (
    <PageContainer
      isFullscreen={state.isFullscreen}
      onExitFullscreen={() => state.setIsFullscreen(false)}
      scrollable={true}
      className="space-y-3 pb-8"
    >
      {/* 1. KPI Kartice */}
      <KpiCardGrid items={state.kpiItems} columns={5} isLoading={state.isLoading} />

      {/* 2. Komandna traka alata */}
      <CostToServeToolbar
        state={state}
        columns={ALL_COST_TO_SERVE_COLUMNS}
        syncToUrl={syncToUrl}
        presets={presets}
        onApplyPreset={handleApplyPreset}
        onSavePreset={savePreset}
        onDeletePreset={deletePreset}
        currentFilters={currentFilters}
      />

      {/* 3. Glavna tabela podataka */}
      <div className="bg-[var(--surface-card)] rounded-xl border border-[var(--border-subtle)] overflow-hidden shadow-sm">
        <DataTable
          data={state.displayedRows}
          columns={ALL_COST_TO_SERVE_COLUMNS.filter((c) => !state.hiddenColumns.has(c.key || c.id))}
          getRowKey={(row, idx) => row.sifraPJ || idx}
          compact={true}
          isLoading={state.isLoading}
          showControls={false}
          summaryRow={state.summaryRow}
          onRowClick={state.handleRowClick}
          getRowClassName={(row) => {
            const pct = Number(row.costToServePct ?? 0);
            if (pct > 0.5) {
              return "hover:bg-rose-50/50 dark:hover:bg-rose-950/20 bg-rose-50/10 cursor-pointer";
            }
            if (pct >= 0.35) {
              return "hover:bg-amber-50/50 dark:hover:bg-amber-950/20 bg-amber-50/10 cursor-pointer";
            }
            return "hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer";
          }}
        />
      </div>

      {/* 4. Report Footer */}
      <ReportFooter
        recordCount={state.displayedRows.length}
        totalCount={state.displayedRows.length}
        moduleId="cost_to_serve"
      />

      {/* 5. Bočni Drawer sa detaljima profitabilnosti odabrane trgovine */}
      <CostToServeDrawer
        isOpen={state.isDrawerOpen}
        onOpenChange={state.setIsDrawerOpen}
        selectedStore={state.selectedStore}
        renderCostBadge={renderCostBadge}
      />
    </PageContainer>
  );
}
