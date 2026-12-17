"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  TrendingDown,
  RefreshCw,
  ExternalLink,
  Flame,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import { useRefresh } from "@/lib/refresh-context";

export function AnomalyAlertPopover() {
  const { refreshIndex } = useRefresh();
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState({ anomalies: [], dangerCount: 0, warningCount: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnomalies = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/kpi/anomalies?limit=8");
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
  }, []);

  useEffect(() => {
    // Odmah učitaj inicijalne podatke
    fetchAnomalies();

    // Polling svaka 2 minuta isključivo ako je tab aktivan i vidljiv
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && !document.hidden) {
        fetchAnomalies();
      }
    }, 120000);

    // Kada se korisnik vrati na tab nakon dužeg odsustva, automatski osvježi
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchAnomalies();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchAnomalies, refreshIndex]);

  const totalCount = (data.dangerCount || 0) + (data.warningCount || 0);
  const hasDanger = (data.dangerCount || 0) > 0;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip content={totalCount > 0 ? `Alarmni centar: ${totalCount} aktivnih anomalija` : "Nema aktivnih anomalija"} placement="bottom" delay={200}>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="flat"
            aria-label="Alarmni centar za anomalije"
            className={`h-8 w-8 min-w-8 p-0 relative flex items-center justify-center border transition-all ${
              hasDanger
                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 border-rose-500/30"
                : totalCount > 0
                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 border-amber-500/30"
                : "bg-slate-100 dark:bg-[#16161A] text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#222226] border-slate-200 dark:border-[#222226]"
            }`}
          >
            {hasDanger ? (
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
            ) : totalCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            ) : (
              <ShieldAlert className="w-4 h-4" />
            )}

            {totalCount > 0 && (
              <span
                className={`absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white shadow-sm ${
                  hasDanger ? "bg-rose-600 animate-bounce" : "bg-amber-500"
                }`}
              >
                {totalCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
      </Tooltip>

      <PopoverContent
        align="end"
        className="w-[calc(100vw-24px)] max-w-[420px] sm:w-[420px] p-0 shadow-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121318] rounded-xl overflow-hidden z-50"
      >
        {/* Header */}
        <div className="p-3.5 bg-slate-50 dark:bg-[#181920] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${hasDanger ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : "bg-cyan-500/10 text-cyan-500"}`}>
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Alarmni Centar za Anomalije
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  Z-Score Engine
                </span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Automatska detekcija skokova otpisa, KO i tranzita
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="ghost"
            onClick={fetchAnomalies}
            isLoading={isLoading}
            className="h-7 w-7 p-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Severity Summary Pills */}
        <div className="px-3.5 py-2 bg-slate-100/60 dark:bg-slate-900/40 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] font-mono text-rose-600 dark:text-rose-400 border-rose-500/30 bg-rose-500/5">
              Kritično: {data.dangerCount || 0}
            </Badge>
            <Badge variant="outline" className="text-[10px] font-mono text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/5">
              Povišeno: {data.warningCount || 0}
            </Badge>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Prag: Z &gt; 2.0σ
          </span>
        </div>

        {/* Anomalies List */}
        <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-1">
          {isLoading && data.anomalies.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
              <div className="w-5 h-5 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
              <span>Skeniranje telemetrije skladišta...</span>
            </div>
          ) : data.anomalies.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">Svi pokazatelji su unutar normale</p>
              <p className="text-[11px] text-slate-400">Nema zabilježenih statističkih odstupanja (Z &gt; 2.0).</p>
            </div>
          ) : (
            data.anomalies.map((anom) => (
              <div
                key={anom.id}
                className="p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex flex-col gap-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        anom.severity === "danger" ? "bg-rose-500 animate-ping" : "bg-amber-500"
                      }`}
                    />
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {anom.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                        anom.severity === "danger"
                          ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      +{anom.zScore || 2.2}σ
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {anom.reason}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/40">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold">
                    {anom.valueFormatted}
                  </span>
                  {anom.targetUrl && (
                    <Link
                      href={anom.targetUrl}
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      <span>Istraži</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-slate-50 dark:bg-[#181920] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Link
            href="/postavke?tab=patch_notes"
            onClick={() => setIsOpen(false)}
            className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          >
            Postavke pragova
          </Link>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsOpen(false)}
            className="h-6 text-[11px] px-2"
          >
            Zatvori
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
