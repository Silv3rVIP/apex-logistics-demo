"use client";

import { Card, CardHeader, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MetricCard } from "./MetricCard";
import { Users, Zap, CheckCircle2, AlertTriangle, UserCheck } from "lucide-react";

export function WorkforceSection({ data }) {
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* 4 Workforce KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <MetricCard
          title="Aktivni Komisionari"
          value={data.activePickersCount?.toString()}
          secondaryValue={`Ukupno prikupljeno: ${data.totalPackagesPicked?.toLocaleString()} Paketa`}
          target="Planirana popunjenost: 100%"
          growthPct={data.attendanceVariancePct}
          icon={<Users className="w-5 h-5" />}
          accentColor="blue"
        />

        <MetricCard
          title="Učinak po Radniku / Sat"
          value={`${data.packagesPerHourPerHead} pak/h`}
          secondaryValue="Norma: 130 pak/h"
          target={`> ${data.targetPackagesPerHour} pak/h`}
          growthPct={9.7}
          icon={<Zap className="w-5 h-5" />}
          accentColor="emerald"
        />

        <MetricCard
          title="Efikasnost Smjena"
          value={`${data.shiftEfficiencyPct}%`}
          secondaryValue="Usklađenost sa vremenskim slotom"
          target="Cilj > 95%"
          growthPct={1.2}
          icon={<UserCheck className="w-5 h-5" />}
          accentColor="cyan"
        />

        <MetricCard
          title="Riješena Neslaganja"
          value={`${data.discrepancyMetrics?.resolvedDiscrepanciesPct}%`}
          secondaryValue={`Ukupna neslaganja: ${data.discrepancyMetrics?.discrepancyTotalKM?.toLocaleString()} KM`}
          target="Riješeno > 90%"
          growthPct={3.4}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentColor="purple"
        />
      </div>

      {/* Shifts Breakdown & Discrepancies Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smjene Breakdown */}
        <Card className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-2xl shadow-sm">
          <CardHeader className="p-5 pb-0 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              Produktivnost po Smjenama
            </h3>
            <Badge size="sm" color="primary" variant="flat" className="font-mono text-[10px]">
              {data.shiftBreakdown?.length || 0} Smjene
            </Badge>
          </CardHeader>
          <CardBody className="p-5 space-y-3">
            {data.shiftBreakdown?.map((shift) => (
              <div
                key={shift.shiftName}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 bg-slate-50/50 dark:bg-slate-900/30"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{shift.shiftName}</span>
                  <Badge size="sm" color="success" variant="flat" className="font-mono text-[11px]">
                    {shift.accuracyPct}% Tačnost
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                  <div>
                    Radnika: <span className="font-bold text-slate-800 dark:text-slate-200">{shift.pickers}</span>
                  </div>
                  <div>
                    Paketa: <span className="font-bold text-slate-800 dark:text-slate-200">{shift.packagesPicked?.toLocaleString()}</span>
                  </div>
                  <div>
                    Učinak: <span className="font-bold text-cyan-600 dark:text-cyan-400 font-mono">{shift.outputPerHour} pak/h</span>
                  </div>
                </div>
                <Progress
                  value={Math.min(100, (shift.outputPerHour / 160) * 100)}
                  className="max-w-full"
                />
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Zapisnici i Kontrola Kvaliteta */}
        <Card className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-2xl shadow-sm">
          <CardHeader className="p-5 pb-0 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Kontrola Neslaganja i Zapisnici
            </h3>
            <Badge size="sm" color="warning" variant="flat" className="font-mono text-[10px]">
              Kontrola
            </Badge>
          </CardHeader>
          <CardBody className="p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <div className="text-xs text-slate-500 dark:text-slate-400">Ukupni Višak (Skladište)</div>
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                  +{data.discrepancyMetrics?.visakKg ?? 0} kg
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Nakon kontrole prijema</div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <div className="text-xs text-slate-500 dark:text-slate-400">Ukupni Manjak (Skladište)</div>
                <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 font-mono">
                  -{data.discrepancyMetrics?.manjakKg ?? 0} kg
                </div>
                <div className="text-[11px] text-slate-500 mt-1">U procesu knjiženja</div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
