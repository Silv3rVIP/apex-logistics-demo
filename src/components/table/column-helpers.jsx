import React from "react";
import { Badge } from "@/components/ui/badge";
import { formatNumberEU, formatKM } from "@/lib/utils";

/**
 * Boje logističkih WMS zona
 */
export const ZONE_STYLE_MAP = {
  A: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  B: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  C: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
  N: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
  P: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30",
  H: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  S: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30",
  V: "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
  Z: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
  M: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
  OTP: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
};

/**
 * Pomoćnik za izvlačenje vrijednosti iz reda
 */
function getRowValue(row, key, fallbackKey) {
  if (!row) return undefined;
  if (row[key] !== undefined) return row[key];
  if (fallbackKey && row[fallbackKey] !== undefined) return row[fallbackKey];
  // Pokušaj sa malim/velikim početnim slovom
  const capitalized = key.charAt(0).toUpperCase() + key.slice(1);
  if (row[capitalized] !== undefined) return row[capitalized];
  const lower = key.toLowerCase();
  if (row[lower] !== undefined) return row[lower];
  return undefined;
}

/**
 * Tekstualna kolona (šifra, naziv, grad, vozač...)
 */
export function createTextColumn(key, header, options = {}) {
  const {
    id = key,
    label = header,
    width = 150,
    minWidth = 80,
    align = "left",
    sortable = true,
    defaultVisible = true,
    mono = false,
    bold = false,
    copyable = false,
    truncate = true,
    fallbackKey = null,
    className = "",
  } = options;

  return {
    ...options,
    id,
    key,
    accessor: key,
    header,
    label,
    format: options.format || "text",
    type: options.type || "text",
    width,
    minWidth,
    align,
    sortable,
    defaultVisible,
    headerBg: options.headerBg,
    cellBg: options.cellBg,
    cellRenderer: ({ row, value }) => {
      const val = value !== undefined ? value : getRowValue(row, key, fallbackKey);
      if (val === null || val === undefined || val === "") {
        return <span className="text-slate-400 font-mono">-</span>;
      }
      return (
        <span
          className={`block ${mono ? "font-mono" : ""} ${bold ? "font-bold" : ""} ${
            truncate ? "truncate" : ""
          } ${copyable ? "select-all" : ""} ${className}`}
          title={truncate ? String(val) : undefined}
        >
          {String(val)}
        </span>
      );
    },
  };
}

/**
 * Numerička kolona (količina, paketi, palete, težina...)
 */
export function createNumberColumn(key, header, options = {}) {
  const {
    id = key,
    label = header,
    width = 100,
    minWidth = 70,
    align = "right",
    sortable = true,
    defaultVisible = true,
    decimals = 0,
    unit = "",
    fallbackKey = null,
    colored = false, // pozitivno zeleno, negativno crveno
    className = "",
  } = options;

  return {
    ...options,
    id,
    key,
    accessor: key,
    header,
    label,
    format: options.format || "number",
    type: options.type || "number",
    decimals: options.decimals !== undefined ? options.decimals : (unit ? 1 : 0),
    width,
    minWidth,
    align,
    sortable,
    defaultVisible,
    headerBg: options.headerBg,
    cellBg: options.cellBg,
    cellRenderer: ({ row, value }) => {
      const raw = value !== undefined ? value : getRowValue(row, key, fallbackKey);
      const num = Number(raw);
      if (raw === null || raw === undefined || isNaN(num)) {
        return <span className="text-slate-400 font-mono">-</span>;
      }

      let colorClass = "text-slate-700 dark:text-slate-300";
      if (colored) {
        if (num > 0) colorClass = "text-emerald-600 dark:text-emerald-400 font-semibold";
        else if (num < 0) colorClass = "text-rose-600 dark:text-rose-400 font-semibold";
      }

      return (
        <span className={`block font-mono ${colorClass} ${className}`}>
          {formatNumberEU(num, decimals)}
          {unit ? <span className="text-[8.5px] text-slate-400 ml-1 font-sans">{unit}</span> : null}
        </span>
      );
    },
  };
}

/**
 * Novčana kolona (KM iznosi, cijene, troškovi...)
 */
