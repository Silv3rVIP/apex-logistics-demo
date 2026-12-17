"use client";

import React from "react";
import { TableActions } from "@/components/shared";
import { DateInputEU } from "@/components/ui/date-input-eu";
import { Button } from "@/components/ui/button";

const REGION_FILTERS = [
  { id: "all", label: "Sve regije" },
  { id: "LDC Tuzla", label: "Tuzla" },
  { id: "LDC Sarajevo", label: "Sarajevo" },
  { id: "Krajina", label: "Krajina" },
  { id: "Mostar", label: "Mostar" },
];

const RISK_FILTERS = [
  { id: "all", label: "Svi nivoi" },
  { id: "critical", label: "Kritične (>0,5%)", color: "text-rose-600" },
  { id: "warning", label: "Upozorenje (0,35–0,5%)", color: "text-amber-600" },
  { id: "optimal", label: "Optimalne (<0,35%)", color: "text-emerald-600" },
];

export function CostToServeToolbar({
  state,
  columns,
  syncToUrl,
  presets,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  currentFilters,
}) {
  return (
    <TableActions
      search={true}
      searchQuery={state.searchQuery}
      onSearchChange={state.setSearchQuery}
      searchPlaceholder="Pretraži šifru, naziv, grad, regiju..."
      hasActiveFilters={state.hasActiveFilters}
      onResetFilters={state.handleResetFilters}
      columnPicker={true}
      columns={columns}
      hiddenColumnKeys={state.hiddenColumns}
      onToggleColumn={state.toggleColumn}
      onResetColumns={() => state.setHiddenColumns(new Set())}
      presetsEnabled={true}
      presets={presets}
      onApplyPreset={onApplyPreset}
      onSavePreset={onSavePreset}
      onDeletePreset={onDeletePreset}
      currentFilters={currentFilters}
      excel={true}
      onExportExcel={state.handleExportExcel}
      isExportingExcel={state.isExportingExcel}
      share={true}
      onShare={state.handleShare}
      copied={state.isCopied}
      refresh={true}
      onRefresh={state.fetchData}
      isRefreshing={state.isLoading}
      fullscreen={true}
      isFullscreen={state.isFullscreen}
      onToggleFullscreen={state.toggleFullscreen}
    >
      <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto whitespace-nowrap py-0.5">
        {/* A. Datumski raspon Od - Do (uvijek prvi prema standardu) */}
        <div className="flex items-center gap-1 shrink-0 flex-nowrap">
          <DateInputEU
            label="Od:"
            value={state.dateFrom}
            onChange={(val) => {
              const clean = val || "";
              state.setDateFrom(clean);
              syncToUrl({ od: clean || null });
            }}
          />
          <DateInputEU
            label="Do:"
            value={state.dateTo}
            onChange={(val) => {
              const clean = val || "";
              state.setDateTo(clean);
              syncToUrl({ do: clean || null });
            }}
          />
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 shrink-0" />

        {/* B. Brzi filteri za LDC Regije */}
        <div className="flex items-center gap-1 shrink-0">
          {REGION_FILTERS.map((reg) => (
            <Button
              key={reg.id}
              variant={state.regija === reg.id ? "default" : "outline"}
              size="sm"
              onClick={() => {
                state.setRegija(reg.id);
                syncToUrl({ regija: reg.id === "all" ? null : reg.id });
              }}
              className={`h-7 px-2 text-[10px] font-medium rounded-lg transition-all ${
                state.regija === reg.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {reg.label}
            </Button>
          ))}
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1 shrink-0" />

        {/* C. Filter rizičnosti troška */}
        <div className="flex items-center gap-1 shrink-0">
          {RISK_FILTERS.map((rf) => (
            <Button
              key={rf.id}
              variant={state.riskFilter === rf.id ? "default" : "outline"}
              size="sm"
              onClick={() => {
                state.setRiskFilter(rf.id);
                syncToUrl({ risk: rf.id === "all" ? null : rf.id });
              }}
              className={`h-7 px-2 text-[10px] font-medium rounded-lg transition-all ${
                state.riskFilter === rf.id
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : `${rf.color || "text-slate-600 dark:text-slate-300"} hover:bg-slate-100 dark:hover:bg-slate-800`
              }`}
            >
              {rf.label}
            </Button>
          ))}
        </div>
      </div>
    </TableActions>
  );
}
