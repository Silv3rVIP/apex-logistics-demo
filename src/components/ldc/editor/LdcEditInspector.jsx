"use client";

import React from "react";
import {
  X,
  Trash2,
  Copy,
  Move,
  Maximize2,
  Palette,
  Tag,
  Layers,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  FlipHorizontal2,
  Compass,
  Sliders,
  Sparkles,
  Box,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getRackBays, computeBufferGridPatch } from "./ldcRackHelper";

const COLOR_PRESETS = [
  { name: "Zid Tamni", fill: "#1e293b", stroke: "#475569" },
  { name: "Zid Glavni Žuti", fill: "none", stroke: "#eab308" },
  { name: "Ambijent Žuta", fill: "#fff2cc", stroke: "#d6b656" },
  { name: "Cross-dock Plava", fill: "#ddebf7", stroke: "#8ea9db" },
  { name: "VIP Zelena", fill: "#18A194", stroke: "#0f766e" },
  { name: "Punionica Kajsija", fill: "#fed9cc", stroke: "#ea580c" },
  { name: "Zona P Narandžasta", fill: "#F4AD48", stroke: "#d97706" },
  { name: "Hladnjača Cijan", fill: "#0ea5e9", stroke: "#0284c7" },
  { name: "Komora Otpis", fill: "#cbd5e1", stroke: "#64748b" },
];

const ZONE_OPTIONS = [
  { id: "ALL", label: "Globalno" },
  { id: "P", label: "Zona P (Ambijentalno)" },
  { id: "V", label: "Zona V (Voće i povrće)" },
  { id: "S", label: "Zona S (Suhi program)" },
  { id: "Z", label: "Zona Z (Hladnjača)" },
];

