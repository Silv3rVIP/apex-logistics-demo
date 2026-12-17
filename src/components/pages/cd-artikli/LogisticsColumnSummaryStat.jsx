"use client";

import React, { useState } from "react";
import {
  Package,
  Scale,
  Layers,
  Boxes,
  X,
  BarChart3,
  TrendingUp,
  Sparkles,
  Info,
} from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import { formatEU } from "@/config/tables/cdArtikliTableConfig";

/**
 * Pomoćna ikona za kolonu
 */
function getColumnIcon(iconType) {
  switch (iconType) {
    case "scale":
      return <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
    case "layers":
      return <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />;
    case "pallet":
      return <Boxes className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />;
    case "package":
    default:
      return <Package className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />;
  }
}

/**
 * Prikazuje klasični AVG u zbirnom podnožju tabele sa diskretnim 'ⓘ' indikatorom:
 * 1. Na FOKUS / HOVER odmah prikazuje kompaktni HUD sa svim ključnim vrijednostima bez otvaranja modala
 * 2. Na KLIK otvara puni modal/popover sa detaljnim opisima svakog obračuna (bez prefiksa "Laički opis:")
 */
export function LogisticsColumnSummaryStat({
  stats,
  columnKey,
  title,
  unit = "",
  decimals = 1,
  icon = "package",
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (!stats || !stats.count || stats.avg === undefined || stats.avg === null) {
    return (
      <span className="font-mono text-[9px] text-slate-400 dark:text-slate-500 block text-right">
        -
      </span>
    );
  }

  const formattedAvg = formatEU(stats.avg, decimals);
  const formattedCount = formatEU(stats.count, 0);
  const formattedTotal = formatEU(stats.totalRows, 0);
  const unitSuffix = unit ? ` ${unit}` : "";

  // Brzi HUD sadržaj koji se prikazuje na FOKUS / HOVER bez otvaranja modala
  const quickTooltipContent = (
    <div className="p-1 space-y-1 font-mono text-[9.5px] max-w-[280px]">
      <div className="font-sans font-bold text-[10.5px] text-cyan-700 dark:text-cyan-300 border-b border-slate-200 dark:border-slate-800 pb-0.5 flex items-center justify-between">
        <span className="truncate">{title}</span>
        <span className="text-[8.5px] font-normal text-slate-500 dark:text-slate-400 shrink-0 ml-1">
          n={formattedCount}
        </span>
      </div>

      <div className="space-y-0.5 pt-0.5">
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200">
          <span className="text-slate-500 dark:text-slate-400 font-sans">Klasični AVG:</span>
          <strong className="text-cyan-700 dark:text-cyan-300 font-bold">{formattedAvg}{unitSuffix}</strong>
        </div>
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200">
          <span className="text-slate-500 dark:text-slate-400 font-sans">Prometni udio AVG:</span>
          <strong className="text-emerald-700 dark:text-emerald-400">{formatEU(stats.weightedAvgUdio, decimals)}{unitSuffix}</strong>
        </div>
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200">
          <span className="text-slate-500 dark:text-slate-400 font-sans">Mjeseci AVG:</span>
          <strong className="text-indigo-700 dark:text-indigo-300">{formatEU(stats.weightedAvgMjeseci, decimals)}{unitSuffix}</strong>
        </div>
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200">
          <span className="text-slate-500 dark:text-slate-400 font-sans">MEDIAN (sredina):</span>
          <strong className="text-purple-700 dark:text-purple-300">{formatEU(stats.median, decimals)}{unitSuffix}</strong>
        </div>
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200">
          <span className="text-slate-500 dark:text-slate-400 font-sans">Prometni median:</span>
          <strong className="text-amber-700 dark:text-amber-300">{formatEU(stats.weightedMedianUdio, decimals)}{unitSuffix}</strong>
        </div>
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200">
          <span className="text-slate-500 dark:text-slate-400 font-sans">Mjeseci median:</span>
          <strong className="text-sky-700 dark:text-sky-300">{formatEU(stats.weightedMedianMjeseci, decimals)}{unitSuffix}</strong>
        </div>
        <div className="flex items-center justify-between gap-3 text-slate-800 dark:text-slate-200 border-t border-slate-200 dark:border-slate-800/80 pt-0.5">
          <span className="text-slate-500 dark:text-slate-400 font-sans">Raspon (MIN - MAX):</span>
          <strong className="text-slate-900 dark:text-white">{formatEU(stats.min, decimals)} - {formatEU(stats.max, decimals)}{unitSuffix}</strong>
        </div>
      </div>

      <div className="text-[8.5px] font-sans text-slate-400 dark:text-slate-500 pt-0.5 text-center border-t border-slate-100 dark:border-slate-800">
        Kliknite za puni opis i detalje obračuna
      </div>
    </div>
  );

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip
        content={quickTooltipContent}
        isDisabled={isOpen}
        delay={80}
        side="top"
        align="end"
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="group inline-flex items-center justify-end gap-0.5 px-0.5 py-0.2 rounded hover:bg-cyan-500/15 dark:hover:bg-cyan-500/20 text-slate-900 dark:text-slate-100 font-mono font-bold transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-cyan-500 select-none"
            aria-label={`${title}: Klasični prosjek ${formattedAvg}${unitSuffix}. Kliknite za puni modal, fokusirajte za brzi pregled.`}
          >
            {/* Vrijednost klasičnog AVG sa isprekidanom crtom */}
            <span className="border-b border-dotted border-cyan-600 dark:border-cyan-400 group-hover:border-solid text-[9px] sm:text-[9.5px] tabular-nums tracking-tight">
              {formattedAvg}
              {unitSuffix}
            </span>

            {/* Diskretni indikator 'ⓘ' bez dodatnog teksta koji bi širio kolonu */}
            <span
              aria-hidden="true"
              className="text-[8px] sm:text-[8.5px] font-sans font-bold text-cyan-600 dark:text-cyan-400 opacity-70 group-hover:opacity-100 transition-opacity ml-0.5"
            >
              ⓘ
            </span>
          </button>
        </PopoverTrigger>
      </Tooltip>

      <PopoverContent
        align="end"
        side="top"
        sideOffset={8}
        className="z-[99999] w-[390px] sm:w-[440px] max-w-[94vw] p-0 rounded-2xl border border-slate-200 dark:border-[#222228] bg-white dark:bg-[#111217] shadow-2xl text-slate-900 dark:text-slate-100 overflow-hidden outline-none animate-in fade-in-0 zoom-in-95"
      >
        {/* 1. ZAGLAVLJE MODALA */}
        <div className="flex items-center justify-between p-3.5 pb-3 border-b border-slate-100 dark:border-[#1E1E24] bg-slate-50/80 dark:bg-[#16171d]/80">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-white dark:bg-[#20212b] border border-slate-200 dark:border-slate-800 shrink-0 shadow-sm">
              {getColumnIcon(icon)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                  {title}
                </h4>
                <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30">
                  {columnKey}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Statistika za filtrirani set: <strong className="text-slate-700 dark:text-slate-300">{formattedCount}</strong> od{" "}
                {formattedTotal} artikala ({stats.coveragePct.toFixed(1)}%)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 ml-2"
            title="Zatvori (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 space-y-3 max-h-[75vh] overflow-y-auto [scrollbar-width:thin]">
          {/* 2. GLAVNI BLOK: KLASIČNI AVERAGE */}
          <div className="p-3 rounded-xl bg-cyan-500/10 dark:bg-cyan-950/40 border border-cyan-500/30 shadow-sm">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-[9.5px] uppercase font-bold tracking-wider text-cyan-800 dark:text-cyan-300 flex items-center gap-1">
                  <BarChart3 className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                  Klasični Prosjek (Aritmetička sredina)
                </span>
                <span className="text-2xl font-black font-mono tracking-tight text-cyan-950 dark:text-cyan-100 block mt-0.5">
                  {formattedAvg}
                  <span className="text-xs font-sans font-semibold text-cyan-700 dark:text-cyan-300 ml-1.5">
                    {unit}
                  </span>
                </span>
              </div>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-900 dark:text-cyan-200 border border-cyan-500/40 shrink-0">
                1 artikal = 1 glas
              </span>
            </div>
            <p className="text-[10px] text-cyan-950/90 dark:text-cyan-200/90 leading-relaxed mt-1.5 border-t border-cyan-500/20 pt-1.5">
              Jednostavan prosjek svih filtriranih artikala gdje svaki artikal nosi jednaku važnost, bez obzira da li mu je godišnji promet 10 KM ili 1.000.000 KM.
            </p>
          </div>

          {/* 3. PONDERISANI PROSJECI */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 px-0.5">
              <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Ponderisani prosjeci (sa koeficijentom važnosti)
              </span>
            </div>

            {/* Prosjek baziran na UDIO */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-colors">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Prosjek baziran na prometnom udjelu:
                </span>
                <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 shrink-0">
                  {formatEU(stats.weightedAvgUdio, decimals)}{unitSuffix}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-normal mt-1">
                Artikli sa većim prodajnim prometom donose srazmjerno veći koeficijent. Prikazuje realni prosjek pakovanja koje fizički najviše cirkuliše kroz distributivni centar.
              </p>
            </div>

            {/* Prosjek baziran na mjesecima prodaje */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 transition-colors">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  Prosjek baziran na mjesecima prodaje:
                </span>
                <span className="text-sm font-bold font-mono text-indigo-600 dark:text-indigo-400 shrink-0">
                  {formatEU(stats.weightedAvgMjeseci, decimals)}{unitSuffix}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-normal mt-1">
                Ponderisan vremenskim kontinuitetom: artikli prodavani kroz svih 12 mjeseci imaju veći uticaj od sezonskih artikala koji su se pojavili samo 1-2 mjeseca.
              </p>
            </div>
          </div>

          {/* 4. MEDIJANI (SREDNJA VRIJEDNOST - 50% RASPODJELE) */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 px-0.5">
              <TrendingUp className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Medijani (Srednja vrijednost - 50% raspodjele)
              </span>
            </div>

            {/* Klasični medijan */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800 hover:border-purple-500/40 transition-colors">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                  MEDIAN (Klasična srednja vrijednost):
                </span>
                <span className="text-sm font-bold font-mono text-purple-600 dark:text-purple-400 shrink-0">
                  {formatEU(stats.median, decimals)}{unitSuffix}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-normal mt-1">
                Tačna sredina poretka: tačno 50% artikala ima manju, a 50% veću vrijednost od ove. Otporan na greške i ekstremne skokove u podacima.
              </p>
            </div>

            {/* Median baziran na UDIO */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 transition-colors">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Median baziran na prometnom udjelu:
                </span>
                <span className="text-sm font-bold font-mono text-amber-600 dark:text-amber-400 shrink-0">
                  {formatEU(stats.weightedMedianUdio, decimals)}{unitSuffix}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-normal mt-1">
                Vrijednost na kojoj se lomi tačno 50% novčanog prometa: polovina cjelokupnog prometa CD-a ostvarena je na artiklima sa ovom ili manjom vrijednošću.
              </p>
            </div>

            {/* Median baziran na mjesecima prodaje */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800 hover:border-sky-500/40 transition-colors">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10.5px] font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                  Median baziran na mjesecima prodaje:
                </span>
                <span className="text-sm font-bold font-mono text-sky-600 dark:text-sky-400 shrink-0">
                  {formatEU(stats.weightedMedianMjeseci, decimals)}{unitSuffix}
                </span>
              </div>
              <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-normal mt-1">
                Tačka u kojoj je akumulirano 50% ukupnih aktivnih mjeseci prodaje artikala kroz godinu.
              </p>
            </div>
          </div>

          {/* 5. EKSTREMI: MIN & MAX */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            {/* MIN */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  MIN (Najmanje &gt; 0)
                </span>
              </div>
              <span className="text-base font-bold font-mono text-slate-900 dark:text-slate-100 block mt-0.5">
                {formatEU(stats.min, decimals)}{unitSuffix}
              </span>
              {stats.minArticle && (
                <p
                  className="text-[9px] text-slate-500 dark:text-slate-400 truncate mt-1"
                  title={`Artikal: [${stats.minArticle.sifra}] ${stats.minArticle.naziv}`}
                >
                  [{stats.minArticle.sifra}] {stats.minArticle.naziv}
                </p>
              )}
            </div>

            {/* MAX */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#16171e] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  MAX (Najviše)
                </span>
              </div>
              <span className="text-base font-bold font-mono text-slate-900 dark:text-slate-100 block mt-0.5">
                {formatEU(stats.max, decimals)}{unitSuffix}
              </span>
              {stats.maxArticle && (
                <p
                  className="text-[9px] text-slate-500 dark:text-slate-400 truncate mt-1"
                  title={`Artikal: [${stats.maxArticle.sifra}] ${stats.maxArticle.naziv}`}
                >
                  [{stats.maxArticle.sifra}] {stats.maxArticle.naziv}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 6. PODNOŽJE MODALA SA NAPOMENOM */}
        <div className="p-2.5 px-3.5 bg-slate-100/80 dark:bg-[#16171d] border-t border-slate-200 dark:border-[#1E1E24] text-[9px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Info className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
            Isključene nulte/nepotpune vrijednosti radi tačnosti statistike.
          </span>
          <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
            n = {formattedCount}
          </span>
        </div>
      </PopoverContent>
    </Popover>
  );
}
export default LogisticsColumnSummaryStat;
