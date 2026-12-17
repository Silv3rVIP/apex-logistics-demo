"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Activity, CheckCircle2, AlertTriangle, RefreshCw, Database, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HealthPopover({ isOpen, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [purging, setPurging] = useState(false);
  const [message, setMessage] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/pbi/health");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setData({ status: "error", error: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchHealth();
    }
  }, [isOpen]);

  const handlePurgeCache = async () => {
    try {
      setPurging(true);
      setMessage("");
      const res = await fetch("/api/pbi/revalidate", {
        method: "POST",
      });
      const json = await res.json();
      if (json.success) {
        setMessage(`Keš uspješno očišćen (${json.clearedQueries} upita).`);
        fetchHealth();
      } else {
        setMessage(json.error || "Greška pri čišćenju keša.");
      }
    } catch (e) {
      setMessage("Greška u mrežnoj komunikaciji.");
    } finally {
      setPurging(false);
    }
  };

  if (!isOpen || !mounted || typeof document === "undefined") return null;

  const isHealthy = data?.status === "healthy";

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Status Sistema & Podataka
              {isHealthy ? (
                <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-600 text-[10px]">
                  Online
                </Badge>
              ) : (
                <Badge variant="destructive" className="text-[10px]">
                  {data?.status || "Provjera..."}
                </Badge>
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Azure Fabric DAX & Web Keš
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-500 animate-pulse">
            Učitavanje statusa Azure Fabric servisa...
          </div>
        ) : (
          <div className="space-y-3">
            {message && (
              <div className="p-2.5 rounded-lg text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {message}
              </div>
            )}

            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-xs">
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-slate-500">Azure Fabric API:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  {isHealthy ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  )}
                  {data?.powerBi?.connected ? "Aktivan i povezan" : "Nije dostupan"}
                </span>
              </div>

              <div className="p-2.5 flex items-center justify-between">
                <span className="text-slate-500">Latencija odziva:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {data?.durationMs ? `${data.durationMs} ms` : "—"}
                </span>
              </div>

              <div className="p-2.5 flex items-center justify-between">
                <span className="text-slate-500">Keširani DAX upiti:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {data?.cache?.cachedQueries ?? 0} upita u memoriji
                </span>
              </div>

              <div className="p-2.5 flex items-center justify-between">
                <span className="text-slate-500">Model:</span>
                <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  APEX-FABRIC-DEMO
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs flex items-center justify-center gap-1.5"
                onClick={fetchHealth}
                disabled={loading}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Ponovo testiraj
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs flex items-center justify-center gap-1.5 border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                onClick={handlePurgeCache}
                disabled={purging}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Isprazni DAX keš
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
