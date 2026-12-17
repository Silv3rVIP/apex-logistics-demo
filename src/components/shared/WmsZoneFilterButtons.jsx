"use client";

import React, { useMemo } from "react";
import { getWmsZone } from "@/config/wmsZones";

export const DEFAULT_CORE_ZONE_CODES = ["P", "H", "S", "Z", "V", "M", "J"];
export const DEFAULT_EXCLUDED_ZONES = ["A", "N", "OB", "OTP-T"];
export const ALL_DEFAULT_ZONES = [...DEFAULT_CORE_ZONE_CODES, ...DEFAULT_EXCLUDED_ZONES];

/**
 * Standardizovana komponenta za filtriranje WMS zona u TableActions traci.
 * Podržava:
 * - Brze presete ("Glavne" vs "Sve")
 * - Toggle zona jednim klikom
 * - Solo mod: Alt+klik ili Shift+klik aktivira samo izabranu zonu
 * - Predefinisano vizuelno razdvajanje osnovnih i isključenih zona
 */
export function WmsZoneFilterButtons({
  activeZones,
  onToggleZone,
  onSetDefaultZones,
  onSelectAllZones,
  coreZones = DEFAULT_CORE_ZONE_CODES,
  excludedZones = DEFAULT_EXCLUDED_ZONES,
  className = "",
}) {
  const isDefaultZones = useMemo(() => {
    if (!activeZones) return false;
    if (activeZones.size !== coreZones.length) return false;
    return coreZones.every((z) => activeZones.has(z));
  }, [activeZones, coreZones]);

  const isAllZonesActive = useMemo(() => {
    if (!activeZones) return false;
    const all = [...coreZones, ...excludedZones];
    return all.every((z) => activeZones.has(z));
  }, [activeZones, coreZones, excludedZones]);

  return (
    <div
      className={`flex items-center gap-0.5 bg-slate-100 dark:bg-[#141418] p-0.5 rounded-lg border border-slate-200 dark:border-[#222228] text-xs shrink-0 flex-nowrap overflow-x-auto max-w-full touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 px-0.5">
        Zone:
      </span>

      {/* Brzi preseti: Glavne vs Sve */}
      {onSetDefaultZones && (
        <button
          type="button"
          onClick={onSetDefaultZones}
          className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer ${
            isDefaultZones
              ? "bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
          title="Glavne zone (default): Prikazuje hranu, svježe i hemiju (isključuje A, N, OB, OTP-T)"
        >
          Glavne
        </button>
      )}

      {onSelectAllZones && (
        <button
          type="button"
          onClick={onSelectAllZones}
          className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer ${
            isAllZonesActive
              ? "bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 border border-cyan-500/40 shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
          title="Sve zone: Uključuje sve WMS zone"
        >
          Sve
        </button>
      )}

      <div className="h-3.5 w-px bg-slate-300 dark:bg-slate-700 mx-0.5" />

      {/* Glavne operativne zone */}
      {coreZones.map((code) => {
        const zoneMeta = getWmsZone(code);
        const isActive = activeZones?.has(code);
        return (
          <button
            key={code}
            type="button"
            onClick={(e) => onToggleZone && onToggleZone(code, e)}
            style={
              isActive
                ? {
                    backgroundColor: zoneMeta.color,
                    color: "#0f172a",
                    borderColor: zoneMeta.borderColor || zoneMeta.color,
                  }
                : undefined
            }
            className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer active:scale-95 ${
              isActive
                ? "border shadow-sm hover:brightness-105"
                : "border border-dashed border-slate-300 dark:border-slate-700 bg-transparent text-slate-400 dark:text-slate-500 line-through opacity-50 hover:opacity-100 hover:border-solid hover:text-slate-700 dark:hover:text-slate-300"
            }`}
            title={`ZONA ${code}: ${zoneMeta.shortName || zoneMeta.name} (${
              isActive ? "Uključeno" : "Isključeno"
            } - Klik za toggle, Alt+klik za solo mod)`}
          >
            {code}
          </button>
        );
      })}

      {excludedZones && excludedZones.length > 0 && (
        <>
          <div className="h-3.5 w-px bg-slate-300 dark:bg-slate-700 mx-0.5" />
          {/* Defaultno isključene zone */}
          {excludedZones.map((code) => {
            const zoneMeta = getWmsZone(code);
            const isActive = activeZones?.has(code);
            return (
              <button
                key={code}
                type="button"
                onClick={(e) => onToggleZone && onToggleZone(code, e)}
                style={
                  isActive
                    ? {
                        backgroundColor: zoneMeta.color,
                        color: "#0f172a",
                        borderColor: zoneMeta.borderColor || zoneMeta.color,
                      }
                    : undefined
                }
                className={`h-5 px-1 rounded text-[9.5px] font-bold tracking-tight transition-all cursor-pointer active:scale-95 ${
                  isActive
                    ? "border shadow-sm hover:brightness-105"
                    : "border border-dashed border-slate-300 dark:border-slate-700 bg-transparent text-slate-400 dark:text-slate-500 line-through opacity-50 hover:opacity-100 hover:border-solid hover:text-slate-700 dark:hover:text-slate-300"
                }`}
                title={`ZONA ${code}: ${zoneMeta.shortName || zoneMeta.name} (${
                  isActive ? "Uključeno" : "Isključeno"
                } - Klik za toggle, Alt+klik za solo mod)`}
              >
                {code}
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}

export default WmsZoneFilterButtons;
