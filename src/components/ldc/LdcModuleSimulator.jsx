"use client";

import React, { useState } from "react";
import { Cpu, Calculator, Package, Wrench, DollarSign, Layers, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MODULE_SPECIFICATIONS } from "@/data/ldcLayoutData";

export function LdcModuleSimulator() {
  const [abcSections, setAbcSections] = useState(418);
  const [abSections, setAbSections] = useState(33);

  // Unit costs
  const ABC_PRICE_BEAM = 28.5; // BAM
  const ABC_PRICE_DECK = 77.8; // BAM
  const ABC_PRICE_PIN = 0.1; // BAM
  const ABC_BEAMS_PER_SECTION = 2;
  const ABC_DECKS_PER_SECTION = 1;
  const ABC_PINS_PER_SECTION = 4;
  const ABC_PALLETS_PER_SECTION = 3;

  const AB_PRICE_BEAM = 32.2; // BAM
  const AB_PRICE_DECK = 51.3; // BAM
  const AB_PRICE_PIN = 0.1; // BAM
  const AB_BEAMS_PER_SECTION = 2;
  const AB_DECKS_PER_SECTION = 1;
  const AB_PINS_PER_SECTION = 4;
  const AB_PALLETS_PER_SECTION = 2;

  // Available stock
  const ABC_AVAIL_BEAMS = 426;
  const ABC_AVAIL_PINS = 852;
  const ABC_AVAIL_DECKS = 0;

  const AB_AVAIL_BEAMS = 22;
  const AB_AVAIL_PINS = 44;
  const AB_AVAIL_DECKS = 0;

  // Calculations ABC
  const abcPallets = abcSections * ABC_PALLETS_PER_SECTION;
  const abcBeams = abcSections * ABC_BEAMS_PER_SECTION;
  const abcDecks = abcSections * ABC_DECKS_PER_SECTION;
  const abcPins = abcSections * ABC_PINS_PER_SECTION;
  const abcCostBeams = abcBeams * ABC_PRICE_BEAM;
  const abcCostDecks = abcDecks * ABC_PRICE_DECK;
  const abcCostPins = abcPins * ABC_PRICE_PIN;
  const abcTotalCost = abcCostBeams + abcCostDecks + abcCostPins;

  const abcOrderBeams = Math.max(0, abcBeams - ABC_AVAIL_BEAMS);
  const abcOrderDecks = Math.max(0, abcDecks - ABC_AVAIL_DECKS);
  const abcOrderPins = Math.max(0, abcPins - ABC_AVAIL_PINS);
  const abcOrderCost =
    abcOrderBeams * ABC_PRICE_BEAM + abcOrderDecks * ABC_PRICE_DECK + abcOrderPins * ABC_PRICE_PIN;

  // Calculations AB
  const abPallets = abSections * AB_PALLETS_PER_SECTION;
  const abBeams = abSections * AB_BEAMS_PER_SECTION;
  const abDecks = abSections * AB_DECKS_PER_SECTION;
  const abPins = abSections * AB_PINS_PER_SECTION;
  const abCostBeams = abBeams * AB_PRICE_BEAM;
  const abCostDecks = abDecks * AB_PRICE_DECK;
  const abCostPins = abPins * AB_PRICE_PIN;
  const abTotalCost = abCostBeams + abCostDecks + abCostPins;

  const abOrderBeams = Math.max(0, abBeams - AB_AVAIL_BEAMS);
  const abOrderDecks = Math.max(0, abDecks - AB_AVAIL_DECKS);
  const abOrderPins = Math.max(0, abPins - AB_AVAIL_PINS);
  const abOrderCost =
    abOrderBeams * AB_PRICE_BEAM + abOrderDecks * AB_PRICE_DECK + abOrderPins * AB_PRICE_PIN;

  const grandTotalCost = abcTotalCost + abTotalCost;
  const grandOrderCost = abcOrderCost + abOrderCost;

  return (
    <div className="space-y-4">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 dark:bg-cyan-950/20 text-left shadow-sm">
          <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400 uppercase">Ukupno Paletnih Mjesta</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            {new Intl.NumberFormat("bs-BA").format(abcPallets + abPallets)} mjesta
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{abcSections + abSections} regalnih sekcija</div>
        </div>

        <div className="p-3.5 rounded-xl border border-indigo-500/30 bg-indigo-500/5 dark:bg-indigo-950/20 text-left shadow-sm">
          <div className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 uppercase">Ukupna Vrijednost Materijala</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(grandTotalCost)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Prečke + Lim paneli + Sigurnosni osigurači</div>
        </div>

        <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20 text-left shadow-sm">
          <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 uppercase">Dostupno na Stanju</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(grandTotalCost - grandOrderCost)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">448 prečki &bull; 896 osigurača na zalihi</div>
        </div>

        <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/20 text-left shadow-sm">
          <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 uppercase">Potrebno Naručiti (Nabavka)</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(grandOrderCost)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Deficit za narudžbu dobavljaču</div>
        </div>
      </div>

      {/* Simulator Inputs & Interactive Table */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-cyan-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Interaktivni Simulator Specifikacije i Cijene Modula Regala
                </h3>
                <p className="text-xs text-slate-500">
                  Podesite broj sekcija po tipu modula za automatski izračun komponenti i troškova
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setAbcSections(418);
                setAbSections(33);
              }}
              className="text-xs h-8"
            >
              Vrati na Planirani Layout (418 / 33)
            </Button>
          </div>

          {/* Interactive Sliders & Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80">
            {/* ABC Module Controls */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] text-cyan-600 border-cyan-500/40">
                    Modul ABC (L2700 mm)
                  </Badge>
                  <span>Nosivost: 900 kg</span>
                </span>
                <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
                  {abcSections} sekcija ({abcPallets} paleta)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="800"
                value={abcSections}
                onChange={(e) => setAbcSections(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="text-[11px] text-slate-500 flex justify-between font-mono">
                <span>Prečke: {abcBeams} kom</span>
                <span>Ispune: {abcDecks} kpl</span>
                <span>Osig.: {abcPins} kom</span>
              </div>
            </div>

            {/* AB Module Controls */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] text-indigo-600 border-indigo-500/40">
                    Modul AB (L1800 mm)
                  </Badge>
                  <span>Nosivost: 2000 kg</span>
                </span>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {abSections} sekcija ({abPallets} paleta)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={abSections}
                onChange={(e) => setAbSections(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="text-[11px] text-slate-500 flex justify-between font-mono">
                <span>Prečke: {abBeams} kom</span>
                <span>Ispune: {abDecks} kpl</span>
                <span>Osig.: {abPins} kom</span>
              </div>
            </div>
          </div>

          {/* Detailed BOM Matrix */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Tip Modula</th>
                  <th className="py-2.5 px-3 font-semibold">Sekcije</th>
                  <th className="py-2.5 px-3 font-semibold">Pal. Mjesta</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Prečke (28.5 / 32.2 KM)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Lim Paneli (77.8 / 51.3 KM)</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Osigurači (0.10 KM)</th>
                  <th className="py-2.5 px-3 font-semibold text-right text-cyan-600 dark:text-cyan-400">
                    Ukupan Trošak
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-right text-amber-600 dark:text-amber-400">
                    Za Narudžbu
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-bold text-cyan-600 dark:text-cyan-400">ABC (2700mm)</td>
                  <td className="py-2.5 px-3">{abcSections}</td>
                  <td className="py-2.5 px-3 font-bold">{abcPallets}</td>
                  <td className="py-2.5 px-3 text-right">
                    {abcBeams} kom (
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abcCostBeams)})
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {abcDecks} kpl (
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abcCostDecks)})
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {abcPins} kom (
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abcCostPins)})
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-cyan-600 dark:text-cyan-400">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abcTotalCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-amber-600 dark:text-amber-400">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abcOrderCost)}
                  </td>
                </tr>

                <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">AB (1800mm)</td>
                  <td className="py-2.5 px-3">{abSections}</td>
                  <td className="py-2.5 px-3 font-bold">{abPallets}</td>
                  <td className="py-2.5 px-3 text-right">
                    {abBeams} kom (
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abCostBeams)})
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {abDecks} kpl (
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abCostDecks)})
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {abPins} kom (
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abCostPins)})
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-indigo-600 dark:text-indigo-400">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abTotalCost)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-amber-600 dark:text-amber-400">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(abOrderCost)}
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-slate-100/90 dark:bg-slate-950 font-bold text-slate-900 dark:text-white border-t-2 border-slate-300 dark:border-slate-700">
                <tr>
                  <td className="py-3 px-3 uppercase">UKUPNO</td>
                  <td className="py-3 px-3">{abcSections + abSections}</td>
                  <td className="py-3 px-3">{abcPallets + abPallets}</td>
                  <td className="py-3 px-3 text-right">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(
                      abcCostBeams + abCostBeams
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(
                      abcCostDecks + abCostDecks
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(
                      abcCostPins + abCostPins
                    )}
                  </td>
                  <td className="py-3 px-3 text-right text-cyan-600 dark:text-cyan-400 text-sm">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(grandTotalCost)}
                  </td>
                  <td className="py-3 px-3 text-right text-amber-600 dark:text-amber-400 text-sm">
                    {new Intl.NumberFormat("bs-BA", { style: "currency", currency: "BAM" }).format(grandOrderCost)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
