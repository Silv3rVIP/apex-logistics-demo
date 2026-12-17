import React from "react";
import { formatNumberEU, formatKM } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

/**
 * Renderuje značku statusa zastarijevanja zaliha
 */
export function renderAgingBadge(category) {
  if (!category) {
    return <span className="text-slate-400 font-mono text-[9.5px]">-</span>;
  }
  const cat = String(category).trim();

  if (cat.includes("90+") || cat.toLowerCase().includes("mrtv")) {
    return (
      <Badge
        variant="destructive"
        className="px-1.5 py-0.5 text-[9px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30 whitespace-nowrap"
      >
        Mrtve (90+ dana)
      </Badge>
    );
  }
  if (cat.includes("60-90") || cat.toLowerCase().includes("uspor") || cat.toLowerCase().includes("sporohod")) {
    return (
      <Badge
        variant="outline"
        className="px-1.5 py-0.5 text-[9px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 whitespace-nowrap"
      >
        Usporene (60-90d)
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="px-1.5 py-0.5 text-[9px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 whitespace-nowrap"
    >
      Aktivne zalihe
    </Badge>
  );
}

/**
 * Primarne podrazumijevano vidljive kolone za Dead Stock LDC
 */
export const DEFAULT_DEAD_STOCK_COLUMNS = [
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
        {row.artikal || row.Artikal || "-"}
      </span>
    ),
  },
  {
    id: "naziv",
    key: "naziv",
    accessor: "naziv",
    header: "Naziv Artikla",
    label: "Naziv Artikla",
    width: 210,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span
        className="text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 truncate block"
        title={row.naziv || row.Naziv}
      >
        {row.naziv || row.Naziv || "-"}
      </span>
    ),
  },
  {
    id: "klasifikacija",
    key: "klasifikacija",
    accessor: "klasifikacija",
    header: "Klasifikacija",
    label: "Robna Grupa / Klasifikacija",
    width: 120,
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] sm:text-[10px] text-slate-700 dark:text-slate-300 truncate block">
        {row.klasifikacija || row.Klasifikacija || "Ostalo"}
      </span>
    ),
  },
  {
    id: "agingKategorija",
    key: "agingKategorija",
    accessor: "agingKategorija",
    header: "Aging Kategorija",
    label: "Aging Status Zalihe",
    width: 145,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => {
      const cat = row.agingKategorija || row.AgingKategorija;
      return <div className="text-center">{renderAgingBadge(cat)}</div>;
    },
  },
  {
    id: "trenutnoStanje",
    key: "trenutnoStanje",
    accessor: "trenutnoStanje",
    header: "Stanje (kom)",
    label: "Fizička Zaliha LDC",
    width: 95,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.trenutnoStanje ?? row.TrenutnoStanje, 0)}
      </span>
    ),
  },
  {
    id: "nabavnaVrijednostKM",
    key: "nabavnaVrijednostKM",
    accessor: "nabavnaVrijednostKM",
    header: "Blokirani Kapital KM",
    label: "Zarobljeni Kapital (Nabavna Vrijednost KM)",
    width: 130,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold text-rose-700 dark:text-rose-400 block text-right">
        {formatKM(row.nabavnaVrijednostKM ?? row.NabavnaVrijednostKM, 2)}
      </span>
    ),
  },
  {
    id: "danaBezIzlaza",
    key: "danaBezIzlaza",
    accessor: "danaBezIzlaza",
    header: "Dana Bez Izlaza",
    label: "Broj Dana Bez Otpreme prema MPJ",
    width: 105,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => {
      const val = row.danaBezIzlaza ?? row.DanaBezIzlaza;
      if (val === null || val === undefined || Number(val) >= 9999) {
        return (
          <span className="font-mono text-[9px] text-rose-600 dark:text-rose-400 font-bold block text-right">
            Bez izlaza
          </span>
        );
      }
      return (
        <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
          {formatNumberEU(val, 0)}
        </span>
      );
    },
  },
  {
    id: "zadnjiDatumIzlaza",
    key: "zadnjiDatumIzlaza",
    accessor: "zadnjiDatumIzlaza",
    header: "Zadnji Izlaz",
    label: "Datum Posljednje Prenosnice PL",
    width: 95,
    align: "center",
    sortable: true,
    cellRenderer: ({ row }) => {
      const dt = row.zadnjiDatumIzlaza || row.ZadnjiDatumIzlaza;
      return (
        <span className="font-mono text-[9.5px] text-slate-600 dark:text-slate-400 block text-center">
          {dt ? String(dt).slice(0, 10) : "-"}
        </span>
      );
    },
  },
  {
    id: "paletnaMjestaProcijenjeno",
    key: "paletnaMjestaProcijenjeno",
    accessor: "paletnaMjestaProcijenjeno",
    header: "Paletna Mjesta",
    label: "Zauzeta Paletna Mjesta u Regalu",
    width: 95,
    align: "right",
    sortable: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.paletnaMjestaProcijenjeno ?? row.PaletnaMjestaProcijenjeno, 1)}
      </span>
    ),
  },
];

