import React from "react";
import { formatNumberEU, formatKM } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/**
 * Pomoćna funkcija za kategorizaciju i badge status prema Cost-to-Serve postotku
 * Realni FMCG pragovi: >0.50% RED_ALERT (Kritično visoko), >0.35% YELLOW_WARNING (Upozorenje), ostalo GREEN_OPTIMAL
 */
export function getCostBadge(pct) {
  if (pct === null || pct === undefined || isNaN(pct)) return "GREEN_OPTIMAL";
  const num = Number(pct);
  if (num > 0.50) return "RED_ALERT";
  if (num > 0.35) return "YELLOW_WARNING";
  return "GREEN_OPTIMAL";
}

/**
 * Renderuje značku rizika troška
 */
export function renderCostBadge(pct) {
  if (pct === null || pct === undefined || isNaN(pct)) {
    return <span className="text-slate-400 font-mono text-[9.5px]">-</span>;
  }
  const badgeType = getCostBadge(pct);
  const formattedPct = `${Number(pct).toFixed(2)}%`;

  if (badgeType === "RED_ALERT") {
    return (
      <Badge
        variant="destructive"
        className="px-1.5 py-0.5 text-[9px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 whitespace-nowrap"
      >
        {formattedPct}
      </Badge>
    );
  }
  if (badgeType === "YELLOW_WARNING") {
    return (
      <Badge
        variant="outline"
        className="px-1.5 py-0.5 text-[9px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 whitespace-nowrap"
      >
        {formattedPct}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="px-1.5 py-0.5 text-[9px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 whitespace-nowrap"
    >
      {formattedPct}
    </Badge>
  );
}

/**
 * Primarne podrazumijevano vidljive kolone za Store Cost-to-Serve
 */
export const DEFAULT_COST_TO_SERVE_COLUMNS = [
  {
    id: "sifraPJ",
    key: "sifraPJ",
    accessor: "sifraPJ",
    header: "Šifra",
    label: "Šifra PJ",
    width: 70,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block select-all">
        {row.sifraPJ || row.SifraPJ || "-"}
      </span>
    ),
  },
  {
    id: "nazivPJ",
    key: "nazivPJ",
    accessor: "nazivPJ",
    header: "Naziv Objekta",
    label: "Naziv Trgovine",
    width: 180,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span
        className="text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 truncate block"
        title={row.nazivPJ || row.NazivPJ}
      >
        {row.nazivPJ || row.NazivPJ || "-"}
      </span>
    ),
  },
  {
    id: "regija",
    key: "regija",
    accessor: "regija",
    header: "Regija LDC",
    label: "Opskrbni LDC",
    width: 110,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] sm:text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate block">
        {row.regija || row.Regija || "-"}
      </span>
    ),
  },
  {
    id: "grad",
    key: "grad",
    accessor: "grad",
    header: "Grad",
    label: "Grad",
    width: 100,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] sm:text-[10px] text-slate-600 dark:text-slate-400 truncate block">
        {row.grad || row.Grad || "-"}
      </span>
    ),
  },
  {
    id: "brojTura",
    key: "brojTura",
    accessor: "brojTura",
    header: "Broj Tura",
    label: "Broj Tura",
    width: 80,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.brojTura ?? row.BrojTura, 0)}
      </span>
    ),
  },
  {
    id: "ukupnoPaleta",
    key: "ukupnoPaleta",
    accessor: "ukupnoPaleta",
    header: "Palete",
    label: "Isporučeno Paleta",
    width: 85,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.ukupnoPaleta ?? row.UkupnoPaleta, 1)}
      </span>
    ),
  },
  {
    id: "predjeniKm",
    key: "predjeniKm",
    accessor: "predjeniKm",
    header: "Pređeni km",
    label: "Alocirani Kilometri",
    width: 90,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.predjeniKm ?? row.PredjeniKm, 0)}
      </span>
    ),
  },
  {
    id: "ukupniTrosakDostaveKM",
    key: "ukupniTrosakDostaveKM",
    accessor: "ukupniTrosakDostaveKM",
    header: "Trošak Dostave KM",
    label: "Ukupni Logistički Trošak KM",
    width: 125,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold text-slate-900 dark:text-slate-100 block text-right">
        {formatKM(row.ukupniTrosakDostaveKM ?? row.UkupniTrosakDostaveKM, 0)}
      </span>
    ),
  },
  {
    id: "prihodMPJKM",
    key: "prihodMPJKM",
    accessor: "prihodMPJKM",
    header: "Prihod MPJ KM",
    label: "Prihod Prodaje MPJ KM",
    width: 125,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.prihodMPJKM ?? row.PrihodMPJKM, 0)}
      </span>
    ),
  },
  {
    id: "costToServePct",
    key: "costToServePct",
    accessor: "costToServePct",
    header: "Cost-to-Serve %",
    label: "Cost-to-Serve % Prihoda",
    width: 120,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => {
      const val = row.costToServePct ?? row.CostToServePct;
      return <div className="text-right">{renderCostBadge(val)}</div>;
    },
  },
  {
    id: "trosakPoPaletiKM",
    key: "trosakPoPaletiKM",
    accessor: "trosakPoPaletiKM",
    header: "KM / Paleti",
    label: "Trošak po Paleti KM",
    width: 95,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.trosakPoPaletiKM ?? row.TrosakPoPaletiKM, 2)}
      </span>
    ),
  },
];

