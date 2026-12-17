"use client";

import React from "react";
import { PageContainer, KpiCardGrid, ReportFooter } from "@/components/shared";
import { DataTable } from "@/components/table/DataTable";
import { useShareableState } from "@/lib/use-shareable-state";
import { useFilterPresets } from "@/lib/use-filter-presets";
import { ALL_DEAD_STOCK_COLUMNS, renderAgingBadge } from "@/config/tables";
import { useDeadStockState } from "./dead-stock/useDeadStockState";
import { DeadStockToolbar } from "./dead-stock/DeadStockToolbar";
import { DeadStockDrawer } from "./dead-stock/DeadStockDrawer";

export function DeadStockPage() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();
  const state = useDeadStockState({ getParam, syncToUrl, copyShareLink });
  const { presets, savePreset, deletePreset } = useFilterPresets("dead_stock");

  const currentFilters = {
    category: state.category,
    minCapital: state.minCapital,
    warehouse: state.warehouse,
    searchQuery: state.searchQuery,
  };

  const handleApplyPreset = (preset) => {
    const f = preset?.filters || {};
    if (f.category !== undefined) state.setCategory(f.category);
    if (f.minCapital !== undefined) state.setMinCapital(f.minCapital);
    if (f.warehouse !== undefined) state.setWarehouse(f.warehouse);
    if (f.searchQuery !== undefined) state.setSearchQuery(f.searchQuery);
    syncToUrl({
      category: f.category && f.category !== "all" ? f.category : null,
      minCapital: f.minCapital || null,
      vpj: f.warehouse && f.warehouse !== "all" ? f.warehouse : null,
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
      <DeadStockToolbar
        state={state}
        columns={ALL_DEAD_STOCK_COLUMNS}
        syncToUrl={syncToUrl}
        presets={presets}
        onApplyPreset={handleApplyPreset}
        onSavePreset={savePreset}
        onDeletePreset={deletePreset}
        currentFilters={currentFilters}
      />

      {/* 3. Glavna tabela */}
      <div className="bg-[var(--surface-card)] rounded-xl border border-[var(--border-subtle)] overflow-hidden shadow-sm">
        <DataTable
          data={state.rows}
          columns={ALL_DEAD_STOCK_COLUMNS.filter((c) => !state.hiddenColumns.has(c.key || c.id))}
          getRowKey={(row, idx) => row.artikal || idx}
          compact={true}
          isLoading={state.isLoading}
          showControls={false}
          summaryRow={state.summaryRow}
          onRowClick={state.handleRowClick}
          getRowClassName={(row) => {
            if (row.agingKategorija === "Mrtve zalihe (90+ dana)") {
              return "hover:bg-rose-50/50 dark:hover:bg-rose-950/20 bg-rose-50/10 cursor-pointer";
            }
            if (row.agingKategorija === "Usporene zalihe (60-90 dana)") {
              return "hover:bg-amber-50/50 dark:hover:bg-amber-950/20 bg-amber-50/10 cursor-pointer";
            }
            return "hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer";
          }}
        />
      </div>

      {/* 4. Report Footer */}
      <ReportFooter
        recordCount={state.rows.length}
        totalCount={state.rows.length}
        moduleId="dead_stock"
      />

      {/* 5. Bočni Drawer sa detaljima artikla i preporukom likvidacije */}
      <DeadStockDrawer
        isOpen={state.isDrawerOpen}
        onOpenChange={state.setIsDrawerOpen}
        selectedItem={state.selectedItem}
        renderAgingBadge={renderAgingBadge}
      />
    </PageContainer>
  );
}
