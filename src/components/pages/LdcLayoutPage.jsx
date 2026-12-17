"use client";

import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
import {
  Warehouse,
  Layers,
  MapPin,
  Search,
  Download,
  RefreshCw,
  Truck,
  Cpu,
  GitCompare,
  Database,
  Box,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { exportToExcel } from "@/lib/excel-export";
import { ReportFooter, PageContainer, WidgetErrorBoundary } from "@/components/shared";
import { useTheme } from "@/lib/theme-context";
import { LDC_DATA, MODULE_SPECIFICATIONS, PICKING_COMPARISON_DATA } from "@/data/ldcLayoutData";
import dynamic from "next/dynamic";
import { LdcZoneMatrix } from "../ldc/LdcZoneMatrix";
import { LdcRampsMonitor } from "../ldc/LdcRampsMonitor";
import { LdcModuleSimulator } from "../ldc/LdcModuleSimulator";
import { LdcPickingComparison } from "../ldc/LdcPickingComparison";

// Lazy load the 4,300+ line SVG canvas to drastically optimize initial bundle and page load
const LdcBlueprintCanvas = dynamic(
  () => import("../ldc/LdcBlueprintCanvas").then((mod) => ({ default: mod.LdcBlueprintCanvas || mod.default })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[650px] flex flex-col items-center justify-center bg-slate-900/90 rounded-2xl border border-slate-800 text-slate-400 gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
        <span className="text-xs font-mono font-semibold tracking-wider text-cyan-400">
          UČITAVANJE 2D CAD NACRTA (ZONE P, S, V, Z)...
        </span>
      </div>
    ),
  }
);

// Lazy load the 3D Digital Twin & Heatmap module
const Ldc3DHeatmap = dynamic(
  () => import("../ldc/Ldc3DHeatmap").then((mod) => ({ default: mod.Ldc3DHeatmap || mod.default })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[650px] flex flex-col items-center justify-center bg-slate-900/90 rounded-2xl border border-slate-800 text-slate-400 gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
        <span className="text-xs font-mono font-semibold tracking-wider text-orange-400">
          UČITAVANJE 3D HEATMAP MODELA (0m + 7m + 12m)...
        </span>
      </div>
    ),
  }
);

