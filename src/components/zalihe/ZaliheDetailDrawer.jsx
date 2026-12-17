"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  X,
  Package,
  ShieldAlert,
  TrendingDown,
  Warehouse,
  Truck,
  Calculator,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  ArrowRight,
  ArrowUpRight,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNumberEU, formatKM } from "@/lib/utils";

export function ZaliheDetailDrawer({
  isOpen,
  onClose,
  artikal,
  trendHistory = [],
  locationDistribution = [],
  onGenerateReplenishment,
}) {
  // Stanje interaktivnog kalkulatora sigurnosnog praga
  const [customLeadTime, setCustomLeadTime] = useState(() => artikal?.leadTimeDays || 3);
  const [serviceLevelZ, setServiceLevelZ] = useState(1.65); // 95%
  const [replenishmentCreated, setReplenishmentCreated] = useState(false);

  // Ažuriranje kad se promijeni odabrani artikal
  React.useEffect(() => {
    if (artikal) {
      setCustomLeadTime(artikal.leadTimeDays || 3);
      setServiceLevelZ(1.65);
      setReplenishmentCreated(false);
    }
  }, [artikal]);

  // Izračun dinamičkog sigurnosnog praga na osnovu simulatora
  const simulatedMetrics = useMemo(() => {
    if (!artikal) return null;
    const stDev = artikal.stDevDnevneProdaje || 0;
    const dnevna = artikal.dnevnaPotrosnja30d || 0;
    const l = Number(customLeadTime);

    const ss = Math.round(serviceLevelZ * stDev * Math.sqrt(l));
    const rop = Math.round(dnevna * l + ss);
    const deficit = Math.max(0, rop - artikal.raspolozivoKolicina);

    return {
      ss,
      rop,
      deficit,
      serviceLevelPercent:
        serviceLevelZ === 1.28 ? "90%" : serviceLevelZ === 1.65 ? "95%" : serviceLevelZ === 2.05 ? "98%" : "99%",
    };
  }, [artikal, customLeadTime, serviceLevelZ]);

  if (!isOpen || !artikal) return null;

  const handleCreateOrder = () => {
    setReplenishmentCreated(true);
    if (onGenerateReplenishment) {
      onGenerateReplenishment(artikal, simulatedMetrics?.deficit || 0);
    }
    setTimeout(() => {
      setReplenishmentCreated(false);
    }, 4000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200">
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-xl bg-white dark:bg-slate-900 shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50 dark:bg-slate-950/50">
            <div className="pr-4">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                  {artikal.artikal}
                </span>
                <Badge
                  variant="outline"
                  className={
                    artikal.statusZalihe === "DEFICIT"
                      ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                      : artikal.statusZalihe === "UPOZORENJE"
                      ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                      : artikal.statusZalihe === "VISAK"
                      ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                      : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                  }
                >
                  {artikal.statusZalihe === "DEFICIT"
                    ? "Kritični Deficit"
                    : artikal.statusZalihe === "UPOZORENJE"
                    ? "Ispod ROP Praga"
                    : artikal.statusZalihe === "VISAK"
                    ? "Prekomjerna Zaliha"
                    : artikal.statusZalihe === "MRTVA"
                    ? "Mrtva Zaliha"
                    : "Optimalno Stanje"}
                </Badge>
                <Badge variant="secondary" className="text-[11px]">
                  Klasa {artikal.abcKlasa}
                </Badge>
                <Badge variant="outline" className="text-[11px] text-slate-500">
                  {artikal.wmsZona}
                </Badge>
              </div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 leading-snug">
                {artikal.nazivArtikla}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                <span>Barkod: {artikal.barkod || "N/A"}</span>
                <span>•</span>
                <span>Dobavljač: {artikal.dobavljac || "Apex Partner"}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body - Scrollable */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Quick KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] font-medium text-slate-500 block uppercase">Raspoloživo</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatNumberEU(artikal.raspolozivoKolicina)} kom
                </span>
                <span className="text-[10px] text-slate-400 block">Fizičko: {formatNumberEU(artikal.stanjeKolicina)}</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] font-medium text-slate-500 block uppercase">Pokrivenost (DOS)</span>
                <span className={`text-sm font-bold ${artikal.dos <= 3 ? "text-rose-600 dark:text-rose-400" : "text-slate-800 dark:text-slate-100"}`}>
                  {artikal.dos === 999 ? ">90 dana" : `${formatNumberEU(artikal.dos, 1)} dana`}
                </span>
                <span className="text-[10px] text-slate-400 block">Dnevno: {formatNumberEU(artikal.dnevnaPotrosnja30d, 1)} kom</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] font-medium text-slate-500 block uppercase">Sigurnosni Prag (SS)</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatNumberEU(artikal.safetyStock)} kom
                </span>
                <span className="text-[10px] text-slate-400 block">ROP: {formatNumberEU(artikal.reorderPoint)} kom</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] font-medium text-slate-500 block uppercase">Nabavna Vrijednost</span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatKM(artikal.nabavnaVrijednost, 0)}
                </span>
                <span className="text-[10px] text-slate-400 block">NC: {formatKM(artikal.nabavnaCijena, 2)}</span>
              </div>
            </div>

            {/* Recharts: 90-Dnevni Trend Zalihe vs Sigurnosni Prag */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5 text-blue-500" />
                  Kretanje Zalihe i Sigurnosnog Praga (90 dana)
                </h3>
                <span className="text-[11px] text-slate-400">Sedmični uzorci</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendHistory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.6} />
                    <XAxis dataKey="datum" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(15, 23, 42, 0.9)",
                        borderColor: "#334155",
                        borderRadius: "8px",
                        fontSize: "11px",
                        color: "#fff",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
                    <Line
                      type="monotone"
                      dataKey="stanje"
                      name="Fizička Zaliha"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="safetyStock"
                      name="Sigurnosni Prag (SS)"
                      stroke="#e11d48"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Lokacijska Raspodjela Zaliha */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Warehouse className="w-3.5 h-3.5 text-indigo-500" />
                Raspodjela po Skladišnim Lokacijama
              </h3>
              <div className="space-y-2">
                {locationDistribution.map((loc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
                  >
                    <span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-400" />
                      {loc.lokacija}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-600 dark:text-slate-400">
                        Zaliha: <strong className="text-slate-900 dark:text-slate-100">{formatNumberEU(loc.stanje)}</strong> kom
                      </span>
                      {loc.rezervisano > 0 && (
                        <span className="text-amber-600 dark:text-amber-400 text-[11px]">
                          (Rez: {formatNumberEU(loc.rezervisano)})
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interaktivni Kalkulator Sigurnosnog Praga (Safety Stock Simulator) */}
            <div className="border border-blue-200 dark:border-blue-900/60 rounded-xl p-4 bg-blue-50/40 dark:bg-blue-950/20">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Simulator Sigurnosnog Praga (Safety Stock)
                </h3>
                <span className="text-[11px] font-mono text-blue-700 dark:text-blue-400 font-semibold">
                  SL: {simulatedMetrics?.serviceLevelPercent}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* Lead Time Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Lead Time Dobavljača:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{customLeadTime} dana</strong>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="14"
                    value={customLeadTime}
                    onChange={(e) => setCustomLeadTime(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
                  />
                </div>

                {/* Service Level Radio */}
                <div>
                  <span className="text-slate-600 dark:text-slate-400 font-medium block mb-1.5">
                    Željeni Nivo Usluge (Service Level):
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { z: 1.28, label: "90%" },
                      { z: 1.65, label: "95%" },
                      { z: 2.05, label: "98%" },
                      { z: 2.33, label: "99%" },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setServiceLevelZ(item.z)}
                        className={`py-1 text-[11px] font-semibold rounded-md transition-colors border ${
                          serviceLevelZ === item.z
                            ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulirani rezultati */}
                <div className="mt-3 pt-3 border-t border-blue-200/60 dark:border-blue-900/40 grid grid-cols-3 gap-2 text-center">
                  <div className="bg-[var(--surface-card)] p-2 rounded-lg border border-blue-100 dark:border-blue-900/50">
                    <span className="text-[10px] text-slate-500 block">Novi Prag (SS)</span>
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-400">
                      {formatNumberEU(simulatedMetrics?.ss)} kom
                    </span>
                  </div>
                  <div className="bg-[var(--surface-card)] p-2 rounded-lg border border-blue-100 dark:border-blue-900/50">
                    <span className="text-[10px] text-slate-500 block">Tačka Narudžbe (ROP)</span>
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-400">
                      {formatNumberEU(simulatedMetrics?.rop)} kom
                    </span>
                  </div>
                  <div className="bg-[var(--surface-card)] p-2 rounded-lg border border-blue-100 dark:border-blue-900/50">
                    <span className="text-[10px] text-slate-500 block">Preporučena Dopuna</span>
                    <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      {formatNumberEU(simulatedMetrics?.deficit)} kom
                    </span>
                  </div>
                </div>
              </div>

              {/* Brzi skokovi u povezane module */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                  Povezani moduli za artikal {artikal.artikal}
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <Link
                    href={`/cd-artikli?q=${encodeURIComponent(artikal.artikal)}`}
                    className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 text-[10.5px] font-medium transition-colors"
                  >
                    <span className="flex items-center gap-1 truncate"><Package className="w-3 h-3 text-sky-500 shrink-0" /> CD-Artikli</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                  </Link>
                  <Link
                    href={`/prodaja-pulse?q=${encodeURIComponent(artikal.artikal)}`}
                    className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 text-[10.5px] font-medium transition-colors"
                  >
                    <span className="flex items-center gap-1 truncate"><Activity className="w-3 h-3 text-amber-500 shrink-0" /> Dnevni Puls</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                  </Link>
                  <Link
                    href={`/dead-stock?q=${encodeURIComponent(artikal.artikal)}`}
                    className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 text-[10.5px] font-medium transition-colors"
                  >
                    <span className="flex items-center gap-1 truncate"><AlertTriangle className="w-3 h-3 text-rose-500 shrink-0" /> Dead Stock</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Footer / Akcije */}
          <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)] flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
              Zatvori
            </Button>

            <div className="flex items-center gap-2">
              <Link
                href={`/pametno-narucivanje?q=${encodeURIComponent(artikal.artikal)}`}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold transition-colors"
              >
                <span>Otvori u Naručivanju</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              {replenishmentCreated ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-in fade-in-0">
                  <CheckCircle2 className="w-4 h-4" />
                  Nacrt PL naloga kreiran!
                </div>
              ) : (
                <Button
                  size="sm"
                  onClick={handleCreateOrder}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Truck className="w-3.5 h-3.5" />
                  Dopuna ({formatNumberEU(simulatedMetrics?.deficit || artikal.safetyStock)} kom)
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
