import React from "react";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, TrendingUp } from "lucide-react";

/**
 * Konfiguracija kolona za Azure Fabric VertiPaq tabele & particije
 */
export const DIAGNOSTIC_COLUMNS = [
  {
    id: "name",
    header: "Tabela (Semantički Model)",
    accessor: "name",
    width: 175,
    sortable: true,
    cellRenderer: ({ value }) => (
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-500 shrink-0" />
        <span className="font-bold text-slate-900 dark:text-white font-mono text-xs">
          {value}
        </span>
      </div>
    ),
  },
  {
    id: "type",
    header: "Tip Tabele",
    accessor: "type",
    width: 140,
    sortable: true,
    cellRenderer: ({ value }) => (
      <Badge
        className={`text-[10px] px-2 py-0.5 font-semibold ${
          value === "Incremental Fact"
            ? "bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30"
            : value === "Full Dimension"
            ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30"
            : "bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30"
        }`}
      >
        {value}
      </Badge>
    ),
  },
  {
    id: "rowCount",
    header: "Broj Redova (VertiPaq)",
    accessor: "rowCount",
    width: 165,
    align: "right",
    sortable: true,
    cellRenderer: ({ value, row }) => (
      <span className="font-bold text-slate-900 dark:text-slate-100 font-mono text-[11.5px]">
        {new Intl.NumberFormat("bs-BA").format(value || row?.estimatedRows || 0)}
      </span>
    ),
  },
  {
    id: "sharePct",
    header: "Udio u Modelu",
    accessor: "sharePct",
    width: 130,
    sortable: true,
    cellRenderer: ({ value }) => {
      const pct = Number(value) || 0;
      return (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10.5px] font-mono">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {pct < 0.01 ? "<0.01%" : `${pct.toFixed(2)}%`}
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full"
            />
          </div>
        </div>
      );
    },
  },
  {
    id: "dailyNewRows",
    header: "Novi Redovi Danas",
    accessor: "dailyNewRows",
    width: 150,
    align: "right",
    sortable: true,
    cellRenderer: ({ value }) => {
      const count = Number(value) || 0;
      if (count === 0) {
        return <span className="text-slate-400 font-mono text-[11px]">—</span>;
      }
      return (
        <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 text-[11px]">
          <TrendingUp className="w-3 h-3 shrink-0" />
          +{new Intl.NumberFormat("bs-BA").format(count)}
        </span>
      );
    },
  },
  {
    id: "maxDate",
    header: "Max Datum Podataka",
    accessor: "maxDate",
    width: 145,
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-slate-800 dark:text-slate-200 flex items-center gap-1.5 text-[11px]">
        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
        <span>{value || "—"}</span>
      </span>
    ),
  },
  {
    id: "lastUpdate",
    header: "Zadnji Update",
    accessor: "lastUpdate",
    width: 160,
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-[11px]">
        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
        <span>{value || "—"}</span>
      </span>
    ),
  },
  {
    id: "policy",
    header: "Refresh Politika",
    accessor: "policy",
    width: 220,
    cellRenderer: ({ value }) => (
      <span className="text-slate-600 dark:text-slate-400 text-[11px] truncate block" title={value}>
        {value}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    accessor: "status",
    width: 85,
    align: "center",
    sortable: true,
    cellRenderer: ({ value }) => (
      <Badge variant={value === "OK" ? "success" : "warning"} className="text-[10px] px-2 py-0.5 font-bold">
        {value || "OK"}
      </Badge>
    ),
  },
];
