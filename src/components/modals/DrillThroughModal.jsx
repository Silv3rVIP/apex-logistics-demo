"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  FileSpreadsheet,
  Layers,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { DataTable } from "@/components/table";
import { formatCurrency, formatInteger } from "@/lib/table-formatters";

export function DrillThroughModal({
  isOpen = false,
  onClose,
  title = "Detaljni Drill-Through Prikaz",
  subtitle = "Analitički pregled pojedinačnih stavki i dokumenata",
  contextData = null,
  records = [],
  columns = [],
  relatedLinks = [],
}) {
  const [search, setSearch] = useState("");

  const filteredRecords = records.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return Object.values(r).some(
      (v) => typeof v === "string" && v.toLowerCase().includes(q)
    );
  });

  const exportDrillToExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      const ws = XLSX.utils.json_to_sheet(filteredRecords);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "DrillThrough");
      XLSX.writeFile(wb, `${title} (${new Date().toISOString().slice(0, 10)}).xlsx`);
    } catch (e) {
      console.error("Export error:", e);
    }
  };

  const tableColumns = React.useMemo(() => {
    return columns.map((col) => ({
      id: col.key || col.id,
      accessor: col.key || col.id,
      header: col.label || col.header,
      align: col.align || "left",
      cellRenderer: ({ value }) => {
        if (col.format === "currency" && typeof value === "number") {
          return <span className="font-mono">{formatCurrency(value)}</span>;
        }
        if (col.format === "integer" && typeof value === "number") {
          return <span className="font-mono">{formatInteger(value)}</span>;
        }
        return String(value ?? "—");
      },
    }));
  }, [columns]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose && onClose()}>
      <DialogContent className="w-[calc(100vw-16px)] sm:max-w-4xl max-h-[90vh] flex flex-col p-3.5 sm:p-6 gap-3 sm:gap-4 overflow-hidden">
        <DialogHeader className="border-b border-slate-200 dark:border-slate-800 pb-3 text-left">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold tracking-tight">{title}</DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">
                {subtitle}
              </DialogDescription>
            </div>
          </div>

          {/* Context Breadcrumbs / Badges */}
          {contextData && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              {Object.entries(contextData).map(([k, v]) => (
                <span
                  key={k}
                  className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  <span className="text-slate-400">{k}:</span> <strong className="text-cyan-600 dark:text-cyan-400">{String(v)}</strong>
                </span>
              ))}
            </div>
          )}
        </DialogHeader>

        <div className="space-y-3 flex-1 overflow-hidden flex flex-col min-h-0">
          {/* Search & Export Toolbar */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 shrink-0">
            <div className="relative flex-1 w-full sm:w-auto sm:max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <Input
                size="sm"
                placeholder="Filtriraj stavke unutar drill-througha..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs bg-white dark:bg-[#181920] w-full"
              />
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={exportDrillToExcel}
              className="h-8 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border-slate-200 dark:border-slate-800 shrink-0 w-full sm:w-auto"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 mr-1" />
              Excel ({filteredRecords.length})
            </Button>
          </div>

          {/* Data Table */}
          <div className="flex-1 min-h-[220px] max-h-[50vh] overflow-hidden flex flex-col">
            <DataTable
              columns={tableColumns}
              data={filteredRecords}
              showControls={false}
              compact={true}
              tableId="drillthrough-modal-table"
              emptyMessage="Nema zapisa koji odgovaraju odabranom filteru."
            />
          </div>

          {/* Related Drill-Through Views */}
          {relatedLinks.length > 0 && (
            <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-cyan-500" />
                Povezani izvještaji za ovaj entitet:
              </span>
              <div className="flex items-center gap-1.5">
                {relatedLinks.map((link, idx) => (
                  <Link
                    key={idx}
                    href={link.href}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:text-cyan-600 hover:border-cyan-500/40 transition-colors shadow-sm"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-slate-200 dark:border-slate-800 pt-3">
          <Button size="sm" variant="ghost" onClick={onClose}>
            Zatvori
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