export function LdcLayoutPage() {
  const pageContainerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const themeContext = useTheme();
  const isDark = themeContext ? themeContext.isDark : true;

  const [selectedWarehouseId, setSelectedWarehouseId] = useState("tuzla");
  const [activeLevel, setActiveLevel] = useState("prizemlje");
  const [activeTab, setActiveTab] = useState("blueprint"); // 'blueprint' | 'heatmap3d' | 'zones' | 'ramps' | 'modules' | 'comparison'
  const [selectedZone, setSelectedZone] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sharedLayoutElements, setSharedLayoutElements] = useState(null);
  const [sharedLayoutSource, setSharedLayoutSource] = useState("seed");

  const handleLayoutSync = useCallback((els, source) => {
    setSharedLayoutElements(els);
    if (source) setSharedLayoutSource(source);
  }, []);

  // Toggle Fullscreen on LDC Layout workspace
  const toggleFullscreen = useCallback(async () => {
    const el = pageContainerRef.current;
    if (!el) return;

    try {
      const isCurrentlyFs = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );

      if (!isCurrentlyFs) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        } else if (el.mozRequestFullScreen) {
          await el.mozRequestFullScreen();
        } else if (el.msRequestFullscreen) {
          await el.msRequestFullscreen();
        }
        setIsFullscreen(true);
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          await document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          await document.msExitFullscreen();
        }
        setIsFullscreen(false);
      }
    } catch (err) {
      console.warn("Fullscreen toggle fallback:", err);
      setIsFullscreen((prev) => !prev);
    }

    [50, 150, 300, 600].forEach((delay) => {
      setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
      }, delay);
    });
  }, []);

  // Listen for native Fullscreen changes (ESC key, browser UI)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFs = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
      setIsFullscreen(isFs);

      [50, 150, 300, 600].forEach((delay) => {
        setTimeout(() => {
          window.dispatchEvent(new Event("resize"));
        }, delay);
      });
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
    };
  }, []);

  const warehouse = useMemo(() => {
    return LDC_DATA[selectedWarehouseId] || LDC_DATA.tuzla;
  }, [selectedWarehouseId]);

  // Handle warehouse switch
  const handleWarehouseChange = (whId) => {
    setSelectedWarehouseId(whId);
    setActiveLevel("prizemlje");
    setSelectedZone(null);
  };

  // Export to Excel
  const handleExport = () => {
    const exportData = warehouse.zones.map((z) => ({
      "Skladišni Centar": warehouse.name,
      "Nivo / Sprat": z.level,
      "Oznaka Zone": z.code,
      "Naziv Zone": z.name,
      "Opis Asortimana": z.description,
      "Skladišnih (SK)": z.skladisnih,
      "Komisionih (KOM)": z.komisionih,
      "Pod (Prijem/Otp)": z.pod,
      "UKUPNO Paleta": z.total,
      "Broj Hodnika": z.aislesCount,
    }));

    exportToExcel(exportData, `LDC_Layout_${warehouse.name.replace(/\s+/g, "_")}`, "Zone i Kapaciteti");
  };

  const navInactive = isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-950";

  return (
    <PageContainer
      ref={pageContainerRef}
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="w-full h-full p-0 m-0 gap-0 select-none overflow-hidden flex flex-col"
    >
      {activeTab === "blueprint" ? (
        <div className="flex-1 min-h-0 w-full h-full overflow-hidden flex flex-col p-0 m-0">
          <WidgetErrorBoundary name="LdcBlueprintCanvas" fallbackTitle="Greška pri prikazu 2D LDC CAD nacrta">
            <LdcBlueprintCanvas
              warehouse={warehouse}
              selectedWarehouseId={selectedWarehouseId}
              onWarehouseChange={handleWarehouseChange}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              activeLevel={activeLevel}
              onLevelChange={setActiveLevel}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onExport={handleExport}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              onLayoutSync={handleLayoutSync}
            />
          </WidgetErrorBoundary>
        </div>
      ) : (
        <>
          {/* Single Compact Top Header & Controls Bar for Non-Blueprint Tabs */}
          <div className={`flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 ${isDark ? "bg-slate-900/80 border-slate-800/80" : "bg-white border-slate-200 shadow-sm"} rounded-xl border backdrop-blur-sm flex-shrink-0`}>
            {/* Left: Brand Title & Warehouse Switcher */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="p-1.5 rounded-lg bg-gradient-to-tr from-cyan-600 to-blue-600 text-white shadow-sm shadow-cyan-500/20">
                <Warehouse className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-semibold tracking-tight ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                  Aktivno skladište:
                </span>
                <Badge variant="outline" className="text-[10px] text-cyan-500 border-cyan-500/30 font-mono py-0 h-5">
                  {warehouse.name}
                </Badge>
              </div>

              {/* Warehouse Switcher */}
              <div className={`${isDark ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"} p-0.5 rounded-lg border flex items-center shadow-inner ml-1`}>
                <button
                  onClick={() => handleWarehouseChange("tuzla")}
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-all ${
                    selectedWarehouseId === "tuzla"
                      ? "bg-cyan-500 text-slate-950 shadow-sm"
                      : navInactive
                  }`}
                >
                  LDC Tuzla (35.7k)
                </button>
                <button
                  onClick={() => handleWarehouseChange("sarajevo")}
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-all ${
                    selectedWarehouseId === "sarajevo"
                      ? "bg-blue-600 text-white shadow-sm"
                      : navInactive
                  }`}
                >
                  LDC Sarajevo (28.4k)
                </button>
              </div>
            </div>

            {/* Center: Navigation Sub-Tabs */}
            <div className={`flex items-center gap-1 ${isDark ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"} p-0.5 rounded-lg border text-[11px] overflow-x-auto no-scrollbar flex-nowrap shrink-0`}>
              <button
                onClick={() => setActiveTab("blueprint")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 cursor-pointer ${
                  activeTab === "blueprint"
                    ? "bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30"
                    : navInactive
                }`}
              >
                <Layers className="w-3 h-3 text-cyan-400" />
                <span>Tlocrt 2D</span>
              </button>
              <button
                onClick={() => setActiveTab("heatmap3d")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 cursor-pointer ${
                  activeTab === "heatmap3d"
                    ? "bg-orange-500/20 text-orange-300 font-bold border border-orange-500/30"
                    : navInactive
                }`}
              >
                <Flame className="w-3 h-3 text-orange-400" />
                <span>3D Heatmap</span>
              </button>
              <button
                onClick={() => setActiveTab("zones")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "zones"
                    ? "bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30"
                    : navInactive
                }`}
              >
                <Database className="w-3 h-3 text-indigo-400" />
                <span>Zone</span>
              </button>
              <button
                onClick={() => setActiveTab("ramps")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "ramps"
                    ? "bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30"
                    : navInactive
                }`}
              >
                <Truck className="w-3 h-3 text-emerald-400" />
                <span>Dokovi & Buffer</span>
              </button>
              <button
                onClick={() => setActiveTab("modules")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "modules"
                    ? "bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30"
                    : navInactive
                }`}
              >
                <Cpu className="w-3 h-3 text-amber-400" />
                <span>Moduli</span>
              </button>
              <button
                onClick={() => setActiveTab("comparison")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 ${
                  activeTab === "comparison"
                    ? "bg-pink-500/20 text-pink-300 font-bold border border-pink-500/30"
                    : navInactive
                }`}
              >
                <GitCompare className="w-3 h-3 text-pink-400" />
                <span>SA vs TZ</span>
              </button>
            </div>

            {/* Right: Level Switcher & Quick Search & Export */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Level Switcher */}
              <div className={`flex items-center gap-0.5 ${isDark ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"} p-0.5 rounded-lg border text-[10.5px]`}>
                {warehouse.levels.map((lvl) => (
                  <button
                    key={lvl.id}
                    onClick={() => setActiveLevel(lvl.id)}
                    className={`px-2 py-0.5 rounded font-mono font-bold transition-all ${
                      activeLevel === lvl.id
                        ? "bg-cyan-500 text-slate-950 shadow-sm"
                        : navInactive
                    }`}
                  >
                    {lvl.name.split(" ")[0]}
                  </button>
                ))}
              </div>

              {/* Quick Search */}
              <div className="relative w-36 sm:w-44">
                <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Traži P1..P16, rampu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-6 h-7 text-[11px] ${isDark ? "bg-slate-950 border-slate-800 text-white placeholder:text-slate-500" : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"} py-0`}
                />
              </div>

              <Button
                size="sm"
                onClick={handleExport}
                className="text-[11px] h-7 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                title="Eksportuj u Excel"
              >
                <Download className="w-3 h-3 mr-1" /> Excel
              </Button>

              {/* Fullscreen Workspace Toggle */}
              <Button
                size="sm"
                variant="outline"
                onClick={toggleFullscreen}
                className={`h-7 px-2 text-[11px] font-medium border-slate-200 dark:border-slate-800 bg-white dark:bg-[#181920] ${
                  isFullscreen ? "border-cyan-500 text-cyan-500 ring-1 ring-cyan-500/30" : "text-slate-600 dark:text-slate-300"
                }`}
                title={isFullscreen ? "Izađi iz punog ekrana (ESC)" : "Puni ekran"}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 mr-1" /> : <Maximize2 className="w-3.5 h-3.5 mr-1" />}
                <span className="hidden sm:inline">{isFullscreen ? "Izađi" : "Fullscreen"}</span>
              </Button>
            </div>
          </div>

          {/* Slim Metric Stats Strip (Hidden in 3D Heatmap so the 3D viewport gets full vertical space) */}
          {activeTab !== "heatmap3d" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 flex-shrink-0">
            <div className={`px-3 py-1.5 rounded-xl ${isDark ? "bg-slate-900/80 border-slate-800/80" : "bg-white border-slate-200 shadow-sm"} border flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-lg bg-cyan-500/10 text-cyan-400">
                  <Warehouse className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className={`text-[10px] ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono`}>Ukupan Kapacitet</div>
                  <div className={`text-xs font-bold ${isDark ? "text-white" : "text-slate-900"} font-mono`}>
                    {new Intl.NumberFormat("bs-BA").format(warehouse?.totalCapacity || 0)}{" "}
                    <span className="text-[10px] font-normal text-slate-400">pal.</span>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-cyan-400 font-mono bg-cyan-500/10 px-1.5 py-0.5 rounded">
                Svi Nivoi
              </span>
            </div>

            <div className={`px-3 py-1.5 rounded-xl ${isDark ? "bg-slate-900/80 border-slate-800/80" : "bg-white border-slate-200 shadow-sm"} border flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-lg bg-purple-500/10 text-purple-400">
                  <Database className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className={`text-[10px] ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono`}>Skladišna (SK)</div>
                  <div className="text-xs font-bold text-purple-400 font-mono">
                    {new Intl.NumberFormat("bs-BA").format(warehouse?.storageCapacity || 0)}
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-purple-400 font-mono bg-purple-500/10 px-1.5 py-0.5 rounded">
                {(((warehouse?.storageCapacity || 0) / (warehouse?.totalCapacity || 1)) * 100).toFixed(1)}%
              </span>
            </div>

            <div className={`px-3 py-1.5 rounded-xl ${isDark ? "bg-slate-900/80 border-slate-800/80" : "bg-white border-slate-200 shadow-sm"} border flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-lg bg-amber-500/10 text-amber-400">
                  <Box className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className={`text-[10px] ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono`}>Komisiona (KOM)</div>
                  <div className="text-xs font-bold text-amber-400 font-mono">
                    {new Intl.NumberFormat("bs-BA").format(warehouse?.pickingCapacity || 0)}
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-amber-400 font-mono bg-amber-500/10 px-1.5 py-0.5 rounded">
                Nivoi 2 / 4
              </span>
            </div>

            <div className={`px-3 py-1.5 rounded-xl ${isDark ? "bg-slate-900/80 border-slate-800/80" : "bg-white border-slate-200 shadow-sm"} border flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <div className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Truck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className={`text-[10px] ${isDark ? "text-slate-400" : "text-slate-500"} uppercase font-mono`}>Pod & Rampe</div>
                  <div className="text-xs font-bold text-emerald-400 font-mono">
                    {new Intl.NumberFormat("bs-BA").format(warehouse?.floorCapacity || 0)}{" "}
                    <span className="text-[10px] font-normal text-slate-400">pal.</span>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-1.5 py-0.5 rounded">
                {(warehouse?.rampDoors || warehouse?.ramps || []).length} Vrata / 173 Buffer
              </span>
            </div>
          </div>
          )}

          {/* Main Tab View Contents (Fills all remaining height) */}
          <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
            {activeTab === "heatmap3d" && (
              <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
                <WidgetErrorBoundary name="Ldc3DHeatmap" fallbackTitle="Greška pri prikazu 3D Heatmap modela">
                  <Ldc3DHeatmap
                    elements={sharedLayoutElements}
                    layoutSource={sharedLayoutSource}
                    selectedWarehouseId={selectedWarehouseId}
                  />
                </WidgetErrorBoundary>
              </div>
            )}

            {activeTab === "zones" && (
              <div className="overflow-y-auto flex-1 min-h-0">
                <LdcZoneMatrix warehouse={warehouse} />
              </div>
            )}

            {activeTab === "ramps" && (
              <div className="overflow-y-auto flex-1 min-h-0">
                <LdcRampsMonitor warehouse={warehouse} />
              </div>
            )}

            {activeTab === "modules" && (
              <div className="overflow-y-auto flex-1 min-h-0">
                <LdcModuleSimulator />
              </div>
            )}

            {activeTab === "comparison" && (
              <div className="overflow-y-auto flex-1 min-h-0">
                <LdcPickingComparison />
              </div>
            )}
          </div>
        </>
      )}
    </PageContainer>
  );
}
