import React from "react";
import {
  createTextColumn,
  createNumberColumn,
  createCurrencyColumn,
  createPercentColumn,
  createZoneBadgeColumn,
} from "@/components/table/column-helpers";
import { formatShortDateEU, formatNumberEU } from "@/lib/utils";

/**
 * Hijerarhijska konfiguracija kolona za modul /prodaja-pulse (Centralna Distribucija).
 * Usklađeno sa column-helpers.jsx i CanonicalTablePage standardom.
 */

export const PRODAJA_PULSE_OOS_COLUMNS = [
  {
    id: "HijerarhijaLabel",
    key: "HijerarhijaLabel",
    accessor: "HijerarhijaLabel",
    header: "LDC / VPJ → ARTIKAL → MPJ",
    label: "LDC / VPJ → Artikal → MPJ",
    minWidth: 270,
    width: 300,
    sortable: false,
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level === 0) {
        return (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[9.5px] truncate inline-flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-mono text-[9px]">
              VPJ {row.VPJ}
            </span>
            <span className="truncate">{row.NazivVPJ}</span>
            <span className="text-[9px] font-normal text-slate-500">
              ({row.articleCount} art. • {row.mpjCount} MPJ)
            </span>
          </span>
        );
      }
      if (row.level === 1) {
        return (
          <span className="font-semibold text-slate-800 dark:text-slate-200 text-[9.5px] truncate inline-flex items-center gap-1.5">
            <span className="font-mono text-blue-700 dark:text-blue-300">{row.Artikal}</span>
            <span className="truncate">{row.NazivArtikla}</span>
            <span className="text-[9px] font-normal text-slate-500">({row.mpjCount} MPJ)</span>
          </span>
        );
      }
      return (
        <span className="text-slate-700 dark:text-slate-300 text-[9.5px] truncate inline-flex items-center gap-1.5">
          <span className="font-mono font-bold text-slate-500">[{row.PJ}]</span>
          <span className="truncate">{row.NazivObjekta}</span>
        </span>
      );
    },
  },
  createTextColumn("RegionLDC_VPJ", "LDC REGIJA", { width: 105, minWidth: 90 }),
  createTextColumn("Grad", "GRAD / MJESTO", { width: 110, minWidth: 85 }),
  createZoneBadgeColumn("WMSZona", "ZONA", { width: 70 }),
  createTextColumn("NazivGrupe", "ROBNA GRUPA", { width: 145, minWidth: 110, defaultVisible: false }),
  createTextColumn("Dobavljac", "DOBAVLJAČ", { width: 170, minWidth: 120, defaultVisible: false }),
  createNumberColumn("ProsjecnaDnevnaKolicina", "PROSJEK (KOM/DAN)", {
    width: 125,
    decimals: 1,
  }),
  createCurrencyColumn("ProcijenjeniDnevniGubitakKM", "DNEVNI GUBITAK (KM)", {
    width: 145,
    decimals: 2,
    className: "font-bold text-rose-600 dark:text-rose-400",
  }),
  {
    id: "Prodaja_Prije2Dana",
    key: "Prodaja_Prije2Dana",
    accessor: "Prodaja_Prije2Dana",
    header: "T-2 PRODAJA",
    label: "T-2 Prodaja",
    width: 90,
    align: "center",
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level < 2) {
        return <span className="text-[9.5px] font-mono text-slate-400">—</span>;
      }
      return <span className="font-bold text-rose-500 font-mono text-[9.5px]">{formatNumberEU(row.Prodaja_Prije2Dana, 0)}</span>;
    },
  },
  {
    id: "Prodaja_Jucer",
    key: "Prodaja_Jucer",
    accessor: "Prodaja_Jucer",
    header: "T-1 (ZADNJI DAN)",
    label: "T-1 Prodaja",
    width: 105,
    align: "center",
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level < 2) {
        return <span className="text-[9.5px] font-mono text-slate-400">—</span>;
      }
      return <span className="font-bold text-rose-500 font-mono text-[9.5px]">{formatNumberEU(row.Prodaja_Jucer, 0)}</span>;
    },
  },
  {
    id: "StatusOOS",
    key: "StatusOOS",
    accessor: "StatusOOS",
    header: "STATUS",
    label: "Status",
    width: 120,
    align: "center",
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level === 0) {
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
            {row.mpjCount} OOS alarma
          </span>
        );
      }
      if (row.level === 1) {
        return (
          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-500/30">
            {row.mpjCount} objekata
          </span>
        );
      }
      return (
        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
          2+ dana OOS
        </span>
      );
    },
  },
];

