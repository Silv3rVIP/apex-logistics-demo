/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import {
  Building2,
  Warehouse,
  DoorOpen,
  Layers,
  ThermometerSnowflake,
  Apple,
  Sun,
  ShieldCheck,
  Sparkles,
  Package,
} from "lucide-react";

const ZONE_META = {
  P: {
    title: "Zona P — Ambijent",
    temp: "PRIZEMLJE",
    accent: "text-amber-400",
    border: "border-amber-500/35",
    bg: "bg-amber-500/10",
    bar: "bg-amber-400",
    icon: Sun,
  },
  H: {
    title: "Zona H — Hemija (H.1 + H.2)",
    temp: "PLATFORMA 7M",
    accent: "text-orange-400",
    border: "border-orange-500/35",
    bg: "bg-orange-500/10",
    bar: "bg-orange-400",
    icon: Sparkles,
  },
  S: {
    title: "Zona S — Svježe (S.1 + S.2)",
    temp: "PRIZEMLJE (2 KOMORE)",
    accent: "text-cyan-400",
    border: "border-cyan-500/35",
    bg: "bg-cyan-500/10",
    bar: "bg-cyan-400",
    icon: ShieldCheck,
  },
  N: {
    title: "Zona N — Neprehrana",
    temp: "PLATFORMA 11M",
    accent: "text-slate-200",
    border: "border-slate-500/35",
    bg: "bg-slate-500/15",
    bar: "bg-slate-300",
    icon: Package,
  },
  Z: {
    title: "Zona Z — Zaleđeno",
    temp: "PRIZEMLJE (-18°C)",
    accent: "text-purple-400",
    border: "border-purple-500/35",
    bg: "bg-purple-500/10",
    bar: "bg-purple-400",
    icon: ThermometerSnowflake,
  },
  V: {
    title: "Zona V — Voće i Povrće",
    temp: "PRIZEMLJE (ViP)",
    accent: "text-emerald-400",
    border: "border-emerald-500/35",
    bg: "bg-emerald-500/10",
    bar: "bg-emerald-400",
    icon: Apple,
  },
};

function fmtInt(val) {
  return Math.round(Number(val) || 0).toLocaleString("de-DE");
}

