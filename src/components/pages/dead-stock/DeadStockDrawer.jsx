"use client";

import React from "react";
import Link from "next/link";
import { Activity, Package, Warehouse, ShoppingCart, ArrowUpRight } from "lucide-react";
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
 * Bočni drawer sa detaljima artikla i preporukom mjere likvidacije (Dead Stock).
 */
export function DeadStockDrawer({
  isOpen,
  onOpenChange,
  selectedItem,
  renderAgingBadge,
}) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto p-4 sm:p-6">
        {selectedItem && (
          <div className="space-y-4">
            <SheetHeader>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs font-bold">
                  {selectedItem.artikal}
                </Badge>
                <SheetTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  {selectedItem.naziv}
                </SheetTitle>
              </div>
              <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                {selectedItem.klasifikacija} • {selectedItem.principal || "Apex LDC"}
              </SheetDescription>
            </SheetHeader>

            {/* Status zastarijevanja */}
            <div className="p-3 rounded-xl border bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  Aging Kategorija
                </span>
                <div className="text-lg font-bold mt-0.5">
                  {selectedItem.agingKategorija}
                </div>
              </div>
              <div>{renderAgingBadge(selectedItem.agingKategorija)}</div>
            </div>

            {/* Blokirani kapital i stanje */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Blokirani Kapital
                </span>
                <span className="text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5 block">
                  {formatKM(selectedItem.nabavnaVrijednostKM, 2)}
                </span>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Fizičko Stanje LDC
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5 block">
                  {formatNumberEU(selectedItem.trenutnoStanje, 0)} kom
                </span>
              </div>
            </div>

            {/* Skladišna i otpremna dinamika */}
            <div className="space-y-2 text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                Skladišna Evidencija i Prenosnice PL
              </h4>
              <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Broj dana bez izlaza na PL:</span>
                  <span className="font-mono font-bold text-rose-600">
                    {selectedItem.danaBezIzlaza === 9999 || selectedItem.danaBezIzlaza === null
                      ? "Bez izlaza"
                      : `${formatNumberEU(selectedItem.danaBezIzlaza, 0)} dana`}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Zadnji datum prenosnice PL:</span>
                  <span className="font-mono font-semibold">
                    {selectedItem.zadnjiDatumIzlaza || "Nema historije"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Zauzetih paletnih mjesta:</span>
                  <span className="font-mono font-semibold">{formatNumberEU(selectedItem.paletnaMjestaProcijenjeno, 1)} pal</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Izlaz u zadnjih 30 dana:</span>
                  <span className="font-mono font-semibold">
                    {formatNumberEU(selectedItem.izlazZadnjih30Dana || 0, 0)} kom
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Izlaz u zadnjih 60 dana:</span>
                  <span className="font-mono font-semibold">
                    {formatNumberEU(selectedItem.izlazZadnjih60Dana || 0, 0)} kom
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Dani pokrivenosti (DOS):</span>
                  <span className="font-mono font-semibold">
                    {selectedItem.daniPokrivenostiZalihama === 9999 || selectedItem.daniPokrivenostiZalihama === null
                      ? "Nema izlaza (∞)"
                      : `${formatNumberEU(selectedItem.daniPokrivenostiZalihama, 1)} dana`}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Skladište / LDC Regija:</span>
                  <span className="font-mono font-semibold">{selectedItem.vpj} - {selectedItem.regionLDC}</span>
                </div>
              </div>
            </div>

            {/* Akcioni plan likvidacije */}
            <div className="p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <span className="font-semibold text-slate-900 dark:text-slate-100 block">
                Prijedlog Mjere za Oslobađanje Paleta
              </span>
              {selectedItem.agingKategorija === "Mrtve zalihe (90+ dana)" ? (
                <p>
                  Artikal nema kretanja duže od 90 dana i blokira regalni prostor. Preporučuje se
                  hitna preraspodjela na akciju u maloprodajne hipermarkete, povrat dobavljaču ili
                  otpis u skladu sa procedurom likvidacije mrtvih zaliha.
                </p>
              ) : (
                <p>
                  Usporen obrt zaliha. Preporučuje se privremena obustava novih narudžbi dok se
                  postojeća zaliha ne spusti ispod praga od 30 dana pokrivenosti (DOS).
                </p>
              )}
            </div>

            {/* Međumodulni brzi skokovi za artikal */}
            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs">
                Brzi skokovi za artikal {selectedItem.artikal}
              </h4>
              <div className="grid grid-cols-2 gap-1.5">
                <Link
                  href={`/prodaja-pulse?q=${encodeURIComponent(selectedItem.artikal)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><Activity className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Prodaja (Puls)</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
                <Link
                  href={`/cd-artikli?q=${encodeURIComponent(selectedItem.artikal)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><Package className="w-3.5 h-3.5 text-sky-500 shrink-0" /> CD-Artikli</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
                <Link
                  href={`/zalihe?q=${encodeURIComponent(selectedItem.artikal)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><Warehouse className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Zalihe &amp; SS</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                </Link>
                <Link
                  href={`/pametno-narucivanje?q=${encodeURIComponent(selectedItem.artikal)}`}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400 text-[11px] font-medium transition-colors"
                >
                  <span className="flex items-center gap-1.5 truncate"><ShoppingCart className="w-3.5 h-3.5 text-purple-500 shrink-0" /> Naručivanje</span>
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
