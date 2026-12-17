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
 * Primarne vidljive kolone za skladišne zalihe
 */
export const DEFAULT_ZALIHE_COLUMNS = [
  {
    id: "artikal",
    key: "artikal",
    accessor: "artikal",
    header: "Šifra",
    label: "Šifra Artikla",
    width: 75,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block select-all">
        {row.artikal || "-"}
      </span>
    ),
  },
  {
    id: "nazivArtikla",
    key: "nazivArtikla",
    accessor: "nazivArtikla",
    header: "Naziv Artikla",
    label: "Naziv Artikla",
    width: 190,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={row.nazivArtikla}>
        {row.nazivArtikla || "-"}
      </span>
    ),
  },
  {
    id: "skladiste",
    key: "skladiste",
    accessor: "skladiste",
    header: "Skladište",
    label: "Skladište / LDC",
    width: 110,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-700 dark:text-slate-300 truncate block">
        {row.skladiste || row.vpjNaziv || "-"}
      </span>
    ),
  },
  {
    id: "wmsZona",
    key: "zona",
    accessor: "wmsZona",
    header: "Zona",
    label: "WMS Zona",
    width: 75,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-semibold text-slate-700 dark:text-slate-300 block text-center">
        {row.wmsZona || row.zona || "-"}
      </span>
    ),
  },
  {
    id: "abcKlasa",
    key: "abc",
    accessor: "abcKlasa",
    header: "ABC",
    label: "ABC Klasa",
    width: 55,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => {
      const cls = row.abcKlasa || row.abc || "-";
      return (
        <span className={`text-[9.5px] font-bold block text-center ${cls === "A" ? "text-emerald-600 dark:text-emerald-400" : cls === "B" ? "text-blue-600 dark:text-blue-400" : "text-amber-600 dark:text-amber-400"}`}>
          {cls}
        </span>
      );
    },
  },
  {
    id: "stanje",
    key: "stanje",
    accessor: "stanje",
    header: "Stanje",
    label: "Fizičko Stanje",
    width: 80,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-semibold text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.stanje, 0)}
      </span>
    ),
  },
  {
    id: "dos",
    key: "daniPokrivenosti",
    accessor: "dos",
    header: "DOS (Dani)",
    label: "Dani Pokrivenosti (DOS)",
    width: 80,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => {
      const val = row.dos !== undefined ? row.dos : row.daniPokrivenosti;
      const num = Number(val);
      const isDeficit = num < 5;
      const isExcess = num > 45;
      return (
        <span className={`font-mono text-[9.5px] font-bold block text-right ${isDeficit ? "text-rose-600 dark:text-rose-400" : isExcess ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
          {val === 999 ? "∞" : formatNumberEU(val, 1)}
        </span>
      );
    },
  },
  {
    id: "statusZalihe",
    key: "status",
    accessor: "statusZalihe",
    header: "Status",
    label: "Status Zalihe",
    width: 85,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-semibold text-slate-800 dark:text-slate-200 block text-center uppercase">
        {row.statusZalihe || row.status || "-"}
      </span>
    ),
  },
  {
    id: "nabavnaVrijednost",
    key: "vrijednost",
    accessor: "nabavnaVrijednost",
    header: "Vrijednost",
    label: "Nabavna Vrijednost (KM)",
    width: 95,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.nabavnaVrijednost || row.vrijednost)}
      </span>
    ),
  },
];

/**
 * Proširene SQL kolone iz dbo.StanjeVP i dbo.CD_Artikli_Aggregated (defaultVisible: false)
 */
export const EXTRA_ZALIHE_COLUMNS = [
  {
    id: "konto",
    key: "Konto",
    accessor: "Konto",
    header: "Konto",
    label: "Konto Zalihe",
    width: 70,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.Konto || row.konto || "-"}
      </span>
    ),
  },
  {
    id: "vpj",
    key: "VPJ",
    accessor: "VPJ",
    header: "VPJ",
    label: "Šifra Skladišta (VPJ)",
    width: 65,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.VPJ || row.vpj || "-"}
      </span>
    ),
  },
  {
    id: "cijena",
    key: "Cijena",
    accessor: "nabavnaCijena",
    header: "Cijena (KM)",
    label: "Nabavna Cijena (KM)",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatKM(row.nabavnaCijena || row.Cijena)}
      </span>
    ),
  },
  {
    id: "zadnjiIzlaz",
    key: "zadnjiIzlaz",
    accessor: "zadnjiDatumIzlaza",
    header: "Zadnji Izlaz",
    label: "Zadnji Datum Izlaza",
    width: 85,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.zadnjiDatumIzlaza || row.zadnjiIzlaz ? String(row.zadnjiDatumIzlaza || row.zadnjiIzlaz).slice(0, 10) : "-"}
      </span>
    ),
  },
  {
    id: "minimalnaZaliha",
    key: "minimalnaZaliha",
    accessor: "minimalnaZaliha",
    header: "Min. Zaliha",
    label: "Minimalna Zaliha",
    width: 80,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.minimalnaZaliha, 0)}
      </span>
    ),
  },
  {
    id: "rezervacija",
    key: "rezervacija",
    accessor: "rezervisano",
    header: "Rezervisano",
    label: "Rezervisana Količina",
    width: 80,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.rezervisano || row.rezervacija, 0)}
      </span>
    ),
  },
  {
    id: "uTranzitu",
    key: "uTranzitu",
    accessor: "uTranzitu",
    header: "U Tranzitu",
    label: "Količina u Tranzitu",
    width: 80,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.uTranzitu, 0)}
      </span>
    ),
  },
  {
    id: "rotacijaZaliha",
    key: "rotacijaZaliha",
    accessor: "koeficijentObrta",
    header: "Rotacija",
    label: "Koeficijent Obrta Zaliha",
    width: 80,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.koeficijentObrta || row.rotacijaZaliha, 2)}
      </span>
    ),
  },
  {
    id: "lokacijaRegal",
    key: "lokacijaRegal",
    accessor: "regal",
    header: "Regal",
    label: "Lokacija Regala",
    width: 75,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.regal || row.lokacijaRegal || "-"}
      </span>
    ),
  },
  {
    id: "leadTimeDana",
    key: "leadTimeDana",
    accessor: "leadTime",
    header: "Lead Time",
    label: "Vrijeme Isporuke (Dana)",
    width: 75,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-right">
        {row.leadTime || row.leadTimeDana || "-"} d
      </span>
    ),
  },
  {
    id: "sigurnosnaZaliha",
    key: "sigurnosnaZaliha",
    accessor: "sigurnosnaZaliha",
    header: "Sigurnosna Zaliha",
    label: "Sigurnosna Zaliha (SS)",
    width: 85,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.sigurnosnaZaliha || row.ss, 0)}
      </span>
    ),
  },
  {
    id: "tackaNarucivanja",
    key: "tackaNarucivanja",
    accessor: "rop",
    header: "Tačka Naruč. (ROP)",
    label: "Tačka Ponovnog Naručivanja",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.rop || row.tackaNarucivanja, 0)}
      </span>
    ),
  },
  {
    id: "dnevnaPotrosnja",
    key: "dnevnaPotrosnja",
    accessor: "dnevnaPotrosnja30d",
    header: "Dnevna Potrošnja",
    label: "Prosječni Dnevni Izlaz (30d)",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.dnevnaPotrosnja30d || row.dnevna, 1)}
      </span>
    ),
  },
  {
    id: "dobavljacNaziv",
    key: "dobavljacNaziv",
    accessor: "dobavljac",
    header: "Dobavljač",
    label: "Naziv Dobavljača",
    width: 140,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={row.dobavljac}>
        {row.dobavljac || "-"}
      </span>
    ),
  },
  {
    id: "barkod",
    key: "barkod",
    accessor: "barkod",
    header: "Barkod",
    label: "EAN Barkod",
    width: 105,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center select-all">
        {row.barkod || "-"}
      </span>
    ),
  },
];

export const ALL_ZALIHE_COLUMNS = [...DEFAULT_ZALIHE_COLUMNS, ...EXTRA_ZALIHE_COLUMNS];

export const DEFAULT_HIDDEN_COLUMN_KEYS_ZALIHE = EXTRA_ZALIHE_COLUMNS.map(
  (c) => c.key || c.id
);

export const zaliheTableConfig = ALL_ZALIHE_COLUMNS;
export const ZALIHE_COLUMNS = ALL_ZALIHE_COLUMNS;
