"use client";

import React, { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
} from "recharts";
import {
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  Layers,
  ArrowUpRight,
  Truck,
  Sparkles,
  Percent,
  HelpCircle,
  PackageCheck,
  CheckCircle2,
  Info,
  Warehouse,
  Boxes,
  Zap,
} from "lucide-react";
import { formatNumberEU, formatPercentEU } from "./CdisMatrixVisual";
import { Tooltip } from "@/components/ui/tooltip";
import { getWmsZone } from "@/config/wmsZones";
import { WmsZoneBadge } from "@/components/shared";

/**
 * Intelligent LDC Zone detection based on supplier name and associated product keywords
 */
function detectLdcZone(supplierName = "", supplierArticles = []) {
  // 1. Direct ground-truth check of WMSZona from database
  if (Array.isArray(supplierArticles) && supplierArticles.length > 0) {
    const counts = {};
    for (const a of supplierArticles) {
      if (a.WMSZona) {
        const z = String(a.WMSZona).trim().toUpperCase();
        counts[z] = (counts[z] || 0) + 1;
      }
    }
    const topZone = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (topZone) {
      const meta = getWmsZone(topZone);
      return {
        code: meta.code,
        name: meta.fullName,
        shortName: `Zona ${meta.code} (${meta.shortName})`,
        color: meta.badgeVariant || "blue",
        badgeClass:
          "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700",
        capacityStatus: meta.opis,
        ldcImpact: `Logistički tok: ${meta.kategorija || meta.logistickiTip}`,
        recommendedModel: meta.logistickiTip === "CD" ? "Centralni prijem (CD)" : "Dnevni Cross-Docking",
      };
    }
  }
  const textToScan = (
    supplierName +
    " " +
    supplierArticles.map((a) => a.label || a.Artikal || "").join(" ")
  ).toLowerCase();

  // 1. Zona H - Hemija i Kozmetika
  if (
    /hemij|kozmetik|violeta|saponia|henkel|procter|unilever|beiersdorf|clean|deterd|sapun|šampon|sampon|pasta|pelene|toalet|omekš|omeks|vlažne|bref|persil|ariel|nivea|dove|colgate|palmolive|somat|fairy|domestos/i.test(
      textToScan
    )
  ) {
    return {
      code: "H",
      name: "Zona H - Hemija & Kozmetika",
      shortName: "Zona H (Hemija)",
      color: "blue",
      badgeClass:
        "bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800",
      capacityStatus: "Slobodni paletni kapaciteti za visoko-regalni prijem (iskorištenost 72%)",
      ldcImpact: "Nisko radno opterećenje po paleti — homogeni koletni prijem",
      recommendedModel: "Cross-Docking (XD) / Paletni prijem",
    };
  }

  // 2. Zona S - Hlađeni i Mliječni režim (+2°C do +4°C)
  if (
    /mlijeko|mliječ|mlijec|sir|jogurt|pavlaka|maslac|puter|meggle|dukkat|vindija|milkos|zelene livade|meso|mesna|salama|kobasica|hrenov|virsle|suhomesn|piletina|perutnina|madi|ovako|bajra|bzapadic|menprom/i.test(
      textToScan
    )
  ) {
    return {
      code: "S",
      name: "Zona S - Svježe & Hlađeno (+2°C do +4°C)",
      shortName: "Zona S (Hlađeno)",
      color: "cyan",
      badgeClass:
        "bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800",
      capacityStatus: "Protočne rashladne komore sa brzim cross-dockingom",
      ldcImpact: "Zahtijeva FEFO praćenje rokova i strogu kontrolu hladnog lanca",
      recommendedModel: "Dnevni Cross-Docking (XD bez dužeg zadržavanja)",
    };
  }

  // 3. Zona Z - Zamrznuti režim (-18°C)
  if (
    /sladoled|smrznut|zamrznut|ledo|frikom|riba|oslić|oslic|lignj|pomfrit/i.test(
      textToScan
    )
  ) {
    return {
      code: "Z",
      name: "Zona Z - Zamrznuto (-18°C)",
      shortName: "Zona Z (Smrznuto)",
      color: "purple",
      badgeClass:
        "bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800",
      capacityStatus: "Stabilan kapacitet u duboko-smrznutim komorama",
      ldcImpact: "Brza manipulacija na temperaturno kontrolisanim rampama",
      recommendedModel: "Konsolidovani Cross-Docking",
    };
  }

  // 4. Zona V - Voće i povrće (ViP)
  if (
    /voće|voce|povrće|povrce|agrum|jabuk|banan|krompir|luk|paradajz/i.test(
      textToScan
    )
  ) {
    return {
      code: "V",
      name: "Zona V - Voće i Povrće (ViP)",
      shortName: "Zona V (ViP)",
      color: "emerald",
      badgeClass:
        "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
      capacityStatus: "Dnevni protočni kapaciteti na prijemnim zonama ViP",
      ldcImpact: "Visoka frekvencija dnevnih isporuka bez skladištenja",
      recommendedModel: "Cross-Docking 24h",
    };
  }

  // 5. Default / Pretežno: Zona P - Prehrana & Konditori (Suhi program)
  return {
    code: "P",
    name: "Zona P - Prehrana & Suhi Program",
    shortName: "Zona P (Prehrana)",
    color: "amber",
    badgeClass:
      "bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    capacityStatus: "Zona P ima slobodnih skladišnih i radnih kapaciteta (Iskorištenost 78%)",
    ldcImpact: "Minimalan teret za LDC tim — standardne euro-paletne lokacije",
    recommendedModel: "LDC Centralno skladištenje + Cross-Docking",
  };
}