/**
 * Dodatne SQL kolone registrovane kao defaultVisible: false
 */
export const EXTRA_COST_TO_SERVE_COLUMNS = [
  {
    id: "trosakGorivaKM",
    key: "trosakGorivaKM",
    accessor: "trosakGorivaKM",
    header: "Trošak Goriva KM",
    label: "Alocirani Trošak Goriva KM",
    width: 110,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.trosakGorivaKM ?? row.TrosakGorivaKM, 0)}
      </span>
    ),
  },
  {
    id: "trosakVozacaKM",
    key: "trosakVozacaKM",
    accessor: "trosakVozacaKM",
    header: "Trošak Vozača KM",
    label: "Alocirani Trošak Vozača KM",
    width: 110,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.trosakVozacaKM ?? row.TrosakVozacaKM, 0)}
      </span>
    ),
  },
  {
    id: "trosakPoKmKM",
    key: "trosakPoKmKM",
    accessor: "trosakPoKmKM",
    header: "KM / km",
    label: "Logistički Trošak po km KM",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.trosakPoKmKM ?? row.TrosakPoKmKM, 2)}
      </span>
    ),
  },
  {
    id: "prodanaKolicina",
    key: "prodanaKolicina",
    accessor: "prodanaKolicina",
    header: "Prodana Količina",
    label: "Prodana Količina MPJ (kom)",
    width: 110,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.prodanaKolicina ?? row.ProdanaKolicina, 0)}
      </span>
    ),
  },
  {
    id: "trosakPoProdatojJediniciKM",
    key: "trosakPoProdatojJediniciKM",
    accessor: "trosakPoProdatojJediniciKM",
    header: "Trošak / Jedinici KM",
    label: "Logistički Trošak po Prodatoj Jedinici KM",
    width: 130,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.trosakPoProdatojJediniciKM ?? row.TrosakPoProdatojJediniciKM, 3)}
      </span>
    ),
  },
  {
    id: "kvadraturaM2",
    key: "kvadraturaM2",
    accessor: "kvadraturaM2",
    header: "Kvadratura m²",
    label: "Površina Objekta m²",
    width: 95,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-700 dark:text-slate-300 block text-right">
        {formatNumberEU(row.kvadraturaM2 ?? row.KvadraturaM2, 0)}
      </span>
    ),
  },
  {
    id: "brojKasa",
    key: "brojKasa",
    accessor: "brojKasa",
    header: "Broj Kasa",
    label: "Broj Kasa u Objektu",
    width: 80,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-700 dark:text-slate-300 block text-right">
        {formatNumberEU(row.brojKasa ?? row.BrojKasa, 0)}
      </span>
    ),
  },
  {
    id: "latitude",
    key: "latitude",
    accessor: "latitude",
    header: "Latitude",
    label: "Geografska Širina",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400 block text-right">
        {row.latitude ?? row.Latitude ?? "-"}
      </span>
    ),
  },
  {
    id: "longitude",
    key: "longitude",
    accessor: "longitude",
    header: "Longitude",
    label: "Geografska Dužina",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400 block text-right">
        {row.longitude ?? row.Longitude ?? "-"}
      </span>
    ),
  },
];

export const ALL_COST_TO_SERVE_COLUMNS = [
  ...DEFAULT_COST_TO_SERVE_COLUMNS,
  ...EXTRA_COST_TO_SERVE_COLUMNS,
];

export const DEFAULT_HIDDEN_COLUMN_KEYS_COST_TO_SERVE = EXTRA_COST_TO_SERVE_COLUMNS.map(
  (c) => c.key || c.id
);

export const costToServeTableConfig = ALL_COST_TO_SERVE_COLUMNS;
export const COST_TO_SERVE_COLUMNS = ALL_COST_TO_SERVE_COLUMNS;
