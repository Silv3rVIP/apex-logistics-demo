"use client";

import React from "react";
import { AlertCircle, AlertTriangle, Info, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Universal query error and notification alert banner
 */
export function QueryAlertBanner({
  error,
  variant = "warning",
  onRetry = null,
  className = "",
}) {
  if (!error) return null;

  const errorMessage = typeof error === "string" ? error : error?.message || "Došlo je do neočekivane greške.";

  const isWarning = variant === "warning";
  const isError = variant === "error";

  const IconComponent = isError ? AlertCircle : isWarning ? AlertTriangle : Info;

  const colorClasses = isError
    ? "bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800/40"
    : isWarning
    ? "bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/40"
    : "bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800/40";

  return (
    <div
      className={`flex items-center justify-between gap-2 p-3 text-xs rounded-xl border shrink-0 animate-fadeIn ${colorClasses} ${className}`}
      role="alert"
    >
      <div className="flex items-center gap-2 min-w-0">
        <IconComponent className="w-4 h-4 flex-shrink-0" />
        <span className="truncate sm:whitespace-normal">{errorMessage}</span>
      </div>

      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="h-6 px-2 text-[11px] font-semibold gap-1 bg-white/80 dark:bg-slate-900/80 shrink-0"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Pokušaj ponovo</span>
        </Button>
      )}
    </div>
  );
}
