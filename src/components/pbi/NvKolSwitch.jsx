"use client";

import React from "react";

/**
 * NvKolSwitch: A standardized toggle switch between
 * "NV" (Nabavna Vrijednost - KM) and "Kol" (Količina - kom/kg/pak)
 * matching the exact bookmark switcher pill style.
 */
export function NvKolSwitch({
  value = "NV",
  onChange = () => {},
  className = "",
}) {
  const isNV = value === "NV";

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange("NV")}
        className={`px-2.5 py-0.5 text-xs font-semibold rounded-md transition-all ${
          isNV
            ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        }`}
        title="Nabavna Vrijednost (KM / Iznos)"
      >
        NV
      </button>

      <button
        type="button"
        onClick={() => onChange("Kol")}
        className={`px-2.5 py-0.5 text-xs font-semibold rounded-md transition-all ${
          !isNV
            ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
        }`}
        title="Količina (Komada / Kilograma / Paketa)"
      >
        Kol
      </button>
    </div>
  );
}

