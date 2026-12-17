"use client";

import React, { useState, useMemo } from "react";
import { X, Copy, Check, Download, Code, Sparkles, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateJsxFromElements } from "./ldcCodeGenerator";

export function LdcEditCodeModal({
  isOpen = false,
  onClose = () => {},
  elements = [],
}) {
  const [copied, setCopied] = useState(false);
  const [selectedScope, setSelectedScope] = useState("ALL");

  const scopes = [
    { id: "ALL", label: "Čitavo skladište (Sve)" },
    { id: "V", label: "Zona V (Voće i povrće)" },
    { id: "P", label: "Zona P (Ambijent)" },
    { id: "S", label: "Zona S (Suhi program)" },
    { id: "Z", label: "Zona Z (Hladnjača)" },
    { id: "WALLS", label: "Samo Zidovi" },
    { id: "ROOMS", label: "Samo Prostorije" },
  ];

  const generatedJsx = useMemo(() => {
    return generateJsxFromElements(elements, selectedScope);
  }, [elements, selectedScope]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedJsx);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const jsonStr = JSON.stringify(elements, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ldc_elements_${selectedScope.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="w-full max-w-4xl max-h-[88vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Code className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Generisani React SVG Kod</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                  {elements.length} elemenata ukupno
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Odaberite opseg za generisanje koda (čitavo skladište ili specifična zona):
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="h-8 w-8 p-0 text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Scope Selection Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-2 border-b border-slate-800 bg-slate-950/40 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-bold pr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-cyan-400" />
            <span>Opseg:</span>
          </span>
          {scopes.map((sc) => {
            const isActive = selectedScope === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScope(sc.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20"
                    : "bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800"
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        {/* Code Body */}
        <div className="flex-1 p-4 overflow-y-auto bg-slate-950/90 font-mono text-[11px] text-slate-300">
          <pre className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 overflow-x-auto selection:bg-cyan-500/30 selection:text-white leading-relaxed">
            {generatedJsx}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-800 bg-slate-950/60">
          <span className="text-[11px] text-slate-500 font-mono">
            Spremno za kopiranje u kod repozitorija
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownloadJson}
              className="h-8 px-3 text-xs border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              <span>Preuzmi JSON</span>
            </Button>
            <Button
              size="sm"
              onClick={handleCopy}
              className={`h-8 px-4 text-xs font-semibold transition-all ${
                copied
                  ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                  : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md shadow-cyan-500/20"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1.5" />
                  <span>Kopirano!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1.5" />
                  <span>Kopiraj JSX Kod</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