export function createCurrencyColumn(key, header, options = {}) {
  const {
    id = key,
    label = header,
    width = 110,
    minWidth = 80,
    align = "right",
    sortable = true,
    defaultVisible = true,
    currency = "KM",
    decimals = 2,
    fallbackKey = null,
    bold = true,
    colored = false,
    className = "",
  } = options;

  return {
    ...options,
    id,
    key,
    accessor: key,
    header,
    label,
    format: options.format || "currency",
    type: options.type || "currency",
    currency: options.currency || currency || "KM",
    decimals: options.decimals !== undefined ? options.decimals : decimals,
    width,
    minWidth,
    align,
    sortable,
    defaultVisible,
    headerBg: options.headerBg,
    cellBg: options.cellBg,
    cellRenderer: ({ row, value }) => {
      const raw = value !== undefined ? value : getRowValue(row, key, fallbackKey);
      const num = Number(raw);
      if (raw === null || raw === undefined || isNaN(num)) {
        return <span className="text-slate-400 font-mono">-</span>;
      }

      let colorClass = bold ? "text-slate-900 dark:text-white font-bold" : "text-slate-700 dark:text-slate-200";
      if (colored) {
        if (num > 0) colorClass = "text-emerald-600 dark:text-emerald-400 font-bold";
        else if (num < 0) colorClass = "text-rose-600 dark:text-rose-400 font-bold";
      }

      return (
        <span className={`block font-mono ${colorClass} ${className}`}>
          {formatNumberEU(num, decimals)}{" "}
          <span className="text-[8.5px] font-sans font-normal text-slate-400">{currency}</span>
        </span>
      );
    },
  };
}

/**
 * Procentualna kolona (udio, marža, realizacija...)
 */
export function createPercentColumn(key, header, options = {}) {
  const {
    id = key,
    label = header,
    width = 90,
    minWidth = 65,
    align = "right",
    sortable = true,
    defaultVisible = true,
    decimals = 1,
    fallbackKey = null,
    showPill = false,
    className = "",
  } = options;

  return {
    ...options,
    id,
    key,
    accessor: key,
    header,
    label,
    format: options.format || "percent",
    type: options.type || "percent",
    decimals: options.decimals !== undefined ? options.decimals : decimals,
    width,
    minWidth,
    align,
    sortable,
    defaultVisible,
    headerBg: options.headerBg,
    cellBg: options.cellBg,
    cellRenderer: ({ row, value }) => {
      const raw = value !== undefined ? value : getRowValue(row, key, fallbackKey);
      const num = Number(raw);
      if (raw === null || raw === undefined || isNaN(num)) {
        return <span className="text-slate-400 font-mono">-</span>;
      }

      const formatted = `${formatNumberEU(num, decimals)}%`;

      if (showPill) {
        let pillClass = "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300";
        if (num >= 90) pillClass = "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30";
        else if (num >= 70) pillClass = "bg-blue-500/15 text-blue-700 dark:text-blue-400 border border-blue-500/30";
        else if (num >= 50) pillClass = "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30";
        else pillClass = "bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30";

        return (
          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${pillClass} ${className}`}>
            {formatted}
          </span>
        );
      }

      return <span className={`block font-mono text-slate-700 dark:text-slate-300 ${className}`}>{formatted}</span>;
    },
  };
}

/**
 * Logistička WMS Zona kolona (A, B, C, N, P, H, S, V, Z, M)
 */
export function createZoneBadgeColumn(key = "WmsZona", header = "Zona", options = {}) {
  const {
    id = key,
    label = header,
    width = 70,
    minWidth = 55,
    align = "center",
    sortable = true,
    defaultVisible = true,
    fallbackKey = "wmsZona",
  } = options;

  return {
    ...options,
    id,
    key,
    accessor: key,
    header,
    label,
    format: options.format || "badge",
    type: options.type || "badge",
    width,
    minWidth,
    align,
    sortable,
    defaultVisible,
    headerBg: options.headerBg,
    cellBg: options.cellBg,
    cellRenderer: ({ row, value }) => {
      const raw = value !== undefined ? value : getRowValue(row, key, fallbackKey);
      if (!raw) return <span className="text-slate-400 font-mono text-[9.5px]">-</span>;

      const z = String(raw).trim().toUpperCase();
      const style = ZONE_STYLE_MAP[z] || "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30";

      return (
        <Badge variant="outline" className={`px-1.5 py-0.2 text-[9px] font-bold font-mono border ${style}`}>
          {z}
        </Badge>
      );
    },
  };
}

/**
 * Generička status badge kolona
 */
export function createBadgeColumn(key, header, options = {}) {
  const {
    id = key,
    label = header,
    width = 110,
    minWidth = 80,
    align = "center",
    sortable = true,
    defaultVisible = true,
    fallbackKey = null,
    colorMap = {},
    defaultClass = "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300",
  } = options;

  return {
    ...options,
    id,
    key,
    accessor: key,
    header,
    label,
    format: options.format || "badge",
    type: options.type || "badge",
    width,
    minWidth,
    align,
    sortable,
    defaultVisible,
    headerBg: options.headerBg,
    cellBg: options.cellBg,
    cellRenderer: ({ row, value }) => {
      const val = value !== undefined ? value : getRowValue(row, key, fallbackKey);
      if (!val) return <span className="text-slate-400 font-mono text-[9.5px]">-</span>;

      const strVal = String(val).trim();
      const customClass = colorMap[strVal] || defaultClass;

      return (
        <Badge variant="outline" className={`px-1.5 py-0.5 text-[9px] font-semibold whitespace-nowrap border ${customClass}`}>
          {strVal}
        </Badge>
      );
    },
  };
}
