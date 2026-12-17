"use client";

import React, { useMemo } from "react";
import { DataTable } from "@/components/table";
import { formatNumberEU } from "@/lib/utils";

export function WmsPerformanceTable({ items = [], loading = false }) {
  const columns = useMemo(
    () => [
      {
        id: "rang",
        header: "RANG",
        accessor: "rang",
        width: 60,
        align: "center",
        sortable: true,
        render: (r) => (
          <span className="font-mono font-bold text-slate-500 text-[9.5px]">
            #{r.rang}
          </span>
        ),
      },
      {
        id: "komisionar",
        header: "KOMISIONAR",
        accessor: "komisionar",
        minWidth: 160,
        sortable: true,
        render: (r) => (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[9.5px] block truncate">
            {r.komisionar}
          </span>
        ),
      },
      {
        id: "skladiste",
        header: "SKLADIŠTE",
        accessor: "skladiste",
        width: 130,
        sortable: true,
        multiFilter: true,
        render: (r) => (
          <span className="text-[9.5px] text-slate-600 dark:text-slate-400 block truncate">
            {r.skladiste}
          </span>
        ),
      },
      {
        id: "smjena",
        header: "SMJENA",
        accessor: "smjena",
        width: 90,
        align: "center",
        sortable: true,
        multiFilter: true,
        render: (r) => (
          <span className="px-2 py-0.5 rounded text-[9.5px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {r.smjena}
          </span>
        ),
      },
      {
        id: "paketi",
        header: "PAKETI",
        accessor: "paketi",
        width: 105,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-[9.5px] block text-right">
            {formatNumberEU(r.paketi)}
          </span>
        ),
      },
      {
        id: "palete",
        header: "PALETE",
        accessor: "palete",
        width: 95,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-600 dark:text-slate-400 text-[9.5px] block text-right">
            {formatNumberEU(r.palete, 1)}
          </span>
        ),
      },
      {
        id: "tone",
        header: "TEŽINA (t)",
        accessor: "tone",
        width: 100,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400 text-[9.5px] block text-right">
            {formatNumberEU(r.tone, 1)} t
          </span>
        ),
      },
      {
        id: "stavki",
        header: "STAVKI",
        accessor: "stavki",
        width: 90,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-600 dark:text-slate-400 text-[9.5px] block text-right">
            {formatNumberEU(r.stavki)}
          </span>
        ),
      },
      {
        id: "naloga",
        header: "NALOGA",
        accessor: "naloga",
        width: 85,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-500 text-[9.5px] block text-right">
            {formatNumberEU(r.naloga)}
          </span>
        ),
      },
      {
        id: "satiRada",
        header: "SATI RADA",
        accessor: "satiRada",
        width: 95,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-600 dark:text-slate-400 text-[9.5px] block text-right">
            {formatNumberEU(r.satiRada, 1)} h
          </span>
        ),
      },
      {
        id: "paketaPoSatu",
        header: "NORMA (PAK/h)",
        accessor: "paketaPoSatu",
        width: 120,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 text-[9.5px] block text-right">
            {r.paketaPoSatu > 0 ? `${formatNumberEU(r.paketaPoSatu, 1)}/h` : "-"}
          </span>
        ),
      },
      {
        id: "sekundiPoStavci",
        header: "SEC/STAVKA",
        accessor: "sekundiPoStavci",
        width: 105,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-600 dark:text-slate-400 text-[9.5px] block text-right">
            {r.sekundiPoStavci > 0 ? `${formatNumberEU(r.sekundiPoStavci, 1)} s` : "-"}
          </span>
        ),
      },
      {
        id: "kompleksnost",
        header: "ERGONOMSKI INDEKS",
        accessor: "kompleksnost",
        width: 140,
        align: "center",
        sortable: true,
        render: (r) => {
          const val = r.kompleksnost || 1.0;
          const isHeavy = val >= 1.4;
          return (
            <span
              className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                isHeavy
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                  : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30"
              }`}
            >
              {val.toFixed(2)} bod
            </span>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="bg-white dark:bg-[#0E0E12] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
      <DataTable
        data={items}
        columns={columns}
        tableId="wms_komisionari_norme_v1"
        isLoading={loading}
        infiniteScroll={true}
        initialBatchSize={100}
        batchIncrement={50}
        pagination={false}
        density="compact"
        stickyFirstColumn={true}
        exportFilename="WMS_Norme_Komisionara"
        getRowKey={(r) => `${r.skladiste}_${r.komisionar}`}
        emptyMessage="Nema podataka o komisionarima."
        className="text-[9.5px] sm:text-[10px]"
      />
    </div>
  );
}
