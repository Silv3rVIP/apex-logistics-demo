"use client";

import React, { useMemo } from "react";
import { DataTable } from "@/components/table";
import { formatNumberEU } from "@/lib/utils";

export function WmsInboundTable({ items = [], loading = false }) {
  const columns = useMemo(
    () => [
      {
        id: "skladiste",
        header: "SKLADIŠTE",
        accessor: "skladiste",
        width: 130,
        sortable: true,
        multiFilter: true,
      },
      {
        id: "rampa",
        header: "ULAZNA RAMPA",
        accessor: "rampa",
        width: 140,
        sortable: true,
        multiFilter: true,
        render: (r) => (
          <span className="font-mono text-[9.5px] text-blue-600 dark:text-blue-400 font-bold block truncate">
            {r.rampa}
          </span>
        ),
      },
      {
        id: "faktura",
        header: "FAKTURA / DOKUMENT",
        accessor: "faktura",
        minWidth: 140,
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-800 dark:text-slate-200 text-[9.5px] block truncate">
            {r.faktura}
          </span>
        ),
      },
      {
        id: "skladistar",
        header: "SKLADIŠTAR (PRIJEM)",
        accessor: "skladistar",
        minWidth: 150,
        sortable: true,
        multiFilter: true,
        render: (r) => (
          <span className="font-medium text-slate-900 dark:text-slate-100 text-[9.5px] block truncate">
            {r.skladistar}
          </span>
        ),
      },
      {
        id: "artikal",
        header: "ŠIFRA",
        accessor: "artikal",
        width: 75,
        sortable: true,
        render: (r) => (
          <span className="font-mono font-bold text-slate-700 dark:text-slate-300 text-[9.5px] block">
            {r.artikal}
          </span>
        ),
      },
      {
        id: "nazivArtikla",
        header: "NAZIV ARTIKLA",
        accessor: "nazivArtikla",
        minWidth: 200,
        sortable: true,
        render: (r) => (
          <span className="font-medium text-slate-900 dark:text-slate-100 text-[9.5px] block truncate">
            {r.nazivArtikla}
          </span>
        ),
      },
      {
        id: "kolicina",
        header: "ZAPRIMLJENO (KOM)",
        accessor: "kolicina",
        width: 140,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-[9.5px] block text-right">
            {formatNumberEU(r.kolicina)}
          </span>
        ),
      },
      {
        id: "brojStavki",
        header: "STAVKI",
        accessor: "brojStavki",
        width: 85,
        align: "right",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-600 dark:text-slate-400 text-[9.5px] block text-right">
            {r.brojStavki}
          </span>
        ),
      },
      {
        id: "zadnjiPrijem",
        header: "DATUM I VRIJEME",
        accessor: "zadnjiPrijem",
        width: 135,
        align: "center",
        sortable: true,
        render: (r) => (
          <span className="font-mono text-slate-500 text-[9.5px]">
            {r.zadnjiPrijem}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <div className="bg-white dark:bg-[#0E0E12] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
      <DataTable
        data={items}
        columns={columns}
        tableId="wms_ulaz_prijem_v1"
        isLoading={loading}
        infiniteScroll={true}
        initialBatchSize={100}
        batchIncrement={50}
        pagination={false}
        density="compact"
        stickyFirstColumn={true}
        exportFilename="WMS_Prijem_Ulaz"
        getRowKey={(r, idx) => `${r.faktura}_${r.artikal}_${idx}`}
        emptyMessage="Nema podataka o prijemu robe."
        className="text-[9.5px] sm:text-[10px]"
      />
    </div>
  );
}
