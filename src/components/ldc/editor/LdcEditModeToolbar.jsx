"use client";

import React from "react";
import {
  MousePointer,
  Square,
  Box,
  Layers,
  Grid,
  Eye,
  EyeOff,
  Trash2,
  Code,
  Save,
  Check,
  Plus,
  RotateCw,
  HelpCircle,
  Copy,
  Download,
  Database,
  Undo2,
  Redo2,
  RotateCcw,
  FlipHorizontal2,
  CloudUpload,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function LdcEditModeToolbar({
  activeTool = "select",
  setActiveTool = () => {},
  cadOpacity = 0.5,
  setCadOpacity = () => {},
  snapGrid = 10,
  setSnapGrid = () => {},
  elementsCount = 0,
  onAddPreset = () => {},
  onExportCode = () => {},
  onSave = () => {},
  onClearAll = () => {},
  isSaved = false,
  onImportWarehouse = () => {},
  hideStatic = false,
  setHideStatic = () => {},
  canUndo = false,
  canRedo = false,
  onUndo = () => {},
  onRedo = () => {},
  onReset = () => {},
  onPublishCloud = () => {},
  isPublishingCloud = false,
  isPublishedCloud = false,
  onOpenGenerator = () => {},
  layoutSource = "seed",
}) {
  const tools = [
    { id: "select", label: "Odaberi / Pomjeri", icon: MousePointer, hint: "Klikni ili prevuci element mišem" },
    { id: "wall_h", label: "Zid (H)", icon: Layers, hint: "Klikni na platno za vodoravni zid" },
    { id: "wall_v", label: "Zid (V)", icon: Layers, hint: "Klikni na platno za uspravni zid" },
    { id: "rack_v", label: "Regal (V)", icon: Box, hint: "Klikni na platno za uspravni regal" },
    { id: "rack_v_kontra", label: "Kontra (V)", icon: FlipHorizontal2, hint: "Klikni na platno za kontra uspravni regal (suprotna strana)" },
    { id: "rack_h", label: "Regal (H)", icon: Box, hint: "Klikni na platno za vodoravni regal" },
    { id: "buffer", label: "X-Dock / Buffer", icon: Grid, hint: "Klikni na platno za podnu X-Dock / Buffer mrežu (red × kolona)" },
    { id: "bay", label: "Kocka / Polje", icon: Square, hint: "Klikni na platno za jedno polje" },
    { id: "room", label: "Prostorija", icon: Grid, hint: "Klikni na platno za prostoriju" },
  ];

  const opacityPresets = [0, 0.25, 0.5, 0.75, 1.0];
  const snapPresets = [0, 5, 10, 20];

  return (
    <div className="absolute top-2.5 left-2.5 right-2.5 z-30 flex flex-col gap-1 select-none animate-in fade-in slide-in-from-top-2 duration-150">
      {/* Main Action Bar */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/95 border border-slate-700/80 shadow-2xl backdrop-blur-md text-slate-100 overflow-x-auto no-scrollbar">
        {/* 1. Tool Mode (Odabir ili crtanje komponenti na platnu - bez duplih kontrola) */}
        <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
          <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold px-1.5 hidden sm:inline">
            Alat:
          </span>
          {tools.map((t) => {
            const Icon = t.icon;
            const isActive = activeTool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                title={t.hint}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20 scale-[1.02]"
                    : "bg-slate-950/60 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* 2. Import Existing Layout into Editable Blocks */}
        <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
          <Button
            size="sm"
            variant="outline"
            onClick={onOpenGenerator}
            className="h-7 px-2.5 text-[11px] font-bold border-amber-500/40 bg-amber-950/40 text-amber-300 hover:bg-amber-900/60 shadow-sm cursor-pointer"
            title="Brzi generator cijelog hodnika (0m/7m/12m, visine 4–9)"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-400" />
            <span>Generator hodnika</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={onImportWarehouse}
            className="h-7 px-2.5 text-[11px] font-bold border-cyan-500/40 bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/60 shadow-sm"
            title="Pretvori sve postojeće regale, zidove i sobe u interaktivne pomjerljive komponente"
          >
            <Download className="w-3.5 h-3.5 mr-1 text-cyan-400" />
            <span>Učitaj CAD</span>
          </Button>

          <button
            type="button"
            onClick={() => setHideStatic(!hideStatic)}
            className={`flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              hideStatic
                ? "bg-purple-950/60 border-purple-500/50 text-purple-300"
                : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white"
            }`}
            title="Sakrij statički nacrt kako bi se vidjele samo editable komponente"
          >
            {hideStatic ? <EyeOff className="w-3.5 h-3.5 text-purple-400" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{hideStatic ? "Statički: Sakriven" : "Statički: Vidljiv"}</span>
          </button>
        </div>

        {/* 4. CAD Reference Opacity Control */}
        <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
          <Eye className="w-3.5 h-3.5 text-cyan-400 ml-1" />
          <span className="text-[10px] font-mono text-slate-400 font-bold hidden sm:inline">CAD:</span>
          <div className="flex items-center gap-0.5 bg-slate-950 rounded-lg p-0.5 border border-slate-800">
            {opacityPresets.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setCadOpacity(op)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                  cadOpacity === op
                    ? "bg-cyan-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {Math.round(op * 100)}%
              </button>
            ))}
          </div>
        </div>

        {/* 5. Snap to Grid */}
        <div className="flex items-center gap-1 pr-2 border-r border-slate-800 hidden lg:flex">
          <Grid className="w-3.5 h-3.5 text-cyan-400 ml-1" />
          <span className="text-[10px] font-mono text-slate-400 font-bold">Snap:</span>
          <div className="flex items-center gap-0.5 bg-slate-950 rounded-lg p-0.5 border border-slate-800">
            {snapPresets.map((sg) => (
              <button
                key={sg}
                type="button"
                onClick={() => setSnapGrid(sg)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                  snapGrid === sg
                    ? "bg-cyan-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {sg === 0 ? "Off" : `${sg}px`}
              </button>
            ))}
          </div>
        </div>

        {/* 6. Undo, Redo & Reset Actions */}
        <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
          <Button
            size="sm"
            variant="ghost"
            disabled={!canUndo}
            onClick={onUndo}
            className="h-7 px-2 text-[11px] font-semibold text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-800 cursor-pointer"
            title="Poništi prethodnu radnju (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5 mr-1 text-cyan-400" />
            <span className="hidden sm:inline">Undo</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={!canRedo}
            onClick={onRedo}
            className="h-7 px-2 text-[11px] font-semibold text-slate-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-800 cursor-pointer"
            title="Ponovi poništenu radnju (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5 mr-1 text-cyan-400" />
            <span className="hidden sm:inline">Redo</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onReset}
            className="h-7 px-2 text-[11px] font-bold border-amber-600/40 bg-amber-950/40 text-amber-300 hover:bg-amber-900/60 hover:text-white shadow-sm cursor-pointer"
            title="Poništi sve izmjene i vrati početni layout (Reset)"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1 text-amber-400" />
            <span className="hidden sm:inline">Reset</span>
          </Button>
        </div>

        {/* 7. Save & Code Export Actions */}
        <div className="flex items-center gap-1.5 ml-auto">
          <Button
            size="sm"
            onClick={onSave}
            className={`h-7 px-2 text-xs font-semibold transition-all cursor-pointer ${
              isSaved
                ? "bg-emerald-600 text-white"
                : "border border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
            title="Sačuvaj lokalni nacrt u pretraživač (localStorage)"
          >
            {isSaved ? <Check className="w-3.5 h-3.5 mr-1" /> : <Save className="w-3.5 h-3.5 mr-1" />}
            <span className="hidden xl:inline">{isSaved ? "Nacrt OK" : "Nacrt"}</span>
          </Button>

          <Button
            size="sm"
            disabled={isPublishingCloud}
            onClick={onPublishCloud}
            className={`h-7 px-3 text-xs font-bold transition-all cursor-pointer shadow-md ${
              isPublishedCloud
                ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20"
                : "bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-cyan-500/20"
            }`}
            title={layoutSource === "firestore" ? "Aktivno učitano sa Firebasea — klikni da objaviš novu live verziju za sve korisnike" : "Objavi live na Firebase Firestore (vidi cijeli tim, ne briše se na deployu)"}
          >
            {isPublishingCloud ? (
              <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
            ) : isPublishedCloud ? (
              <Check className="w-3.5 h-3.5 mr-1" />
            ) : (
              <CloudUpload className="w-3.5 h-3.5 mr-1" />
            )}
            <span>{isPublishingCloud ? "Objavljujem..." : isPublishedCloud ? "Objavljeno Live!" : "Objavi Live"}</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={onExportCode}
            className="h-7 px-2.5 text-xs border-slate-700 bg-slate-950 text-cyan-300 hover:bg-slate-800 hover:text-white font-semibold cursor-pointer"
            title="Izvezi JSX / JSON"
          >
            <Code className="w-3.5 h-3.5 sm:mr-1" />
            <span className="hidden xl:inline">JSX/JSON</span>
          </Button>

          {elementsCount > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onClearAll}
              className="h-7 w-7 p-0 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40"
              title="Očisti sve dodane elemente"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Sub-bar: Keyboard Shortcuts & Interaction Guide */}
      <div className="flex items-center gap-3 px-3 py-1 rounded-xl bg-slate-950/90 border border-slate-800/80 text-[10px] font-mono text-slate-400 shadow-md backdrop-blur-sm overflow-x-auto no-scrollbar">
        <span className="text-cyan-400 font-bold flex items-center gap-1">
          <HelpCircle className="w-3 h-3" />
          <span>KONTROLE:</span>
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300 font-mono">Ctrl+Z</kbd>
          <span>undo</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300 font-mono">Ctrl+Y</kbd>
          <span>redo</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <span className="text-slate-200 font-semibold">🖱️ Drag mišem:</span>
          <span>prevlačenje bilo kojeg elementa</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <span className="text-slate-200 font-semibold">↘ Ručica u uglu:</span>
          <span>promjena veličine</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-mono">Ctrl+D</kbd>
          <span>dupliciraj</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-mono">Ctrl+C</kbd>
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-mono">Ctrl+V</kbd>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-mono">Del</kbd>
          <span>obriši</span>
        </span>
        <span className="text-slate-700">•</span>
        <span className="flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-slate-800 border border-slate-700 text-white font-mono">Strelice</kbd>
          <span>pomjeri (Shift=1px)</span>
        </span>
      </div>
    </div>
  );
}
