import React from "react";
import { Badge } from "@/components/ui/badge";

/**
 * Konfiguracija kolona za Top SKU tabelu na Dashboardu
 */
export const SKU_TABLE_COLUMNS = [
  {
    id: "sku",
    header: "Šifra",
    accessor: "sku",
    width: 90,
    sortable: true,
  },
  {
    id: "name",
    header: "Naziv Artikla",
    accessor: "name",
    width: 280,
    sortable: true,
  },
  {
    id: "category",
    header: "Odjel / Kategorija",
    accessor: "category",
    width: 140,
    sortable: true,
  },
  {
    id: "revenueKM",
    header: "Prihod (KM)",
    accessor: "revenueKM",
    width: 140,
    align: "right",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
        {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(value || 0)} KM
      </span>
    ),
  },
  {
    id: "volumeUnits",
    header: "Količina (kom)",
    accessor: "volumeUnits",
    width: 130,
    align: "right",
    sortable: true,
    cellRenderer: ({ value }) => (
      <span className="font-mono">
        {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(value || 0)}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    accessor: "status",
    width: 110,
    align: "center",
    sortable: true,
    cellRenderer: ({ value }) => (
      <Badge variant={value === "Active" ? "success" : "secondary"}>
        {value || "Standard"}
      </Badge>
    ),
  },
];
