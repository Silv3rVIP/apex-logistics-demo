"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Truck, Activity, AlertTriangle, PackageX, ArrowRight, Sparkles } from "lucide-react";

const fmtInt = (n) => new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(Number(n) || 0);

/**
 * Jutarnji Komandni Brief ("Šta zahtijeva pažnju danas")
 * Dinamički povlači stvarne operativne signale bez blokiranja glavnog rendera.
 */
export function MorningBriefSection({ summaryData }) {
  const [liveSignals, setLiveSignals] = useState({
    otpActiveCount: null,
    deadStockCount: null,
    deadStockValueKM: null,
    oosAlertsCount: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function fetchSignals() {
      const [otpRes, dsRes, pulseRes] = await Promise.allSettled([
        fetch("/api/matrix/otp?type=live"),
        fetch("/api/matrix/dead-stock"),
        fetch("/api/matrix/prodaja-pulse"),
      ]);

      const next = {
        otpActiveCount: null,
        deadStockCount: null,
        deadStockValueKM: null,
        oosAlertsCount: null,
      };

      try {
        if (otpRes.status === "fulfilled" && otpRes.value.ok) {
          const j = await otpRes.value.json();
          if (Array.isArray(j?.rows)) next.otpActiveCount = j.rows.length;
        }
      } catch {}

      try {
        if (dsRes.status === "fulfilled" && dsRes.value.ok) {
          const j = await dsRes.value.json();
          const list = Array.isArray(j) ? j : (Array.isArray(j?.rows) ? j.rows : (Array.isArray(j?.items) ? j.items : []));
          if (list.length > 0) {
            next.deadStockCount = list.length;
            next.deadStockValueKM = list.reduce(
              (acc, r) => acc + Number(r?.nabavnaVrijednostKM || r?.NabavnaVrijednostKM || 0),
              0
            );
          }
        }
      } catch {}

      try {
        if (pulseRes.status === "fulfilled" && pulseRes.value.ok) {
          const j = await pulseRes.value.json();
          const oosList = j?.oosAnomalies || j?.oos || j?.praznePolice || [];
          if (Array.isArray(oosList)) next.oosAlertsCount = oosList.length;
        }
      } catch {}

      if (!cancelled) setLiveSignals(next);
    }

    fetchSignals();
    return () => {
      cancelled = true;
    };
  }, []);

  const otif = summaryData?.operations?.otifDeliveryRate;
  const pallets = summaryData?.operations?.totalPalletsProcessed;

  const briefCards = [
    {
      id: "brief_otp",
      title: "OTP Kućna Dostava",
      tag: "UŽIVO",
      tone: "sky",
      icon: Truck,
      metric:
        liveSignals.otpActiveCount !== null
          ? `${fmtInt(liveSignals.otpActiveCount)} aktivnih`
          : "Učitavanje...",
      desc: "Aktivni nalozi u pripremi i transportu (statusi 1–3).",
      href: "/otp?tab=live",
      cta: "Otvori Live OTP",
    },
    {
      id: "brief_oos",
      title: "Dnevni Puls & OOS",
      tag: "PAŽNJA",
      tone: liveSignals.oosAlertsCount > 0 ? "amber" : "emerald",
      icon: Activity,
      metric:
        liveSignals.oosAlertsCount !== null
          ? `${fmtInt(liveSignals.oosAlertsCount)} OOS signala`
          : "Dnevni pregled",
      desc: "Detekcija praznih polica (2+ dana bez prodaje) i svježi program.",
      href: "/prodaja-pulse",
      cta: "Provjeri police",
    },
    {
      id: "brief_deadstock",
      title: "Dead Stock (90+ dana)",
      tag: "KAPITAL",
      tone: "rose",
      icon: PackageX,
      metric:
        liveSignals.deadStockValueKM !== null
          ? `${fmtInt(liveSignals.deadStockValueKM)} KM`
          : liveSignals.deadStockCount !== null
          ? `${fmtInt(liveSignals.deadStockCount)} artikala`
          : "Aging analiza",
      desc:
        liveSignals.deadStockCount !== null
          ? `${fmtInt(liveSignals.deadStockCount)} artikala bez izlaza po LDC centrima.`
          : "Zalihe bez kretanja i zarobljeni kapital po skladištima.",
      href: "/dead-stock",
      cta: "Analiziraj zalihe",
    },
    {
      id: "brief_otif",
      title: "Otprema & OTIF",
      tag: "DIST",
      tone: otif >= 95 ? "emerald" : "sky",
      icon: AlertTriangle,
      metric:
        otif !== undefined
          ? `${Number(otif).toFixed(1)}% OTIF`
          : pallets
          ? `${fmtInt(pallets)} paleta`
          : "Plan vs Realizacija",
      desc: pallets
        ? `Obrađeno ${fmtInt(pallets)} paleta kroz centralnu i regionalnu distribuciju.`
        : "Praćenje ruta, tovarnih listova i tačnosti isporuka.",
      href: "/otprema-rute",
      cta: "Otvori Otpremu",
    },
  ];

  const TONE_STYLE = {
    sky: {
      icon: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
      tag: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
      cta: "text-sky-600 dark:text-sky-400",
    },
    emerald: {
      icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      tag: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      cta: "text-emerald-600 dark:text-emerald-400",
    },
    amber: {
      icon: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      tag: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
      cta: "text-amber-600 dark:text-amber-400",
    },
    rose: {
      icon: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      tag: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
      cta: "text-rose-600 dark:text-rose-400",
    },
  };

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-sky-500" />
          Šta zahtijeva pažnju danas — Operativni Brief
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {briefCards.map((card) => {
          const Icon = card.icon;
          const tone = TONE_STYLE[card.tone] || TONE_STYLE.sky;
          return (
            <Link
              key={card.id}
              href={card.href}
              prefetch={false}
              className="group bg-[var(--surface-card)] p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-sky-500/40 shadow-sm hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tone.icon}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {card.title}
                    </span>
                  </div>
                  <span className={`text-[9.5px] font-mono font-semibold px-1.5 py-0.5 rounded shrink-0 ${tone.tag}`}>
                    {card.tag}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {card.desc}
                </p>
              </div>

              <div className="pt-2.5 mt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <span className="kpi-num text-sm font-bold text-slate-900 dark:text-slate-50 truncate">
                  {card.metric}
                </span>
                <span className={`text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform ${tone.cta}`}>
                  {card.cta}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