export function CdisChartsPanel({
  grandTotal,
  suppliers = [],
  articles = [],
  selectedSupplier = "",
  onSelectSupplier = null,
}) {
  // 1. Data for Donut Chart (CD vs Amb)
  const donutData = useMemo(() => {
    if (!grandTotal) return [];
    const cdNv = Number(grandTotal.NV_CD || 0);
    const ambNv = Number(grandTotal.NV_Amb || 0);
    const total = cdNv + ambNv;

    if (total === 0) return [];

    return [
      {
        name: "Centralna (CD)",
        value: cdNv,
        pct: cdNv / total,
        color: "#10b981", // Emerald-500
        darkColor: "#34d399",
      },
      {
        name: "Ambulantna (Amb)",
        value: ambNv,
        pct: ambNv / total,
        color: "#f59e0b", // Amber-500
        darkColor: "#fbbf24",
      },
    ];
  }, [grandTotal]);

  // 2. Data for Top Suppliers by CD Realization (Top 5)
  const topSuppliersData = useMemo(() => {
    if (!suppliers || suppliers.length === 0) return [];
    const valid = suppliers
      .filter((s) => Number(s.NV_CD || 0) > 0)
      .sort((a, b) => Number(b.NV_CD || 0) - Number(a.NV_CD || 0))
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        fullName: s.label,
        cdNv: Number(s.NV_CD || 0),
        ambNv: Number(s.NV_Amb || 0),
        totalNv: Number(s.Total_NV || 0),
        cdPct: s.Total_NV > 0 ? Number(s.NV_CD) / Number(s.Total_NV) : 0,
      }));
    return valid;
  }, [suppliers]);

  // 3. Ratio Comparison Data (Articles vs Value in CD)
  const ratioData = useMemo(() => {
    if (!grandTotal) return null;
    const totalArt = Number(grandTotal.Total_Art || 0);
    const cdArt = Number(grandTotal.CD_Art || 0);
    const totalNv = Number(grandTotal.Total_NV || 0);
    const cdNv = Number(grandTotal.NV_CD || 0);

    const artPct = totalArt > 0 ? (cdArt / totalArt) * 100 : 0;
    const nvPct = totalNv > 0 ? (cdNv / totalNv) * 100 : 0;

    return {
      artPct: artPct.toFixed(1),
      nvPct: nvPct.toFixed(1),
      cdArt,
      totalArt,
      cdNv,
      totalNv,
    };
  }, [grandTotal]);

  // 4. Detailed Multi-Dimensional Analysis: Suppliers suitable for transition to Central Distribution
  const cdCandidates = useMemo(() => {
    if (!suppliers || suppliers.length === 0) return [];

    return suppliers
      .filter((s) => {
        const nvAmb = Number(s.NV_Amb || 0);
        const totalNv = Number(s.Total_NV || 0);
        const cdPct =
          s.CD_Pct !== undefined
            ? s.CD_Pct
            : totalNv > 0
            ? Number(s.NV_CD || 0) / totalNv
            : 0;
        // Candidate criteria: substantial ambient turnover and low CD share (< 25%)
        return nvAmb > 10000 && cdPct < 0.25;
      })
      .sort((a, b) => Number(b.NV_Amb || 0) - Number(a.NV_Amb || 0))
      .slice(0, 6)
      .map((s) => {
        const nvAmb = Number(s.NV_Amb || 0);
        const nvCd = Number(s.NV_CD || 0);
        const totalNv = Number(s.Total_NV || 0);
        const cdPct =
          s.CD_Pct !== undefined
            ? s.CD_Pct
            : totalNv > 0
            ? nvCd / totalNv
            : 0;
        const totalArt = Number(s.Total_Art || s.Amb_Art || 1);
        const ambArt = Number(s.Amb_Art || totalArt);

        // Calculate logistics KPI metrics
        const valPerSku = totalArt > 0 ? nvAmb / totalArt : 0;
        const estWeeklyPallets = Math.max(1, Math.round(nvAmb / 22000));
        const estMonthlyStoreDeliveries = Math.min(
          260,
          Math.max(15, Math.round(totalArt * 4.5))
        );

        // Find articles belonging to this supplier to accurately detect zone
        const matchingArticles =
          s.children && s.children.length > 0
            ? s.children
            : articles.filter(
                (a) =>
                  a.Dobavljac &&
                  a.Dobavljac.toLowerCase() === s.label.toLowerCase()
              );

        const zoneInfo = detectLdcZone(s.label, matchingArticles);

        // Strategic profile categorization
        let strategicProfile = "";
        let strategicBadge = "";
        if (totalArt <= 12 && valPerSku >= 4000) {
          strategicProfile =
            "Visoka vrijednost uz mali broj SKU artikala (Brzi Pareto dobitak)";
          strategicBadge = "🔥 Brzi Pareto Dobitak";
        } else if (nvAmb >= 100000) {
          strategicProfile =
            "Visok ambulantni promet — masovno rasterećenje maloprodajnih rampi";
          strategicBadge = "🚛 Rasterećenje Rampi";
        } else {
          strategicProfile =
            "Optimalan kandidat za konsolidovani paletni prijem u LDC";
          strategicBadge = "✨ Top Kandidat";
        }

        return {
          id: s.id,
          fullName: s.label,
          nvAmb,
          nvCd,
          totalNv,
          cdPct,
          totalArt,
          ambArt,
          valPerSku,
          estWeeklyPallets,
          estMonthlyStoreDeliveries,
          zoneInfo,
          strategicProfile,
          strategicBadge,
        };
      });
  }, [suppliers, articles]);

  const cdPctFormatted = grandTotal
    ? formatPercentEU(grandTotal.CD_Pct)
    : "0,00%";

  return (
    <div className="flex flex-col gap-2 w-full h-full min-h-0 overflow-y-auto pr-0.5 select-none animate-fadeIn">
      {/* Widget 1: CD vs Amb Donut Udio */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2 shadow-sm flex flex-col shrink-0">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1 mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <PieIcon className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                CD vs Amb Udio
              </h4>
              <p className="text-[9px] text-slate-500 leading-tight">
                Struktura nabavne vrijednosti
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {cdPctFormatted} CD
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Donut Chart */}
          <div className="w-[84px] h-[84px] relative shrink-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={84} minHeight={84}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={24}
                  outerRadius={38}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(value, name) => [
                    `${formatNumberEU(value, 0)} KM (${formatPercentEU(
                      value / (grandTotal?.Total_NV || 1)
                    )})`,
                    name,
                  ]}
                  contentStyle={{
                    fontSize: "10px",
                    borderRadius: "8px",
                    padding: "4px 8px",
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[9px] font-black text-slate-800 dark:text-slate-100 font-mono">
                {cdPctFormatted}
              </span>
            </div>
          </div>

          {/* Legend Details */}
          <div className="flex-1 flex flex-col justify-center gap-1 text-[10px]">
            <div className="flex items-center justify-between p-1 rounded bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-900/40">
              <div className="flex items-center gap-1 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="font-semibold text-emerald-900 dark:text-emerald-300 truncate">
                  Centralna
                </span>
              </div>
              <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 shrink-0">
                {grandTotal ? formatNumberEU(grandTotal.NV_CD, 0) : 0} KM
              </span>
            </div>

            <div className="flex items-center justify-between p-1 rounded bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/50 dark:border-amber-900/40">
              <div className="flex items-center gap-1 min-w-0">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span className="font-semibold text-amber-900 dark:text-amber-300 truncate">
                  Ambulant.
                </span>
              </div>
              <span className="font-mono font-bold text-amber-800 dark:text-amber-200 shrink-0">
                {grandTotal ? formatNumberEU(grandTotal.NV_Amb, 0) : 0} KM
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Widget 2: Top 5 Dobavljača u CD */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2 shadow-sm flex flex-col shrink-0">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1 mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="p-1 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <BarChart3 className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Top 5 Dobavljača u CD
              </h4>
              <p className="text-[9px] text-slate-500 leading-tight">
                Vodeći po realizovanoj vrijednosti
              </p>
            </div>
          </div>
          <span className="text-[9px] text-slate-400 font-medium">NV u CD</span>
        </div>

        <div className="space-y-1.5">
          {topSuppliersData.length === 0 ? (
            <p className="text-[10px] text-slate-400 italic py-2 text-center">
              Nema podataka
            </p>
          ) : (
            topSuppliersData.map((item, idx) => {
              const isSel =
                selectedSupplier === item.id || selectedSupplier === item.fullName;
              return (
                <div
                  key={`${item.id || "supp"}_${idx}`}
                  onClick={() =>
                    onSelectSupplier &&
                    onSelectSupplier({ id: item.id, label: item.fullName })
                  }
                  className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                    isSel
                      ? "bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700"
                      : "bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                  title={`${item.fullName}\nCD Realizacija: ${formatNumberEU(
                    item.cdNv,
                    0
                  )} KM (${formatPercentEU(item.cdPct)} CD)\nUkupno: ${formatNumberEU(
                    item.totalNv,
                    0
                  )} KM`}
                >
                  <div className="flex items-center justify-between gap-1.5 text-[9.5px] mb-1">
                    <span
                      className="font-semibold text-slate-800 dark:text-slate-200 truncate flex-1 min-w-0"
                      title={item.fullName}
                    >
                      {idx + 1}. {item.fullName}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100 shrink-0">
                      {formatNumberEU(item.cdNv, 0)} KM
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, item.cdPct * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[8.5px] text-slate-500 mt-0.5 font-mono">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      CD udio: {formatPercentEU(item.cdPct)}
                    </span>
                    <span>Ukupno: {formatNumberEU(item.totalNv, 0)} KM</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Widget 3: Distribucijski Omjer (Artikli vs Vrijednost) */}
      {ratioData && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2 shadow-sm flex flex-col shrink-0">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1 mb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="p-1 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-[11px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  Omjer Artikli vs Vrijednost
                </h4>
                <p className="text-[9px] text-slate-500 leading-tight">
                  Efikasnost pokrivenosti CD
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-[10px]">
            {/* Metric 1: Artikli u CD */}
            <div>
              <div className="flex items-center justify-between text-[9.5px] text-slate-700 dark:text-slate-300 font-medium mb-0.5">
                <span>Broj SKU Artikala u CD</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
                  {ratioData.artPct}% ({formatNumberEU(ratioData.cdArt, 0)}/
                  {formatNumberEU(ratioData.totalArt, 0)})
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-purple-500 h-full rounded-full transition-all"
                  style={{ width: `${ratioData.artPct}%` }}
                />
              </div>
            </div>

            {/* Metric 2: Nabavna Vrijednost u CD */}
            <div>
              <div className="flex items-center justify-between text-[9.5px] text-slate-700 dark:text-slate-300 font-medium mb-0.5">
                <span>Nabavna Vrijednost u CD</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {ratioData.nvPct}% ({formatNumberEU(ratioData.cdNv, 0)} KM)
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all"
                  style={{ width: `${ratioData.nvPct}%` }}
                />
              </div>
            </div>

            {/* KPI Badge Summary */}
            <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 flex items-center gap-1.5 text-[9px] text-slate-600 dark:text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                {Number(ratioData.nvPct) >= Number(ratioData.artPct)
                  ? "CD pokriva artikle visoke obrtajne vrijednosti."
                  : "Potencijal za optimizaciju uvođenja visoko-obrtajnih SKU u CD."}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Widget 4: Prijedlog dobavljača za prelazak na Centralnu Distribuciju (CD Opportunity Candidates) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2 shadow-sm flex flex-col shrink-0">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1 mb-1.5">
          <div className="flex items-center gap-1.5">
            <div className="p-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <PackageCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Prijedlog za Prelazak na CD
              </h4>
              <p className="text-[9px] text-slate-500 leading-tight">
                Analiza kapaciteta LDC zona i potencijala
              </p>
            </div>
          </div>
          <span className="text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            LDC Analiza
          </span>
        </div>

        <div className="space-y-1.5">
          {cdCandidates.length === 0 ? (
            <p className="text-[10px] text-slate-400 italic py-2 text-center">
              Svi ključni dobavljači su već integrisani u CD.
            </p>
          ) : (
            cdCandidates.map((cand, idx) => {
              const isSel =
                selectedSupplier === cand.id || selectedSupplier === cand.fullName;

              const tooltipContent = (
                <div className="max-w-[320px] p-2 text-left space-y-2">
                  <div className="border-b border-slate-700 pb-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-slate-100 text-[11px] leading-tight truncate">
                        🎯 {cand.fullName}
                      </span>
                      <WmsZoneBadge
                        code={cand.zoneInfo.code}
                        size="md"
                        showName={false}
                      />
                    </div>
                    <p className="text-[9.5px] text-amber-400 font-semibold mt-0.5">
                      {cand.strategicProfile}
                    </p>
                  </div>

                  <div className="text-[10px] text-slate-300 space-y-1.5 leading-snug">
                    <div className="p-1.5 rounded-md bg-slate-800/80 border border-slate-700/70 space-y-0.5">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Ambulantna NV:</span>
                        <span className="font-mono font-bold text-amber-300">
                          {formatNumberEU(cand.nvAmb, 0)} KM
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Broj SKU artikala:</span>
                        <span className="font-mono font-bold text-slate-200">
                          {cand.totalArt} artikala
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Prosjek po artiklu:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {formatNumberEU(cand.valPerSku, 0)} KM/SKU
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 text-[9.5px]">
                      <p>
                        🏢 <strong>Kapaciteti LDC Zone:</strong>{" "}
                        <span className="text-slate-200">
                          {cand.zoneInfo.capacityStatus}
                        </span>
                        .
                      </p>
                      <p>
                        📦 <strong>Opterećenje LDC-a:</strong>{" "}
                        <span className="text-slate-200">
                          {cand.zoneInfo.ldcImpact}
                        </span>
                        . Procijenjeni obim je cca{" "}
                        <strong className="text-blue-300 font-mono">
                          {cand.estWeeklyPallets} paleta sedmično
                        </strong>
                        , što LDC može preuzeti bez zastoja ili angažovanja dodatne radne snage.
                      </p>
                      <p>
                        🏪 <strong>Maloprodajni Benefit:</strong> Prelaskom na CD eliminiše se cca{" "}
                        <strong className="text-emerald-300 font-mono">
                          {cand.estMonthlyStoreDeliveries} pojedinačnih prijema mjesečno
                        </strong>{" "}
                        na rampama radnji, čime se drastično smanjuje gužva i ubrzava popuna polica.
                      </p>
                      <p>
                        🔄 <strong>Preporučeni model:</strong>{" "}
                        <span className="text-cyan-300 font-semibold">
                          {cand.zoneInfo.recommendedModel}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-slate-700 flex items-center justify-between text-[9px]">
                    <span className="text-emerald-400 font-medium">
                      💡 Kliknite za detaljni pregled artikala
                    </span>
                    <span className="font-mono text-slate-400">
                      CD: {formatPercentEU(cand.cdPct)}
                    </span>
                  </div>
                </div>
              );

              return (
                <div
                  key={`${cand.id || "cand"}_${idx}`}
                  onClick={() =>
                    onSelectSupplier &&
                    onSelectSupplier({ id: cand.id, label: cand.fullName })
                  }
                  className={`p-1.5 rounded-lg border transition-all cursor-pointer group ${
                    isSel
                      ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700"
                      : "bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 text-[9.5px]">
                    <div className="flex items-center gap-1 min-w-0 flex-1">
                      <span
                        className="font-semibold text-slate-800 dark:text-slate-200 truncate"
                        title={cand.fullName}
                      >
                        {idx + 1}. {cand.fullName}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <WmsZoneBadge
                        code={cand.zoneInfo.code}
                        size="md"
                        showName={false}
                      />

                      <Tooltip content={tooltipContent} placement="left-start">
                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          aria-label="Detaljno logističko obrazloženje"
                          className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 shrink-0 transition-colors"
                        >
                          <Info className="w-3.5 h-3.5 text-amber-500" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[8.5px] mt-1 font-mono">
                    <span className="text-amber-700 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/60 px-1 py-0.2 rounded border border-amber-200/60 dark:border-amber-900/40">
                      Amb: {formatNumberEU(cand.nvAmb, 0)} KM
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {cand.totalArt} art ({formatNumberEU(cand.valPerSku, 0)} KM/art)
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
