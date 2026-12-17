"use client";

import React from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, Truck, Activity, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { formatNumberEU, formatKM } from "@/lib/utils";

/**
 * Bočni drawer sa detaljima profitabilnosti i logističkih troškova po trgovini (Cost-to-Serve).
 */
export function CostToServeDrawer({
  isOpen,
  onOpenChange,
  selectedStore,
  renderCostBadge,
}) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto p-4 sm:p-6">
        {selectedStore && (
          <div className="space-y-4">
            <SheetHeader>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs font-bold">
                  PJ {selectedStore.sifraPJ}
                </Badge>
                <SheetTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  {selectedStore.nazivPJ}
                </SheetTitle>
              </div>
              <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                {selectedStore.grad} • {selectedStore.regija}
              </SheetDescription>
            </SheetHeader>

            {/* Statusna značka troška */}
            <div className="p-3 rounded-xl border bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  Cost-to-Serve Udio
                </span>
                <div className="text-xl font-bold mt-0.5">
                  {selectedStore.costToServePct ? `${selectedStore.costToServePct}%` : "-"}
                </div>
              </div>
              <div>{renderCostBadge(selectedStore.costToServePct)}</div>
            </div>

            {/* Finansijski pregled */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Prihod Trgovine
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatKM(selectedStore.prihodMPJKM, 0)}
                </span>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Trošak Dostave
                </span>
                <span className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                  {formatKM(selectedStore.ukupniTrosakDostaveKM, 0)}
                </span>
              </div>
            </div>

            {/* Razrada transporta i logistike */}
            <div className="space-y-2 text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                Logistički Pokazatelji Isporuka
              </h4>
              <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Broj dostavnih tura:</span>
                  <span className="font-mono font-semibold">{selectedStore.brojTura}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Isporučeno paleta:</span>
                  <span className="font-mono font-semibold">{selectedStore.ukupnoPaleta} pal</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Alocirani kilometri:</span>
                  <span className="font-mono font-semibold">{formatNumberEU(selectedStore.predjeniKm, 0)} km</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Trošak po isporučenoj paleti:</span>
                  <span className="font-mono font-semibold">{formatKM(selectedStore.trosakPoPaletiKM, 2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Trošak po pređenom km:</span>
                  <span className="font-mono font-semibold">{formatKM(selectedStore.trosakPoKmKM, 2)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Trošak po prodatoj jedinici:</span>
                  <span className="font-mono font-semibold">{formatKM(selectedStore.trosakPoProdatojJediniciKM, 3)}</span>
                </div>
              </div>
            </div>

            {/* Preporuka za optimizaciju */}
            <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                Logistička Preporuka
              </span>
              {Number(selectedStore.costToServePct) > 0.5 ? (
                <p>
                  Udio troškova transporta je iznad kritičnog praga od 0,50%. Preporučuje se konsolidacija
                  isporuka na veće pošiljke, preusmjeravanje preko regionalnog Cross-Dock (xDock) čvorišta
                  ili povećanje minimalne narudžbe po turi.
                </p>
              ) : (
                <p>
                  Troškovi transporta su unutar prihvatljivih parametara. Frekvencija i drop-size zadovoljavaju
                  operativne normative opskrbe.
                </p>
              )}
            </div>

            {/* Brzi skokovi u povezane module za ovu PJ */}
            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                Brzi skokovi za PJ {selectedStore.sifraPJ}
              </h4>
              <div className="grid grid-cols-2 gap-1.5">
                <Link
                  href={`/mapa?q=${encodeURIComponent(selectedStore.sifraPJ)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" /> Mapa &amp; Satnice</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
                <Link
                  href={`/vp-mp?q=${encodeURIComponent(selectedStore.sifraPJ)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> VP &gt; MP Tokovi</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
                <Link
                  href={`/prodaja-pulse?q=${encodeURIComponent(selectedStore.sifraPJ)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><Activity className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Dnevni OOS</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
                <Link
                  href={`/otprema-rute?q=${encodeURIComponent(selectedStore.sifraPJ)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><Truck className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Historija tura</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
