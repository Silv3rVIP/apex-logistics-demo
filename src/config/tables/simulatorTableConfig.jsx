import React from "react";

/**
 * Konfiguracija kolona za tabelu regionalnih troškova simulacije
 */
export const REGIONAL_COST_COLUMNS = [
  {
    id: "name",
    header: "Regija & Centar",
    accessor: "name",
    width: 170,
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-semibold text-slate-800 dark:text-slate-200">
        {value}
      </span>
    ),
  },
  {
    id: "stores",
    header: "Postojeći MPJ",
    accessor: "stores",
    width: 110,
    align: "center",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono">{value}</span>
    ),
  },
  {
    id: "addedStores",
    header: "Novi MPJ",
    accessor: "addedStores",
    width: 100,
    align: "center",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
        +{value}
      </span>
    ),
  },
  {
    id: "totalStores",
    header: "Ukupno MPJ",
    accessor: "totalStores",
    width: 110,
    align: "center",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono font-bold">{value}</span>
    ),
  },
  {
    id: "regPallets",
    header: "Projektovane Palete",
    accessor: "regPallets",
    width: 140,
    align: "right",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono">
        {new Intl.NumberFormat("bs-BA").format(value || 0)}
      </span>
    ),
  },
  {
    id: "regKm",
    header: "Projektovani km",
    accessor: "regKm",
    width: 130,
    align: "right",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono">
        {new Intl.NumberFormat("bs-BA").format(value || 0)} km
      </span>
    ),
  },
  {
    id: "regCost",
    header: "Ukupni Trošak (KM)",
    accessor: "regCost",
    width: 140,
    align: "right",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono font-bold text-slate-900 dark:text-white">
        {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(value || 0)} KM
      </span>
    ),
  },
  {
    id: "costPerStore",
    header: "Trošak / MPJ (KM)",
    accessor: (row) => Math.round((row.regCost || 0) / (row.totalStores || 1)),
    width: 140,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold">
        {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(
          Math.round((row.regCost || 0) / (row.totalStores || 1))
        )}{" "}
        KM
      </span>
    ),
  },
];
