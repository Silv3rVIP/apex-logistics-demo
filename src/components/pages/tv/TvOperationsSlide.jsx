"use client";

import React from "react";
import { Truck, Clock, Gauge, TrendingUp, Users, PackageCheck, Warehouse, Layers } from "lucide-react";
import { LOGISTICS_HUBS } from "@/components/BiHMapConstants";

const TUZLA_HUB = LOGISTICS_HUBS.find((h) => h.id === "LDC_TUZLA") || LOGISTICS_HUBS[0];

function fmtInt(val) {
  return Math.round(Number(val) || 0).toLocaleString("de-DE");
}

export function TvOperationsSlide({ tvData, stores = [], vehicles = [] }) {
  const totals = tvData?.totals || {};
  const mtd = tvData?.mtd || {};
  const dailyTrend = tvData?.dailyTrend || [];
  const ops = tvData?.operations || {};
  const wms = tvData?.wms || {};
  const tuzlaLdc = tvData?.tuzlaLdc || {};
  const official = tvData?.officialTuzla || {};

  const maxTrendPal = Math.max(1, ...dailyTrend.map((d) => Number(d.palete) || 0));
  const sumTrendPal = dailyTrend.reduce((s, d) => s + (Number(d.palete) || 0), 0);
  const avgTrendPal =
    dailyTrend.length > 0
      ? Math.round(sumTrendPal / dailyTrend.length)
      : 0;

  const tuzlaStores = stores.filter(
    (s) => s.isActive && String(s.region || "").startsWith("LDC Tuzla")
  ).length;

  const tuzlaVehicles = vehicles.filter((v) =>
    String(v.hubGroup || "").toLowerCase().includes("tuzla")
  );
  const effectiveTuzlaVehicles = tuzlaVehicles.length > 0 ? tuzlaVehicles : vehicles;
  const tuzlaActiveTours = effectiveTuzlaVehicles.filter(
    (v) => v.hasActiveTour || v.activeTour
  ).length;

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* Gornji red: Fokusirani Hero Pregled — LDC Tuzla */}
      <div className="rounded-2xl bg-[#0c1424] border border-slate-800/90 p-5 shadow-xl relative overflow-hidden">
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: TUZLA_HUB.color }}
        />
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span
              className="w-4 h-4 rounded-full shrink-0"
              style={{ backgroundColor: TUZLA_HUB.color, boxShadow: `0 0 14px ${TUZLA_HUB.color}` }}
            />
            <div>
              <div className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-slate-300">
                Prioritetni Logistički Centar • Šifra {TUZLA_HUB.code} • {fmtInt(official.ldcAreaM2 || 35150)} m² (Kompleks {fmtInt(official.complexAreaM2 || 73450)} m²)
              </div>
              <h3 className="text-2xl xl:text-3xl font-black text-white tracking-tight">
                {TUZLA_HUB.name} — Operativni Presjek
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="px-4 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm font-mono font-bold text-slate-100">
              {tuzlaStores} MPJ Objekata
            </span>
            <span className="px-4 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-sm font-mono font-bold text-emerald-300 flex items-center gap-2">
              <Truck className="w-4 h-4" />
              {effectiveTuzlaVehicles.length || official.fleetVehicles || 54} GPS vozila (S-80: {tuzlaActiveTours})
            </span>
            <span className="px-4 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-sm font-mono font-bold text-cyan-300 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              {fmtInt(tuzlaLdc.totalCapacity || 35729)} paletnih mjesta
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-4 mt-4 pt-4 border-t border-slate-800/70">
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">
              MTD Palete ({tvData?.activeMonthLabel || "Mjesec"})
            </div>
            <div className="text-3xl xl:text-4xl font-black text-white tabular-nums mt-1">
              {fmtInt(mtd.palete)}
            </div>
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">MTD Tonaža</div>
            <div className="text-3xl xl:text-4xl font-black text-cyan-300 tabular-nums mt-1">
              {fmtInt(mtd.brutoMasaTone)} <span className="text-base font-bold">t</span>
            </div>
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">MTD Paketi</div>
            <div className="text-3xl xl:text-4xl font-black text-emerald-400 tabular-nums mt-1">
              {fmtInt(mtd.paketi)}
            </div>
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">Skladišnih Mjesta</div>
            <div className="text-3xl xl:text-4xl font-black text-slate-100 tabular-nums mt-1">
              {fmtInt(tuzlaLdc.storageCapacity || 25741)}
            </div>
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">Komisionih Mjesta</div>
            <div className="text-3xl xl:text-4xl font-black text-amber-300 tabular-nums mt-1">
              {fmtInt(tuzlaLdc.pickingCapacity || 7783)}
            </div>
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase text-slate-300">
              Ukupno Paleta ({totals.year || 2026}.)
            </div>
            <div className="text-3xl xl:text-4xl font-black text-purple-300 tabular-nums mt-1">
              {fmtInt(totals.palete)}
            </div>
          </div>
        </div>
      </div>

      {/* Donji red: Dnevni trend otpreme LDC Tuzla (60%) + Operativne norme TSL & WMS LDC Tuzla (40%) */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">
        {/* Lijevo: 14-dnevni trend otpreme paleta LDC Tuzla */}
        <div className="col-span-7 rounded-2xl bg-[#0c1424] border border-slate-800/90 p-5 flex flex-col shadow-xl">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  LDC Tuzla — Dnevni Ritam Otpreme Paleta (14 dana)
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-mono">
                  Izvor: Azure Fabric (Region LDC Tuzla) • Prosjek:{" "}
                  <span className="text-cyan-300 font-bold">{fmtInt(avgTrendPal)} pal/dan</span>
                </p>
              </div>
            </div>
            {sumTrendPal > 0 && (
              <div className="text-right">
                <div className="text-xs font-mono font-bold uppercase text-slate-300">Ukupno (14 dana)</div>
                <div className="text-2xl font-black text-emerald-400 tabular-nums">
                  {fmtInt(sumTrendPal)} pal
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 min-h-0 flex items-end gap-2.5 pt-5 pb-1 px-1">
            {dailyTrend.length > 0 ? (
              dailyTrend.map((day, idx) => {
                const pct = Math.max(8, Math.round((Number(day.palete) / maxTrendPal) * 100));
                const isLatest = idx === dailyTrend.length - 1;
                return (
                  <div key={day.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                    <div className="text-xs font-mono font-bold text-slate-200 tabular-nums">
                      {day.palete >= 1000 ? `${(day.palete / 1000).toFixed(1)}k` : day.palete}
                    </div>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg ${
                          isLatest
                            ? "bg-gradient-to-t from-emerald-600 to-emerald-400"
                            : "bg-gradient-to-t from-cyan-700/80 to-cyan-400/95"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <div
                      className={`text-xs font-mono font-bold tabular-nums ${
                        isLatest ? "text-emerald-400" : "text-slate-300"
                      }`}
                    >
                      {day.label}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="w-full h-full flex items-center justify-center text-base text-slate-400 font-mono">
                Učitavanje dnevnog trenda za LDC Tuzla...
              </div>
            )}
          </div>
        </div>

        {/* Desno: Operativni Standardi Flote i WMS-a (LDC Tuzla) */}
        <div className="col-span-5 rounded-2xl bg-[#0c1424] border border-slate-800/90 p-5 flex flex-col justify-between shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <Gauge className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  LDC Tuzla — TSL &amp; WMS Norme
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-mono">
                  Realizacija utovara, transporta i skladišne pripreme
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 my-auto">
            <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300 font-mono">
                <span>POPUNJENOST VOZILA</span>
                <Truck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl xl:text-4xl font-black text-emerald-400 tabular-nums mt-1">
                {ops.loadCapacityPercent || 96.5}%
              </div>
              <div className="text-xs font-medium text-slate-300 mt-1">Cilj direkcije &gt; 90%</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300 font-mono">
                <span>WMS LDC TUZLA</span>
                <PackageCheck className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-3xl xl:text-4xl font-black text-cyan-400 tabular-nums mt-1">
                {fmtInt(wms?.paketaPoSatu || 143)} <span className="text-base font-bold">pak/h</span>
              </div>
              <div className="text-xs font-medium text-slate-300 mt-1">
                {fmtInt(wms?.brojKomisionara || 112)} komisionara TZ
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300 font-mono">
                <span>PROSJ. DOSTAVA</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl xl:text-4xl font-black text-white tabular-nums mt-1">
                {ops.avgDostavaMin ? `${(ops.avgDostavaMin / 60).toFixed(1)} h` : "8.3 h"}
              </div>
              <div className="text-xs font-medium text-slate-300 mt-1">
                {fmtInt(ops.ukupnoTovarnih || 0)} tovarnih listova
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300 font-mono">
                <span>FLOTA LDC TUZLA</span>
                <Users className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-3xl xl:text-4xl font-black text-white tabular-nums mt-1">
                {fmtInt(effectiveTuzlaVehicles.length || official.fleetVehicles || 54)}{" "}
                <span className="text-base font-bold text-slate-300">GPS</span>
              </div>
              <div className="text-xs font-medium text-slate-300 mt-1">
                Vlastita flota: {fmtInt(official.fleetVehicles || 54)} ({fmtInt(official.fleetPallets || 1016)} pal)
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/70 text-xs sm:text-sm text-slate-300 font-mono font-semibold">
            <span className="flex items-center gap-1.5">
              <Warehouse className="w-4 h-4 text-cyan-400" />
              {fmtInt(wms?.ukupnoPaketa || 0)} komisioniranih paketa (8 - LDC Tuzla)
            </span>
            <span className="text-emerald-400 font-bold">
              {fmtInt(tuzlaLdc.totalDoors || 57)} rampi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