/**
 * Dodatne SQL kolone registrovane kao defaultVisible: false
 */
export const EXTRA_DEAD_STOCK_COLUMNS = [
  {
    id: "vpj",
    key: "vpj",
    accessor: "vpj",
    header: "Skladište VPJ",
    label: "Šifra Skladišta VPJ",
    width: 90,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-700 dark:text-slate-300 block text-center">
        {row.vpj ?? row.VPJ ?? "-"}
      </span>
    ),
  },
  {
    id: "regionLDC",
    key: "regionLDC",
    accessor: "regionLDC",
    header: "LDC Regija",
    label: "Centralni Distributivni Centar",
    width: 110,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="text-[9.5px] sm:text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate block">
        {row.regionLDC || row.RegionLDC || "-"}
      </span>
    ),
  },
  {
    id: "sifraDobavljaca",
    key: "sifraDobavljaca",
    accessor: "sifraDobavljaca",
    header: "Šifra Dob.",
    label: "Šifra Dobavljača",
    width: 85,
    align: "center",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] text-slate-600 dark:text-slate-400 block text-center">
        {row.sifraDobavljaca ?? row.SifraDobavljaca ?? "-"}
      </span>
    ),
  },
  {
    id: "principal",
    key: "principal",
    accessor: "principal",
    header: "Principal",
    label: "Naziv Dobavljača / Principala",
    width: 140,
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span
        className="text-[9.5px] sm:text-[10px] text-slate-700 dark:text-slate-300 truncate block"
        title={row.principal || row.Principal}
      >
        {row.principal || row.Principal || "-"}
      </span>
    ),
  },
  {
    id: "izlazZadnjih30Dana",
    key: "izlazZadnjih30Dana",
    accessor: "izlazZadnjih30Dana",
    header: "Izlaz (30d)",
    label: "Realizacija u Zadnjih 30 Dana (kom)",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.izlazZadnjih30Dana ?? row.IzlazZadnjih30Dana, 0)}
      </span>
    ),
  },
  {
    id: "izlazZadnjih60Dana",
    key: "izlazZadnjih60Dana",
    accessor: "izlazZadnjih60Dana",
    header: "Izlaz (60d)",
    label: "Realizacija u Zadnjih 60 Dana (kom)",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.izlazZadnjih60Dana ?? row.IzlazZadnjih60Dana, 0)}
      </span>
    ),
  },
  {
    id: "izlazZadnjih90Dana",
    key: "izlazZadnjih90Dana",
    accessor: "izlazZadnjih90Dana",
    header: "Izlaz (90d)",
    label: "Realizacija u Zadnjih 90 Dana (kom)",
    width: 90,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {formatNumberEU(row.izlazZadnjih90Dana ?? row.IzlazZadnjih90Dana, 0)}
      </span>
    ),
  },
  {
    id: "daniPokrivenostiZalihama",
    key: "daniPokrivenostiZalihama",
    accessor: "daniPokrivenostiZalihama",
    header: "Pokrivenost (DOS)",
    label: "Dani Pokrivenosti Zalihama (DOS)",
    width: 105,
    align: "right",
    sortable: true,
    defaultVisible: false,
    cellRenderer: ({ row }) => {
      const dos = row.daniPokrivenostiZalihama ?? row.DaniPokrivenostiZalihama;
      if (dos === null || dos === undefined || Number(dos) >= 9999) {
        return (
          <span className="font-mono text-[9px] text-slate-400 block text-right">
            ∞ dana
          </span>
        );
      }
      return (
        <span className="font-mono text-[9.5px] sm:text-[10px] font-medium text-slate-800 dark:text-slate-200 block text-right">
          {formatNumberEU(dos, 1)}
        </span>
      );
    },
  },
];

export const ALL_DEAD_STOCK_COLUMNS = [
  ...DEFAULT_DEAD_STOCK_COLUMNS,
  ...EXTRA_DEAD_STOCK_COLUMNS,
];

export const DEFAULT_HIDDEN_COLUMN_KEYS_DEAD_STOCK = EXTRA_DEAD_STOCK_COLUMNS.map(
  (c) => c.key || c.id
);

export const deadStockTableConfig = ALL_DEAD_STOCK_COLUMNS;
export const DEAD_STOCK_COLUMNS = ALL_DEAD_STOCK_COLUMNS;
