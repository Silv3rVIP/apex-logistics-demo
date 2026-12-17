"use client";

import React, { useState, useMemo } from "react";
import { Layers, Warehouse, X, Check, Search, Filter } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { getAllWmsZones, getWmsZone, normalizeWmsZoneCode } from "@/config/wmsZones";

// Top 5 primary zones for 1-click toolbar pills
const QUICK_TOP_ZONES = ["P", "S", "M", "N", "H"];

/**
 * Kompaktna kontrola za filtriranje po WMS zonama sa kanonskim Brandbook bojama
 */
export function WmsZoneFilterControl({
  selectedZones = [],
  onZonesChange,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const allZones = useMemo(() => getAllWmsZones(), []);

  const filteredZones = useMemo(() => {
    if (!search.trim()) return allZones;
    const q = search.toLowerCase();
    return allZones.filter(
      (z) =>
        z.code.toLowerCase().includes(q) ||
        z.fullName.toLowerCase().includes(q) ||
        z.name.toLowerCase().includes(q) ||
        (z.opis && z.opis.toLowerCase().includes(q))
    );
  }, [allZones, search]);

  const activeCount = selectedZones.length;
  const isActive = activeCount > 0;

  const toggleZone = (code) => {
    const norm = normalizeWmsZoneCode(code);
    if (selectedZones.includes(norm)) {
      onZonesChange(selectedZones.filter((z) => z !== norm));
    } else {
      onZonesChange([...selectedZones, norm]);
    }
  };

  const selectOnlyZone = (code) => {
    const norm = normalizeWmsZoneCode(code);
    if (selectedZones.length === 1 && selectedZones[0] === norm) {
      onZonesChange([]);
    } else {
      onZonesChange([norm]);
    }
  };

  const handleClearAll = (e) => {
    e?.stopPropagation?.();
    onZonesChange([]);
    setSearch("");
  };

  const handleSelectGroup = (codes) => {
    onZonesChange(codes.map(normalizeWmsZoneCode));
  };

  // Get metadata for single active zone badge
  const singleZoneMeta = isActive && activeCount === 1 ? getWmsZone(selectedZones[0]) : null;

  return (
    <div className={`flex items-center gap-1 flex-nowrap ${className}`}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg transition-all flex items-center gap-1.5 border cursor-pointer select-none shrink-0 ${
              isActive
                ? "bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
            title={
              isActive
                ? `Aktivno ${activeCount} WMS zona (Kliknite za izmjenu)`
                : "Filtriraj po WMS zonama artikla"
            }
          >
            <Layers className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="hidden sm:inline">WMS Zona:</span>

            {isActive ? (
              <span className="flex items-center gap-1">
                {singleZoneMeta ? (
                  <span
                    className="inline-flex items-center px-1.5 py-0.2 rounded text-[9.5px] font-bold border"
                    style={{
                      backgroundColor: singleZoneMeta.color,
                      color: singleZoneMeta.textColor || "#0f172a",
                      borderColor: singleZoneMeta.borderColor || singleZoneMeta.color,
                    }}
                  >
                    {singleZoneMeta.shortName} ({singleZoneMeta.code})
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 rounded bg-blue-600 text-white text-[9.5px] font-bold">
                    {activeCount} odabrano
                  </span>
                )}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={handleClearAll}
                  className="hover:bg-white/20 dark:hover:bg-black/20 p-0.5 rounded-full cursor-pointer inline-flex items-center justify-center"
                  title="Poništi filter zona"
                >
                  <X className="w-3 h-3" />
                </span>
              </span>
            ) : (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                Sve ({allZones.length})
              </span>
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="w-80 sm:w-96 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 flex flex-col gap-2"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="p-1 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Warehouse className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  WMS Zone Artikala
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {isActive
                    ? `Odabrano ${activeCount} od ${allZones.length} zona`
                    : `Prikazuje se svih ${allZones.length} zona`}
                </p>
              </div>
            </div>

            {isActive && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[10px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" />
                Poništi sve
              </button>
            )}
          </div>

          {/* Quick presets */}
          <div className="flex items-center gap-1 flex-wrap text-[9.5px]">
            <button
              type="button"
              onClick={handleClearAll}
              className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer font-semibold ${
                !isActive
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              Sve zone
            </button>
            <button
              type="button"
              onClick={() => handleSelectGroup(["P", "S", "M", "Z", "V", "J"])}
              className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 hover:bg-amber-200 transition-colors cursor-pointer font-semibold"
            >
              Prehrana & Svježe
            </button>
            <button
              type="button"
              onClick={() => handleSelectGroup(["N", "H", "OTP-T", "OB"])}
              className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 transition-colors cursor-pointer font-semibold"
            >
              Neprehrana & Hemija
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Pretraži zonu po nazivu ili kodu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-7 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Zone Items List */}
          <div className="max-h-60 overflow-y-auto space-y-0.5 divide-y divide-slate-100 dark:divide-slate-800/60 pr-1">
            {filteredZones.map((zone) => {
              const isChecked = selectedZones.includes(zone.code);
              return (
                <div
                  key={zone.code}
                  onClick={() => toggleZone(zone.code)}
                  className={`flex items-center justify-between p-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                    isChecked
                      ? "bg-blue-50/80 dark:bg-blue-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {/* Checkbox */}
                    <div
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all ${
                        isChecked
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                      }`}
                    >
                      {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </div>

                    {/* Zone Badge */}
                    <span
                      className="inline-flex items-center justify-center px-1.5 py-0.2 rounded text-[8.5px] font-black border uppercase tracking-wider shrink-0"
                      style={{
                        backgroundColor: zone.color,
                        color: zone.textColor || "#0f172a",
                        borderColor: zone.borderColor || zone.color,
                      }}
                    >
                      {zone.code}
                    </span>

                    {/* Zone Info */}
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block text-[10.5px]">
                        {zone.name}
                      </span>
                      <span className="text-[9px] text-slate-500 dark:text-slate-400 truncate block">
                        {zone.opis}
                      </span>
                    </div>
                  </div>

                  {/* Logistički tip badge */}
                  <span
                    className={`text-[8.5px] font-mono font-bold px-1 py-0.2 rounded shrink-0 border ml-1 ${
                      zone.logistickiTip === "CD"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800"
                        : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
                    }`}
                  >
                    {zone.logistickiTip}
                  </span>
                </div>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>

      {/* Quick Pills for 5 major zones (1-click toggle) */}
      <div className="hidden md:flex items-center gap-1">
        {QUICK_TOP_ZONES.map((code) => {
          const zoneMeta = getWmsZone(code);
          const isSelected = selectedZones.includes(code);
          return (
            <button
              key={`quick_${code}`}
              type="button"
              onClick={() => toggleZone(code)}
              className={`px-1.5 py-0.5 text-[10px] font-bold rounded transition-all cursor-pointer border flex items-center gap-0.5 ${
                isSelected
                  ? "ring-1 ring-blue-500 shadow-sm"
                  : "opacity-75 hover:opacity-100"
              }`}
              style={{
                backgroundColor: isSelected ? zoneMeta.color : `${zoneMeta.color}30`,
                color: "#0f172a",
                borderColor: zoneMeta.borderColor || zoneMeta.color,
              }}
              title={`${zoneMeta.fullName} (Kliknite za filtriranje)`}
            >
              <span>{code}</span>
              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
