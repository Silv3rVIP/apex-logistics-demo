"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Flame,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRefresh } from "@/lib/refresh-context";

export function AnomalySummarySection() {
  const { refreshIndex } = useRefresh();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnomalies = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/kpi/anomalies?limit=6");
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json);
        }
      }
    } catch (err) {
      console.warn("Greška pri dohvatu anomalija:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnomalies();
  }, [refreshIndex]);

  if (isLoading && !data) {
    return (
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-[#14151B]/50 animate-pulse flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5">
            <div className="w-48 h-3.5 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="w-32 h-2.5 bg-slate-100 dark:bg-slate-800/60 rounded" />
          </div>
        </div>
      </div>
    );
  }

  const anomalies = data?.anomalies || [];
  const dangerCount = data?.dangerCount || 0;
  const warningCount = data?.warningCount || 0;

  if (anomalies.length === 0) {
    return null; // Nema potrebe da zauzima prostor ako nema anomalija
  }

  return (
    <div className="rounded-xl border border-amber-500/20 dark:border-amber-500/20 bg-amber-500/5 dark:bg-amber-500/5 p-4 space-y-3">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-amber-500/20 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            {dangerCount > 0 ? (
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
            ) : (
              <ShieldAlert className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Detektovane Operativne i Finansijske Anomalije
              </h3>
              <Badge variant="outline" className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 border-cyan-500/30">
                Z-Score Engine
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Automatsko prepoznavanje naglih skokova otpisa, nepokrivenih KO i zastoja u tranzitu (&gt; 2.0σ)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {dangerCount > 0 && (
            <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-mono font-semibold">
              Kritično: {dangerCount}
            </Badge>
          )}
          {warningCount > 0 && (
            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-mono font-semibold">
              Povišeno: {warningCount}
            </Badge>
          )}
        </div>
      </div>

      {/* Anomalies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {anomalies.map((anom) => (
          <div
            key={anom.id}
            className="p-3 rounded-lg border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#14151B] hover:border-amber-500/40 dark:hover:border-amber-500/40 transition-all flex flex-col justify-between gap-2 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400">
                  {anom.type === "otpis" ? "Otpis Robe" : anom.type === "ko" ? "Dobavljač KO" : "Međuskladišni Tranzit"}
                </span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    anom.severity === "danger"
                      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                  }`}
                >
                  +{anom.zScore}σ
                </span>
              </div>
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate" title={anom.entity}>
                {anom.entity}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-snug">
                {anom.reason}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px]">
              <span className="font-mono font-bold text-slate-900 dark:text-slate-200">
                {anom.valueFormatted}
              </span>
              {anom.targetUrl && (
                <Link
                  href={anom.targetUrl}
                  className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline font-medium text-[11px]"
                >
                  <span>Detalji</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
