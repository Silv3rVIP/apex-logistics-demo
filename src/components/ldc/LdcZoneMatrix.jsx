"use client";

import React, { useMemo } from "react";
import { Layers, Warehouse, Database, CheckCircle, Flame, PieChart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WmsZoneBadge } from "@/components/shared";
import { getWmsZoneDescription } from "@/config/wmsZones";

export function LdcZoneMatrix({ warehouse }) {
  const zones = useMemo(() => warehouse?.zones || [], [warehouse]);

  const totals = useMemo(() => {
    return zones.reduce(
      (acc, z) => {
        acc.skladisnih += z.skladisnih || 0;
        acc.komisionih += z.komisionih || 0;
        acc.pod += z.pod || 0;
        acc.total += z.total || 0;
        return acc;
      },
      { skladisnih: 0, komisionih: 0, pod: 0, total: 0 }
    );
  }, [zones]);

  return (
    <div className="space-y-4">
      {/* Zone Overview Table Card */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70">
        <CardContent className="p-0">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Struktura Kapaciteta po Zonama i Nivoima — {warehouse?.name}
              </h3>
            </div>
            <Badge variant="secondary" className="text-[11px] font-mono">
              Ukupno: {new Intl.NumberFormat("bs-BA").format(totals.total)} Paletnih Mjesta
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Nivo</th>
                  <th className="py-2.5 px-3 font-semibold">Zona</th>
                  <th className="py-2.5 px-3 font-semibold">Opis i Asortiman</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Skladišnih (SK)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Komisionih (KOM)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Pod (Prijem/Otp.)</th>
                  <th className="py-2.5 px-3 font-semibold text-right font-bold text-cyan-600 dark:text-cyan-400">
                    UKUPNO
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right">Udio (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {zones.map((z) => {
                  const share = totals.total > 0 ? ((z.total / totals.total) * 100).toFixed(1) : 0;
                  return (
                    <tr key={z.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200 uppercase">
                        {z.level === "prizemlje" ? "Prizemlje" : z.level === "plat_7m" ? "Plat. 7M" : "Plat. 11M"}
                      </td>
                      <td className="py-2.5 px-3 font-bold">
                        <WmsZoneBadge code={z.code} size="md" />
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 font-sans">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{getWmsZoneDescription(z.code) || z.name}</span>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">{z.description}</p>
                      </td>
                      <td className="py-2.5 px-3 text-right text-indigo-600 dark:text-indigo-400 font-bold">
                        {new Intl.NumberFormat("bs-BA").format(z.skladisnih)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-600 dark:text-amber-400 font-bold">
                        {new Intl.NumberFormat("bs-BA").format(z.komisionih)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-600 dark:text-emerald-400">
                        {z.pod === 0 ? "—" : new Intl.NumberFormat("bs-BA").format(z.pod)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-cyan-600 dark:text-cyan-400">
                        {new Intl.NumberFormat("bs-BA").format(z.total)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold">
                          {share}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-100/90 dark:bg-slate-950 font-bold text-slate-900 dark:text-white border-t-2 border-slate-300 dark:border-slate-700">
                <tr>
                  <td colSpan={3} className="py-3 px-3 uppercase tracking-wider">
                    UKUPNO LDC KAPACITET
                  </td>
                  <td className="py-3 px-3 text-right text-indigo-600 dark:text-indigo-400">
                    {new Intl.NumberFormat("bs-BA").format(totals.skladisnih)}
                  </td>
                  <td className="py-3 px-3 text-right text-amber-600 dark:text-amber-400">
                    {new Intl.NumberFormat("bs-BA").format(totals.komisionih)}
                  </td>
                  <td className="py-3 px-3 text-right text-emerald-600 dark:text-emerald-400">
                    {new Intl.NumberFormat("bs-BA").format(totals.pod)}
                  </td>
                  <td className="py-3 px-3 text-right text-cyan-600 dark:text-cyan-400 text-sm">
                    {new Intl.NumberFormat("bs-BA").format(totals.total)}
                  </td>
                  <td className="py-3 px-3 text-right">100.0%</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
