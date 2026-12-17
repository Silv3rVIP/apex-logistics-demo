"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useRefresh } from "@/lib/refresh-context";
import { RefreshCw, Database } from "lucide-react";

function formatTimestamp(d) {
  try {
    if (!d) return "";
    if (typeof d === "string" && /^\d{2}\.\d{2}\.\d{4}/.test(d.trim())) {
      return d.trim();
    }

    const dateObj = typeof d === "string" || typeof d === "number" ? new Date(d) : d;
    if (isNaN(dateObj.getTime())) {
      return typeof d === "string" ? d : "";
    }

    const pad = (n) => String(n).padStart(2, "0");
    const day = pad(dateObj.getDate());
    const month = pad(dateObj.getMonth() + 1);
    const year = dateObj.getFullYear();
    const hours = pad(dateObj.getHours());
    const minutes = pad(dateObj.getMinutes());
    const seconds = pad(dateObj.getSeconds());

    // If midnight (00:00:00), format as DD.MM.YYYY
    if (hours === "00" && minutes === "00" && seconds === "00") {
      return `${day}.${month}.${year}`;
    }

    return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
  } catch {
    return "";
  }
}

export function ReportFooter({
  tipText = null,
  lastRefreshedAt: propLastRefreshedAt = null,
  isLive: propIsLive = null,
  moduleId = null,
  label = "Osvježeno",
  isFullscreen = false,
  className = "",
  children = null,
}) {
  const pathname = usePathname();
  const {
    lastRefreshedAt: contextDataDate,
    datamodelRefreshAt,
    getModuleRefreshInfo,
  } = useRefresh();

  const [dataTimeString, setDataTimeString] = useState("");
  const [modelTimeString, setModelTimeString] = useState("");

  // Detekcija modula iz URL rute ili prop-a
  const moduleInfo = getModuleRefreshInfo ? getModuleRefreshInfo(moduleId || pathname) : null;

  // Status LIVE vs DNEVNO
  const isLive = propIsLive !== null ? propIsLive : (moduleInfo?.isLive ?? false);

  // Efektivni datum osvježavanja za ovaj modul
  const effectiveDataDate =
    propLastRefreshedAt ||
    moduleInfo?.lastRefreshedAt ||
    contextDataDate ||
    "2026-09-24T00:00:00";

  useEffect(() => {
    setDataTimeString(formatTimestamp(effectiveDataDate));
  }, [effectiveDataDate]);

  useEffect(() => {
    setModelTimeString(formatTimestamp(datamodelRefreshAt));
  }, [datamodelRefreshAt]);

  if (isFullscreen) return null;

  return (
    <footer
      className={`flex items-center justify-between text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 px-2 py-1 border-t border-slate-200/80 dark:border-[#1E2028] bg-slate-50/80 dark:bg-[#0A0A0C]/80 backdrop-blur-sm select-none shrink-0 ${className}`}
    >
      {/* Lijeva strana: Savjeti, navigacija ili custom djeca */}
      <div className="truncate flex items-center gap-1.5 min-w-0">
        {children ? (
          children
        ) : tipText ? (
          <span className="truncate">{tipText}</span>
        ) : (
          <>
            <span className="hidden sm:inline">
              Savjet: Kliknite na stavku za filtriranje, držite{" "}
            </span>
            <kbd className="hidden sm:inline px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[9.5px]">
              CTRL
            </kbd>
            <span className="hidden sm:inline"> za multi-selekciju.</span>
            <span className="sm:hidden">Kliknite za filter | Dodirnite za sort</span>
          </>
        )}
      </div>

      {/* Desna strana: Status Modula (LIVE / DNEVNO), Refresh Timestamp & Model Info */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2 font-mono text-[9.5px] sm:text-[10px]">

        {/* 1. Bedž statusa modula: LIVE (pulsirajući) ili DNEVNO */}
        {isLive ? (
          <div
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold tracking-wider text-[9px]"
            title={`Modul: ${moduleInfo?.name || "Modul"} | Izvor: ${moduleInfo?.source || "5-minutni Near-Realtime Sync"}`}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <span>LIVE</span>
          </div>
        ) : (
          <div
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-full border border-slate-300/50 dark:border-slate-700/50 bg-slate-200/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 font-medium text-[9px]"
            title={`Modul: ${moduleInfo?.name || "Modul"} | Izvor: ${moduleInfo?.source || "Noćni dnevni batch"}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500"></span>
            <span>DNEVNO</span>
          </div>
        )}

        {/* 2. Datum i vrijeme zadnjeg osvježavanja ovog modula */}
        {dataTimeString && (
          <div
            className="flex items-center gap-1 text-slate-700 dark:text-slate-300 bg-slate-200/60 dark:bg-slate-800/60 px-1.5 py-0.5 rounded border border-slate-300/40 dark:border-slate-700/40"
            title={`Datum i vrijeme zadnjeg osvježavanja podataka za ovaj modul (${moduleInfo?.name || "Modul"})`}
          >
            <Database className={`w-2.5 h-2.5 ${isLive ? "text-emerald-500" : "text-cyan-500"} shrink-0`} />
            <span>
              <span className="hidden sm:inline">{label}: </span>
              {dataTimeString}
            </span>
          </div>
        )}

        {/* 3. Globalni Power BI Semantički Model Refresh Timestamp */}
        {modelTimeString && (
          <div
            className="hidden lg:flex items-center gap-1 text-slate-500 dark:text-slate-400 bg-slate-200/40 dark:bg-slate-800/40 px-1.5 py-0.5 rounded border border-slate-300/30 dark:border-slate-700/30"
            title="Datum i vrijeme kada je Azure Fabric Semantic Model (APEX-FABRIC-DEMO) zadnji put sinhronizovan"
          >
            <RefreshCw className="w-2.5 h-2.5 text-blue-500 shrink-0" />
            <span>
              <span>Model: </span>
              {modelTimeString}
            </span>
          </div>
        )}

      </div>
    </footer>
  );
}