export function LdcEditInspector({
  element = null,
  allElements = [],
  onUpdate = () => {},
  onAddRampBuffer = null,
  onDelete = () => {},
  onDuplicate = () => {},
  onClose = () => {},
  embedded = false,
}) {
  const [autoResizeBuffer, setAutoResizeBuffer] = React.useState(false);

  if (!element) return null;

  const handleChange = (field, val) => {
    const patch = { [field]: val };
    if (field === "numberingScheme") {
      patch.customBays = undefined;
    }
    onUpdate({
      ...element,
      ...patch,
    });
  };

  const handleNudge = (dx, dy) => {
    onUpdate({
      ...element,
      x: Math.round(element.x + dx),
      y: Math.round(element.y + dy),
    });
  };

  const handleSlotsCountChange = (newSlotsCount) => {
    const newSc = Math.max(1, Math.min(14, parseInt(newSlotsCount, 10) || 3));
    const oldSc = Math.max(1, parseInt(element.slotsCount, 10) || 3);
    if (newSc === oldSc) return;

    const bays = Math.max(1, (Array.isArray(element.customBays) && element.customBays.length) || parseInt(element.baysCount, 10) || 2);
    const isHoriz = element.orientation === "horizontal";

    // Ekvivalentna horizontalna širina:
    // Za standardne stalaže (1, 2, 3, 4), širina se skalira sa brojem polja (18px po polju po stalaži)
    // Za verzije sa 9 polja (3 reda: 6 + 3), dimenzija je ekvivalentna 3-poljnoj stalaži (54px)
    // Za verzije sa 12/14 polja (3 reda: 4 polja + 8 na gornjoj horizontali), dimenzija je ekvivalentna 4-poljnoj stalaži (72px)
    const getEquivalentSlots = (sc) => {
      if (sc === 9) return 3;
      if (sc === 12 || sc === 14) return 4;
      return sc;
    };

    const oldEquiv = getEquivalentSlots(oldSc);
    const newEquiv = getEquivalentSlots(newSc);

    let newWidth = element.width;
    let newHeight = element.height;
    if (oldEquiv !== newEquiv) {
      const oldTotal = bays * oldEquiv;
      const newTotal = bays * newEquiv;
      if (isHoriz) {
        const currentW = Math.max(20, element.width || oldTotal * 18);
        const singleSlotWidth = currentW / oldTotal;
        newWidth = Math.max(20, Math.round(newTotal * singleSlotWidth));
      } else {
        const currentH = Math.max(20, element.height || oldTotal * 18);
        const singleSlotHeight = currentH / oldTotal;
        newHeight = Math.max(20, Math.round(newTotal * singleSlotHeight));
      }
    }

    onUpdate({
      ...element,
      slotsCount: newSc,
      width: newWidth,
      height: newHeight,
    });
  };

  const handleBaysCountChange = (newBaysCount) => {
    const newBays = Math.max(1, Math.min(64, parseInt(newBaysCount, 10) || 1));
    const oldBays = Math.max(1, (Array.isArray(element.customBays) && element.customBays.length) || parseInt(element.baysCount, 10) || 1);
    if (newBays === oldBays && !element.customBays) return;

    const isHoriz = element.orientation === "horizontal";
    if (isHoriz) {
      const bayWidth = (element.width || (oldBays * 54)) / oldBays;
      const newWidth = Math.round(newBays * bayWidth);
      onUpdate({
        ...element,
        baysCount: newBays,
        customBays: undefined,
        width: Math.max(20, newWidth),
      });
    } else {
      const bayHeight = (element.height || (oldBays * 54)) / oldBays;
      const newHeight = Math.round(newBays * bayHeight);
      onUpdate({
        ...element,
        baysCount: newBays,
        customBays: undefined,
        height: Math.max(20, newHeight),
      });
    }
  };

  const handleRotate90 = () => {
    if (element.type === "rack") {
      const isHoriz = element.orientation === "horizontal";
      const isFlipped = Boolean(element.flipped);
      let nextOrientation = "vertical";
      let nextFlipped = isFlipped;
      if (isHoriz && !isFlipped) {
        nextOrientation = "vertical";
        nextFlipped = true;
      } else if (!isHoriz && isFlipped) {
        nextOrientation = "horizontal";
        nextFlipped = true;
      } else if (isHoriz && isFlipped) {
        nextOrientation = "vertical";
        nextFlipped = false;
      } else {
        nextOrientation = "horizontal";
        nextFlipped = false;
      }
      onUpdate({
        ...element,
        width: element.height,
        height: element.width,
        orientation: nextOrientation,
        flipped: nextFlipped,
      });
      return;
    }

    onUpdate({
      ...element,
      width: element.height,
      height: element.width,
      orientation: element.orientation === "horizontal" ? "vertical" : "horizontal",
    });
  };

  const handleToggleFlipped = () => {
    onUpdate({
      ...element,
      flipped: !element.flipped,
    });
  };

  // Safe hex color for HTML native color picker (requires #RRGGBB)
  const safeHexFill =
    element.fill && element.fill.startsWith("#") && element.fill.length === 7
      ? element.fill
      : "#fff2cc";

  const safeHexStroke =
    element.stroke && element.stroke.startsWith("#") && element.stroke.length === 7
      ? element.stroke
      : "#d6b656";

  return (
    <div
      className={
        embedded
          ? "w-full text-slate-100 flex flex-col gap-3 select-none"
          : "absolute right-4 top-16 z-30 w-84 max-h-[88vh] overflow-y-auto no-scrollbar bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl backdrop-blur-md p-4 text-slate-100 flex flex-col gap-3 select-none animate-in fade-in slide-in-from-right-4 duration-150"
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-[10px] font-mono border-cyan-500/40 text-cyan-400 bg-cyan-950/40"
          >
            {element.type === "bay"
              ? "Polje (Bay)"
              : element.type === "rack"
              ? "Blok Regala"
              : element.type === "buffer"
              ? "Buffer / X-Dock"
              : element.type === "ramp"
              ? "Rampa"
              : element.type === "wall"
              ? "Zid / Pregrada"
              : "Prostorija"}
          </Badge>
          <span className="text-xs font-bold text-white truncate max-w-[130px]">
            {element.label || element.id}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {element.type === "rack" && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleToggleFlipped}
              className={`h-6 px-1.5 text-[10px] ${
                element.flipped
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "text-slate-300 hover:text-amber-300 hover:bg-amber-950/40"
              }`}
              title="Okreni kontra rafu (suprotna strana / 180°)"
            >
              <FlipHorizontal2 className="w-3 h-3 mr-1" />
              <span>Kontra</span>
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={handleRotate90}
            className="h-6 px-1.5 text-[10px] text-cyan-400 hover:bg-cyan-950/50"
            title="Rotiraj za 90° (zamijeni širinu i visinu)"
          >
            <RotateCw className="w-3 h-3 mr-1" />
            <span>90°</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="h-6 w-6 p-0 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Label / Name */}
      <div className="space-y-1">
        <label className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Tag className="w-3 h-3 text-cyan-400" />
            <span>Naziv / Oznaka</span>
          </span>
          <span className="text-[9px] text-slate-500">ID: {element.id}</span>
        </label>
        <Input
          type="text"
          value={element.label || ""}
          onChange={(e) => handleChange("label", e.target.value)}
          placeholder="npr. Hodnik 5, Pregradni zid..."
          className="h-7 text-xs bg-slate-950 border-slate-800 text-white"
        />
      </div>

      {/* Warehouse Zone Tag */}
      <div className="space-y-1">
        <label className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
          <Compass className="w-3 h-3 text-cyan-400" />
          <span>Skladišna Zona</span>
        </label>
        <select
          value={element.zone || "ALL"}
          onChange={(e) => handleChange("zone", e.target.value)}
          className="w-full h-7 text-xs rounded-md bg-slate-950 border border-slate-800 text-slate-200 px-2 font-sans focus:outline-none focus:border-cyan-500"
        >
          {ZONE_OPTIONS.map((zo) => (
            <option key={zo.id} value={zo.id}>
              {zo.label}
            </option>
          ))}
        </select>
      </div>

      {/* Position & Size Grid */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400">X (Pozicija):</label>
          <Input
            type="number"
            value={Math.round(element.x)}
            onChange={(e) => handleChange("x", parseFloat(e.target.value) || 0)}
            className="h-7 text-xs bg-slate-950 border-slate-800 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400">Y (Pozicija):</label>
          <Input
            type="number"
            value={Math.round(element.y)}
            onChange={(e) => handleChange("y", parseFloat(e.target.value) || 0)}
            className="h-7 text-xs bg-slate-950 border-slate-800 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400">Širina (W):</label>
          <Input
            type="number"
            value={Math.round(element.width)}
            onChange={(e) => handleChange("width", parseFloat(e.target.value) || 1)}
            className="h-7 text-xs bg-slate-950 border-slate-800 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400">Visina (H):</label>
          <Input
            type="number"
            value={Math.round(element.height)}
            onChange={(e) => handleChange("height", parseFloat(e.target.value) || 1)}
            className="h-7 text-xs bg-slate-950 border-slate-800 text-white"
          />
        </div>
      </div>

      {/* Nudge Controls */}
      <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
        <span className="text-[10px] font-mono text-slate-400">Pomjeri strelicama:</span>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleNudge(-10, 0)}
            className="h-6 w-6 p-0 border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
            title="Lijevo 10px"
          >
            <ArrowLeft className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleNudge(0, -10)}
            className="h-6 w-6 p-0 border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
            title="Gore 10px"
          >
            <ArrowUp className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleNudge(0, 10)}
            className="h-6 w-6 p-0 border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
            title="Dolje 10px"
          >
            <ArrowDown className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleNudge(10, 0)}
            className="h-6 w-6 p-0 border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
            title="Desno 10px"
          >
            <ArrowRight className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. CUSTOM HEX BOJE (FILL & STROKE) SA COLOR PICKEROM                      */}
      {/* ========================================================================= */}
      <div className="space-y-2.5 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
        <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold flex items-center gap-1">
          <Palette className="w-3 h-3" />
          <span>Boje & Debljina Linije (Stroke Width)</span>
        </span>

        {/* Fill (Pozadina) */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-slate-400">Fill (Pozadina):</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={safeHexFill}
              onChange={(e) => handleChange("fill", e.target.value)}
              className="w-5 h-5 rounded cursor-pointer border border-slate-700 bg-transparent shrink-0"
              title="Otvori birač boja"
            />
            <Input
              type="text"
              value={element.fill || ""}
              onChange={(e) => handleChange("fill", e.target.value)}
              placeholder="#fff2cc ili none"
              className="h-6 w-24 text-[10px] font-mono bg-slate-900 border-slate-800 text-cyan-300 px-1.5"
            />
            <button
              type="button"
              onClick={() => handleChange("fill", "none")}
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-all ${
                element.fill === "none"
                  ? "bg-cyan-500 text-slate-950 font-bold border-cyan-400"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
              }`}
              title="Ukloni pozadinu (prozirno)"
            >
              Prozirno
            </button>
          </div>
        </div>

        {/* Stroke (Ivica / Okvir) */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono text-slate-400">Stroke (Ivica):</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={safeHexStroke}
              onChange={(e) => handleChange("stroke", e.target.value)}
              className="w-5 h-5 rounded cursor-pointer border border-slate-700 bg-transparent shrink-0"
              title="Otvori birač boje ivice"
            />
            <Input
              type="text"
              value={element.stroke || ""}
              onChange={(e) => handleChange("stroke", e.target.value)}
              placeholder="#d6b656 ili none"
              className="h-6 w-24 text-[10px] font-mono bg-slate-900 border-slate-800 text-amber-300 px-1.5"
            />
            <button
              type="button"
              onClick={() => handleChange("stroke", "none")}
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-all ${
                element.stroke === "none"
                  ? "bg-amber-500 text-slate-950 font-bold border-amber-400"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
              }`}
              title="Ukloni ivicu (prozirno)"
            >
              Prozirno
            </button>
          </div>
        </div>

        {/* Stroke Width (Debljina linije / obruba) */}
        <div className="space-y-1 pt-1 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-300 flex items-center gap-1">
              <span>Debljina linije (Stroke Width):</span>
            </span>
            <div className="flex items-center gap-1">
              <Input
                type="number"
                min="0"
                max="30"
                step="0.5"
                value={element.strokeWidth !== undefined ? element.strokeWidth : (element.type === "wall" ? 2.5 : 1.5)}
                onChange={(e) => {
                  const parsed = parseFloat(e.target.value);
                  handleChange("strokeWidth", Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
                }}
                className="h-6 w-16 text-center text-[10px] font-mono font-bold bg-slate-900 border-slate-700 text-cyan-400 px-1"
              />
              <span className="text-[10px] font-mono text-slate-400">px</span>
            </div>
          </div>
          {/* Quick Stroke Width Presets */}
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            {[0, 0.5, 1, 1.5, 2, 3, 4, 6, 8].map((sw) => {
              const currentSw = element.strokeWidth !== undefined ? element.strokeWidth : (element.type === "wall" ? 2.5 : 1.5);
              const isCurrent = Math.abs(currentSw - sw) < 0.1;
              return (
                <button
                  key={sw}
                  type="button"
                  onClick={() => handleChange("strokeWidth", sw)}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono transition-all border ${
                    isCurrent
                      ? "bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-sm"
                      : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700"
                  }`}
                  title={`Postavi debljinu linije na ${sw}px`}
                >
                  {sw}px
                </button>
              );
            })}
          </div>
        </div>

        {/* Zaobljenje (Corner Radius - rx) */}
        <div className="space-y-1 pt-1 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400">Zaobljenje uglova (rx):</span>
            <div className="flex items-center gap-1">
              <Input
                type="number"
                min="0"
                max="30"
                value={element.rx !== undefined ? element.rx : (element.type === "room" ? 4 : 0)}
                onChange={(e) => handleChange("rx", parseFloat(e.target.value) || 0)}
                className="h-6 w-16 text-center text-[10px] font-mono bg-slate-900 border-slate-700 text-slate-200 px-1"
              />
              <span className="text-[10px] font-mono text-slate-400">px</span>
            </div>
          </div>
          <div className="flex items-center gap-1 pt-0.5">
            {[0, 2, 4, 8, 12].map((rVal) => {
              const currentRx = element.rx !== undefined ? element.rx : (element.type === "room" ? 4 : 0);
              const isCurrent = currentRx === rVal;
              return (
                <button
                  key={rVal}
                  type="button"
                  onClick={() => handleChange("rx", rVal)}
                  className={`px-2 py-0.5 rounded text-[9px] font-mono transition-all border ${
                    isCurrent
                      ? "bg-slate-200 text-slate-950 font-bold border-white"
                      : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  {rVal === 0 ? "0 (Oštro)" : `${rVal}px`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Element Specific Controls */}
      {element.type === "rack" && (
        <div className="space-y-2.5 p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Box className="w-3 h-3" />
              <span>Konfiguracija Regala & Polja</span>
            </span>
            <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/40 text-emerald-400">
              {element.orientation === "horizontal" ? "Vodoravni" : "Uspravni"}
              {element.flipped ? " • Kontra" : ""}
            </Badge>
          </span>

          {/* Smjer / Strana regala (Standard vs Kontra rafa) */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleChange("flipped", false)}
              className={`py-1 px-2 rounded-lg text-[10px] font-mono transition-all border flex items-center justify-center gap-1 ${
                !element.flipped
                  ? "bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-sm"
                  : "bg-slate-900 text-slate-300 border-slate-800 hover:text-white"
              }`}
            >
              <span>{element.orientation === "horizontal" ? "Standard (Gore)" : "Standard (Lijevo)"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleChange("flipped", true)}
              className={`py-1 px-2 rounded-lg text-[10px] font-mono transition-all border flex items-center justify-center gap-1 ${
                element.flipped
                  ? "bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-sm"
                  : "bg-slate-900 text-slate-300 border-slate-800 hover:text-white"
              }`}
            >
              <FlipHorizontal2 className="w-3 h-3" />
              <span>{element.orientation === "horizontal" ? "Kontra (Dolje)" : "Kontra (Desno)"}</span>
            </button>
          </div>

          {/* Oznaka hodnika i broj stalaže */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400">Oznaka / Hodnik:</label>
              <Input
                type="text"
                value={element.aisle || "P1"}
                onChange={(e) => handleChange("aisle", e.target.value)}
                placeholder="npr. P1, P2, V5"
                className="h-7 text-xs bg-slate-900 border-slate-800 text-white font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400">Stalaža u hodniku:</label>
              <Input
                type="number"
                min="1"
                max="10"
                value={element.rackNumber || 1}
                onChange={(e) => handleChange("rackNumber", parseInt(e.target.value, 10) || 1)}
                className="h-7 text-xs bg-slate-900 border-slate-800 text-white font-mono"
              />
            </div>
          </div>

          {/* Broj stalaža i broj nivoa/spratova */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span>Broj stalaža (sekcija):</span>
                <span className="text-cyan-400 font-bold">{element.baysCount || 2}</span>
              </label>
              <Input
                type="number"
                min="1"
                max="64"
                value={element.baysCount || 2}
                onChange={(e) => handleBaysCountChange(e.target.value)}
                className="h-7 text-xs bg-slate-900 border-slate-800 text-cyan-300 font-mono font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span>Nivoa / spratova:</span>
                <span className="text-emerald-400 font-bold">{element.levelsCount || 5}</span>
              </label>
              <Input
                type="number"
                min="1"
                max="10"
                value={element.levelsCount || 5}
                onChange={(e) => handleChange("levelsCount", parseInt(e.target.value, 10) || 1)}
                className="h-7 text-xs bg-slate-900 border-slate-800 text-emerald-300 font-mono font-bold"
              />
            </div>
          </div>

          {/* Polja po stalaži (1, 2, 3, 4 ili 9, 12 sa 3 reda) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-400">Polja po stalaži:</span>
              <span className="text-[10px] font-mono text-cyan-400 font-bold">
                {(element.slotsCount || 3) === 1
                  ? "1 polje (bez slova)"
                  : (element.slotsCount || 3) === 2
                  ? "2 polja (A, B)"
                  : (element.slotsCount || 3) === 3
                  ? "3 polja (A, B, C standard)"
                  : (element.slotsCount || 3) === 4
                  ? "4 polja (A, B, C, D)"
                  : (element.slotsCount || 3) === 9
                  ? "9 polja (3 reda: 6 + 3)"
                  : ((element.slotsCount || 3) === 12 || (element.slotsCount || 3) === 14)
                  ? "12 polja (3 reda: 8 + 4)"
                  : `${element.slotsCount || 3} polja`}
              </span>
            </div>

            {/* Brzi odabir: 1, 2, 3, 4, 9, 12 */}
            <div className="grid grid-cols-3 gap-1">
              {[
                { sc: 1, label: "1 polje", sub: "bez slova" },
                { sc: 2, label: "2 polja", sub: "A, B" },
                { sc: 3, label: "3 polja", sub: "A, B, C" },
                { sc: 4, label: "4 polja", sub: "A, B, C, D" },
                { sc: 9, label: "9 polja", sub: "3R: 6+3 horiz." },
                { sc: 12, label: "12 polja", sub: "3R: 8+4 horiz." },
              ].map((item) => {
                const isCurrent = (element.slotsCount || 3) === item.sc || ((element.slotsCount || 3) === 14 && item.sc === 12);
                return (
                  <button
                    key={item.sc}
                    type="button"
                    onClick={() => handleSlotsCountChange(item.sc)}
                    className={`py-1 px-1 rounded flex flex-col items-center justify-center text-[10px] font-mono transition-all border ${
                      isCurrent
                        ? "bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-sm"
                        : "bg-slate-900 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-850"
                    }`}
                  >
                    <span className="font-bold leading-tight">{item.label}</span>
                    <span className={`text-[8px] leading-tight ${isCurrent ? "text-slate-950 font-semibold" : "text-slate-500"}`}>{item.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Šablon numeracije stalaža */}
          <div className="space-y-1 pt-1 border-t border-slate-800">
            <label className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
              <span>Šablon numeracije stalaža:</span>
            </label>
            <select
              value={element.numberingScheme || (element.orientation === "horizontal" ? "odd_asc" : "even_desc")}
              onChange={(e) => handleChange("numberingScheme", e.target.value)}
              className="w-full h-7 text-[11px] rounded-md bg-slate-900 border border-slate-800 text-slate-200 px-2 font-mono focus:outline-none focus:border-cyan-500"
            >
              <option value="odd_asc">Neparni uzlazno: 1, 3, 5, 7, 9... (Kao na slici: 1, 3)</option>
              <option value="even_desc">Parni silazno: 16, 14, 12, 10, 8, 6, 4, 2 (Kao na nacrtu)</option>
              <option value="even_asc">Parni uzlazno: 2, 4, 6, 8, 10, 12, 14, 16</option>
              <option value="odd_desc">Neparni silazno: 15, 13, 11, 9, 7, 5, 3, 1</option>
              <option value="seq_asc">Redom uzlazno: 1, 2, 3, 4, 5, 6, 7, 8...</option>
              <option value="seq_desc">Redom silazno: 8, 7, 6, 5, 4, 3, 2, 1...</option>
            </select>
          </div>

          {/* Pregled generisanih stalaža i polja */}
          <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[10px] font-mono text-slate-400 flex items-center justify-between">
            <span>Stalaže & polja:</span>
            <span className="text-cyan-300 font-bold truncate max-w-[170px]">
              {(element.slotsCount || 3) === 9
                ? `${getRackBays(element).join(", ")} | 3R (A-F, A-C)`
                : ((element.slotsCount || 3) === 12 || (element.slotsCount || 3) === 14)
                ? `${getRackBays(element).join(", ")} | 3R (A-H, A-D)`
                : (element.slotsCount || 3) === 1
                ? `${getRackBays(element).join(", ")} | 1 polje (bez slova)`
                : `${getRackBays(element).join(", ")} (${["A","B","C","D","E","F"].slice(0, element.slotsCount || 3).join(", ")})`}
            </span>
          </div>
        </div>
      )}

      {/* Buffer & Cross-Dock Paletna Mreža (Red × Kolona = Paletna mjesta) */}
      {element.type === "buffer" && (() => {
        const curRows = Math.max(1, parseInt(element.rows, 10) || 5);
        const curCols = Math.max(1, parseInt(element.cols, 10) || 1);
        const totalCap = curRows * curCols;

        const applyGrid = (nextRows, nextCols, opts = {}) => {
          const patch = computeBufferGridPatch(element, nextRows, nextCols, {
            autoResize: autoResizeBuffer,
            ...opts,
          });
          onUpdate({
            ...element,
            ...patch,
          });
        };

        return (
          <div className="space-y-2.5 p-2.5 rounded-xl bg-slate-950/80 border border-emerald-800/60">
            <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Sliders className="w-3 h-3" />
                <span>Paletna Mreža (Buffer / X-Dock)</span>
              </span>
              <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/40 text-emerald-300">
                {totalCap} pal. mj.
              </Badge>
            </span>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">Redovi (Red):</label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => applyGrid(curRows - 1, curCols)}
                    className="h-7 w-7 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 font-bold text-xs cursor-pointer"
                  >
                    -
                  </button>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={curRows}
                    onChange={(e) => applyGrid(e.target.value, curCols)}
                    className="h-7 text-xs text-center font-mono bg-slate-900 border-slate-700 text-white px-1"
                  />
                  <button
                    type="button"
                    onClick={() => applyGrid(curRows + 1, curCols)}
                    className="h-7 w-7 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 font-bold text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">Kolone (Kolona):</label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => applyGrid(curRows, curCols - 1)}
                    className="h-7 w-7 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 font-bold text-xs cursor-pointer"
                  >
                    -
                  </button>
                  <Input
                    type="number"
                    min="1"
                    max="30"
                    value={curCols}
                    onChange={(e) => applyGrid(curRows, e.target.value)}
                    className="h-7 text-xs text-center font-mono bg-slate-900 border-slate-700 text-white px-1"
                  />
                  <button
                    type="button"
                    onClick={() => applyGrid(curRows, curCols + 1)}
                    className="h-7 w-7 rounded bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 font-bold text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="p-1.5 rounded-lg bg-emerald-950/40 border border-emerald-700/40 text-[10.5px] font-mono text-center text-emerald-300 font-bold">
              Red: {curRows} × Kolona: {curCols} = {totalCap} paletnih mjesta
            </div>

            {/* Brzi preseti mreže */}
            <div className="flex items-center gap-1 flex-wrap">
              {[
                { r: 2, c: 5 },
                { r: 5, c: 2 },
                { r: 5, c: 1 },
                { r: 8, c: 1 },
                { r: 4, c: 4 },
              ].map((p) => (
                <button
                  key={`${p.r}x${p.c}`}
                  type="button"
                  onClick={() => applyGrid(p.r, p.c)}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono border cursor-pointer transition-all ${
                    curRows === p.r && curCols === p.c
                      ? "bg-emerald-500 text-slate-950 font-bold border-emerald-400"
                      : "bg-slate-900 text-slate-300 border-slate-800 hover:text-white"
                  }`}
                >
                  {p.r}×{p.c} ({p.r * p.c})
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
              <label className="flex items-center gap-1.5 text-[10px] text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoResizeBuffer}
                  onChange={(e) => setAutoResizeBuffer(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-cyan-500"
                />
                <span>Skaliraj okvir s mrežom</span>
              </label>
              <button
                type="button"
                onClick={() => applyGrid(curRows, curCols, { cellSize: 12 })}
                className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
                title="Postavi dimenzije okvira na 12px po paletnom mjestu"
              >
                12px/pal.
              </button>
            </div>
          </div>
        );
      })()}

      {/* Rampa — Pregled i izmjena pripadajućih Buffer pozicija */}
      {element.type === "ramp" && (() => {
        const doorBuffers = (allElements || []).filter(
          (item) => item.type === "buffer" && String(item.doorNumber || "") === String(element.doorNumber || "")
        );
        const totalRampCap = doorBuffers.reduce((acc, b) => {
          const r = Math.max(1, parseInt(b.rows, 10) || 5);
          const c = Math.max(1, parseInt(b.cols, 10) || 1);
          return acc + r * c;
        }, 0);

        return (
          <div className="space-y-2 p-2.5 rounded-xl bg-slate-950/80 border border-sky-800/60">
            <span className="text-[10px] font-mono uppercase text-sky-400 font-bold flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Sliders className="w-3 h-3" />
                <span>Buffer Paletna Mjesta Rampe</span>
              </span>
              <Badge variant="outline" className="text-[9px] font-mono border-sky-500/40 text-sky-300">
                Σ {totalRampCap} pal. mj.
              </Badge>
            </span>

            {doorBuffers.length === 0 ? (
              <div className="text-[10px] text-slate-400 py-1">
                Nema povezanih buffer pozicija za ovu rampu.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                {doorBuffers.map((buf) => {
                  const r = Math.max(1, parseInt(buf.rows, 10) || 5);
                  const c = Math.max(1, parseInt(buf.cols, 10) || 1);
                  return (
                    <div
                      key={buf.id}
                      className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="font-bold text-cyan-300">{buf.code || buf.label}</span>
                        <span className="text-emerald-400 font-bold">
                          {r} × {c} = {r * c} pal.
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-slate-400 font-mono">Red:</span>
                          <Input
                            type="number"
                            min="1"
                            max="50"
                            value={r}
                            onChange={(e) => {
                              const patch = computeBufferGridPatch(buf, e.target.value, c, {
                                autoResize: autoResizeBuffer,
                              });
                              onUpdate({ ...buf, ...patch });
                            }}
                            className="h-6 text-[10px] text-center font-mono bg-slate-950 border-slate-700 text-white px-1"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-slate-400 font-mono">Kol:</span>
                          <Input
                            type="number"
                            min="1"
                            max="30"
                            value={c}
                            onChange={(e) => {
                              const patch = computeBufferGridPatch(buf, r, e.target.value, {
                                autoResize: autoResizeBuffer,
                              });
                              onUpdate({ ...buf, ...patch });
                            }}
                            className="h-6 text-[10px] text-center font-mono bg-slate-950 border-slate-700 text-white px-1"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {onAddRampBuffer && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onAddRampBuffer(element)}
                className="w-full h-7 text-[10.5px] font-mono border-sky-700/60 bg-sky-950/40 text-sky-300 hover:bg-sky-900/50"
              >
                + Dodaj buffer poziciju (2 × 5 = 10 pal.)
              </Button>
            )}
          </div>
        );
      })()}

      {element.type === "wall" && (
        <div className="flex items-center justify-between gap-1 p-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-[10px] font-mono">
          <span className="text-slate-400">Debljina:</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const isHoriz = element.width > element.height;
                if (isHoriz) handleChange("height", 4);
                else handleChange("width", 4);
              }}
              className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white"
            >
              4px (Tanka)
            </button>
            <button
              type="button"
              onClick={() => {
                const isHoriz = element.width > element.height;
                if (isHoriz) handleChange("height", 8);
                else handleChange("width", 8);
              }}
              className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white"
            >
              8px (Standard)
            </button>
            <button
              type="button"
              onClick={() => {
                const isHoriz = element.width > element.height;
                if (isHoriz) handleChange("height", 14);
                else handleChange("width", 14);
              }}
              className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white"
            >
              14px (Nosivi)
            </button>
          </div>
        </div>
      )}

      {/* Color Presets */}
      <div className="space-y-1.5">
        <label className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>Brze skladišne palete</span>
        </label>
        <div className="flex items-center gap-1.5 flex-wrap">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => {
                onUpdate({
                  ...element,
                  fill: c.fill,
                  stroke: c.stroke,
                });
              }}
              className="group flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-slate-800 hover:border-slate-600 bg-slate-950 text-[10px] text-slate-300 transition-all cursor-pointer"
              title={c.name}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/40 inline-block shadow-sm shrink-0"
                style={{ backgroundColor: c.fill === "none" ? "#334155" : c.fill }}
              />
              <span className="text-[9px] truncate max-w-[80px]">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => onDuplicate(element)}
          className="flex-1 h-7 text-xs border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300"
          title="Dupliciraj (Ctrl+D)"
        >
          <Copy className="w-3 h-3 mr-1" />
          <span>Dupliciraj</span>
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => onDelete(element.id)}
          className="h-7 px-3 text-xs bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60"
          title="Obriši (Del)"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          <span>Obriši</span>
        </Button>
      </div>
    </div>
  );
}