export const PRODAJA_PULSE_TREND_COLUMNS = [
  {
    id: "Datum",
    key: "Datum",
    accessor: "Datum",
    header: "DATUM",
    label: "Datum",
    width: 105,
    sortable: true,
    defaultVisible: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 text-[9.5px] block">
        {formatShortDateEU(row.Datum) || row.Datum}
      </span>
    ),
  },
  {
    id: "NazivDana",
    key: "NazivDana",
    accessor: "NazivDana",
    header: "DAN U SEDMICI",
    label: "Dan u sedmici",
    width: 120,
    sortable: true,
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      const isWeekend = row.DanUSedmici === 5 || row.DanUSedmici === 6;
      return (
        <span
          className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
            isWeekend
              ? "bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30"
              : "text-slate-700 dark:text-slate-300"
          }`}
        >
          {row.NazivDana}
        </span>
      );
    },
  },
  createCurrencyColumn("PrometKM", "PROMET CD (KM)", { width: 140, decimals: 0 }),
  createNumberColumn("KolicinaKom", "KOLIČINA (KOM)", { width: 125, decimals: 0 }),
  createNumberColumn("BrojAktivnihObjekata", "AKTIVNE PJ", { width: 95, decimals: 0 }),
  createNumberColumn("BrojAktivnihArtikala", "CD ARTIKALA", { width: 105, decimals: 0, defaultVisible: false }),
  createCurrencyColumn("ProsjecniPrometPoObjektuKM", "PROSJEK / PJ (KM)", { width: 135, decimals: 0 }),
  createNumberColumn("BrojTuraLDC", "TURE LDC", { width: 95, decimals: 0, defaultVisible: false }),
  createNumberColumn("OtpremljenoPaletaLDC", "LDC OTPREMA (PAL)", { width: 145, decimals: 0 }),
  createNumberColumn("OtpremljenoKgLDC", "LDC OTPREMA (KG)", { width: 135, decimals: 0 }),
];

export const PRODAJA_PULSE_FRESH_COLUMNS = [
  {
    id: "HijerarhijaLabel",
    key: "HijerarhijaLabel",
    accessor: "HijerarhijaLabel",
    header: "LDC / VPJ → ARTIKAL",
    label: "LDC / VPJ → Artikal",
    minWidth: 260,
    width: 280,
    sortable: false,
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level === 0) {
        return (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[9.5px] truncate inline-flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-mono text-[9px]">
              VPJ {row.VPJ}
            </span>
            <span className="truncate">{row.NazivVPJ}</span>
            <span className="text-[9px] font-normal text-slate-500">({row.articleCount} art.)</span>
          </span>
        );
      }
      return (
        <span className="font-medium text-slate-800 dark:text-slate-200 text-[9.5px] truncate inline-flex items-center gap-1.5">
          <span className="font-mono font-bold text-blue-700 dark:text-blue-300">{row.Artikal}</span>
          <span className="truncate">{row.NazivArtikla}</span>
        </span>
      );
    },
  },
  createTextColumn("RegionLDC_VPJ", "LDC REGIJA", { width: 105 }),
  createTextColumn("NazivZone", "ZONA", { width: 110 }),
  createTextColumn("NazivGrupe", "ROBNA GRUPA", { width: 140, defaultVisible: false }),
  createNumberColumn("DnevniRunRate7D", "RUN-RATE 7D", { width: 110, decimals: 1 }),
  createNumberColumn("KolicinaJucer", "PRODAJA ZADNJI DAN", { width: 125, decimals: 1 }),
  createNumberColumn("ZalihaLDC_Tuzla", "LDC TUZLA", { width: 100, decimals: 0 }),
  createNumberColumn("ZalihaLDC_Sarajevo", "LDC SARAJEVO", { width: 105, decimals: 0 }),
  createNumberColumn("UkupnaZalihaLDC", "UKUPNO LDC", { width: 105, decimals: 0 }),
  {
    id: "DaniPokrivenostiLDC",
    key: "DaniPokrivenostiLDC",
    accessor: "DaniPokrivenostiLDC",
    header: "POKRIVENOST",
    label: "Pokrivenost (dana)",
    width: 115,
    align: "center",
    defaultVisible: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono font-bold text-[9.5px]">
        {row.DaniPokrivenostiLDC != null ? `${formatNumberEU(row.DaniPokrivenostiLDC, 1)} d` : "—"}
      </span>
    ),
  },
  {
    id: "StatusZaliheSvjezegPrograma",
    key: "StatusZaliheSvjezegPrograma",
    accessor: "StatusZaliheSvjezegPrograma",
    header: "STATUS ZALIHE",
    label: "Status zalihe",
    minWidth: 155,
    align: "center",
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level === 0) return <span className="text-[9.5px] text-slate-400">—</span>;
      const val = row.StatusZaliheSvjezegPrograma || "";
      const isCrit = val.includes("Kritično");
      const isOpt = val.includes("Optimalno");
      return (
        <span
          className={`px-2 py-0.5 rounded text-[9px] font-bold ${
            isCrit
              ? "bg-red-500/15 text-red-800 dark:text-red-300 border border-red-500/30"
              : isOpt
              ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30"
              : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
          }`}
        >
          {val}
        </span>
      );
    },
  },
];

export const PRODAJA_PULSE_DOW_COLUMNS = [
  {
    id: "HijerarhijaLabel",
    key: "HijerarhijaLabel",
    accessor: "HijerarhijaLabel",
    header: "LDC → MPJ OBJEKAT",
    label: "LDC → MPJ Objekat",
    minWidth: 230,
    width: 250,
    sortable: false,
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level === 0) {
        return (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[9.5px] inline-flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:text-cyan-300">
              {row.LDC}
            </span>
            <span className="text-[9px] font-normal text-slate-500">({row.mpjCount} objekata)</span>
          </span>
        );
      }
      return (
        <span className="text-slate-800 dark:text-slate-200 text-[9.5px] truncate inline-flex items-center gap-1.5">
          <span className="font-mono font-bold text-slate-500">[{row.PJ}]</span>
          <span className="truncate">{row.NazivObjekta}</span>
        </span>
      );
    },
  },
  createTextColumn("Grad", "GRAD", { width: 105 }),
  createCurrencyColumn("PrometUkupno", "CD PROMET 14D", { width: 120, decimals: 0 }),
  createPercentColumn("Udio_Pon", "PON", { width: 65, isRatio: false, decimals: 1 }),
  createPercentColumn("Udio_Uto", "UTO", { width: 65, isRatio: false, decimals: 1 }),
  createPercentColumn("Udio_Sri", "SRI", { width: 65, isRatio: false, decimals: 1 }),
  createPercentColumn("Udio_Cet", "ČET", { width: 65, isRatio: false, decimals: 1 }),
  createPercentColumn("Udio_Pet", "PET", { width: 65, isRatio: false, decimals: 1 }),
  createPercentColumn("Udio_Sub", "SUB", { width: 65, isRatio: false, decimals: 1 }),
  createPercentColumn("Udio_Vikend", "VIKEND %", { width: 85, isRatio: false, decimals: 1 }),
  createNumberColumn("SedmicnaFrekvencija", "FREKV./SED", { width: 85, decimals: 0 }),
  createTextColumn("UskladjenostDostave", "USKLAĐENOST", { width: 165 }),
];

export const PRODAJA_PULSE_LIFT_COLUMNS = [
  {
    id: "HijerarhijaLabel",
    key: "HijerarhijaLabel",
    accessor: "HijerarhijaLabel",
    header: "LDC / VPJ → ARTIKAL",
    label: "LDC / VPJ → Artikal",
    minWidth: 260,
    width: 280,
    sortable: false,
    defaultVisible: true,
    cellRenderer: ({ row }) => {
      if (row.level === 0) {
        return (
          <span className="font-bold text-slate-900 dark:text-slate-100 text-[9.5px] truncate inline-flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 font-mono text-[9px]">
              VPJ {row.VPJ}
            </span>
            <span className="truncate">{row.NazivVPJ}</span>
            <span className="text-[9px] font-normal text-slate-500">({row.articleCount} art.)</span>
          </span>
        );
      }
      return (
        <span className="font-medium text-slate-800 dark:text-slate-200 text-[9.5px] truncate inline-flex items-center gap-1.5">
          <span className="font-mono font-bold text-blue-700 dark:text-blue-300">{row.Artikal}</span>
          <span className="truncate">{row.NazivArtikla}</span>
        </span>
      );
    },
  },
  createTextColumn("RegionLDC_VPJ", "LDC REGIJA", { width: 105 }),
  createTextColumn("NazivGrupe", "ROBNA GRUPA", { width: 145, defaultVisible: false }),
  createCurrencyColumn("UkupanPromet", "UKUPAN PROMET", { width: 125, decimals: 0 }),
  createCurrencyColumn("ProsjecniPrometRadniDan", "RADNI DAN", { width: 115, decimals: 0 }),
  createCurrencyColumn("ProsjecniPrometVikendDan", "VIKEND DAN", { width: 115, decimals: 0 }),
  {
    id: "WeekendLiftMultiplier",
    key: "WeekendLiftMultiplier",
    accessor: "WeekendLiftMultiplier",
    header: "VIKEND LIFT",
    label: "Vikend multiplikator",
    width: 105,
    align: "center",
    defaultVisible: true,
    cellRenderer: ({ row }) => (
      <span className="font-mono font-bold text-purple-700 dark:text-purple-300 text-[9.5px]">
        {row.WeekendLiftMultiplier != null ? `${formatNumberEU(row.WeekendLiftMultiplier, 2)}x` : "—"}
      </span>
    ),
  },
  createPercentColumn("UdioPrometaVikendomPct", "UDIO VIKENDA", { width: 105, isRatio: false, decimals: 1 }),
  createTextColumn("KlasifikacijaVikendSkoka", "KLASIFIKACIJA SKOKA", { width: 170 }),
];

export const PRODAJA_PULSE_COLUMN_MAP = {
  oos: PRODAJA_PULSE_OOS_COLUMNS,
  pulse: PRODAJA_PULSE_TREND_COLUMNS,
  fresh: PRODAJA_PULSE_FRESH_COLUMNS,
  dow: PRODAJA_PULSE_DOW_COLUMNS,
  lift: PRODAJA_PULSE_LIFT_COLUMNS,
};
