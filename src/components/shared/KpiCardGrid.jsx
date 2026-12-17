"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const COLOR_MAP = {
  cyan: {
    iconBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    stroke: "#0284c7",
    accentRing: "ring-sky-500/40 border-sky-500/50",
    valueClass: "text-slate-900 dark:text-slate-50",
  },
  blue: {
    iconBg: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    stroke: "#0284c7",
    accentRing: "ring-sky-500/40 border-sky-500/50",
    valueClass: "text-slate-900 dark:text-slate-50",
  },
  indigo: {
    iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    stroke: "#4f46e5",
    accentRing: "ring-indigo-500/40 border-indigo-500/50",
    valueClass: "text-slate-900 dark:text-slate-50",
  },
  purple: {
    iconBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    stroke: "#7c3aed",
    accentRing: "ring-violet-500/40 border-violet-500/50",
    valueClass: "text-slate-900 dark:text-slate-50",
  },
  emerald: {
    iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    stroke: "#10b981",
    accentRing: "ring-emerald-500/40 border-emerald-500/50",
    valueClass: "text-emerald-700 dark:text-emerald-400",
  },
  amber: {
    iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    stroke: "#f59e0b",
    accentRing: "ring-amber-500/40 border-amber-500/50",
    valueClass: "text-amber-700 dark:text-amber-400",
  },
  rose: {
    iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    stroke: "#e11d48",
    accentRing: "ring-rose-500/40 border-rose-500/50",
    valueClass: "text-rose-700 dark:text-rose-400",
  },
};

const GRID_COLS = {
  1: "grid-cols-1",
  2: "grid-cols-2 sm:grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
};

/**
 * Lagani inline SVG sparkline (0 vanjskih zavisnosti)
 */
function MiniSparkline({ data, stroke = "#0284c7" }) {
  if (!Array.isArray(data) || data.length < 2) return null;
  const nums = data.map((n) => Number(n) || 0);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const range = max - min || 1;
  const width = 64;
  const height = 20;

  const points = nums
    .map((val, idx) => {
      const x = (idx / (nums.length - 1)) * width;
      const y = height - 2 - ((val - min) / range) * (height - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible opacity-85"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

/**
 * Univerzalni responzivni KPI grid sa podrškom za:
 * - tabular-nums poravnanje cifara
 * - delta trend (growthPct / trendPct + invertTrend)
 * - mini sparkline niz (sparkline: number[])
 * - interaktivni klik-za-filter (onClick + active)
 */
export function KpiCardGrid({
  items = [],
  columns = 3,
  isLoading = false,
  className = "",
}) {
  const gridClass = GRID_COLS[columns] || "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6";

  if (isLoading) {
    return (
      <div className={`grid ${gridClass} gap-1.5 sm:gap-2 ${className}`}>
        {Array.from({ length: columns }).map((_, i) => (
          <Card
            key={i}
            className="p-2.5 sm:p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm"
          >
            <Skeleton className="h-2.5 sm:h-3 w-1/3 rounded mb-2.5" />
            <Skeleton className="h-5 sm:h-6 w-2/3 rounded mb-1.5" />
            <Skeleton className="h-2.5 w-1/2 rounded" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid ${gridClass} gap-1.5 sm:gap-2 ${className}`}>
      {items.map((item, idx) => {
        const color = COLOR_MAP[item.color] || COLOR_MAP.cyan;
        const IconComponent = item.icon;
        const rawTrend = item.growthPct ?? item.trendPct;
        const hasTrend = typeof rawTrend === "number" && !Number.isNaN(rawTrend);
        const isPositive = hasTrend && rawTrend > 0;
        const isNegative = hasTrend && rawTrend < 0;
        const isGood = item.invertTrend ? isNegative : isPositive;
        const isBad = item.invertTrend ? isPositive : isNegative;
        const isInteractive = typeof item.onClick === "function";

        const cardBody = (
          <Card
            className={`border bg-[var(--surface-card)] rounded-xl transition-all duration-150 ${
              item.active
                ? `ring-2 ${color.accentRing} shadow-sm`
                : "border-[var(--border-subtle)] shadow-sm hover:border-[var(--border-strong)] hover:shadow-sm"
            } ${isInteractive ? "cursor-pointer active:scale-[0.99]" : ""}`}
          >
            <CardContent className="p-2.5 sm:p-3 flex flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider truncate block">
                    {item.title}
                  </span>
                  <div
                    className={`kpi-num text-base sm:text-lg lg:text-xl font-bold mt-0.5 tracking-tight truncate ${color.valueClass}`}
                  >
                    {item.value}
                    {item.unit && (
                      <span className="text-xs sm:text-sm font-semibold ml-1 text-slate-500 dark:text-slate-400 font-sans">
                        {item.unit}
                      </span>
                    )}
                  </div>
                </div>

                {IconComponent && (
                  <div
                    className={`p-1.5 sm:p-2 rounded-lg ${color.iconBg} shrink-0 [&>svg]:w-3.5 [&>svg]:h-3.5 sm:[&>svg]:w-4 sm:[&>svg]:h-4`}
                  >
                    {React.isValidElement(IconComponent) ? (
                      IconComponent
                    ) : typeof IconComponent === "function" || typeof IconComponent === "object" ? (
                      <IconComponent className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    ) : null}
                  </div>
                )}
              </div>

              {(item.subtitle || hasTrend || Array.isArray(item.sparkline)) && (
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {hasTrend && (
                      <span
                        className={`kpi-num inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                          isGood
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : isBad
                            ? "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                            : "bg-slate-500/10 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-2.5 h-2.5" />
                        ) : isNegative ? (
                          <TrendingDown className="w-2.5 h-2.5" />
                        ) : (
                          <Minus className="w-2.5 h-2.5" />
                        )}
                        {rawTrend > 0 ? `+${rawTrend.toFixed(1)}%` : `${rawTrend.toFixed(1)}%`}
                      </span>
                    )}
                    {item.subtitle && (
                      <p
                        className="text-[10px] text-slate-500 dark:text-slate-400 truncate"
                        title={item.subtitle}
                      >
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  {Array.isArray(item.sparkline) && item.sparkline.length >= 2 && (
                    <MiniSparkline data={item.sparkline} stroke={color.stroke} />
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );

        if (isInteractive) {
          return (
            <button
              key={item.title || `kpi_${idx}`}
              type="button"
              onClick={item.onClick}
              className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl"
            >
              {cardBody}
            </button>
          );
        }

        return <React.Fragment key={item.title || `kpi_${idx}`}>{cardBody}</React.Fragment>;
      })}
    </div>
  );
}
