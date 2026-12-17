"use client";

import React from "react";
import { Clock, AlertTriangle, CheckCircle, Truck, PackageCheck } from "lucide-react";

export function TslTimelineBottlenecks({ timeline = [], summary = {}, className = "" }) {
  const {
    avgCekanjeMin = 0,
    avgUtovarMin = 0,
    avgDostavaMin = 0,
  } = summary;

  const totalCycleMin = avgCekanjeMin + avgUtovarMin + avgDostavaMin;
  const cekanjePct = totalCycleMin > 0 ? (avgCekanjeMin / totalCycleMin) * 100 : 0;
  const utovarPct = totalCycleMin > 0 ? (avgUtovarMin / totalCycleMin) * 100 : 0;
  const dostavaPct = totalCycleMin > 0 ? (avgDostavaMin / totalCycleMin) * 100 : 0;

  // Format minutes into hours & mins
  const formatDuration = (mins) => {
    if (!mins || isNaN(mins)) return "0m";
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 1. Cycle Phases & Bottleneck Split */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              Analiza Uskih Grla & Ciklus Transporta
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 font-semibold">
            Ukupni ciklus: <strong className="text-slate-900 dark:text-white">{formatDuration(totalCycleMin)}</strong>
          </span>
        </div>

        {/* Phase Breakdown Visual Bar */}
        <div className="w-full h-5 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden flex mb-3 shadow-inner">
          <div
            style={{ width: `${cekanjePct}%` }}
            className="bg-amber-500 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all"
            title={`Čekanje na rampi: ${formatDuration(avgCekanjeMin)} (${cekanjePct.toFixed(1)}%)`}
          >
            {cekanjePct > 12 && `${cekanjePct.toFixed(0)}%`}
          </div>
          <div
            style={{ width: `${utovarPct}%` }}
            className="bg-blue-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all"
            title={`Trajanje utovara: ${formatDuration(avgUtovarMin)} (${utovarPct.toFixed(1)}%)`}
          >
            {utovarPct > 12 && `${utovarPct.toFixed(0)}%`}
          </div>
          <div
            style={{ width: `${dostavaPct}%` }}
            className="bg-emerald-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all"
            title={`Trajanje dostave: ${formatDuration(avgDostavaMin)} (${dostavaPct.toFixed(1)}%)`}
          >
            {dostavaPct > 12 && `${dostavaPct.toFixed(0)}%`}
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40">
            <div className="flex items-center justify-between text-amber-800 dark:text-amber-300 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-600" /> 1. Čekanje Transporta
              </span>
              <span className="text-[10.5px] font-mono font-bold">{cekanjePct.toFixed(0)}%</span>
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {formatDuration(avgCekanjeMin)}
            </div>
            <p className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Vrijeme od pripreme paleta na rampi do početka utovara
            </p>
          </div>

          <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-800/40">
            <div className="flex items-center justify-between text-blue-800 dark:text-blue-300 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <PackageCheck className="w-3 h-3 text-blue-600" /> 2. Trajanje Utovara
              </span>
              <span className="text-[10.5px] font-mono font-bold">{utovarPct.toFixed(0)}%</span>
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {formatDuration(avgUtovarMin)}
            </div>
            <p className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Vrijeme manipulacije viljuškara i fizičkog slaganja u vozilo
            </p>
          </div>

          <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40">
            <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <Truck className="w-3 h-3 text-emerald-600" /> 3. Trajanje Dostave
              </span>
              <span className="text-[10.5px] font-mono font-bold">{dostavaPct.toFixed(0)}%</span>
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {formatDuration(avgDostavaMin)}
            </div>
            <p className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Vrijeme vožnje od polaska sa skladišta do zadnjeg istovara
            </p>
          </div>
        </div>
      </div>

      {/* 2. Timeline Dynamic Trend Table */}
      {timeline && timeline.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
          <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            Dnevna Dinamika Isporuka & Popunjenosti
          </h3>

          <div className="max-h-72 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/80 sticky top-0 border-b border-slate-200 dark:border-slate-700 text-[10px] uppercase font-bold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="py-1.5 px-3">Datum</th>
                  <th className="py-1.5 px-3 text-right">Broj TL</th>
                  <th className="py-1.5 px-3 text-right">Isporučeno Paleta</th>
                  <th className="py-1.5 px-3 text-right">Pređeni km</th>
                  <th className="py-1.5 px-3 text-right">Load %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono text-[10.5px]">
                {timeline.map((t, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-1.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{t.date}</td>
                    <td className="py-1.5 px-3 text-right text-slate-700 dark:text-slate-300">{t.brojTl}</td>
                    <td className="py-1.5 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {Number(t.palete).toLocaleString("bs-BA", { maximumFractionDigits: 1 })}
                    </td>
                    <td className="py-1.5 px-3 text-right text-slate-600 dark:text-slate-400">
                      {Number(t.km).toLocaleString("bs-BA")} km
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[9.5px] ${
                          t.loadCapacityPercent >= 85
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                            : t.loadCapacityPercent >= 70
                            ? "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300"
                            : "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300"
                        }`}
                      >
                        {t.loadCapacityPercent}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
