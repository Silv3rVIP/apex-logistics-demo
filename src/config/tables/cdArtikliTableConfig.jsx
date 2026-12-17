import React from "react";
import { Badge } from "@/components/ui/badge";
import { formatNumberEU, formatPercentEU } from "@/lib/utils";
import { getWmsZone } from "@/config/wmsZones";
import { LogisticsColumnSummaryStat } from "@/components/pages/cd-artikli/LogisticsColumnSummaryStat";

/**
 * Formatira broj u EU stilu sa željenim brojem decimalnih mjesta (zarez kao decimalni separator, tačka kao separator hiljada)
 */
export function formatEU(val, decimals = 0) {
  if (val === null || val === undefined || isNaN(val)) return "-";
  return Number(val).toLocaleString("de-DE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Renderuje TRUE/FALSE značku (usklađeno sa CDIS stilom znački)
 */
export function renderBooleanFlag(val) {
  const isTrue = Boolean(val);
  return (
    <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
      {isTrue ? "TRUE" : "FALSE"}
    </span>
  );
}

/**
 * Super-Header grupe (Dvonivojska zaglavlja - Tier 1, identično kao na /cdis)
 * Redoslijed grupa u polju mora STRIKTNO odgovarati fizičkom redoslijedu grupa kolona u CD_ARTIKLI_COLUMNS!
 */
export const CD_ARTIKLI_HEADER_GROUPS = [
  {
    id: "ident",
    label: "Identifikacija & Kategorizacija",
    colSpan: 9,
    className: "bg-cyan-500/10 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
  {
    id: "logistics",
    label: "Logistika & Pakovanje",
    colSpan: 7,
    className: "bg-amber-500/10 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
  {
    id: "sales",
    label: "Prodaja / CD Izlaz (365d)",
    colSpan: 4,
    className: "bg-blue-500/10 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
  {
    id: "format",
    label: "Format Isporuke prema MPJ (PL)",
    colSpan: 9,
    className: "bg-indigo-500/10 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
  {
    id: "prices",
    label: "Cijene & Marže",
    colSpan: 5,
    className: "bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
  {
    id: "hierarchy",
    label: "Klasifikacija (Odjeli & Grupe)",
    colSpan: 12,
    className: "bg-purple-500/10 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
  {
    id: "status",
    label: "Principal, Statusi & Mjeseci",
    colSpan: 5,
    className: "bg-slate-500/10 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 text-[8.5px] sm:text-[9px] font-bold tracking-tight uppercase whitespace-nowrap",
  },
];

/**
 * Sve kolone CD-Artikli matrice.
 * KRITIČNA INVARIJANTA: Sve kolone koje pripadaju istoj grupi moraju biti KONTIGUIRANE
 * (jedna iza druge) kako se super-zaglavlja (dynamicHeaderGroups) ne bi razmotala i pomjerila!
 */
export const CD_ARTIKLI_COLUMNS = [
  // ===========================================================================
  // 1. IDENTIFIKATORI & KATEGORIZACIJA (group: "ident")
  // ===========================================================================
  {
    id: "ArtikalSifra",
    key: "ArtikalSifra",
    accessor: "ArtikalSifra",
    header: "ARTIKAL (šifra)",
    label: "ARTIKAL (šifra)",
    shortLabel: "ARTIKAL (ŠIFRA)",
    group: "ident",
    width: 72,
    minWidth: 60,
    align: "left",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block select-all" title={r.ArtikalSifra}>
        {r.ArtikalSifra || "-"}
      </span>
    ),
    summaryRenderer: () => (
      <span className="font-sans font-extrabold text-[9px] sm:text-[9.5px] uppercase tracking-wider text-cyan-800 dark:text-cyan-300 block select-none">
        UKUPNO:
      </span>
    ),
  },
  {
    id: "ArtikalNaziv",
    key: "ArtikalNaziv",
    accessor: "ArtikalNaziv",
    header: "ARTIKAL (šifra - naziv)",
    label: "ARTIKAL (šifra - naziv)",
    shortLabel: "ARTIKAL (NAZIV)",
    group: "ident",
    width: 190,
    minWidth: 135,
    align: "left",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.ArtikalNaziv}>
        {r.ArtikalNaziv || "-"}
      </span>
    ),
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-semibold text-slate-700 dark:text-slate-300 block select-none">
        {summaryRow?.ArtikalNaziv || ""}
      </span>
    ),
  },
  {
    id: "AbcXyz",
    key: "abcXyz",
    accessor: "abcXyz",
    header: "PARETO (ABC-XYZ klasa)",
    label: "PARETO (ABC-XYZ klasa)",
    shortLabel: "ABC-XYZ",
    tooltip: "Pareto klasifikacija:\n• ABC: Finansijsko učešće u prometu (A=80%, B=15%, C=5%)\n• XYZ: Manipulativni volumen transportnih paketa (X=70%, Y=20%, Z=10%)",
    group: "ident",
    width: 60,
    minWidth: 48,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "ABC-XYZ Klasa",
    render: (r) => {
      const cls = r.abcXyz || "CZ";
      const isA = cls.startsWith("A");
      const isB = cls.startsWith("B");
      const badgeClass = isA
        ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30"
        : isB
        ? "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-500/30"
        : "bg-slate-500/15 text-slate-800 dark:text-slate-300 border-slate-500/30";
      return (
        <span
          className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[8.5px] font-mono font-bold tracking-tight border shadow-sm ${badgeClass}`}
          title={`Pareto klasa ${cls}:\n• Finansijska vrijednost: ${cls[0]}\n• Manipulativni volumen: ${cls[1]}`}
        >
          {cls}
        </span>
      );
    },
  },
  {
    id: "DobavljacSifra",
    key: "DobavljacSifra",
    accessor: "DobavljacSifra",
    header: "DOBAVLJAČ (šifra)",
    label: "DOBAVLJAČ (šifra)",
    shortLabel: "DOBAVLJAČ (ŠIFRA)",
    group: "ident",
    width: 76,
    minWidth: 64,
    align: "left",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block select-all" title={r.DobavljacSifra}>
        {r.DobavljacSifra || "-"}
      </span>
    ),
  },
  {
    id: "DobavljacNaziv",
    key: "DobavljacNaziv",
    accessor: "DobavljacNaziv",
    header: "DOBAVLJAČ (šifra - naziv)",
    label: "DOBAVLJAČ (šifra - naziv)",
    shortLabel: "DOBAVLJAČ (NAZIV)",
    group: "ident",
    width: 160,
    minWidth: 120,
    align: "left",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Dobavljači",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.DobavljacNaziv}>
        {r.DobavljacNaziv || "-"}
      </span>
    ),
  },
  {
    id: "PodkategorijaSifra",
    key: "PodkategorijaSifra",
    accessor: "PodkategorijaSifra",
    header: "PODKATEGORIJA (šifra)",
    label: "PODKATEGORIJA (šifra)",
    shortLabel: "PODKAT. (ŠIFRA)",
    group: "ident",
    width: 72,
    minWidth: 60,
    align: "left",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block select-all" title={r.PodkategorijaSifra}>
        {r.PodkategorijaSifra || "-"}
      </span>
    ),
  },
  {
    id: "PodkategorijaNaziv",
    key: "PodkategorijaNaziv",
    accessor: "PodkategorijaNaziv",
    header: "PODKATEGORIJA (naziv)",
    label: "PODKATEGORIJA (naziv)",
    shortLabel: "PODKATEGORIJA",
    group: "ident",
    width: 120,
    minWidth: 90,
    align: "left",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Podkategorije",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.PodkategorijaNaziv}>
        {r.PodkategorijaNaziv || "-"}
      </span>
    ),
  },
  {
    id: "WMSZona",
    key: "WMSZona",
    accessor: "WMSZona",
    header: "WMS ZONA",
    label: "WMS ZONA",
    shortLabel: "WMS ZONA",
    group: "ident",
    width: 58,
    minWidth: 46,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "WMS Zone",
    render: (r) => {
      const zoneMeta = getWmsZone(r.WMSZona);
      return (
        <span
          className="inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[9px] sm:text-[9.5px] font-bold tracking-tight border shadow-sm"
          style={{
            backgroundColor: zoneMeta.color,
            color: "#0f172a",
            borderColor: zoneMeta.borderColor || zoneMeta.color,
          }}
          title={`WMS Zona ${r.WMSZona || "-"}: ${zoneMeta.opis || zoneMeta.fullName}`}
        >
          {r.WMSZona || "-"}
        </span>
      );
    },
  },
  {
    id: "RezimTransporta",
    key: "RezimTransporta",
    accessor: "RezimTransporta",
    header: "REŽIM TRANSPORTA",
    label: "REŽIM TRANSPORTA",
    shortLabel: "REŽIM TR.",
    group: "ident",
    width: 66,
    minWidth: 52,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Režimi Transporta",
    render: (r) => {
      const rez = r.RezimTransporta || "Ambijent";
      const colorClass =
        rez === "Plus"
          ? "text-blue-600 dark:text-blue-400 font-semibold"
          : rez === "Minus"
          ? "text-purple-600 dark:text-purple-400 font-semibold"
          : "text-amber-700 dark:text-amber-400 font-medium";
      return (
        <span className={`text-[9px] sm:text-[9.5px] truncate block ${colorClass}`} title={`Režim transporta: ${rez}`}>
          {rez}
        </span>
      );
    },
  },
  // Opcionalne proširene kolone identifikacije (defaultVisible: false)
  {
    id: "AbcClass",
    key: "AbcClass",
    accessor: "AbcClass",
    header: "ABC KLASA",
    label: "ABC Klasa Prometa",
    shortLabel: "ABC",
    group: "ident",
    align: "center",
    width: 55,
    minWidth: 45,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "ABC Klasa",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-center font-mono">
        {r.AbcClass || r.abcClass || (r.abcXyz ? r.abcXyz[0] : "-")}
      </span>
    ),
  },
  {
    id: "XyzClass",
    key: "XyzClass",
    accessor: "XyzClass",
    header: "XYZ KLASA",
    label: "XYZ Klasa Manipulacije",
    shortLabel: "XYZ",
    group: "ident",
    align: "center",
    width: 55,
    minWidth: 45,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "XYZ Klasa",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-center font-mono">
        {r.XyzClass || r.xyzClass || (r.abcXyz ? r.abcXyz[1] : "-")}
      </span>
    ),
  },
  {
    id: "BarCode",
    key: "BarCode",
    accessor: "BarCode",
    header: "BARKOD (EAN)",
    label: "Barkod Artikla (EAN)",
    shortLabel: "BARKOD",
    group: "ident",
    align: "center",
    width: 110,
    minWidth: 85,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-center select-all" title={r.BarCode || "-"}>
        {r.BarCode || "-"}
      </span>
    ),
  },
  {
    id: "ArJmj",
    key: "ArJmj",
    accessor: "ArJmj",
    header: "JMJ (jedinica mjere)",
    label: "Jedinica Mjere (JMJ)",
    shortLabel: "JMJ",
    group: "ident",
    align: "center",
    width: 55,
    minWidth: 45,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Jedinica Mjere",
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-semibold text-slate-700 dark:text-slate-300 block text-center">
        {r.ArJmj || "-"}
      </span>
    ),
  },
  {
    id: "TipArtikla",
    key: "TipArtikla",
    accessor: "TipArtikla",
    header: "TIP ARTIKLA",
    label: "Tip Artikla",
    shortLabel: "TIP ARTIKLA",
    group: "ident",
    align: "left",
    width: 110,
    minWidth: 85,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Tip Artikla",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.TipArtikla || "-"}>
        {r.TipArtikla || "-"}
      </span>
    ),
  },
  {
    id: "Sastav",
    key: "Sastav",
    accessor: "Sastav",
    header: "SASTAV (deklaracija)",
    label: "Sastav Artikla",
    shortLabel: "SASTAV",
    group: "ident",
    align: "left",
    width: 180,
    minWidth: 120,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Sastav || "-"}>
        {r.Sastav || "-"}
      </span>
    ),
  },
  {
    id: "Proizvodjac",
    key: "Proizvodjac",
    accessor: "Proizvodjac",
    header: "PROIZVOĐAČ",
    label: "Proizvođač",
    shortLabel: "PROIZVOĐAČ",
    group: "ident",
    align: "left",
    width: 170,
    minWidth: 120,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Proizvođači",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Proizvodjac || "-"}>
        {r.Proizvodjac || "-"}
      </span>
    ),
  },
  {
    id: "Porijeklo",
    key: "Porijeklo",
    accessor: "Porijeklo",
    header: "PORIJEKLO (zemlja)",
    label: "Zemlja Porijekla",
    shortLabel: "PORIJEKLO",
    group: "ident",
    align: "left",
    width: 100,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Zemlje Porijekla",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Porijeklo || "-"}>
        {r.Porijeklo || "-"}
      </span>
    ),
  },
  {
    id: "SifraNazivArtikla",
    key: "SifraNazivArtikla",
    accessor: "SifraNazivArtikla",
    header: "ŠIFRA - NAZIV ARTIKLA",
    label: "Šifra - Naziv Artikla (puni)",
    shortLabel: "ŠIFRA - NAZIV",
    group: "ident",
    align: "left",
    width: 200,
    minWidth: 150,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const val = r.SifraNazivArtikla || (r.ArtikalSifra && r.ArtikalNaziv ? `${r.ArtikalSifra} - ${r.ArtikalNaziv}` : "-");
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={val}>
          {val}
        </span>
      );
    },
  },

  // ===========================================================================
  // 2. LOGISTIKA & PAKOVANJE (group: "logistics")
  // ===========================================================================
  {
    id: "KolTP",
    key: "KolTP",
    accessor: "KolTP",
    header: "KOL_TP (broj komada u transportnom paketu)",
    label: "KOL_TP (broj komada u transportnom paketu)",
    shortLabel: "KOL_TP",
    group: "logistics",
    width: 54,
    minWidth: 44,
    align: "right",
    sortable: true,
    render: (r) => {
      const isMissing = !r.KolTP || r.KolTP <= 0;
      if (isMissing) {
        return (
          <span
            className="inline-flex items-center justify-end gap-1 text-[9px] font-bold text-amber-700 dark:text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded border border-amber-500/30"
            title="Potrebna kontrola matičnih podataka: nedostaje broj komada u paketu (KOL_TP)"
          >
            0 ⚠️
          </span>
        );
      }
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
          {formatEU(r.KolTP, 0)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => (
      <LogisticsColumnSummaryStat
        stats={value}
        columnKey="KolTP"
        title="KOL_TP (Broj komada u paketu)"
        unit="kom"
        decimals={1}
        icon="package"
      />
    ),
  },
  {
    id: "TezinaTP",
    key: "TezinaTP",
    accessor: "TezinaTP",
    header: "Težina TP (kg) (težina transportnog paketa u kg)",
    label: "Težina TP (kg) (težina transportnog paketa u kg)",
    shortLabel: "TEŽINA TP (KG)",
    group: "logistics",
    width: 64,
    minWidth: 50,
    align: "right",
    sortable: true,
    render: (r) => {
      const isMissing = !r.TezinaTP || r.TezinaTP <= 0;
      if (isMissing) {
        return (
          <span
            className="inline-flex items-center justify-end gap-1 text-[9px] font-bold text-amber-700 dark:text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded border border-amber-500/30"
            title="Potrebna kontrola matičnih podataka: nedostaje težina transportnog paketa (kg)"
          >
            0.0 ⚠️
          </span>
        );
      }
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
          {formatEU(r.TezinaTP, 1)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => (
      <LogisticsColumnSummaryStat
        stats={value}
        columnKey="TezinaTP"
        title="Težina TP (Masa paketa)"
        unit="kg"
        decimals={1}
        icon="scale"
      />
    ),
  },
  {
    id: "TpNaPal",
    key: "TpNaPal",
    accessor: "TpNaPal",
    header: "TP NA PAL (broj transportnih paketa na paleti)",
    label: "TP NA PAL (broj transportnih paketa na paleti)",
    shortLabel: "TP NA PAL",
    group: "logistics",
    width: 58,
    minWidth: 46,
    align: "right",
    sortable: true,
    render: (r) => {
      const isMissing = !r.TpNaPal || r.TpNaPal <= 0;
      if (isMissing) {
        return (
          <span
            className="inline-flex items-center justify-end gap-1 text-[9px] font-bold text-amber-700 dark:text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded border border-amber-500/30"
            title="Potrebna kontrola matičnih podataka: nedostaje broj paketa na paleti (TP na PAL)"
          >
            0 ⚠️
          </span>
        );
      }
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
          {formatEU(r.TpNaPal, 0)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => (
      <LogisticsColumnSummaryStat
        stats={value}
        columnKey="TpNaPal"
        title="TP na PAL (Paketa na paleti)"
        unit="pak"
        decimals={1}
        icon="layers"
      />
    ),
  },
  {
    id: "TezinaPal",
    key: "TezinaPal",
    accessor: "TezinaPal",
    header: "TEŽINA PAL (kg) (težina pune palete u kg)",
    label: "TEŽINA PAL (kg) (težina pune palete u kg)",
    shortLabel: "TEŽINA PAL (KG)",
    group: "logistics",
    width: 64,
    minWidth: 50,
    align: "right",
    sortable: true,
    render: (r) => {
      const isMissing = !r.TezinaPal || r.TezinaPal <= 0;
      if (isMissing) {
        return (
          <span
            className="inline-flex items-center justify-end gap-1 text-[9px] font-bold text-amber-700 dark:text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded border border-amber-500/30"
            title="Potrebna kontrola matičnih podataka: nedostaje težina palete (kg)"
          >
            0.0 ⚠️
          </span>
        );
      }
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
          {formatEU(r.TezinaPal, 1)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => (
      <LogisticsColumnSummaryStat
        stats={value}
        columnKey="TezinaPal"
        title="Težina PAL (Masa pune palete)"
        unit="kg"
        decimals={1}
        icon="pallet"
      />
    ),
  },
  {
    id: "StatusLogistike",
    key: "StatusLogistike",
    accessor: (r) => {
      const consistency = r.logisticsConsistency;
      const isMissing = consistency ? consistency.isMissingData : r.hasLogisticsAnomaly;
      if (isMissing) return "Nepotpuni podaci";
      if (consistency?.isWeightMismatch) return "Neslaganje mase";
      if (consistency?.isRatioAnomaly) return "Sumnjiv unos";
      return "Uredno";
    },
    header: "STATUS PODATAKA (kontrola matičnih podataka)",
    label: "STATUS PODATAKA (kontrola matičnih podataka)",
    shortLabel: "STATUS PODATAKA",
    tooltip: "Kontrola kvaliteta matičnih logističkih podataka:\n• Uredno: Svi matični podaci (KOL_TP, Težina TP, TP na PAL, Težina PAL) su uredno evidentirani i logički konzistentni\n• Nepotpuno: Nedostaje barem jedan matični logistički podatak\n• Neslaganje mase: Zbir paketa ne odgovara prijavljenoj masi palete\n• Sumnjiv unos: Nelogičan omjer paketa i palete",
    group: "logistics",
    width: 105,
    minWidth: 88,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Status Podataka",
    render: (r) => {
      const consistency = r.logisticsConsistency;
      const isMissing = consistency ? consistency.isMissingData : r.hasLogisticsAnomaly;
      const hasAnomaly = isMissing || Boolean(consistency?.isWeightMismatch || consistency?.isRatioAnomaly);

      if (hasAnomaly) {
        let label = "⚠️ Nepotpuno";
        if (isMissing) {
          label = "⚠️ Nepotpuno";
        } else if (consistency?.isWeightMismatch) {
          label = "⚠️ Neslaganje mase";
        } else if (consistency?.isRatioAnomaly) {
          label = "⚠️ Sumnjiv unos";
        } else {
          label = "⚠️ Kontrola podataka";
        }

        const issuesText =
          consistency?.masterDataIssues?.join("\n• ") ||
          consistency?.issues?.filter((i) => !i.startsWith("Pretežak") && !i.startsWith("Preteška"))?.join("\n• ") ||
          "Nedostaju obavezni matični logistički parametri";

        return (
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 truncate"
            title={`Kontrola matičnih podataka:\n• ${issuesText}`}
          >
            {label}
          </span>
        );
      }
      return (
        <span
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 truncate"
          title="Matični logistički podaci su uredni i potpuni"
        >
          ✓ Uredno
        </span>
      );
    },
    summaryRenderer: ({ value }) => (
      <span className="text-[8.5px] sm:text-[9px] font-bold text-amber-700 dark:text-amber-400 block text-center truncate">
        {value}
      </span>
    ),
  },
  {
    id: "CargoProfile",
    key: "cargoProfile",
    accessor: (r) => r.cargoProfile?.label || "Optimalan profil",
    header: "TERETNI PROFIL (volumetrijska efikasnost & težinska upozorenja)",
    label: "TERETNI PROFIL (volumetrijska efikasnost)",
    shortLabel: "TERETNI PROFIL",
    tooltip: "Volumetrijska efikasnost i težinska upozorenja tereta:\n• Pretežak TP (> 35 kg): Ergonomski limit ručne manipulacije\n• Teška paleta (> 1.200 kg): Sigurnosni limit nosivosti standardnog regala\n• Voluminozni (< 280 kg/pal): Vožnja zraka, šleper prazan po masi\n• Teški (> 700 kg/pal): Gusti teret, dostiže 24t limit nosivosti\n• Optimalan (280 - 700 kg/pal): Uravnoteženo slaganje",
    group: "logistics",
    width: 88,
    minWidth: 72,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Teretni Profil",
    render: (r) => {
      const p = r.cargoProfile;
      if (!p || p.code === "NO_DATA") return <span className="text-[9px] text-slate-400 block text-center">-</span>;
      return (
        <span
          className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[8.5px] font-bold tracking-tight border truncate shadow-sm ${p.badgeClass}`}
          title={p.description}
        >
          {p.shortLabel || p.label}
        </span>
      );
    },
  },
  {
    id: "PalletSlotting",
    key: "palletCapacity",
    accessor: (r) => r.palletCapacity?.rackLevel || "Nivo 1-2",
    header: "WMS SLOTTING (preporučeni regalni nivo 0-5)",
    label: "WMS SLOTTING (regalni nivo)",
    shortLabel: "WMS NIVO",
    tooltip: "Preporučeni visinski nivo regala za komisioniranje i zalihu:\n• Nivo 0 (Tunel): Brzi podni picking bez penjanja viljuškara\n• Nivo 1-2: Standardni regalni picking\n• Nivo 3-5: Tampon / rezervna zaliha i spori obrt",
    group: "logistics",
    width: 86,
    minWidth: 72,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "WMS Regalni Nivo",
    render: (r) => {
      const cap = r.palletCapacity;
      if (!cap) return <span className="text-[9px] text-slate-400 block text-center">-</span>;
      return (
        <span
          className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[8.5px] font-bold tracking-tight border truncate shadow-sm ${cap.badgeClass}`}
          title={`${cap.rackLevel}: ${cap.description}\nPotrebno lokacija: ${cap.totalSpots} (${cap.pickingSpots} picking + ${cap.bufferSpots} tampon)`}
        >
          {cap.rackLevelCode === "L0" ? "Nivo 0 (Tunel)" : cap.rackLevelCode === "L3_5" ? "Nivo 3-5 (Tampon)" : "Nivo 1-2 (Regal)"}
        </span>
      );
    },
  },
  // Opcionalne proširene logističke kolone (defaultVisible: false)
  {
    id: "MasaNeto",
    key: "MasaNeto",
    accessor: "MasaNeto",
    header: "NETO MASA (kg)",
    label: "Neto Masa Komada (kg)",
    shortLabel: "NETO MASA",
    group: "logistics",
    align: "right",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.MasaNeto != null && r.MasaNeto > 0 ? formatEU(r.MasaNeto, 3) : "-"}
      </span>
    ),
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-right">
        {summaryRow?.MasaNeto != null ? formatEU(summaryRow.MasaNeto, 3) : ""}
      </span>
    ),
  },
  {
    id: "MasaBrutoArtikla",
    key: "MasaBrutoArtikla",
    accessor: "MasaBrutoArtikla",
    header: "BRUTO MASA (kg)",
    label: "Bruto Masa Komada (kg)",
    shortLabel: "BRUTO KOM",
    group: "logistics",
    align: "right",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.MasaBrutoArtikla != null && r.MasaBrutoArtikla > 0 ? formatEU(r.MasaBrutoArtikla, 3) : "-"}
      </span>
    ),
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-right">
        {summaryRow?.MasaBrutoArtikla != null ? formatEU(summaryRow.MasaBrutoArtikla, 3) : ""}
      </span>
    ),
  },
  {
    id: "TransPakVisina",
    key: "TransPakVisina",
    accessor: "TransPakVisina",
    header: "VISINA TP (cm)",
    label: "Visina Transportnog Paketa (cm)",
    shortLabel: "VISINA TP",
    group: "logistics",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.TransPakVisina != null && r.TransPakVisina > 0 ? formatEU(r.TransPakVisina, 1) : "-"}
      </span>
    ),
  },
  {
    id: "PalPakTransPakSloj",
    key: "PalPakTransPakSloj",
    accessor: "PalPakTransPakSloj",
    header: "PAKETA U SLOJU",
    label: "Broj Paketa u Sloju Palete",
    shortLabel: "PAK/SLOJ",
    group: "logistics",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.PalPakTransPakSloj != null && r.PalPakTransPakSloj > 0 ? formatEU(r.PalPakTransPakSloj, 0) : "-"}
      </span>
    ),
  },
  {
    id: "PalPakBrojSlojeva",
    key: "PalPakBrojSlojeva",
    accessor: "PalPakBrojSlojeva",
    header: "BROJ SLOJEVA PALETE",
    label: "Broj Slojeva na Paleti",
    shortLabel: "SLOJEVA",
    group: "logistics",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.PalPakBrojSlojeva != null && r.PalPakBrojSlojeva > 0 ? formatEU(r.PalPakBrojSlojeva, 0) : "-"}
      </span>
    ),
  },
  {
    id: "PalPakVisina",
    key: "PalPakVisina",
    accessor: "PalPakVisina",
    header: "VISINA PALETE (cm)",
    label: "Visina Pune Palete (cm)",
    shortLabel: "VISINA PAL",
    group: "logistics",
    align: "right",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.PalPakVisina != null && r.PalPakVisina > 0 ? formatEU(r.PalPakVisina, 1) : "-"}
      </span>
    ),
  },
  {
    id: "PragZaokruzenja",
    key: "PragZaokruzenja",
    accessor: "PragZaokruzenja",
    header: "PRAG ZAOKRUŽENJA (%)",
    label: "Prag Zaokruženja (%)",
    shortLabel: "PRAG ZAOKR.",
    tooltip: "Prag zaokruženja transportnog paketa/palete (ArAuPodstupanje) preuzet iz baze",
    group: "logistics",
    align: "right",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.PragZaokruzenja != null && r.PragZaokruzenja > 0 ? `${formatEU(r.PragZaokruzenja, 0)}%` : "-"}
      </span>
    ),
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-right">
        {summaryRow?.PragZaokruzenja != null ? `${formatEU(summaryRow.PragZaokruzenja, 0)}%` : ""}
      </span>
    ),
  },
  {
    id: "PalQty",
    key: "PalQty",
    accessor: "PalQty",
    header: "NORMATIV PALETE (kom)",
    label: "Normativ Palete (kom)",
    shortLabel: "PAL QTY",
    group: "logistics",
    align: "right",
    width: 90,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const val = r.PalQty ?? ((r.TpNaPal > 0 && r.KolTP > 0) ? (r.TpNaPal * r.KolTP) : null);
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
          {formatEU(val, 0)}
        </span>
      );
    },
  },
  {
    id: "HasLogisticsAnomaly",
    key: "HasLogisticsAnomaly",
    accessor: "HasLogisticsAnomaly",
    header: "LOGISTIČKA ANOMALIJA",
    label: "Logistička Anomalija",
    shortLabel: "ANOMALIJA",
    group: "logistics",
    align: "center",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.HasLogisticsAnomaly ?? r.hasLogisticsAnomaly),
  },
  {
    id: "HasMissingData",
    key: "HasMissingData",
    accessor: "HasMissingData",
    header: "NEDOSTAJUĆI PODACI",
    label: "Nedostajući Podaci",
    shortLabel: "NEDOST. PODACI",
    group: "logistics",
    align: "center",
    width: 85,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.HasMissingData ?? r.logisticsConsistency?.isMissingData ?? (r.KolTP <= 0 || r.TezinaTP <= 0 || r.TpNaPal <= 0 || r.TezinaPal <= 0)),
  },
  {
    id: "IsHeavyPackage",
    key: "IsHeavyPackage",
    accessor: "IsHeavyPackage",
    header: "TEŽAK PAKET (>15kg)",
    label: "Težak Paket (>15kg)",
    shortLabel: "TEŽAK PAKET",
    group: "logistics",
    align: "center",
    width: 85,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.IsHeavyPackage ?? r.cargoProfile?.isHeavyPackage ?? (r.TezinaTP > 15)),
  },
  {
    id: "IsOverweightPallet",
    key: "IsOverweightPallet",
    accessor: "IsOverweightPallet",
    header: "PRETEŠKA PALETA (>1000kg)",
    label: "Preteška Paleta (>1000kg)",
    shortLabel: "PRETEŠKA PAL.",
    group: "logistics",
    align: "center",
    width: 95,
    minWidth: 75,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.IsOverweightPallet ?? r.cargoProfile?.isOverweightPallet ?? (r.TezinaPal > 1000)),
  },
  {
    id: "IsWeightMismatch",
    key: "IsWeightMismatch",
    accessor: "IsWeightMismatch",
    header: "NESLAGANJE TEŽINE",
    label: "Neslaganje Težine",
    shortLabel: "NESLAG. TEŽINE",
    group: "logistics",
    align: "center",
    width: 85,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.IsWeightMismatch ?? r.logisticsConsistency?.isWeightMismatch),
  },
  {
    id: "IsRatioAnomaly",
    key: "IsRatioAnomaly",
    accessor: "IsRatioAnomaly",
    header: "ANOMALIJA OMJERA",
    label: "Anomalija Omjera",
    shortLabel: "OMJER ANOM.",
    group: "logistics",
    align: "center",
    width: 85,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.IsRatioAnomaly ?? r.logisticsConsistency?.isRatioAnomaly),
  },
  {
    id: "MissingFieldsText",
    key: "MissingFieldsText",
    accessor: "MissingFieldsText",
    header: "NEDOSTAJUĆA POLJA",
    label: "Nedostajuća Polja",
    shortLabel: "NEDOST. POLJA",
    group: "logistics",
    align: "left",
    width: 120,
    minWidth: 90,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const text = r.MissingFieldsText || r.logisticsConsistency?.masterDataIssues?.join(", ") || "-";
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={text}>
          {text}
        </span>
      );
    },
  },

  // ===========================================================================
  // 3. PRODAJA / CD IZLAZ (365d) (group: "sales")
  // ===========================================================================
  {
    id: "PrKol",
    key: "PrKol",
    accessor: "PrKol",
    header: "PrKol (prodana količina)",
    label: "PrKol (prodana količina)",
    shortLabel: "PrKol",
    group: "sales",
    width: 66,
    minWidth: 52,
    align: "right",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {formatEU(Math.round(r.PrKol || 0), 0)}
      </span>
    ),
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {formatEU(Math.round(Number(value) || 0), 0)}
        </span>
      );
    },
  },
  {
    id: "PrNbI",
    key: "PrNbI",
    accessor: "PrNbI",
    header: "PrNbI (prodana količina * ArNbC)",
    label: "PrNbI (prodana količina * ArNbC)",
    shortLabel: "PrNbI (KM)",
    group: "sales",
    width: 76,
    minWidth: 60,
    align: "right",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {formatEU(Math.round(r.PrNbI || 0), 0)}
      </span>
    ),
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {formatEU(Math.round(Number(value) || 0), 0)}
        </span>
      );
    },
  },
  {
    id: "PrPak",
    key: "PrPak",
    accessor: "PrPak",
    header: "PrPak (Izlaz preračunat kroz transportne pakete: PrKol / KOL_TP)",
    label: "PrPak (transportni paketi)",
    shortLabel: "PrPak",
    tooltip: "Izlaz preračunat kroz transportne pakete (PrKol / KOL_TP)",
    group: "sales",
    width: 68,
    minWidth: 54,
    align: "right",
    sortable: true,
    render: (r) => {
      const val = r.PrPak !== undefined ? r.PrPak : (r.KolTP > 0 ? (r.PrKol / r.KolTP) : null);
      if (val === null || val === undefined) {
        return <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-400 block text-right">-</span>;
      }
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block select-all text-right"
          title={`Izlaz preračunat kroz transportne pakete: ${formatEU(val, 2)} TP`}
        >
          {formatEU(Math.round(val), 0)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {formatEU(Math.round(Number(value) || 0), 0)}
        </span>
      );
    },
  },
  {
    id: "UdioPrNbI",
    key: "UdioPrNbI",
    accessor: "UdioPrNbI",
    header: "Prometni udio % (finansijsko učešće artikla u ukupnom CD prometu)",
    label: "Prometni udio %",
    shortLabel: "Prometni udio %",
    tooltip: "Prometni udio artikla u ukupnom finansijskom CD izlazu:\n• Formula: (PrNbI artikla / Ukupni PrNbI svih artikala) * 100\n• Služi kao koeficijent važnosti artikla u ponderisanim logističkim obračunima",
    group: "sales",
    width: 72,
    minWidth: 58,
    align: "right",
    sortable: true,
    render: (r) => {
      const val = Number(r.UdioPrNbI ?? r.udioPrNbI ?? 0);
      const prNbI = Number(r.PrNbI || 0);
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block font-mono text-right"
          title={`Prometni udio artikla u ukupnom CD izlazu: ${formatEU(val, 3)}%\nFinansijski izlaz: ${formatEU(Math.round(prNbI), 0)} KM`}
        >
          {val < 0.01 && val > 0 ? "<0,01%" : `${formatEU(val, 2)}%`}
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span
          className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right"
          title={`Ukupno finansijsko učešće filtriranih artikala u cjelokupnom prometu CD-a: ${formatEU(Number(value) || 0, 2)}%`}
        >
          {formatEU(Number(value) || 0, 1)}%
        </span>
      );
    },
  },

  // ===========================================================================
  // 4. FORMAT OTPREME / ISPORUKE PREMA MPJ (group: "format")
  // ===========================================================================
  {
    id: "BrojPaleta",
    key: "BrojPaleta",
    accessor: "BrojPaleta",
    header: "PAL (broj paleta)",
    label: "PAL (broj paleta)",
    shortLabel: "PAL",
    group: "format",
    width: 50,
    minWidth: 40,
    align: "right",
    sortable: true,
    render: (r) => {
      const pal = Number(r.BrojPaleta) || 0;
      const kol = Number(r.KolPaletno) || 0;
      const plLines = Number(r.PL_Paletno) || 0;
      const totalLines = Number(r.BrojPL) || 0;
      const tooltip = `Paletno: ${formatEU(pal, 1)} paleta (${formatEU(kol, 0)} kom)\nUdio u nalozima: ${formatEU(r.IzlazPaletno, 1)}% (${formatEU(plLines, 0)} od ${formatEU(totalLines, 0)} PL naloga)`;
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right"
          title={tooltip}
        >
          {formatEU(Math.round(pal), 0)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {formatEU(Math.round(Number(value) || 0), 0)}
        </span>
      );
    },
  },
  {
    id: "BrojPaketa",
    key: "BrojPaketa",
    accessor: "BrojPaketa",
    header: "PAK (broj paketa)",
    label: "PAK (broj paketa)",
    shortLabel: "PAK",
    group: "format",
    width: 50,
    minWidth: 40,
    align: "right",
    sortable: true,
    render: (r) => {
      const pak = Number(r.BrojPaketa) || 0;
      const kol = Number(r.KolPaketno) || 0;
      const plLines = Number(r.PL_Paketno) || 0;
      const totalLines = Number(r.BrojPL) || 0;
      const tooltip = `Paketno: ${formatEU(pak, 0)} paketa (${formatEU(kol, 0)} kom)\nUdio u nalozima: ${formatEU(r.IzlazPaketno, 1)}% (${formatEU(plLines, 0)} od ${formatEU(totalLines, 0)} PL naloga)`;
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right"
          title={tooltip}
        >
          {formatEU(Math.round(pak), 0)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {formatEU(Math.round(Number(value) || 0), 0)}
        </span>
      );
    },
  },
  {
    id: "BrojRifuzno",
    key: "BrojRifuzno",
    accessor: "BrojRifuzno",
    header: "RIF (broj komada)",
    label: "RIF (broj komada)",
    shortLabel: "RIF",
    group: "format",
    width: 50,
    minWidth: 40,
    align: "right",
    sortable: true,
    render: (r) => {
      const rif = Number(r.BrojRifuzno) || 0;
      const plLines = Number(r.PL_Rifuzno) || 0;
      const totalLines = Number(r.BrojPL) || 0;
      const tooltip = `Rifuzno: ${formatEU(rif, 0)} komada ispod TP-a\nUdio u nalozima: ${formatEU(r.IzlazRifuzno, 1)}% (${formatEU(plLines, 0)} od ${formatEU(totalLines, 0)} PL naloga)`;
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right"
          title={tooltip}
        >
          {formatEU(Math.round(rif), 0)}
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {formatEU(Math.round(Number(value) || 0), 0)}
        </span>
      );
    },
  },
  {
    id: "IzlazPaletno",
    key: "IzlazPaletno",
    accessor: "IzlazPaletno",
    header: "PAL % (udio u nalozima)",
    label: "PAL % (udio u nalozima)",
    shortLabel: "PAL %",
    group: "format",
    width: 48,
    minWidth: 38,
    align: "right",
    sortable: true,
    render: (r) => {
      const pct = Number(r.IzlazPaletno) || 0;
      const pal = Number(r.BrojPaleta) || 0;
      const plLines = Number(r.PL_Paletno) || 0;
      const totalLines = Number(r.BrojPL) || 0;
      const tooltip = `Paletno: ${formatEU(pct, 1)}% (${formatEU(plLines, 0)} od ${formatEU(totalLines, 0)} PL naloga)\nKoličina: ${formatEU(r.KolPaletno, 0)} kom / ${formatEU(pal, 1)} pal`;
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right"
          title={tooltip}
        >
          {formatEU(pct, 1)}%
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {typeof value === "number" ? `${formatEU(value, 1)}%` : value}
        </span>
      );
    },
  },
  {
    id: "IzlazPaketno",
    key: "IzlazPaketno",
    accessor: "IzlazPaketno",
    header: "PAK % (udio u nalozima)",
    label: "PAK % (udio u nalozima)",
    shortLabel: "PAK %",
    group: "format",
    width: 48,
    minWidth: 38,
    align: "right",
    sortable: true,
    render: (r) => {
      const pct = Number(r.IzlazPaketno) || 0;
      const pak = Number(r.BrojPaketa) || 0;
      const plLines = Number(r.PL_Paketno) || 0;
      const totalLines = Number(r.BrojPL) || 0;
      const tooltip = `Paketno: ${formatEU(pct, 1)}% (${formatEU(plLines, 0)} od ${formatEU(totalLines, 0)} PL naloga)\nKoličina: ${formatEU(r.KolPaketno, 0)} kom / ${formatEU(pak, 0)} pak`;
      return (
        <span
          className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right"
          title={tooltip}
        >
          {formatEU(pct, 1)}%
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {typeof value === "number" ? `${formatEU(value, 1)}%` : value}
        </span>
      );
    },
  },
  {
    id: "IzlazRifuzno",
    key: "IzlazRifuzno",
    accessor: "IzlazRifuzno",
    header: "RIF % (udio u nalozima)",
    label: "RIF % (udio u nalozima)",
    shortLabel: "RIF %",
    group: "format",
    width: 48,
    minWidth: 38,
    align: "right",
    sortable: true,
    render: (r) => {
      const rif = Number(r.BrojRifuzno) || 0;
      const pct = Number(r.IzlazRifuzno) || 0;
      const plLines = Number(r.PL_Rifuzno) || 0;
      const totalLines = Number(r.BrojPL) || 0;
      const isHigh = pct > 15;
      const tooltip = `Rifuzno: ${formatEU(pct, 1)}% (${formatEU(plLines, 0)} od ${formatEU(totalLines, 0)} PL naloga)\nKoličina ispod TP: ${formatEU(rif, 0)} kom\nNalozi sa količinom manjom od 1 TP (${formatEU(r.KolTP, 0)} kom)`;
      return (
        <span
          className={`text-[9px] sm:text-[9.5px] truncate block text-right ${
            isHigh
              ? "font-bold text-amber-700 dark:text-amber-400"
              : "font-medium text-slate-800 dark:text-slate-200"
          }`}
          title={tooltip}
        >
          {formatEU(pct, 1)}%
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold block text-right">
          {typeof value === "number" ? `${formatEU(value, 1)}%` : value}
        </span>
      );
    },
  },
  {
    id: "DominantniFormat",
    key: "DominantniFormat",
    accessor: "DominantniFormat",
    header: "DOMINANTNI FORMAT (najčešći format otpreme prema MPJ)",
    label: "DOMINANTNI FORMAT (najčešći format otpreme prema MPJ)",
    shortLabel: "DOMINANTNI FORMAT",
    group: "format",
    width: 92,
    minWidth: 76,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Dominantni Format",
    render: (r) => {
      const fmt = r.DominantniFormat || "-";
      if (fmt === "Paletno") {
        return (
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-500/30 truncate"
            title={`Dominantni izlaz: Paletno (${formatEU(r.IzlazPaletno, 1)}%)`}
          >
            Paletno
          </span>
        );
      }
      if (fmt === "Rifuzno") {
        return (
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 truncate"
            title={`Dominantni izlaz: Rifuzno / Komadno (${formatEU(r.IzlazRifuzno, 1)}%)`}
          >
            Rifuzno
          </span>
        );
      }
      if (fmt === "Paketno") {
        return (
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 truncate"
            title={`Dominantni izlaz: Paketno (${formatEU(r.IzlazPaketno, 1)}%)`}
          >
            Paketno
          </span>
        );
      }
      return (
        <span className="text-[9px] text-slate-500 truncate block">
          -
        </span>
      );
    },
  },
  {
    id: "PreporuceniRezim",
    key: "PreporuceniRezim",
    accessor: (r) => r.storageRecommendation?.regime || "Regalni",
    header: "PREPORUČENI SKLADIŠNI REŽIM (Cross-Dock vs. Picking)",
    label: "PREPORUČENI SKLADIŠNI REŽIM",
    shortLabel: "SKLAD. REŽIM",
    tooltip: "Preporučeni skladišni režim na osnovu formata otpreme i frekvencije (Cross-Dock, Regalni ili Polični picking)",
    group: "format",
    width: 96,
    minWidth: 80,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Skladišni Režim",
    render: (r) => {
      const rec = r.storageRecommendation;
      if (!rec) return <span className="text-slate-400">-</span>;
      return (
        <span
          className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[8.5px] font-bold tracking-tight border truncate shadow-sm ${rec.badgeClass}`}
          title={rec.description}
        >
          {rec.code === "CROSS_DOCK" ? "Cross-Dock" : rec.code === "SHELF_PICK" ? "Polični" : rec.code === "SLOW" ? "Tampon" : "Regalni"}
        </span>
      );
    },
  },
  {
    id: "RifuzAlarm",
    key: "rifuzAnalytics",
    accessor: (r) => r.rifuzAnalytics?.actionLabel || "Uredno",
    header: "RIFUZ ALARM (komercijalna preporuka MOQ)",
    label: "RIFUZ ALARM (komercijalna preporuka MOQ)",
    shortLabel: "RIFUZ / MOQ",
    tooltip: "Alarm komadnog/rifuznog naručivanja ispod paketa i preporuka za komercijalu/nabavku (MOQ = 1 TP)",
    group: "format",
    width: 90,
    minWidth: 76,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Rifuz Alarm",
    render: (r) => {
      const rif = r.rifuzAnalytics;
      if (!rif || !rif.hasRifuzAlarm) {
        return (
          <span className="text-[9px] text-emerald-700 dark:text-emerald-400 font-medium block text-center truncate">
            ✓ Uredno
          </span>
        );
      }
      const badgeCls = rif.isCriticalRifuz
        ? "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30"
        : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30";
      return (
        <span
          className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[8.5px] font-bold tracking-tight border truncate shadow-sm ${badgeCls}`}
          title={`Rifuzni alarm: ${rif.rifuzPct.toFixed(0)}% naloga van paketa (${formatEU(rif.brojRifuzno, 0)} kom)\nPreporuka: ${rif.recommendation}\nPotencijalna ušteda skladišta: ${rif.hoursSavedAnnual.toFixed(1)} radnih sati godišnje (~${formatEU(rif.costSavedKm, 0)} KM)`}
        >
          {rif.isCriticalRifuz ? "🚨 Kritičan" : "⚠️ Preporučen MOQ"}
        </span>
      );
    },
  },
  // Opcionalne proširene kolone formata otpreme (defaultVisible: false)
  {
    id: "BrojPL",
    key: "BrojPL",
    accessor: "BrojPL",
    header: "BROJ PRENOSNICA (PL)",
    label: "Broj Prenosnica (PL)",
    shortLabel: "BROJ PL",
    group: "format",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.BrojPL, 0)}
      </span>
    ),
  },
  {
    id: "PL_Paletno",
    key: "PL_Paletno",
    accessor: "PL_Paletno",
    header: "PALETNE PRENOSNICE",
    label: "Paletne Prenosnice",
    shortLabel: "PL PAL.",
    group: "format",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.PL_Paletno, 0)}
      </span>
    ),
  },
  {
    id: "PL_Paketno",
    key: "PL_Paketno",
    accessor: "PL_Paketno",
    header: "PAKETNE PRENOSNICE",
    label: "Paketne Prenosnice",
    shortLabel: "PL PAK.",
    group: "format",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.PL_Paketno, 0)}
      </span>
    ),
  },
  {
    id: "PL_Rifuzno",
    key: "PL_Rifuzno",
    accessor: "PL_Rifuzno",
    header: "RIFUZNE PRENOSNICE",
    label: "Rifuzne Prenosnice",
    shortLabel: "PL RIF.",
    group: "format",
    align: "right",
    width: 80,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.PL_Rifuzno, 0)}
      </span>
    ),
  },
  {
    id: "KolPaletno",
    key: "KolPaletno",
    accessor: "KolPaletno",
    header: "PALETNA KOLIČINA",
    label: "Paletna Količina",
    shortLabel: "KOL. PAL.",
    group: "format",
    align: "right",
    width: 90,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.KolPaletno, 1)}
      </span>
    ),
  },
  {
    id: "KolPaketno",
    key: "KolPaketno",
    accessor: "KolPaketno",
    header: "PAKETNA KOLIČINA",
    label: "Paketna Količina",
    shortLabel: "KOL. PAK.",
    group: "format",
    align: "right",
    width: 90,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.KolPaketno, 1)}
      </span>
    ),
  },
  {
    id: "KolRifuzno",
    key: "KolRifuzno",
    accessor: "KolRifuzno",
    header: "RIFUZNA KOLIČINA",
    label: "Rifuzna Količina",
    shortLabel: "KOL. RIF.",
    group: "format",
    align: "right",
    width: 90,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
        {formatEU(r.KolRifuzno, 1)}
      </span>
    ),
  },
  {
    id: "HoursSavedAnnual",
    key: "HoursSavedAnnual",
    accessor: "HoursSavedAnnual",
    header: "UŠTEDA SATI (godišnje)",
    label: "Ušteda Sati (Godišnje)",
    shortLabel: "UŠTEDA SATI",
    group: "format",
    align: "right",
    width: 90,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const val = r.HoursSavedAnnual ?? r.rifuzAnalytics?.hoursSavedAnnual ?? 0;
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
          {formatEU(val, 1)} h
        </span>
      );
    },
  },
  {
    id: "CostSavedKM",
    key: "CostSavedKM",
    accessor: "CostSavedKM",
    header: "UŠTEDA TROŠKOVA (KM)",
    label: "Ušteda Troškova (KM)",
    shortLabel: "UŠTEDA KM",
    group: "format",
    align: "right",
    width: 95,
    minWidth: 75,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const val = r.CostSavedKM ?? r.rifuzAnalytics?.costSavedKm ?? 0;
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
          {formatEU(val, 2)} KM
        </span>
      );
    },
  },
  {
    id: "HasRifuzAlarm",
    key: "HasRifuzAlarm",
    accessor: "HasRifuzAlarm",
    header: "ALARM RIFUZNE OTPREME",
    label: "Alarm Rifuzne Otpreme",
    shortLabel: "ALARM RIFUZ",
    group: "format",
    align: "center",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.HasRifuzAlarm ?? r.rifuzAnalytics?.hasRifuzAlarm),
  },
  {
    id: "IsCriticalRifuz",
    key: "IsCriticalRifuz",
    accessor: "IsCriticalRifuz",
    header: "KRITIČNI RIFUZ",
    label: "Kritični Rifuz",
    shortLabel: "KRIT. RIFUZ",
    group: "format",
    align: "center",
    width: 85,
    minWidth: 65,
    sortable: true,
    defaultVisible: false,
    render: (r) => renderBooleanFlag(r.IsCriticalRifuz ?? r.rifuzAnalytics?.isCriticalRifuz),
  },
  {
    id: "RifuzActionLabel",
    key: "RifuzActionLabel",
    accessor: "RifuzActionLabel",
    header: "AKCIJA ZA RIFUZ",
    label: "Akcija za Rifuz",
    shortLabel: "AKCIJA RIFUZ",
    group: "format",
    align: "left",
    width: 105,
    minWidth: 80,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {r.RifuzActionLabel || r.rifuzAnalytics?.actionLabel || "-"}
      </span>
    ),
  },
  {
    id: "RifuzPreporuka",
    key: "RifuzPreporuka",
    accessor: "RifuzPreporuka",
    header: "PREPORUKA ZA OTPREMU",
    label: "Preporuka za Otpremu",
    shortLabel: "PREPORUKA",
    group: "format",
    align: "left",
    width: 135,
    minWidth: 100,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.RifuzPreporuka || r.rifuzAnalytics?.recommendation}>
        {r.RifuzPreporuka || r.rifuzAnalytics?.recommendation || "-"}
      </span>
    ),
  },

  // ===========================================================================
  // 5. CIJENE & MARŽE (group: "prices")
  // ===========================================================================
  {
    id: "NbC",
    key: "NbC",
    accessor: "NbC",
    header: "NbC (prosjek osnovnog cjenovnika)",
    label: "NbC (prosjek osnovnog cjenovnika)",
    shortLabel: "NbC",
    group: "prices",
    width: 54,
    minWidth: 42,
    align: "right",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {formatEU(r.NbC, 4)}
      </span>
    ),
  },
  {
    id: "VpC",
    key: "VpC",
    accessor: "VpC",
    header: "VpC (prosjek osnovnog cjenovnika)",
    label: "VpC (prosjek osnovnog cjenovnika)",
    shortLabel: "VpC",
    group: "prices",
    width: 54,
    minWidth: 42,
    align: "right",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {formatEU(r.VpC, 4)}
      </span>
    ),
  },
  {
    id: "MpC",
    key: "MpC",
    accessor: "MpC",
    header: "MpC (prosjek osnovnog cjenovnika)",
    label: "MpC (prosjek osnovnog cjenovnika)",
    shortLabel: "MpC",
    group: "prices",
    width: 54,
    minWidth: 42,
    align: "right",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {formatEU(r.MpC, 4)}
      </span>
    ),
  },
  {
    id: "Marza",
    key: "Marza",
    accessor: "Marza",
    header: "Marža",
    label: "Marža",
    shortLabel: "MARŽA",
    group: "prices",
    width: 48,
    minWidth: 38,
    align: "right",
    sortable: true,
    render: (r) => {
      const pct = (r.Marza || 0) * 100;
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
          {formatEU(pct, 1)}%
        </span>
      );
    },
    summaryRenderer: ({ value }) => {
      if (value === null || value === undefined || isNaN(value)) return "-";
      return (
        <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-bold">
          {formatEU(value * 100, 1)}%
        </span>
      );
    },
  },
  {
    id: "NCizNV",
    key: "NCizNV",
    accessor: "NCizNV",
    header: "NCizNV Artikla (suma količine svih ulaza / suma nabavnog iznosa svih ulaza)",
    label: "NCizNV Artikla (suma količine svih ulaza / suma nabavnog iznosa svih ulaza)",
    shortLabel: "NCizNV",
    group: "prices",
    width: 54,
    minWidth: 42,
    align: "right",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {formatEU(r.NCizNV, 4)}
      </span>
    ),
  },
  // Opcionalne proširene kolone cijena (defaultVisible: false)
  {
    id: "NV",
    key: "NV",
    accessor: "NV",
    header: "NABAVNA VRIJEDNOST (KM)",
    label: "Nabavna Vrijednost (KM)",
    shortLabel: "NV (KM)",
    group: "prices",
    align: "right",
    width: 95,
    minWidth: 75,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const val = r.NV ?? r.PrNbI;
      return (
        <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-right font-mono">
          {formatEU(val, 2)} KM
        </span>
      );
    },
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-right">
        {summaryRow?.NV != null ? `${formatEU(summaryRow.NV, 2)} KM` : (summaryRow?.PrNbI != null ? `${formatEU(summaryRow.PrNbI, 2)} KM` : "")}
      </span>
    ),
  },
  {
    id: "NIUlaz",
    key: "NIUlaz",
    accessor: "NIUlaz",
    header: "NABAVNI IZNOS ULAZ (KM)",
    label: "Nabavni Iznos Ulaza (KM)",
    shortLabel: "NI ULAZ",
    group: "prices",
    align: "right",
    width: 100,
    minWidth: 75,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.NIUlaz != null ? `${formatEU(r.NIUlaz, 2)} KM` : "-"}
      </span>
    ),
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-right">
        {summaryRow?.NIUlaz != null ? `${formatEU(summaryRow.NIUlaz, 2)} KM` : ""}
      </span>
    ),
  },

  // ===========================================================================
  // 6. KLASIFIKACIJA (ODJELI & ROBNE GRUPE) (group: "hierarchy")
  // ===========================================================================
  {
    id: "OdjelID",
    key: "OdjelID",
    accessor: "OdjelID",
    header: "ODJEL (šifra)",
    label: "Odjel (šifra)",
    shortLabel: "ODJEL (ŠIFRA)",
    group: "hierarchy",
    align: "center",
    width: 75,
    minWidth: 60,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Šifra Odjela",
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-center">
        {r.OdjelID || "-"}
      </span>
    ),
  },
  {
    id: "NazivOdjela",
    key: "NazivOdjela",
    accessor: "NazivOdjela",
    header: "ODJEL (naziv)",
    label: "Odjel (naziv)",
    shortLabel: "ODJEL (NAZIV)",
    group: "hierarchy",
    align: "left",
    width: 140,
    minWidth: 100,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Odjeli",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.NazivOdjela || "-"}>
        {r.NazivOdjela || "-"}
      </span>
    ),
  },
  {
    id: "Od_1",
    key: "Od_1",
    accessor: "Od_1",
    header: "ODJEL NIVO 1",
    label: "Odjel Nivo 1 (Makro odjel)",
    shortLabel: "ODJEL N1",
    group: "hierarchy",
    align: "left",
    width: 120,
    minWidth: 90,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Odjel Nivo 1",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Od_1 || "-"}>
        {r.Od_1 || "-"}
      </span>
    ),
  },
  {
    id: "Od_3",
    key: "Od_3",
    accessor: "Od_3",
    header: "ODJEL NIVO 3",
    label: "Odjel Nivo 3",
    shortLabel: "ODJEL N3",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Odjel Nivo 3",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Od_3 || "-"}>
        {r.Od_3 || "-"}
      </span>
    ),
  },
  {
    id: "Od_5",
    key: "Od_5",
    accessor: "Od_5",
    header: "ODJEL NIVO 5",
    label: "Odjel Nivo 5",
    shortLabel: "ODJEL N5",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Odjel Nivo 5",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Od_5 || "-"}>
        {r.Od_5 || "-"}
      </span>
    ),
  },
  {
    id: "Od_7",
    key: "Od_7",
    accessor: "Od_7",
    header: "ODJEL NIVO 7",
    label: "Odjel Nivo 7 (Detaljni odjel)",
    shortLabel: "ODJEL N7",
    group: "hierarchy",
    align: "left",
    width: 135,
    minWidth: 100,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Odjel Nivo 7",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Od_7 || "-"}>
        {r.Od_7 || "-"}
      </span>
    ),
  },
  {
    id: "NazivGrupe",
    key: "NazivGrupe",
    accessor: "NazivGrupe",
    header: "ROBNA GRUPA (naziv)",
    label: "Robna Grupa (naziv)",
    shortLabel: "GRUPA (NAZIV)",
    group: "hierarchy",
    align: "left",
    width: 140,
    minWidth: 100,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Robne Grupe",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.NazivGrupe || "-"}>
        {r.NazivGrupe || "-"}
      </span>
    ),
  },
  {
    id: "Gr_1",
    key: "Gr_1",
    accessor: "Gr_1",
    header: "ROBNA GRUPA NIVO 1",
    label: "Robna Grupa Nivo 1 (Makro grupa)",
    shortLabel: "GRUPA N1",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Grupa Nivo 1",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Gr_1 || "-"}>
        {r.Gr_1 || "-"}
      </span>
    ),
  },
  {
    id: "Gr_3",
    key: "Gr_3",
    accessor: "Gr_3",
    header: "ROBNA GRUPA NIVO 3",
    label: "Robna Grupa Nivo 3",
    shortLabel: "GRUPA N3",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Grupa Nivo 3",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Gr_3 || "-"}>
        {r.Gr_3 || "-"}
      </span>
    ),
  },
  {
    id: "Gr_5",
    key: "Gr_5",
    accessor: "Gr_5",
    header: "ROBNA GRUPA NIVO 5",
    label: "Robna Grupa Nivo 5",
    shortLabel: "GRUPA N5",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Grupa Nivo 5",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Gr_5 || "-"}>
        {r.Gr_5 || "-"}
      </span>
    ),
  },
  {
    id: "Gr_9",
    key: "Gr_9",
    accessor: "Gr_9",
    header: "ROBNA GRUPA NIVO 9",
    label: "Robna Grupa Nivo 9",
    shortLabel: "GRUPA N9",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Grupa Nivo 9",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Gr_9 || "-"}>
        {r.Gr_9 || "-"}
      </span>
    ),
  },
  {
    id: "Gr_11",
    key: "Gr_11",
    accessor: "Gr_11",
    header: "ROBNA GRUPA NIVO 11",
    label: "Robna Grupa Nivo 11",
    shortLabel: "GRUPA N11",
    group: "hierarchy",
    align: "left",
    width: 125,
    minWidth: 95,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Grupa Nivo 11",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.Gr_11 || "-"}>
        {r.Gr_11 || "-"}
      </span>
    ),
  },

  // ===========================================================================
  // 7. PRINCIPAL, STATUSI & MJESECI (group: "status")
  // ===========================================================================
  {
    id: "PrincipalSifra",
    key: "PrincipalSifra",
    accessor: "PrincipalSifra",
    header: "PRINCIPAL (šifra)",
    label: "PRINCIPAL (šifra)",
    shortLabel: "PRINCIPAL (ŠIFRA)",
    group: "status",
    width: 76,
    minWidth: 62,
    align: "left",
    sortable: true,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block select-all" title={r.PrincipalSifra}>
        {r.PrincipalSifra || "-"}
      </span>
    ),
  },
  {
    id: "PrincipalNaziv",
    key: "PrincipalNaziv",
    accessor: "PrincipalNaziv",
    header: "PRINCIPAL (šifra - naziv)",
    label: "PRINCIPAL (šifra - naziv)",
    shortLabel: "PRINCIPAL (NAZIV)",
    group: "status",
    width: 130,
    minWidth: 95,
    align: "left",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Principali",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.PrincipalNaziv}>
        {r.PrincipalNaziv || "-"}
      </span>
    ),
  },
  {
    id: "ArAKT",
    key: "ArAKT",
    accessor: "ArAKT",
    header: "ArAKT",
    label: "ArAKT",
    shortLabel: "ArAKT",
    group: "status",
    width: 46,
    minWidth: 36,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Status ArAKT",
    render: (r) => renderBooleanFlag(r.ArAKT),
  },
  {
    id: "ArWMS",
    key: "ArWMS",
    accessor: "ArWMS",
    header: "ArWMS",
    label: "ArWMS",
    shortLabel: "ArWMS",
    group: "status",
    width: 46,
    minWidth: 36,
    align: "center",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Status ArWMS",
    render: (r) => renderBooleanFlag(r.ArWMS),
  },
  {
    id: "BrojMjeseci",
    key: "BrojMjeseci",
    accessor: "BrojMjeseci",
    header: "BrojMjeseci",
    label: "BrojMjeseci",
    shortLabel: "MJESECI",
    group: "status",
    width: 52,
    minWidth: 40,
    align: "right",
    sortable: true,
    multiFilter: true,
    multiFilterTitle: "Broj Mjeseci",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block">
        {r.BrojMjeseci}
      </span>
    ),
  },
  // Opcionalne proširene kolone statusa i promjena (defaultVisible: false)
  {
    id: "ArVp",
    key: "ArVp",
    accessor: "ArVp",
    header: "STATUS VP",
    label: "Status Veleprodaje (VP)",
    shortLabel: "STATUS VP",
    group: "status",
    align: "center",
    width: 65,
    minWidth: 50,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "Status VP",
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-center">
        {r.ArVp != null ? r.ArVp : "-"}
      </span>
    ),
  },
  {
    id: "ArVpZona",
    key: "ArVpZona",
    accessor: "ArVpZona",
    header: "VP ZONA",
    label: "Veleprodajna Zona",
    shortLabel: "VP ZONA",
    group: "status",
    align: "center",
    width: 70,
    minWidth: 55,
    sortable: true,
    defaultVisible: false,
    multiFilter: true,
    multiFilterTitle: "VP Zona",
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-center">
        {r.ArVpZona || "-"}
      </span>
    ),
  },
  {
    id: "PrOps",
    key: "PrOps",
    accessor: "PrOps",
    header: "OPIS PRINCIPALA",
    label: "Opis Principala",
    shortLabel: "OPIS PRINC.",
    group: "status",
    align: "left",
    width: 120,
    minWidth: 90,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block" title={r.PrOps || "-"}>
        {r.PrOps || "-"}
      </span>
    ),
  },
  {
    id: "KolicinaUlaz",
    key: "KolicinaUlaz",
    accessor: "KolicinaUlaz",
    header: "KOLIČINA ULAZ",
    label: "Količina Ulaza Artikla",
    shortLabel: "KOL. ULAZ",
    group: "status",
    align: "right",
    width: 90,
    minWidth: 70,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-right">
        {r.KolicinaUlaz != null ? formatEU(r.KolicinaUlaz, 2) : "-"}
      </span>
    ),
    summaryRenderer: ({ summaryRow }) => (
      <span className="font-mono text-[9px] sm:text-[9.5px] font-bold text-slate-800 dark:text-slate-200 block text-right">
        {summaryRow?.KolicinaUlaz != null ? formatEU(summaryRow.KolicinaUlaz, 2) : ""}
      </span>
    ),
  },
  {
    id: "PosljednjaIzmjena",
    key: "PosljednjaIzmjena",
    accessor: "PosljednjaIzmjena",
    header: "ZADNJA IZMJENA ARTIKLA",
    label: "Zadnja Izmjena Artikla",
    shortLabel: "IZMJENA ART.",
    group: "status",
    align: "center",
    width: 115,
    minWidth: 90,
    sortable: true,
    defaultVisible: false,
    render: (r) => {
      const val = r.PosljednjaIzmjena ? String(r.PosljednjaIzmjena).replace("T", " ").slice(0, 16) : "-";
      return (
        <span className="font-mono text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 block text-center" title={r.PosljednjaIzmjena || "-"}>
          {val}
        </span>
      );
    },
  },
  {
    id: "ZadnjeAzuriranje",
    key: "ZadnjeAzuriranje",
    accessor: "ZadnjeAzuriranje",
    header: "ZADNJE AŽURIRANJE",
    label: "Zadnje Ažuriranje Reda",
    shortLabel: "AŽURIRANO",
    group: "status",
    align: "center",
    width: 95,
    minWidth: 75,
    sortable: true,
    defaultVisible: false,
    render: (r) => (
      <span className="text-[9px] sm:text-[9.5px] font-medium text-slate-800 dark:text-slate-200 truncate block text-center font-mono">
        {r.ZadnjeAzuriranje ? String(r.ZadnjeAzuriranje).slice(0, 10) : "-"}
      </span>
    ),
  },
];

/**
 * Ključevi kolona koje su po defaultu skrivene na CD-Artikli tabeli
 */
export const DEFAULT_HIDDEN_COLUMN_KEYS = CD_ARTIKLI_COLUMNS
  .filter((c) => c.defaultVisible === false)
  .map((c) => c.key || c.id);

export const DEFAULT_HIDDEN_COLUMN_KEYS_CD_ARTIKLI = DEFAULT_HIDDEN_COLUMN_KEYS;

export const DEFAULT_CD_ARTIKLI_COLUMNS = CD_ARTIKLI_COLUMNS.filter((c) => c.defaultVisible !== false);
export const EXTRA_CD_ARTIKLI_COLUMNS = CD_ARTIKLI_COLUMNS.filter((c) => c.defaultVisible === false);
export const ALL_CD_ARTIKLI_COLUMNS = CD_ARTIKLI_COLUMNS;
export const cdArtikliTableConfig = CD_ARTIKLI_COLUMNS;

// Retroaktivna kompatibilnost: automatsko mapiranje cellRenderer na render za sve kolone
CD_ARTIKLI_COLUMNS.forEach((col) => {
  if (col.render && !col.cellRenderer) {
    col.cellRenderer = ({ row }) => col.render(row);
  }
});
