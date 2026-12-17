"use client";

import React from "react";
import {
  X,
  Truck,
  User,
  Phone,
  Clock,
  Layers,
  FileText,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Warehouse,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { formatNumberEU } from "@/lib/utils";
import { exportDispatchManifestPdf } from "@/lib/otprema-export";

export function RouteDetailsModal({
  isOpen,
  onClose,
  route,
}) {
  if (!isOpen || !route) return null;

  const handlePrintPdf = () => {
    exportDispatchManifestPdf({
      route,
      fileName: `Putni_Nalog_${route.turaID}`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between bg-slate-50 dark:bg-slate-950 pr-8">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2.5 py-0.5 rounded-md border border-blue-200 dark:border-blue-800">
                {route.turaID}
              </span>
              <Badge
                variant="outline"
                className={`text-xs uppercase font-bold ${
                  route.statusTure === "U_TRANZITU"
                    ? "bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-300"
                    : route.statusTure === "KASNJENJE"
                    ? "bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950 dark:text-rose-300"
                    : route.statusTure === "ZAVRSENO"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300"
                    : route.statusTure === "UTOVAR"
                    ? "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300"
                    : "bg-slate-100 text-slate-700 border-slate-300"
                }`}
              >
                {route.statusTure}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {route.voziloTip}
              </Badge>
            </div>
            <DialogTitle className="text-base font-bold text-slate-800 dark:text-slate-100">
              {route.polaznoSkladisteNaziv} &bull; {route.voziloRegistracija}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
              <span className="flex items-center gap-1"><User className="w-3 h-3" /> {route.vozacImePrezime}</span>
              <span>&bull;</span>
              <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {route.vozacTelefon || "N/A"}</span>
              <span>&bull;</span>
              <span>Datum: <strong>{route.datum}</strong></span>
            </DialogDescription>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block uppercase font-medium">Dodijeljena Rampa</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{route.rampaBroj || "-"}</span>
              <span className="text-[10px] text-slate-400 block">Utovar: {route.vrijemeUtovaraPlan || "-"}h</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block uppercase font-medium">Polazak</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{route.vrijemePolaskaPlan}h</span>
              <span className="text-[10px] text-slate-400 block">Stvarno: {route.vrijemePolaskaStvarno || "-"}h</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block uppercase font-medium">Palete ({route.iskoristivostPaletaPct}%)</span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                {route.ukupnoPaleta} / {route.kapacitetPaleta} pal
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1 overflow-hidden">
                <div
                  className="bg-blue-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, route.iskoristivostPaletaPct)}%` }}
                />
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-500 block uppercase font-medium">Težina ({route.iskoristivostTezinePct}%)</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {formatNumberEU(route.ukupnaTezinaKg)} kg
              </span>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full mt-1 overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, route.iskoristivostTezinePct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Sekvence istovara po prodavnicama */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5 flex items-center justify-between">
              <span>Sekvence Istovara ({route.stavke?.length || 0} stajališta)</span>
              {route.kasnjenjeMinuta > 0 && (
                <span className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Kašnjenje u ruti: {route.kasnjenjeMinuta} min
                </span>
              )}
            </h4>

            <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left text-slate-700 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-2 text-center w-10">#</th>
                    <th className="p-2">Prodajno Mjesto (MPJ)</th>
                    <th className="p-2 text-center">PL Broj</th>
                    <th className="p-2 text-right">Palete</th>
                    <th className="p-2 text-right">Težina</th>
                    <th className="p-2 text-center">ETA</th>
                    <th className="p-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {route.stavke?.map((st) => (
                    <tr key={st.redoslijedIstovara} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2 text-center font-bold text-slate-500">
                        <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] mx-auto">
                          {st.redoslijedIstovara}
                        </span>
                      </td>
                      <td className="p-2">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{st.mpjNaziv}</div>
                        <div className="text-[10px] text-slate-400">PJ {st.mpjID} &bull; {st.grad}</div>
                      </td>
                      <td className="p-2 text-center font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        {st.prenosnicaBroj}
                      </td>
                      <td className="p-2 text-right font-semibold">{st.brojPaleta}</td>
                      <td className="p-2 text-right">{formatNumberEU(st.tezinaKg)} kg</td>
                      <td className="p-2 text-center font-semibold text-slate-800 dark:text-slate-200">
                        {st.vrijemeDolaskaPlan}h
                      </td>
                      <td className="p-2 text-center">
                        <Badge
                          variant="outline"
                          className={`text-[9px] uppercase font-bold ${
                            st.statusIstovara === "ISPORUCENO"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                              : st.statusIstovara === "ISTOVAR_U_TOKU"
                              ? "bg-blue-50 text-blue-700 border-blue-300"
                              : "bg-amber-50 text-amber-700 border-amber-300"
                          }`}
                        >
                          {st.statusIstovara}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Zatvori
          </Button>

          <Button
            size="sm"
            onClick={handlePrintPdf}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs flex items-center gap-1.5 shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            Štampaj Putni Nalog (PDF)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
