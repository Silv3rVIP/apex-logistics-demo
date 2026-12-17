"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Calendar,
  Warehouse,
  MapPin,
  Sparkles,
  ArrowUpRight,
  Filter,
  BarChart3,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { formatNumberEU } from "@/lib/utils";

export function SimulatorTimelineView({
  timeline = [],
  nvKol = "NV",
  selectedZona = "Sve",
  selectedRegion = "Sve",
}) {
  const isNV = nvKol === "NV";
  const unit = isNV ? "KM" : "kom";

  const [viewMode, setViewMode] = useState("all"); // 'all' (2021-2030), 'historical' (2021-2026), 'projections' (2027-2030)
  const [tableGranularity, setTableGranularity] = useState("annual"); // 'annual' | 'monthly'

  // Filtrirani podaci prema horizontu
  const filteredTimeline = useMemo(() => {
    if (!timeline || timeline.length === 0) return [];
    if (viewMode === "historical") {
      return timeline.filter((t) => t.godina <= 2026);
    }
    if (viewMode === "projections") {
      return timeline.filter((t) => t.godina >= 2027);
    }
    return timeline;
  }, [timeline, viewMode]);

  // Dinamičko pronalaženje tačke početka prognoze
  const firstForecastItem = useMemo(() => {
    return (timeline || []).find((t) => t.isForecast);
  }, [timeline]);

  const lastActualItem = useMemo(() => {
    const actuals = (timeline || []).filter((t) => !t.isForecast);
    return actuals.length > 0 ? actuals[actuals.length - 1] : null;
  }, [timeline]);

  // Godišnje agregacije (2024 .. 2029)
  const annualSummary = useMemo(() => {
    const map = new Map();
    (timeline || []).forEach((t) => {
      const y = t.godina;
      if (!map.has(y)) {
        map.set(y, {
          godina: y,
          cdTotal: 0,
          ambTotal: 0,
          prodajaTotal: 0,
          actualMonthsCount: 0,
          forecastMonthsCount: 0,
          minActualMonth: 12,
          maxActualMonth: 0,
          minForecastMonth: 12,
          maxForecastMonth: 0,
          monthsCount: 0,
        });
      }
      const entry = map.get(y);
      entry.cdTotal += t.cdBase;
      entry.ambTotal += t.ambBase;
      entry.prodajaTotal += t.prodajaBase;
      entry.monthsCount += 1;

      if (t.isForecast) {
        entry.forecastMonthsCount += 1;
        if (t.mjesec < entry.minForecastMonth) entry.minForecastMonth = t.mjesec;
        if (t.mjesec > entry.maxForecastMonth) entry.maxForecastMonth = t.mjesec;
      } else {
        entry.actualMonthsCount += 1;
        if (t.mjesec < entry.minActualMonth) entry.minActualMonth = t.mjesec;
        if (t.mjesec > entry.maxActualMonth) entry.maxActualMonth = t.mjesec;
      }
    });

    const list = Array.from(map.values()).sort((a, b) => a.godina - b.godina);
    return list.map((y, idx) => {
      const total = y.cdTotal + y.ambTotal;
      const cdShare = total > 0 ? (y.cdTotal / total) * 100 : 0;
      const prevYear = idx > 0 ? list[idx - 1] : null;
      const prevTotal = prevYear ? prevYear.cdTotal + prevYear.ambTotal : 0;
      const yoyGrowth = prevTotal > 0 ? ((total - prevTotal) / prevTotal) * 100 : 0;
      const cdGrowth = prevYear && prevYear.cdTotal > 0 ? ((y.cdTotal - prevYear.cdTotal) / prevYear.cdTotal) * 100 : 0;

      const totalMonths = y.actualMonthsCount + y.forecastMonthsCount;
      const isPureActual = y.forecastMonthsCount === 0;
      const isPureForecast = y.actualMonthsCount === 0;
      const isHybrid = y.actualMonthsCount > 0 && y.forecastMonthsCount > 0;
      const forecastPct = totalMonths > 0 ? (y.forecastMonthsCount / totalMonths) * 100 : 0;
      const actualPct = totalMonths > 0 ? (y.actualMonthsCount / totalMonths) * 100 : 0;

      let statusBadgeLabel = "Stvarno";
      let statusDetailLabel = `${y.actualMonthsCount}/12 mj`;
      if (isHybrid) {
        statusBadgeLabel = "Stvarno + Prognoza";
        statusDetailLabel = `1–${y.maxActualMonth} mj stv. · ${y.minForecastMonth}–12 mj prog.`;
      } else if (isPureForecast) {
        statusBadgeLabel = "Prognoza";
        statusDetailLabel = "12/12 mj · Model";
      }

      return {
        ...y,
        total,
        cdShare,
        yoyGrowth,
        cdGrowth,
        isPureActual,
        isPureForecast,
        isHybrid,
        forecastPct,
        actualPct,
        statusBadgeLabel,
        statusDetailLabel,
      };
    });
  }, [timeline]);

  // Filtrirane godišnje agregacije prema horizontu (Historija / Projekcije / Kompletan Horizont)
  const filteredAnnualSummary = useMemo(() => {
    if (!annualSummary || annualSummary.length === 0) return [];
    if (viewMode === "historical") {
      return annualSummary.filter((y) => y.godina <= 2026);
    }
    if (viewMode === "projections") {
      return annualSummary.filter((y) => y.godina >= 2027);
    }
    return annualSummary;
  }, [annualSummary, viewMode]);

  // Prilagođeni Tooltip za grafikone sa potpunim bosanskim dijakritičkim znakovima
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const item = payload[0]?.payload;
    if (!item) return null;

    return (
      <div className="bg-white/95 dark:bg-slate-900/95 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-md text-xs font-sans min-w-[220px]">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-2">
          <span className="font-bold text-slate-800 dark:text-slate-100 font-mono">
            {item.periodLabel || `${item.mjesec}/${item.godina}`}
          </span>
          <Badge
            variant={item.isForecast ? "outline" : "default"}
            className={`text-[10px] ${
              item.isForecast
                ? "text-purple-600 border-purple-500/40 bg-purple-500/10"
                : "bg-blue-600 text-white"
            }`}
          >
            {item.tipPodatka || (item.isForecast ? "Prognoza" : "Stvarno")}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
              CD (Centralna Distribucija):
            </span>
            <strong className="font-mono text-cyan-600 dark:text-cyan-400">
              {formatNumberEU(item.cdBase, 0)} {unit}
            </strong>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              Ambulanta (Direktno):
            </span>
            <strong className="font-mono text-emerald-600 dark:text-emerald-400">
              {formatNumberEU(item.ambBase, 0)} {unit}
            </strong>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 font-semibold">
            <span className="text-slate-700 dark:text-slate-300">Ukupno:</span>
            <strong className="font-mono text-slate-900 dark:text-white">
              {formatNumberEU(item.totalDistribucija, 0)} {unit}
            </strong>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px] text-purple-600 dark:text-purple-400">
            <span>Učešće CD Skladišta:</span>
            <strong className="font-mono">{item.cdSharePct.toFixed(1)}%</strong>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto space-y-4 p-2 sm:p-3 bg-slate-50/50 dark:bg-slate-950/50 rounded-xl border border-slate-200 dark:border-slate-800 animate-fadeIn">
      {/* Zaglavlje Vremenske Serije sa filterima */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              Historijski Podaci (2021-2026) & Projekcije (2027-2030)
              <Badge variant="outline" className="text-[10px] font-mono text-cyan-600 border-cyan-500/30">
                CD vs Ambulanta
              </Badge>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Mjesečna dinamika centralizacije distribucije, stope rasta i prognoza volumena po godinama (2021–2030)
            </p>
          </div>
        </div>

        {/* Filteri horizonta & tabele */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                viewMode === "all"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Kompletan Horizont (10 god: 2021-2030)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("historical")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                viewMode === "historical"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Historija (2021-2026)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("projections")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                viewMode === "projections"
                  ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Projekcije (2027-2030)
            </button>
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setTableGranularity("annual")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                tableGranularity === "annual"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Godišnji Pregled
            </button>
            <button
              type="button"
              onClick={() => setTableGranularity("monthly")}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                tableGranularity === "monthly"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Mjesečna Matrica
            </button>
          </div>
        </div>
      </div>

      {/* Godišnje KPI Kartice */}
      <div
        className={`grid gap-2.5 ${
          filteredAnnualSummary.length <= 4
            ? "grid-cols-2 sm:grid-cols-4"
            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
        }`}
      >
        {filteredAnnualSummary.map((y) => (
          <div
            key={y.godina}
            className={`p-3 rounded-xl border transition-all shadow-sm relative overflow-hidden flex flex-col justify-between ${
              y.isHybrid
                ? "bg-gradient-to-r from-white via-white via-70% to-purple-500/[0.08] dark:from-slate-900 dark:via-slate-900 dark:via-70% dark:to-purple-950/25 border-slate-200 dark:border-slate-800 hover:border-purple-400/50"
                : y.isPureForecast
                ? "bg-purple-500/[0.04] dark:bg-purple-950/20 border-purple-500/30"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono font-bold text-xs text-slate-800 dark:text-slate-100">
                  {y.godina}
                </span>
                {y.isHybrid ? (
                  <Badge
                    variant="outline"
                    className="text-[9px] px-1.5 py-0 border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 font-medium"
                    title={`Stvarno: ${y.actualMonthsCount} mjeseci, Prognoza: ${y.forecastMonthsCount} mjeseci`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mr-1 inline-block" />
                    <span>Stvarno</span>
                    <span className="text-purple-400 mx-0.5">+</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-1 inline-block" />
                    <span>Prognoza</span>
                  </Badge>
                ) : y.isPureForecast ? (
                  <Badge
                    variant="outline"
                    className="text-[9px] px-1.5 py-0 text-purple-600 dark:text-purple-400 border-purple-500/40 bg-purple-500/10"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 mr-1 inline-block" /> Prognoza
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="text-[9px] px-1.5 py-0 text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mr-1 inline-block" /> Stvarno
                  </Badge>
                )}
              </div>

              {/* Podnaslov perioda (tačan raspon stvarnih i prognoznih mjeseci) */}
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-1.5 flex items-center justify-between">
                <span>{y.statusDetailLabel}</span>
                {y.isHybrid && (
                  <span className="text-[9px] text-purple-600 dark:text-purple-400 font-semibold">
                    {y.forecastMonthsCount}/12 prog.
                  </span>
                )}
              </div>

              <div className="space-y-0.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">CD:</span>
                  <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
                    {formatNumberEU(y.cdTotal, 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amb:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    {formatNumberEU(y.ambTotal, 0)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-100 dark:border-slate-800 font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">CD Učešće:</span>
                  <span className="font-mono text-purple-600 dark:text-purple-400">
                    {y.cdShare.toFixed(1)}%
                  </span>
                </div>
                {y.yoyGrowth !== 0 && (
                  <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
                    <span>YoY rast:</span>
                    <span className={`font-mono ${y.yoyGrowth >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                      {y.yoyGrowth >= 0 ? "+" : ""}{y.yoyGrowth.toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Donji segmentirani vizualni indikator (Stvarno vs Prognoza srazmjer) */}
            <div
              className="w-full h-1 flex rounded-full overflow-hidden mt-2 bg-slate-100 dark:bg-slate-800"
              title={
                y.isHybrid
                  ? `Stvarno: ${y.actualMonthsCount} mj (${y.actualPct.toFixed(0)}%) | Prognoza: ${y.forecastMonthsCount} mj (${y.forecastPct.toFixed(0)}%)`
                  : y.isPureForecast
                  ? "Prognoza: 100% (Model)"
                  : "Stvarno: 100% (Realizacija)"
              }
            >
              {y.isHybrid ? (
                <>
                  <div className="bg-cyan-500 h-full" style={{ width: `${y.actualPct}%` }} />
                  <div className="bg-purple-500 h-full" style={{ width: `${y.forecastPct}%` }} />
                </>
              ) : y.isPureForecast ? (
                <div className="bg-purple-500/70 h-full w-full" />
              ) : (
                <div className="bg-cyan-500/70 h-full w-full" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Interaktivni Vremenski Grafikon (Area + Line) */}
      <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-600" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Mjesečna Distribucija: CD vs Ambulanta (2024 - 2029)
            </h4>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-cyan-600">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" /> CD Skladište
            </span>
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Ambulanta (Direktno)
            </span>
            <span className="flex items-center gap-1.5 text-purple-600">
              <span className="w-2.5 h-1 bg-purple-500 inline-block" /> % Učešće CD-a
            </span>
            {lastActualItem && (
              <span className="text-[10px] text-slate-400 pl-1 border-l border-slate-200 dark:border-slate-700">
                Stvarno do: <strong className="text-slate-700 dark:text-slate-300">{lastActualItem.periodLabel}</strong>
              </span>
            )}
          </div>
        </div>

        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={filteredTimeline} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis
                dataKey="periodLabel"
                tick={{ fontSize: 10 }}
                interval={filteredTimeline.length > 36 ? 3 : 1}
              />
              <YAxis
                yAxisId="left"
                tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
                tick={{ fontSize: 10 }}
                width={45}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 10 }}
                width={35}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Dinamička razdjelna linija tačke početka prognoze */}
              {firstForecastItem && (
                <ReferenceLine
                  x={firstForecastItem.periodLabel}
                  yAxisId="left"
                  stroke="#a855f7"
                  strokeDasharray="4 4"
                  label={{
                    value: `Početak Prognoze (${firstForecastItem.periodLabel})`,
                    position: "top",
                    fill: "#a855f7",
                    fontSize: 10,
                    fontWeight: "bold",
                  }}
                />
              )}

              <Area
                yAxisId="left"
                type="monotone"
                dataKey="cdBase"
                name="CD Distribucija"
                fill="#06b6d4"
                fillOpacity={0.25}
                stroke="#0891b2"
                strokeWidth={2}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="ambBase"
                name="Ambulantna Dostava"
                fill="#10b981"
                fillOpacity={0.15}
                stroke="#059669"
                strokeWidth={2}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cdSharePct"
                name="Učešće CD-a (%)"
                stroke="#9333ea"
                strokeWidth={2.5}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detaljna Tabela: Godišnji vs Mjesečni Pregled */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#14151B] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-purple-600" />
            {tableGranularity === "annual" ? "Godišnja Matrica Učešća i Rasta" : "Mjesečni Detaljni Zapis"}
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            Prikazano: {isNV ? "Nabavna Vrijednost (KM)" : "Količina (kom)"}
          </span>
        </div>

        <div className="overflow-x-auto">
          {tableGranularity === "annual" ? (
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-mono text-[11px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Godina</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">CD Skladište ({unit})</th>
                  <th className="py-2.5 px-3 text-right">Ambulanta ({unit})</th>
                  <th className="py-2.5 px-3 text-right">Ukupno ({unit})</th>
                  <th className="py-2.5 px-3 text-right">Učešće CD-a (%)</th>
                  <th className="py-2.5 px-3 text-right">Godišnji Rast CD-a</th>
                  <th className="py-2.5 px-3 text-right">Ukupni YoY Rast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                {filteredAnnualSummary.map((y) => (
                  <tr
                    key={y.godina}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                      y.isForecast ? "bg-purple-500/[0.02]" : ""
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold font-mono text-slate-800 dark:text-slate-100">
                      {y.godina}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant={y.isForecast ? "outline" : "secondary"}
                        className={`text-[10px] ${
                          y.isForecast ? "text-purple-600 border-purple-500/40" : "text-slate-600"
                        }`}
                      >
                        {y.isForecast ? "Prognoza" : "Stvarno"}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-cyan-600 dark:text-cyan-400">
                      {formatNumberEU(y.cdTotal, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {formatNumberEU(y.ambTotal, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                      {formatNumberEU(y.total, 0)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-purple-600 dark:text-purple-400">
                      {y.cdShare.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {y.cdGrowth !== 0 ? (
                        <span className={y.cdGrowth >= 0 ? "text-cyan-600 font-bold" : "text-rose-500"}>
                          {y.cdGrowth >= 0 ? "+" : ""}{y.cdGrowth.toFixed(1)}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {y.yoyGrowth !== 0 ? (
                        <span className={y.yoyGrowth >= 0 ? "text-emerald-600 font-bold" : "text-rose-500"}>
                          {y.yoyGrowth >= 0 ? "+" : ""}{y.yoyGrowth.toFixed(1)}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-mono text-[11px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Period</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">CD Skladište ({unit})</th>
                  <th className="py-2.5 px-3 text-right">Ambulanta ({unit})</th>
                  <th className="py-2.5 px-3 text-right">Ukupno ({unit})</th>
                  <th className="py-2.5 px-3 text-right">Učešće CD-a (%)</th>
                  <th className="py-2.5 px-3 text-right">Prodaja ({unit})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                {filteredTimeline.map((m, i) => (
                  <tr
                    key={i}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                      m.isForecast ? "bg-purple-500/[0.02]" : ""
                    }`}
                  >
                    <td className="py-2 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                      {m.periodLabel}
                    </td>
                    <td className="py-2 px-3">
                      <Badge
                        variant={m.isForecast ? "outline" : "secondary"}
                        className={`text-[9px] ${
                          m.isForecast ? "text-purple-600 border-purple-500/40" : "text-slate-600"
                        }`}
                      >
                        {m.tipPodatka}
                      </Badge>
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-cyan-600 dark:text-cyan-400">
                      {formatNumberEU(m.cdBase, 0)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400">
                      {formatNumberEU(m.ambBase, 0)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                      {formatNumberEU(m.totalDistribucija, 0)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-purple-600 dark:text-purple-400">
                      {m.cdSharePct.toFixed(1)}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-600 dark:text-slate-300">
                      {formatNumberEU(m.prodajaBase, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
