"use client";

import React from "react";
import { GitCompare, TrendingUp, CheckCircle, Split, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PICKING_COMPARISON_DATA } from "@/data/ldcLayoutData";

export function LdcPickingComparison() {
  return (
    <div className="space-y-4">
      {/* Intro Header */}
      <div className="bg-white/70 dark:bg-slate-900/70 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Komparativna Analiza Komisionih Pozicija: LDC Sarajevo vs. LDC Tuzla
            </h3>
            <p className="text-xs text-slate-500">
              Usporedba distribucije po tipovima modula (Puno paletno 1#, 1/2, /6, /8 i Protočne pozicije)
            </p>
          </div>
        </div>

        <Badge variant="outline" className="text-xs font-mono text-cyan-600 border-cyan-500/30">
          Excel Sheet: Obr.KomPoz
        </Badge>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 dark:bg-cyan-950/20 shadow-sm text-left">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-xs text-slate-900 dark:text-white uppercase font-mono">PREHRANA</span>
            <span className="text-xs font-bold text-emerald-500">+25.2% TZ</span>
          </div>
          <p className="text-[11px] text-slate-500 mb-2">Ambijentalna suha prehrana i piće</p>
          <div className="text-xs font-mono space-y-1 text-slate-600 dark:text-slate-300">
            <div className="flex justify-between">
              <span>LDC Sarajevo:</span>
              <span className="font-bold">4,864 kom.</span>
            </div>
            <div className="flex justify-between">
              <span>LDC Tuzla:</span>
              <span className="font-bold text-cyan-600 dark:text-cyan-400">6,089 kom.</span>
            </div>
            <div className="flex justify-between text-[11px] text-emerald-600 pt-1 border-t border-slate-200 dark:border-slate-800">
              <span>Puna paletna (1#):</span>
              <span className="font-bold">+38.6% veći kapacitet u TZ</span>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/5 dark:bg-blue-950/20 shadow-sm text-left">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-xs text-slate-900 dark:text-white uppercase font-mono">SVJEŽE</span>
            <span className="text-xs font-bold text-emerald-500">+108.2% TZ</span>
          </div>
          <p className="text-[11px] text-slate-500 mb-2">Hlađene komore 1 i 2 (Meso i Mliječni)</p>
          <div className="text-xs font-mono space-y-1 text-slate-600 dark:text-slate-300">
            <div className="flex justify-between">
              <span>LDC Sarajevo:</span>
              <span className="font-bold">1,191 kom.</span>
            </div>
            <div className="flex justify-between">
              <span>LDC Tuzla:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">2,480 kom.</span>
            </div>
            <div className="flex justify-between text-[11px] text-emerald-600 pt-1 border-t border-slate-200 dark:border-slate-800">
              <span>Polu-paletna (1/2):</span>
              <span className="font-bold">+133.6% veći kapacitet u TZ</span>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-pink-500/30 bg-pink-500/5 dark:bg-pink-950/20 shadow-sm text-left">
          <div className="flex justify-between items-center mb-1">
            <span className="font-bold text-xs text-slate-900 dark:text-white uppercase font-mono">HEMIJA</span>
            <span className="text-xs font-bold text-emerald-500">+25.9% TZ</span>
          </div>
          <p className="text-[11px] text-slate-500 mb-2">Kućna hemija, kozmetika i supstrati</p>
          <div className="text-xs font-mono space-y-1 text-slate-600 dark:text-slate-300">
            <div className="flex justify-between">
              <span>LDC Sarajevo:</span>
              <span className="font-bold">3,586 kom.</span>
            </div>
            <div className="flex justify-between">
              <span>LDC Tuzla:</span>
              <span className="font-bold text-pink-600 dark:text-pink-400">4,516 kom.</span>
            </div>
            <div className="flex justify-between text-[11px] text-emerald-600 pt-1 border-t border-slate-200 dark:border-slate-800">
              <span>Šestinski modul (/6):</span>
              <span className="font-bold">+34.1% veći kapacitet u TZ</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full Comparison Table */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Tip Pozicije</th>
                  <th className="py-2.5 px-3 font-semibold text-right" colSpan={3}>
                    PREHRANA (SA &bull; TZ &bull; Razlika)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right" colSpan={3}>
                    SVJEŽE (SA &bull; TZ &bull; Razlika)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right" colSpan={3}>
                    HEMIJA (SA &bull; TZ &bull; Razlika)
                  </th>
                </tr>
                <tr className="text-[10px] bg-slate-50 dark:bg-slate-900 text-slate-500">
                  <th className="py-1 px-3"></th>
                  <th className="py-1 px-3 text-right">SA</th>
                  <th className="py-1 px-3 text-right">TZ</th>
                  <th className="py-1 px-3 text-right">Diff</th>
                  <th className="py-1 px-3 text-right">SA</th>
                  <th className="py-1 px-3 text-right">TZ</th>
                  <th className="py-1 px-3 text-right">Diff</th>
                  <th className="py-1 px-3 text-right">SA</th>
                  <th className="py-1 px-3 text-right">TZ</th>
                  <th className="py-1 px-3 text-right">Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {PICKING_COMPARISON_DATA.map((row, idx) => {
                  const isTotal = idx === PICKING_COMPARISON_DATA.length - 1;
                  return (
                    <tr
                      key={row.tip}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                        isTotal ? "font-bold bg-slate-100/80 dark:bg-slate-950 text-slate-900 dark:text-white" : ""
                      }`}
                    >
                      <td className="py-2.5 px-3 font-semibold">{row.tip}</td>
                      {/* Prehrana */}
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-400">
                        {new Intl.NumberFormat("bs-BA").format(row.prehranaSA)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-cyan-600 dark:text-cyan-400">
                        {new Intl.NumberFormat("bs-BA").format(row.prehranaTZ)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-600 dark:text-emerald-400">
                        {row.prehranaDiff}
                      </td>
                      {/* Svježe */}
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-400">
                        {new Intl.NumberFormat("bs-BA").format(row.svjezeSA)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-blue-600 dark:text-blue-400">
                        {new Intl.NumberFormat("bs-BA").format(row.svjezeTZ)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-600 dark:text-emerald-400">
                        {row.svjezeDiff}
                      </td>
                      {/* Hemija */}
                      <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-400">
                        {new Intl.NumberFormat("bs-BA").format(row.hemijaSA)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-pink-600 dark:text-pink-400">
                        {new Intl.NumberFormat("bs-BA").format(row.hemijaTZ)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-600 dark:text-emerald-400">
                        {row.hemijaDiff}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
