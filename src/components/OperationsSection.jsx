"use client";

import { Card, CardHeader, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MetricCard } from "./MetricCard";
import { Truck, Package, Clock, Warehouse, Gauge } from "lucide-react";
import { getWmsZone } from "@/config/wmsZones";
import { WmsZoneBadge } from "@/components/shared";

export function OperationsSection({ data }) {
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* 4 Operations KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <MetricCard
          title="Isporučene Palete"
          value={data.totalPalletsShipped?.toLocaleString()}
          secondaryValue={`Ukupna težina: ${data.totalWeightTons?.toLocaleString()} Tona`}
          target={`${data.palletsTarget?.toLocaleString()} Paleta`}
          growthPct={5.3}
          icon={<Package className="w-5 h-5" />}
          accentColor="purple"
        />

        <MetricCard
          title="Vrijeme Pripreme (Picking)"
          value={`${data.averagePrepTimeMinutes} min`}
          secondaryValue="Prosječno po ruti"
          target={`< ${data.targetPrepTimeMinutes} min`}
          growthPct={-14.6}
          invertTrend={true}
          icon={<Clock className="w-5 h-5" />}
          accentColor="emerald"
        />

        <MetricCard
          title="Iskorištenost Rampi"
          value={`${data.rampUtilizationPct}%`}
          secondaryValue="Optimizirani slotovi"
          target="Cilj > 85%"
          growthPct={4.1}
          icon={<Warehouse className="w-5 h-5" />}
          accentColor="amber"
        />

        <MetricCard
          title="Faktor Popunjenosti Vozila"
          value={`${data.fleetLoadFactorPct}%`}
          secondaryValue="Transportna efikasnost"
          target="Cilj > 90%"
          growthPct={2.6}
          icon={<Truck className="w-5 h-5" />}
          accentColor="cyan"
        />
      </div>

      {/* Warehouse Zones & Ramp Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* WMS Zone Performance */}
        <Card className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-2xl shadow-sm">
          <CardHeader className="p-5 pb-0 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-purple-500" />
              Efikasnost WMS Logističkih Zona
            </h3>
            <Badge size="sm" color="secondary" variant="flat" className="font-mono text-[10px]">
              {data.zoneBreakdown?.length || 0} Zona
            </Badge>
          </CardHeader>
          <CardBody className="p-5 space-y-4">
            {data.zoneBreakdown?.map((zone) => {
              const meta = getWmsZone(zone.code || zone.zone);
              return (
                <div key={zone.zone || zone.code} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <div className="flex items-center gap-1.5 truncate">
                      <WmsZoneBadge code={meta.code} size="md" />
                      <span className="text-slate-700 dark:text-slate-300 truncate">
                        {meta.opis || meta.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({meta.logistickiTip})
                      </span>
                    </div>
                    <span className="text-purple-600 dark:text-purple-400 font-mono font-bold shrink-0">
                      {zone.efficiencyScore}%
                    </span>
                  </div>
                  <Progress
                    value={zone.efficiencyScore}
                    indicatorClassName="bg-purple-600 dark:bg-purple-500"
                    className="max-w-full"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{zone.pallets?.toLocaleString()} Paleta</span>
                    <span>
                      {zone.packages?.toLocaleString()} Paketa ({zone.weightTons?.toLocaleString()} T)
                    </span>
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>

        {/* Live Ramp Operations */}
        <Card className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-2xl shadow-sm">
          <CardHeader className="p-5 pb-0 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-amber-500" />
              Status Rampi u LDC Centrali
            </h3>
            <Badge size="sm" color="warning" variant="flat" className="font-mono text-[10px]">
              Live Rampe
            </Badge>
          </CardHeader>
          <CardBody className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {data.rampStatus?.map((ramp) => {
                const isDelayed = ramp.status === "Delayed" || ramp.status === "Kašnjenje";
                const isLoading = ramp.status === "Loading" || ramp.status === "Utovar";
                const statusLabel = isDelayed ? "Kašnjenje" : isLoading ? "Utovar" : ramp.status === "Idle" || ramp.status === "Free" ? "Slobodna" : ramp.status;

                const chipColor = isDelayed ? "danger" : isLoading ? "primary" : "default";

                return (
                  <div
                    key={ramp.rampId}
                    className={`p-3 rounded-xl border text-xs flex flex-col justify-between gap-1.5 transition-colors ${
                      isDelayed
                        ? "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400"
                        : isLoading
                        ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-600 dark:text-cyan-400"
                        : "bg-[var(--surface-elevated)] border-[var(--border-subtle)] text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <div className="font-bold flex items-center justify-between">
                      <span>{ramp.rampId}</span>
                      <Badge size="sm" variant="flat" color={chipColor} className="h-4 text-[9px] px-1 font-mono">
                        {statusLabel}
                      </Badge>
                    </div>
                    <div className="text-[11px] truncate font-medium">{ramp.currentTruckRoute}</div>
                    <div className="text-[10px] opacity-75 font-mono">{ramp.durationMinutes} min</div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
