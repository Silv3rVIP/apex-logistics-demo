"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, reset }) {
  useEffect(() => {
    console.error("Dashboard caught error:", error);
  }, [error]);

  return (
    <div className="min-h-[55vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-[#11131a] p-6 shadow-xl text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Greška pri učitavanju prikaza
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Došlo je do neočekivanog problema pri dohvatanju podataka ili komunikaciji sa analitičkim servisom.
          </p>
        </div>

        {error?.message && (
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 break-words text-left max-h-28 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            size="sm"
            onClick={() => reset()}
            className="flex items-center gap-1.5 text-xs bg-cyan-600 hover:bg-cyan-700 text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Pokušaj ponovo</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              window.location.href = "/";
            }}
            className="flex items-center gap-1.5 text-xs"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Početna</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
