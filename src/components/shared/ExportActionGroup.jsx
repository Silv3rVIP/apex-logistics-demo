"use client";

import React, { useState } from "react";
import { Download, FileSpreadsheet, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/**
 * Standardized Export and Teams Alert Trigger Group.
 * Eliminates duplicate export logic across all matrix and KPI pages.
 */
export function ExportActionGroup({
  data = [],
  fileName = "Logistika_Izvjestaj",
  sheetName = "Podaci",
  onTeamsAlert,
  teamsPayload,
  className = "",
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [isSendingAlert, setIsSendingAlert] = useState(false);

  const handleExcelExport = async () => {
    if (!data || data.length === 0) {
      toast.error("Nema podataka za izvoz u Excel.");
      return;
    }

    try {
      setIsExporting(true);
      const { exportToExcel } = await import("@/lib/excel-export");
      await exportToExcel(data, fileName, sheetName);
      toast.success(`Excel tabela "${fileName}.xlsx" uspješno kreirana!`);
    } catch (err) {
      console.error("Greška pri Excel izvozu:", err);
      toast.error("Greška pri generisanju Excel datoteke.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleTeamsClick = async () => {
    if (!onTeamsAlert) return;
    try {
      setIsSendingAlert(true);
      await onTeamsAlert(teamsPayload);
      toast.success("Microsoft Teams obavijest uspješno poslata!");
    } catch (err) {
      console.error("Teams alert error:", err);
      toast.error("Greška pri slanju Teams obavijesti.");
    } finally {
      setIsSendingAlert(false);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={handleExcelExport}
        disabled={isExporting || !data || data.length === 0}
        className="h-9 px-3 text-xs font-semibold gap-1.5 border-emerald-600/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
      >
        <FileSpreadsheet className="w-3.5 h-3.5" />
        <span>{isExporting ? "Izvoz..." : "Excel"}</span>
      </Button>

      {onTeamsAlert && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleTeamsClick}
          disabled={isSendingAlert}
          className="h-9 px-3 text-xs font-semibold gap-1.5 border-indigo-600/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
        >
          <Send className={`w-3.5 h-3.5 ${isSendingAlert ? "animate-pulse" : ""}`} />
          <span>{isSendingAlert ? "Slanje..." : "Teams Alert"}</span>
        </Button>
      )}
    </div>
  );
}
