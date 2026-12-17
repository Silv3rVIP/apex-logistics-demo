"use client";

import React, { useState, useMemo } from "react";
import {
  Layers,
  Thermometer,
  Truck,
  Palette,
  Search,
  Filter,
  CheckCircle2,
  SlidersHorizontal,
  Info,
  Building2,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  WMS_ZONES,
  getAllWmsZones,
  getWmsZoneBadgeStyle,
} from "@/config/wmsZones";
import { WmsZoneBadge } from "@/components/shared";

// Mapiranje režima transporta po zonama
const ZONE_REGIME_MAP = {
  N: "Ambijent",
  P: "Ambijent",
  H: "Ambijent",
  OB: "Ambijent",
  "OTP-T": "Ambijent",
  "OTP-N": "Ambijent",
  S: "Plus",
  Z: "Minus",
  V: "Plus",
  M: "Plus",
  CV: "Ambijent",
  AS: "Ambijent",
  J: "Plus",
  CI: "Ambijent",
  A: "Ambijent",
};

// Temperaturni rasponi po zonama
const ZONE_TEMP_RANGES = {
  N: "Ambijentalno (15°C – 25°C)",
  P: "Ambijentalno (15°C – 22°C)",
  H: "Ambijentalno (15°C – 25°C)",
  OB: "Ambijentalno",
  "OTP-T": "Ambijentalno (Suho skladište)",
  "OTP-N": "Ambijentalno (Suho skladište)",
  S: "+2°C do +4°C (Mliječni & Rashlada)",
  Z: "-18°C do -22°C (Duboko zamrznuto)",
  V: "+4°C do +8°C (Kontrolisana klima)",
  M: "0°C do +4°C (Svježe meso & perad)",
  CV: "+8°C do +12°C (Svježe cvijeće)",
  AS: "Ambijentalno (Tehnička radionica)",
  J: "+5°C do +18°C (Kondicionirani prostor)",
  CI: "Ambijentalno (Kontrolisana vlažnost)",
  A: "Ambijentalno (Ambalaža & Palete)",
};

const TRANSPORT_REGIMES = [
  {
    id: "Ambijent",
    title: "Režim Ambijent",
    temperature: "15°C – 25°C",
    color: "amber",
    badgeClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
    description: "Standardni suhi transport i skladištenje bez potrebe za rashladnim agregatom. Najveći udio tonaže i paleta u logističkoj mreži.",
    zones: ["P", "H", "N", "OB", "OTP-T", "OTP-N", "CI", "AS", "CV", "A"],
    equipment: "Standardne cerade, furgoni, suhi regali i rampe",
  },
  {
    id: "Plus",
    title: "Režim Plus",
    temperature: "+0°C do +4°C / +8°C",
    color: "blue",
    badgeClass: "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-500/30",
    description: "Rashladni lanac za svježe namirnice, mliječne prerađevine, svježe meso i voće/povrće. Stroga kontrola temperature na rampi i u tranzitu.",
    zones: ["S", "M", "V", "J"],
    equipment: "Termoizolovani kamioni, rashladni termo king agregati, hladnjače",
  },
  {
    id: "Minus",
    title: "Režim Minus",
    temperature: "-18°C do -22°C",
    color: "purple",
    badgeClass: "bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-500/30",
    description: "Duboko smrznuti asortiman, sladoledi i zamrznuta riba/povrće. Zahtijeva minus komore sa zračnim zavjesama i prethodno pothlađene furgone.",
    zones: ["Z"],
    equipment: "Minus komore, minus sandučari, suhi led i dataloggeri",
  },
];

