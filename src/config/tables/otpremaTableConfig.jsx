import React from "react";
import { formatNumberEU, formatKM } from "@/lib/utils";

/**
 * Formatira broj u EU stilu
 */
export function formatEU(val, decimals = 0) {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return Number(val).toLocaleString("de-DE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Osnovne vidljive kolone za pregled dispečerskih tura i otpreme
 */
export const DEFAULT_OTPREMA_COLUMNS = [
  {
    id: "turaID",
    key: "turaID",
    accessor: "turaID",
    header: "Broj Ture",
    label: "Broj Ture",
    width: 85,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-bold text-blue-600 dark:text-blue-400 block select-all">
        {row.turaID || "-"}
      </span>
    ),
  },
  {
    id: "datum",
    key: "datum",
    accessor: "datum",
    header: "Datum",
    label: "Datum",
    width: 80,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.datum ? String(row.datum).slice(0, 10) : "-"}
      </span>
    ),
  },
  {
    id: "polaznoSkladisteNaziv",
    key: "polaznoSkladisteNaziv",
    accessor: "polaznoSkladisteNaziv",
    header: "Polazni LDC",
    label: "Polazni LDC",
    width: 120,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {row.polaznoSkladisteNaziv?.replace(" - LDC", "") || row.centar || "-"}
      </span>
    ),
  },
  {
    id: "voziloRegistracija",
    key: "voziloRegistracija",
    accessor: "voziloRegistracija",
    header: "Vozilo",
    label: "Vozilo",
    width: 95,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-semibold text-slate-800 dark:text-slate-200 block">
        {row.voziloRegistracija || row.vozilo || "-"}
      </span>
    ),
  },
  {
    id: "vozacImePrezime",
    key: "vozacImePrezime",
    accessor: "vozacImePrezime",
    header: "Vozač",
    label: "Vozač",
    width: 120,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {row.vozacImePrezime || row.vozac || "-"}
      </span>
    ),
  },
  {
    id: "rampaBroj",
    key: "rampaBroj",
    accessor: "rampaBroj",
    header: "Rampa",
    label: "Rampa",
    width: 75,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-700 dark:text-slate-300 block text-center">
        {row.rampaBroj || row.rampa || "-"}
      </span>
    ),
  },
  {
    id: "ukupnoPaleta",
    key: "ukupnoPaleta",
    accessor: "ukupnoPaleta",
    header: "Ukupno Paleta",
    label: "Ukupno Paleta",
    width: 80,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.ukupnoPaleta || row.palete, 0)}
      </span>
    ),
  },
  {
    id: "iskoristivostPaletaPct",
    key: "iskoristivostPaletaPct",
    accessor: "iskoristivostPaletaPct",
    header: "Popunjenost (%)",
    label: "Popunjenost (%)",
    width: 85,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-bold text-blue-600 dark:text-blue-400 block text-right">
        {formatNumberEU(row.iskoristivostPaletaPct, 1)}%
      </span>
    ),
  },
  {
    id: "statusTure",
    key: "statusTure",
    accessor: "statusTure",
    header: "Status Ture",
    label: "Status Ture",
    width: 90,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-semibold text-slate-800 dark:text-slate-200 block text-center uppercase">
        {row.statusTure || row.status || "-"}
      </span>
    ),
  },
  {
    id: "kasnjenjeMinuta",
    key: "kasnjenjeMinuta",
    accessor: "kasnjenjeMinuta",
    header: "Kašnjenje (min)",
    label: "Kašnjenje (min)",
    width: 85,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => {
      const min = Number(row.kasnjenjeMinuta) || 0;
      return (
        <span className={`font-mono text-[9.5px] block text-right font-semibold ${min > 20 ? "text-rose-600 dark:text-rose-400" : "text-slate-600 dark:text-slate-400"}`}>
          {min > 0 ? `+${min} m` : "0 m"}
        </span>
      );
    },
  },
];

/**
 * Proširene SQL kolone iz dbo.Pripremljeno_Isporuceno (podrazumijevano skrivene - defaultVisible: false)
 */
