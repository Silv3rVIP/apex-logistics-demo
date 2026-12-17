"use client";

import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function MetricCard({
  title,
  value,
  secondaryValue,
  target,
  growthPct,
  invertTrend = false,
  icon,
  accentColor = "cyan",
  isLoading = false,
}) {
  const isPositive = (growthPct || 0) > 0;
  const isGood = invertTrend ? !isPositive : isPositive;
  const isNeutral = growthPct === 0 || growthPct === undefined;

  const colorMap = {
    cyan: {
      border: "border-cyan-500/20",
      bg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
    emerald: {
      border: "border-emerald-500/20",
      bg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    purple: {
      border: "border-purple-500/20",
      bg: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    amber: {
      border: "border-amber-500/20",
      bg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    blue: {
      border: "border-blue-500/20",
      bg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
  };

  const scheme = colorMap[accentColor] || colorMap.cyan;

  if (isLoading) {
    return (
      <Card className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm">
        <Skeleton className="h-4 w-2/5 rounded-lg mb-4" />
        <Skeleton className="h-8 w-4/5 rounded-lg mb-2" />
        <Skeleton className="h-3 w-3/5 rounded-lg" />
      </Card>
    );
  }

  return (
    <Card className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-xl shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
      <CardContent className="p-3 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
        {/* Card Header Top */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
            {title}
          </span>
          <div className={`p-1.5 sm:p-2 rounded-lg ${scheme.bg} border ${scheme.border} shadow-sm shrink-0`}>
            {React.isValidElement(icon)
              ? icon
              : typeof icon === "function" || typeof icon === "object"
              ? React.createElement(icon, { className: "w-4 h-4" })
              : null}
          </div>
        </div>

        {/* Primary Metric Value */}
        <div className="space-y-0.5 sm:space-y-1">
          <div className="kpi-num text-lg sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
            {value}
          </div>
          {secondaryValue && (
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
              {secondaryValue}
            </div>
          )}
        </div>

        {/* Card Footer info: Target & Growth Indicator */}
        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-1 text-[11px] sm:text-xs">
          {target ? (
            <span className="text-slate-500 dark:text-slate-400 truncate">
              Cilj: <span className="font-semibold text-slate-700 dark:text-slate-200">{target}</span>
            </span>
          ) : (
            <span className="text-slate-400 text-[11px]">Status: Aktivan</span>
          )}

          {growthPct !== undefined && (
            <Badge
              variant={isNeutral ? "secondary" : isGood ? "success" : "destructive"}
              className="kpi-num text-[10.5px] sm:text-[11px] font-bold flex items-center gap-1 py-0.5 px-1.5 sm:px-2 shrink-0"
            >
              {isNeutral ? (
                <Minus className="w-3 h-3" />
              ) : isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span>{growthPct > 0 ? `+${growthPct}%` : `${growthPct}%`}</span>
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