export function ZonesSettingsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegimeFilter, setSelectedRegimeFilter] = useState("all");
  const [selectedTipFilter, setSelectedTipFilter] = useState("all");
  const [activeZoneModal, setActiveZoneModal] = useState(null);

  const zones = useMemo(() => {
    return getAllWmsZones().map((z) => ({
      ...z,
      regime: ZONE_REGIME_MAP[z.code] || "Ambijent",
      tempRange: ZONE_TEMP_RANGES[z.code] || "Ambijentalno",
    }));
  }, []);

  const filteredZones = useMemo(() => {
    return zones.filter((z) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        z.code.toLowerCase().includes(q) ||
        z.opis.toLowerCase().includes(q) ||
        z.name.toLowerCase().includes(q) ||
        z.kategorija.toLowerCase().includes(q) ||
        (z.aliases && z.aliases.some((a) => a.toLowerCase().includes(q)));

      const matchesRegime =
        selectedRegimeFilter === "all" || z.regime === selectedRegimeFilter;

      const matchesTip =
        selectedTipFilter === "all" || z.logistickiTip === selectedTipFilter;

      return matchesSearch && matchesRegime && matchesTip;
    });
  }, [zones, searchQuery, selectedRegimeFilter, selectedTipFilter]);

  const brandbookZonesCount = useMemo(
    () => zones.filter((z) => z.isBrandbook).length,
    [zones]
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full gap-3 overflow-y-auto pr-1">
      {/* 1. Header Bar */}
      <div className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>WMS Zone & Režimi Transporta</span>
              <Badge variant="outline" className="text-[10px] font-mono text-blue-600 border-blue-500/30">
                14 Kanonskih Zona
              </Badge>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Unificirani šifarnik skladišnih zona usklađen sa bazom (<code className="font-mono text-[11px] text-slate-700 dark:text-slate-300">dbo.Dim_WMSZone</code>), Brandbook HEX bojama i 3 transportna režima.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 font-mono text-xs px-2.5 py-1">
            Zvanični Standard: 16px Bold & Tamna Slova (#0f172a)
          </Badge>
        </div>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
              Kanonskih Zona
            </div>
            <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
              {zones.length}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Unificirani šifarnik u WMS i BI
            </div>
          </div>
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600">
            <Layers className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
              Režimi Transporta
            </div>
            <div className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
              3 Režima
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Ambijent &bull; Plus &bull; Minus
            </div>
          </div>
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
            <Thermometer className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
              Brandbook Boje
            </div>
            <div className="text-lg sm:text-xl font-black text-purple-600 dark:text-purple-400 font-mono mt-0.5">
              {brandbookZonesCount} Zvaničnih HEX
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              + 6 standardizovanih dopuna
            </div>
          </div>
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600">
            <Palette className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
              Logistički Centri
            </div>
            <div className="text-lg sm:text-xl font-black text-amber-600 dark:text-amber-400 font-mono mt-0.5">
              2 LDC Centra
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              LDC Tuzla &bull; LDC Sarajevo
            </div>
          </div>
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
            <Building2 className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* 3. Transport Regimes Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 shrink-0">
        {TRANSPORT_REGIMES.map((reg) => (
          <div
            key={reg.id}
            className={`p-3 rounded-xl border transition-all ${
              selectedRegimeFilter === reg.id
                ? "border-blue-500 shadow-sm bg-blue-50/20 dark:bg-blue-950/20"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-slate-500" />
                {reg.title}
              </span>
              <Badge className={`text-[10px] font-mono px-2 py-0 border ${reg.badgeClass}`}>
                {reg.temperature}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
              {reg.description}
            </p>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10.5px]">
              <span className="text-slate-400 font-medium">Zone u režimu:</span>
              <div className="flex items-center gap-1 flex-wrap justify-end">
                {reg.zones.map((zc) => (
                  <span
                    key={zc}
                    className="px-1.5 py-0.2 rounded font-mono font-bold text-[10px] border shadow-sm"
                    style={getWmsZoneBadgeStyle(zc)}
                  >
                    {zc}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Controls & Filter Bar */}
      <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Pretraži kod, naziv ili opis zone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-xs h-8 bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
          {/* Regime Filter */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg shrink-0">
            {["all", "Ambijent", "Plus", "Minus"].map((reg) => (
              <button
                key={reg}
                onClick={() => setSelectedRegimeFilter(reg)}
                className={`text-[11px] font-bold px-2 py-1 rounded-md transition-all ${
                  selectedRegimeFilter === reg
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {reg === "all" ? "Svi Režimi" : reg}
              </button>
            ))}
          </div>

          {/* Tip Filter */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg shrink-0">
            {["all", "CD", "Amb"].map((tip) => (
              <button
                key={tip}
                onClick={() => setSelectedTipFilter(tip)}
                className={`text-[11px] font-bold px-2 py-1 rounded-md transition-all ${
                  selectedTipFilter === tip
                    ? "bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tip === "all" ? "Svi Tipovi" : tip}
              </button>
            ))}
          </div>

          {(searchQuery || selectedRegimeFilter !== "all" || selectedTipFilter !== "all") && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSearchQuery("");
                setSelectedRegimeFilter("all");
                setSelectedTipFilter("all");
              }}
              className="text-xs h-8 px-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Poništi
            </Button>
          )}
        </div>
      </div>

      {/* 5. Zones Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filteredZones.map((zone) => {
          const badgeStyle = getWmsZoneBadgeStyle(zone.code);
          return (
            <Card
              key={zone.code}
              className="border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-sm transition-all overflow-hidden"
            >
              <CardContent className="p-3.5 space-y-3">
                {/* Top Row: Badge, Naziv, Režim */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {/* Badge Preview - Standard: 16px bold, 1px padding, tamna slova */}
                    <div
                      className="inline-flex items-center justify-center font-bold font-mono tracking-tight text-center rounded border shadow-sm select-none"
                      style={{
                        ...badgeStyle,
                        fontSize: "16px",
                        fontWeight: "700",
                        padding: "1px 8px",
                        minWidth: "48px",
                      }}
                    >
                      {zone.code}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {zone.opis}
                      </h4>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 font-medium">
                        <span>{zone.nazivZone}</span>
                        <span>&bull;</span>
                        <span>{zone.kategorija}</span>
                      </div>
                    </div>
                  </div>

                  <Badge
                    className={`text-[10px] font-mono px-2 py-0 border ${
                      zone.regime === "Plus"
                        ? "bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-500/30"
                        : zone.regime === "Minus"
                        ? "bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-500/30"
                        : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {zone.regime}
                  </Badge>
                </div>

                {/* Technical Meta Grid */}
                <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 text-[11px]">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Logistički Tip:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {zone.logistickiTip === "CD" ? "Centralna Distribucija (CD)" : "Ambulantno (Amb)"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Brandbook HEX:</span>
                    <div className="flex items-center gap-1.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                      <span
                        className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: zone.color }}
                      />
                      <span>{zone.color}</span>
                    </div>
                  </div>

                  <div className="col-span-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                    <span className="text-[10px] text-slate-400 block font-medium">Temperaturni Uslovi:</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      {zone.tempRange}
                    </span>
                  </div>
                </div>

                {/* Bottom Row: Aliases & Order */}
                <div className="flex items-center justify-between text-[10.5px] pt-1 border-t border-slate-100 dark:border-slate-800 text-slate-500">
                  <div className="flex items-center gap-1 truncate">
                    <span className="text-slate-400">Aliases:</span>
                    {zone.aliases && zone.aliases.length > 0 ? (
                      zone.aliases.map((al) => (
                        <code
                          key={al}
                          className="px-1 py-0.2 rounded bg-slate-200/70 dark:bg-slate-800 font-mono text-[10px] text-slate-700 dark:text-slate-300"
                        >
                          {al}
                        </code>
                      ))
                    ) : (
                      <span className="text-slate-400 italic">nema</span>
                    )}
                  </div>

                  <div className="font-mono text-slate-400 text-[10px]">
                    Redoslijed: #{zone.redoslijed}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredZones.length === 0 && (
        <div className="p-8 text-center text-xs text-slate-400 border border-dashed rounded-xl">
          Nema zona koje odgovaraju zadatom filteru pretrage.
        </div>
      )}
    </div>
  );
}