export const EXTRA_OTPREMA_COLUMNS = [
  {
    id: "predjeniKm",
    key: "Pređeni km",
    accessor: "Pređeni km",
    header: "Pređeni km",
    label: "Pređeni km",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Pređeni km"] || row.predjeniKm, 1)} km
      </span>
    ),
  },
  {
    id: "utrosenoGoriva",
    key: "Utrošeno Goriva",
    accessor: "Utrošeno Goriva",
    header: "Utrošeno Goriva",
    label: "Utrošeno Goriva (KM)",
    width: 95,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row["Utrošeno Goriva"] || row.utrosenoGoriva)}
      </span>
    ),
  },
  {
    id: "troskoviVozaca",
    key: "Troškovi Vozača",
    accessor: "Troškovi Vozača",
    header: "Troškovi Vozača",
    label: "Troškovi Vozača (KM)",
    width: 95,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row["Troškovi Vozača"] || row.troskoviVozaca)}
      </span>
    ),
  },
  {
    id: "trajanjeUtovara",
    key: "Trajanje utovara",
    accessor: "Trajanje utovara",
    header: "Trajanje utovara",
    label: "Trajanje utovara (min)",
    width: 95,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Trajanje utovara"] || row.trajanjeUtovaraMin, 0)} min
      </span>
    ),
  },
  {
    id: "trajanjeDostave",
    key: "Trajanje dostave",
    accessor: "Trajanje dostave",
    header: "Trajanje dostave",
    label: "Trajanje dostave (min)",
    width: 95,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Trajanje dostave"] || row.trajanjeDostaveMin, 0)} min
      </span>
    ),
  },
  {
    id: "euroP",
    key: "EuroP",
    accessor: "EuroP",
    header: "EuroP",
    label: "Euro Palete",
    width: 75,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.EuroP, 0)}
      </span>
    ),
  },
  {
    id: "obicnaP",
    key: "ObicnaP",
    accessor: "ObicnaP",
    header: "ObičnaP",
    label: "Obične Palete",
    width: 75,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.ObicnaP, 0)}
      </span>
    ),
  },
  {
    id: "sirokaP",
    key: "ŠirokaP",
    accessor: "ŠirokaP",
    header: "ŠirokaP",
    label: "Široke Palete",
    width: 75,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["ŠirokaP"], 0)}
      </span>
    ),
  },
  {
    id: "boxP",
    key: "BoxP",
    accessor: "BoxP",
    header: "BoxP",
    label: "Box Palete",
    width: 75,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.BoxP, 0)}
      </span>
    ),
  },
  {
    id: "viljuskarista",
    key: "Viljuškarista",
    accessor: "Viljuškarista",
    header: "Viljuškarista",
    label: "Viljuškarista",
    width: 120,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {row.Viljuškarista || "-"}
      </span>
    ),
  },
  {
    id: "dispecer",
    key: "Dispečer",
    accessor: "Dispečer",
    header: "Dispečer",
    label: "Dispečer",
    width: 120,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {row.Dispečer || "-"}
      </span>
    ),
  },
  {
    id: "xDock",
    key: "xDock",
    accessor: "xDock",
    header: "xDock",
    label: "Cross-Docking Oznaka",
    width: 80,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-700 dark:text-slate-300 block text-center">
        {row.xDock || "-"}
      </span>
    ),
  },
  {
    id: "preh1001",
    key: "Preh 1001",
    accessor: "Preh. 1001",
    header: "Prehrana 1001",
    label: "Prehrana 1001 (pal)",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Preh. 1001"] || row.preh1001, 1)}
      </span>
    ),
  },
  {
    id: "voce1004",
    key: "Voće 1004",
    accessor: "Voće 1004",
    header: "Voće 1004",
    label: "Voće i Povrće 1004 (pal)",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Voće 1004"] || row.voce1004, 1)}
      </span>
    ),
  },
  {
    id: "meso1002",
    key: "Meso 1002",
    accessor: "Meso 1002",
    header: "Meso 1002",
    label: "Meso i Prerađevine 1002 (pal)",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Meso 1002"] || row.meso1002, 1)}
      </span>
    ),
  },
  {
    id: "hemija2001",
    key: "Hemija 2001",
    accessor: "NePreh. 1003",
    header: "Hemija 2001",
    label: "Hemija i Neprehrana (pal)",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["NePreh. 1003"] || row.hemija2001, 1)}
      </span>
    ),
  },
  {
    id: "pocetnaKm",
    key: "Početna km",
    accessor: "Početna km",
    header: "Početna km",
    label: "Početna Kilometraža",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Početna km"], 0)}
      </span>
    ),
  },
  {
    id: "zavrsnaKm",
    key: "Završna km",
    accessor: "Završna km",
    header: "Završna km",
    label: "Završna Kilometraža",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Završna km"], 0)}
      </span>
    ),
  },
  {
    id: "kapacitetVozila",
    key: "Kapacitet V+P",
    accessor: "Kapacitet V+P",
    header: "Kapacitet V+P",
    label: "Ukupni Kapacitet Paleta",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row["Kapacitet V+P"] || row.kapacitetPaleta, 0)}
      </span>
    ),
  },
  {
    id: "cekanjeTransporta",
    key: "Čekanje Transporta",
    accessor: "1. Čekanje Transporta",
    header: "Čekanje Transporta",
    label: "Vrijeme Čekanja Transporta",
    width: 95,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {row["1. Čekanje Transporta"] || "-"}
      </span>
    ),
  },
];

export const ALL_OTPREMA_COLUMNS = [...DEFAULT_OTPREMA_COLUMNS, ...EXTRA_OTPREMA_COLUMNS];

export const DEFAULT_HIDDEN_COLUMN_KEYS_OTPREMA = EXTRA_OTPREMA_COLUMNS.map(
  (c) => c.key || c.id
);

export const otpremaTableConfig = ALL_OTPREMA_COLUMNS;
export const ROUTE_COLUMNS = ALL_OTPREMA_COLUMNS;
