import React from "react";
import { formatNumberEU, formatKM } from "@/lib/utils";

/**
 * Pomoćna funkcija za generisanje standardnih kolona analitičkih tabela Zapisnika
 */
export function createZapisniciSummaryColumns(nameLabel = "Naziv", nameWidth = 140) {
  return [
    {
      id: "name",
      header: nameLabel,
      accessor: "name",
      width: nameWidth,
      sortable: true,
      cellRenderer: ({ value }) => (
        <span className="font-medium text-slate-800 dark:text-slate-200 truncate block" title={value}>
          {value}
        </span>
      ),
    },
    {
      id: "stavki",
      header: "Stavki",
      accessor: "stavki",
      width: 65,
      align: "right",
      sortable: true,
      cellRenderer: ({ value }) => (
        <span className="text-slate-600 dark:text-slate-400 font-mono text-right block">
          {formatNumberEU(value, 0)}
        </span>
      ),
    },
    {
      id: "kolicina",
      header: "Količina",
      accessor: "kolicina",
      width: 75,
      align: "right",
      sortable: true,
      cellRenderer: ({ value }) => (
        <span className="text-slate-600 dark:text-slate-400 font-mono text-right block">
          {formatNumberEU(value, 0)}
        </span>
      ),
    },
    {
      id: "nv",
      header: "NV (KM)",
      accessor: "nv",
      width: 95,
      align: "right",
      sortable: true,
      cellRenderer: ({ value }) => (
        <span className="font-medium text-slate-800 dark:text-slate-200 font-mono text-right block">
          {formatKM(value)}
        </span>
      ),
    },
  ];
}

export const ZAPISNICI_AMB_COLUMNS = createZapisniciSummaryColumns("Kategorija", 120);
export const ZAPISNICI_RAZLOG_COLUMNS = createZapisniciSummaryColumns("Razlog", 140);
export const ZAPISNICI_PJ_COLUMNS = createZapisniciSummaryColumns("PJ", 130);
export const ZAPISNICI_ARTIKAL_COLUMNS = createZapisniciSummaryColumns("Artikal", 140);

/**
 * Detaljne SQL kolone iz dbo.Kontrola_Zapisnika (defaultVisible: false)
 */
export const EXTRA_ZAPISNICI_COLUMNS = [
  {
    id: "kzFpj",
    key: "KzFpj",
    accessor: "KzFpj",
    header: "VPJ",
    label: "Veleprodajno Skladište",
    width: 65,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.KzFpj || "-"}
      </span>
    ),
  },
  {
    id: "dobavljac",
    key: "Dobavljač",
    accessor: "Dobavljač",
    header: "Dobavljač",
    label: "Šifra Dobavljača",
    width: 90,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row["Dobavljač"] || row.Dobavljac || "-"}
      </span>
    ),
  },
  {
    id: "mpjDu",
    key: "MPJ-Du",
    accessor: "MPJ-Du",
    header: "MPJ-Du",
    label: "MPJ Duguje",
    width: 80,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row["MPJ-Du"] || "-"}
      </span>
    ),
  },
  {
    id: "vpjDu",
    key: "VPJ-Du",
    accessor: "VPJ-Du",
    header: "VPJ-Du",
    label: "VPJ Duguje",
    width: 80,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row["VPJ-Du"] || "-"}
      </span>
    ),
  },
  {
    id: "kalkulacija",
    key: "Kalkulacija",
    accessor: "Kalkulacija",
    header: "Kalkulacija",
    label: "Broj Kalkulacije",
    width: 85,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-semibold text-slate-800 dark:text-slate-200 block text-center">
        {row.Kalkulacija || "-"}
      </span>
    ),
  },
  {
    id: "datum",
    key: "Datum",
    accessor: "Datum",
    header: "Datum",
    label: "Datum Zapisnika",
    width: 80,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.Datum ? String(row.Datum).slice(0, 10) : "-"}
      </span>
    ),
  },
  {
    id: "napomena",
    key: "Napomena",
    accessor: "Napomena",
    header: "Napomena",
    label: "Napomena Zapisnika",
    width: 130,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] text-slate-700 dark:text-slate-300 truncate block" title={row.Napomena}>
        {row.Napomena || "-"}
      </span>
    ),
  },
  {
    id: "razlog",
    key: "Razlog",
    accessor: "Razlog",
    header: "Razlog",
    label: "Razlog Reklamacije",
    width: 120,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] text-slate-700 dark:text-slate-300 truncate block" title={row.Razlog}>
        {row.Razlog || "-"}
      </span>
    ),
  },
  {
    id: "ambRoba",
    key: "Amb/Roba",
    accessor: "Amb/Roba",
    header: "Amb/Roba",
    label: "Ambalaža / Roba",
    width: 75,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-700 dark:text-slate-300 block text-center">
        {row["Amb/Roba"] || "-"}
      </span>
    ),
  },
  {
    id: "korisnik",
    key: "Korisnik",
    accessor: "Korisnik",
    header: "Korisnik",
    label: "Korisnik Unosa",
    width: 110,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] text-slate-700 dark:text-slate-300 truncate block" title={row.Korisnik}>
        {row.Korisnik || "-"}
      </span>
    ),
  },
  {
    id: "artikal",
    key: "Artikal",
    accessor: "Artikal",
    header: "Artikal",
    label: "Šifra Artikla",
    width: 75,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center select-all">
        {row.Artikal || "-"}
      </span>
    ),
  },
  {
    id: "kolicinaDetail",
    key: "Količina",
    accessor: "Količina",
    header: "Količina",
    label: "Količina na Zapisniku",
    width: 80,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Količina"] || row.Kolicina, 0)}
      </span>
    ),
  },
  {
    id: "nvDetail",
    key: "NV",
    accessor: "NV",
    header: "NV (KM)",
    label: "Nabavna Vrijednost (KM)",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.NV)}
      </span>
    ),
  },
];

export const ZAPISNICI_FULL_COLUMNS = [
  ...ZAPISNICI_AMB_COLUMNS,
  ...EXTRA_ZAPISNICI_COLUMNS,
];

export const DEFAULT_HIDDEN_COLUMN_KEYS_ZAPISNICI = EXTRA_ZAPISNICI_COLUMNS.map(
  (c) => c.key || c.id
);

export const zapisniciTableConfig = ZAPISNICI_FULL_COLUMNS;