export function TvLdcShowcaseSlide({ tvData }) {
  const heroUrl = tvData?.heroImage?.url || "/ldc/ldc-hero.jpg";
  const tuzlaLdc = tvData?.tuzlaLdc;
  const official = tvData?.officialTuzla || {};
  const wmsZones = tvData?.wms?.zones || [];

  const totalDoors = tuzlaLdc?.totalDoors || 57;
  const totalBufferCap = tuzlaLdc?.totalBufferCap || 1238;
  const totalCapacity = tuzlaLdc?.totalCapacity || 35729;
  const storageCap = tuzlaLdc?.storageCapacity || 25741;
  const pickingCap = tuzlaLdc?.pickingCapacity || 7783;
  const floorCap = tuzlaLdc?.floorCapacity || 2205;

  const zoneCards = (tuzlaLdc?.zones || []).map((z) => {
    const wmsMatchKey = z.zone === "N" ? "O" : z.zone;
    const wms = wmsZones.find((w) => w.zone === wmsMatchKey);
    return {
      ...z,
      meta: ZONE_META[z.zone] || ZONE_META.P,
      wmsPaketaPoSatu: wms?.paketaPoSatu || 0,
    };
  });

  const maxZoneTotal = Math.max(1, ...zoneCards.map((z) => z.total || 0));

  return (
    <div className="w-full h-full grid grid-cols-12 gap-4">
      {/* Lijeva strana (col-span-6 = 50% širine za širu sliku LDC Tuzla) */}
      <div className="col-span-6 relative rounded-2xl overflow-hidden border border-slate-800/80 bg-[#08101d] shadow-2xl flex flex-col">
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <img
            src={heroUrl}
            alt="LDC Tuzla — Logističko-distributivni centar"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060a13] via-[#060a13]/15 to-transparent" />

          {/* Čisti natpis LDC Tuzla pozicioniran tako da se uvijek jasno vidi bez sječenja */}
          <div className="absolute top-4 left-6 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-950/90 border border-emerald-500/40 shadow-xl">
            <Building2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="leading-tight">
              <div className="text-base font-black tracking-tight text-white">LDC Tuzla</div>
              <div className="text-xs font-semibold text-emerald-300">
                Logističko distributivni centar
              </div>
            </div>
          </div>

          {/* Donji tekst preko hero slike */}
          <div className="absolute bottom-4 left-5 right-5">
            <div className="text-xs sm:text-sm font-mono font-bold uppercase tracking-widest text-cyan-300 mb-1">
              Prioritetni Centar • Industrijska Zona Sjever bb
            </div>
            <h2 className="text-3xl xl:text-4xl font-black text-white tracking-tight leading-tight">
              LDC Tuzla — Centralni Hub
            </h2>
            <p className="text-sm sm:text-base font-medium text-slate-200 mt-1">
              {fmtInt(totalCapacity)} paletnih mjesta na 3 nivoa (Prizemlje, Platforma 7M i 11M)
            </p>
          </div>
        </div>

        {/* Kompaktna donja traka sa ključnim ciframa za LDC Tuzla */}
        <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#070c16] border-t border-slate-800/80 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-slate-900/75 border border-slate-800/80">
            <div className="text-xs font-mono font-bold uppercase text-slate-300">Paletni Kapacitet LDC TZ</div>
            <div className="text-3xl font-black text-white tabular-nums mt-0.5 leading-tight">
              {fmtInt(totalCapacity)} pal
            </div>
            <div className="text-xs sm:text-sm text-emerald-400 font-bold tabular-nums mt-0.5">
              {fmtInt(storageCap)} skl • {fmtInt(pickingCap)} kom • {fmtInt(floorCap)} pod
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-900/75 border border-slate-800/80">
            <div className="text-xs font-mono font-bold uppercase text-slate-300">Površina &amp; Rampe</div>
            <div className="text-3xl font-black text-white tabular-nums mt-0.5 leading-tight">
              {fmtInt(official.ldcAreaM2 || 35150)} m²
            </div>
            <div className="text-xs sm:text-sm text-amber-400 font-bold tabular-nums mt-0.5">
              {fmtInt(totalDoors)} rampi • {fmtInt(totalBufferCap)} buffer mjesta
            </div>
          </div>
        </div>
      </div>

      {/* Desna strana (col-span-6): CAD Tlocrt LDC Tuzla + 6 Zona u preglednoj 2×3 mreži sa većim slovima */}
      <div className="col-span-6 flex flex-col gap-3 min-h-0">
        {/* CAD Skladišni Blueprint Card */}
        <div className="relative h-[32%] rounded-2xl overflow-hidden border border-slate-800/80 bg-[#08101d] shadow-2xl p-3 flex flex-col">
          <div className="flex items-center justify-between mb-1.5 shrink-0">
            <div className="flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-black uppercase tracking-wider text-white">
                2D CAD Tlocrt LDC Tuzla
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold">
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                TOTAL: {fmtInt(totalCapacity)} pal
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                SKL {fmtInt(storageCap)} • KOM {fmtInt(pickingCap)}
              </span>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden bg-[#050912] border border-slate-800/80 flex items-center justify-center">
            <img
              src="/ldc/cad-warehouse-full-dark.webp"
              alt="CAD tlocrt LDC Tuzla skladišta"
              className="w-full h-full object-contain p-1"
            />
          </div>
        </div>

        {/* 6 Zvaničnih Zona LDC Tuzla (2 kolone × 3 reda za krupna, čitljiva slova) */}
        <div className="flex-1 min-h-0 grid grid-cols-2 gap-3">
          {zoneCards.map((item) => {
            const IconComp = item.meta.icon;
            const fillPct = Math.round((item.total / maxZoneTotal) * 100);
            return (
              <div
                key={item.zone}
                className={`rounded-2xl border ${item.meta.border} bg-[#0c1424] px-4 py-3 flex flex-col justify-between shadow-lg`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-9 h-9 rounded-xl ${item.meta.bg} border ${item.meta.border} flex items-center justify-center shrink-0`}>
                      <IconComp className={`w-4 h-4 ${item.meta.accent}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-black text-white truncate">{item.meta.title}</div>
                      <div className="text-xs font-mono font-semibold text-slate-300">{item.meta.temp}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl xl:text-3xl font-black text-white tabular-nums leading-none">
                      {fmtInt(item.total)} <span className="text-xs font-bold text-slate-300">pal</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-1.5 my-1 border-y border-slate-800/70">
                  <div>
                    <div className="text-[11px] font-mono font-bold text-slate-400">SKLADIŠNIH</div>
                    <div className="text-sm font-black text-slate-100 tabular-nums">{fmtInt(item.skladisnih)}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono font-bold text-slate-400">KOMISIONIH</div>
                    <div className="text-sm font-black text-cyan-300 tabular-nums">{fmtInt(item.komisionih)}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono font-bold text-slate-400">POD / RAMPE</div>
                    <div className="text-sm font-black text-amber-300 tabular-nums">
                      {item.pod > 0 ? fmtInt(item.pod) : "—"}
                      {item.doors > 0 ? (
                        <span className="text-xs font-bold text-slate-300 ml-1">({item.doors}r)</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-300">
                    <span className="flex items-center gap-1">
                      <DoorOpen className="w-3.5 h-3.5" /> {item.doors > 0 ? `${item.doors} rampi (${item.bufferCap} buf)` : "Platforma"}
                    </span>
                    <span className={`font-black ${item.meta.accent}`}>
                      {item.wmsPaketaPoSatu > 0 ? `${fmtInt(item.wmsPaketaPoSatu)} pak/h` : "WMS Zona"}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.meta.bar}`}
                      style={{ width: `${Math.max(12, fillPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
