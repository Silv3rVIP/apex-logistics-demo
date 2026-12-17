"use client";

import React, { useState, useMemo } from "react";
import { Truck, ArrowDownLeft, ArrowUpRight, Search, Layers, Box, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { LDC_TZ_RAMP_DOORS } from "@/data/ldcLayoutData";
import { WmsZoneBadge } from "@/components/shared";

export function LdcRampsMonitor({ warehouse }) {
  const [filterType, setFilterType] = useState("ALL"); // 'ALL' | 'ULAZ' | 'IZLAZ'
  const [selectedZoneFilter, setSelectedZoneFilter] = useState("ALL");
  const [searchRamp, setSearchRamp] = useState("");

  const rampDoors = useMemo(
    () => warehouse?.rampDoors || warehouse?.ramps || LDC_TZ_RAMP_DOORS || [],
    [warehouse]
  );

  const filteredDoors = useMemo(() => {
    return rampDoors.filter((d) => {
      const matchType = filterType === "ALL" || d.type === filterType;
      const matchZone = selectedZoneFilter === "ALL" || d.zone === selectedZoneFilter;
      const q = searchRamp.toLowerCase().trim();
      const matchSearch =
        !q ||
        d.doorNumber.toLowerCase().includes(q) ||
        (d.zone && d.zone.toLowerCase().includes(q)) ||
        (d.zoneName && d.zoneName.toLowerCase().includes(q)) ||
        (d.bufferSpots || []).some((s) => s.code.toLowerCase().includes(q));
      return matchType && matchZone && matchSearch;
    });
  }, [rampDoors, filterType, selectedZoneFilter, searchRamp]);

  const totalPallets = useMemo(() => {
    return rampDoors.reduce((sum, d) => sum + (d.totalCapacity || 0), 0);
  }, [rampDoors]);

  const totalBufferSpotsCount = useMemo(() => {
    return rampDoors.reduce((sum, d) => sum + (d.bufferSpots?.length || 0), 0);
  }, [rampDoors]);

  return (
    <div className="space-y-4">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/70 dark:bg-slate-900/70 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-cyan-500" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              LDC Tuzla Dokovi & Buffer Pozicije ({rampDoors.length} Vrata &bull; {totalBufferSpotsCount} Buffer Staging
              Pozicija)
            </h3>
            <p className="text-xs text-slate-500">
              Ukupan buffer kapacitet na rampama:{" "}
              <span className="font-bold text-cyan-500 font-mono">{new Intl.NumberFormat("bs-BA").format(totalPallets)} paletnih mjesta</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          {/* Direction Filter */}
          <div className="bg-slate-100 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center text-xs">
            <button
              onClick={() => setFilterType("ALL")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                filterType === "ALL" ? "bg-cyan-500 text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Sve ({rampDoors.length})
            </button>
            <button
              onClick={() => setFilterType("ULAZ")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                filterType === "ULAZ" ? "bg-emerald-500 text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Ulaz
            </button>
            <button
              onClick={() => setFilterType("IZLAZ")}
              className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                filterType === "IZLAZ" ? "bg-rose-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Izlaz
            </button>
          </div>

          {/* Zone Filter */}
          <select
            value={selectedZoneFilter}
            onChange={(e) => setSelectedZoneFilter(e.target.value)}
            className="h-8 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Sve Zone</option>
            <option value="P">P - Prehrana</option>
            <option value="S">S - Svježe</option>
            <option value="Z">Z - Zaleđeno</option>
            <option value="V">V - Voće i Povrće</option>
          </select>

          {/* Search */}
          <div className="relative flex-1 sm:w-44">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Traži npr. 201, 236A..."
              value={searchRamp}
              onChange={(e) => setSearchRamp(e.target.value)}
              className="pl-8 h-8 text-xs bg-white dark:bg-slate-950"
            />
          </div>
        </div>
      </div>

      {/* Ramps Grid (Doors + Child Buffer Spots) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
        {filteredDoors.map((door) => {
          const isInbound = door.type === "ULAZ";
          return (
            <Card
              key={`door-card-${door.doorNumber}`}
              className={`border transition-all text-left shadow-sm ${
                isInbound
                  ? "border-emerald-500/30 bg-white dark:bg-slate-900 hover:border-emerald-500"
                  : "border-rose-500/30 bg-white dark:bg-slate-900 hover:border-rose-500"
              }`}
            >
              <CardContent className="p-3 space-y-2.5">
                {/* Header Door */}
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    {isInbound ? (
                      <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-rose-500" />
                    )}
                    <span className="font-bold text-sm text-slate-900 dark:text-white font-mono">
                      Rampa {door.doorNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={isInbound ? "outline" : "secondary"}
                      className={`text-[9px] font-mono px-1.5 py-0 ${
                        isInbound ? "text-emerald-500 border-emerald-500/40" : "text-rose-400"
                      }`}
                    >
                      {door.type}
                    </Badge>
                    <WmsZoneBadge code={door.zone} size="md" />
                  </div>
                </div>

                {/* Total Capacity summary */}
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-500">Ukupan Kapacitet:</span>
                  <span className="font-bold text-cyan-600 dark:text-cyan-400">
                    {door.totalCapacity > 0 ? `${door.totalCapacity} paleta` : "Prijemni Prolaz"}
                  </span>
                </div>

                {/* Buffer Spots Grid */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">
                    Buffer Pozicije ({(door.bufferSpots || []).length}):
                  </div>
                  <div className="grid grid-cols-3 gap-1 font-mono text-[11px]">
                    {(door.bufferSpots || []).map((spot) => (
                      <div
                        key={spot.code}
                        className={`p-1.5 rounded-lg border text-center transition-all ${
                          isInbound
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                            : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                        }`}
                      >
                        <div className="font-bold text-[11px] text-slate-900 dark:text-white">{spot.code}</div>
                        <div className="text-[9.5px] text-cyan-500 font-semibold">{spot.capacity} pal.</div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
