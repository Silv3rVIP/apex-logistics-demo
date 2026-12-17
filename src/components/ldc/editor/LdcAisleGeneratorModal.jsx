"use client";

import React, { useState } from "react";
import { X, Plus, Layers, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Parametarski Generator Hodnika / Bloka Regala
 * Generiše jednim klikom jednostrani ili dvostrani hodnik (sa parnim/neparnim stalažama,
 * tačnom etažom 0m/7m/12m i maksimalnom visinom rafa 4..9), odmah spreman za 2D + 3D Heatmap.
 */
export function LdcAisleGeneratorModal({ isOpen = false, onClose = () => {}, onGenerate = () => {} }) {
  const [zone, setZone] = useState("P");
  const [floorM, setFloorM] = useState(0);
  const [aislePrefix, setAislePrefix] = useState("P17");
  const [aislesCount, setAislesCount] = useState(1);
  const [baysPerSide, setBaysPerSide] = useState(10);
  const [maxLevel, setMaxLevel] = useState(9);
  const [slotsPerBay, setSlotsPerBay] = useState(3);
  const [orientation, setOrientation] = useState("vertical");
  const [doubleSided, setDoubleSided] = useState(true);
  const [startX, setStartX] = useState(1040);
  const [startY, setStartY] = useState(180);

  if (!isOpen) return null;

  const handleZoneChange = (z) => {
    setZone(z);
    if (z === "H") { setFloorM(7); setMaxLevel(7); setOrientation("horizontal"); setAislePrefix("H11"); setStartX(1080); setStartY(200); }
    else if (z === "N") { setFloorM(12); setMaxLevel(7); setOrientation("horizontal"); setAislePrefix("N11"); setStartX(1580); setStartY(780); }
    else if (z === "V") { setFloorM(0); setMaxLevel(5); setOrientation("vertical"); setAislePrefix("V14"); setStartX(1480); setStartY(260); }
    else if (z === "S") { setFloorM(0); setMaxLevel(7); setOrientation("vertical"); setAislePrefix("S13"); setStartX(1400); setStartY(760); }
    else if (z === "Z") { setFloorM(0); setMaxLevel(7); setOrientation("vertical"); setAislePrefix("Z12"); setStartX(2100); setStartY(760); }
    else { setFloorM(0); setMaxLevel(9); setOrientation("vertical"); setAislePrefix("P17"); setStartX(1020); setStartY(180); }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const generated = [];
    const baseTs = Date.now();
    const bays = Math.max(1, Math.min(40, Number(baysPerSide) || 10));
    const count = Math.max(1, Math.min(8, Number(aislesCount) || 1));
    const maxL = Math.max(4, Math.min(9, Number(maxLevel) || 7));
    const slots = Math.max(1, Math.min(9, Number(slotsPerBay) || 3));
    const lengthPx = bays * 28;
    const depthPx = 18;
    const aisleGapPx = 36;
    const backGapPx = 4;

    const baseNumMatch = String(aislePrefix).match(/^([A-Za-z\.]+?)(\d+)$/);
    const prefixLetters = baseNumMatch ? baseNumMatch[1] : zone;
    const startNum = baseNumMatch ? Number(baseNumMatch[2]) : 1;

    for (let a = 0; a < count; a++) {
      const aisleName = `${prefixLetters}${startNum + a}`;
      const aisleNum = startNum + a;
      const offsetStep = a * (depthPx * 2 + aisleGapPx + backGapPx);

      const oddBays = Array.from({ length: bays }, (_, i) => i * 2 + 1);
      const evenBays = Array.from({ length: bays }, (_, i) => (i + 1) * 2);

      // Lijeva / Gornja strana
      generated.push({
        id: `gen_${baseTs}_${a}_L`,
        type: "rack",
        zone,
        floorM: Number(floorM),
        label: `Hodnik ${aisleName} (L)`,
        aisle: aisleName,
        aisleNumber: aisleNum,
        orientation,
        flipped: true,
        baysCount: bays,
        customBays: oddBays,
        levelsCount: maxL - 3,
        maxLevel: maxL,
        slotsCount: slots,
        bayGap: 0.6,
        x: orientation === "vertical" ? Number(startX) + offsetStep : Number(startX),
        y: orientation === "vertical" ? Number(startY) : Number(startY) + offsetStep,
        width: orientation === "vertical" ? depthPx : lengthPx,
        height: orientation === "vertical" ? lengthPx : depthPx,
        fill: "#f8fafc",
        stroke: "#cbd5e1",
        darkFill: "#1e293b",
        darkStroke: "#475569",
        strokeWidth: 0.8,
        rx: 1,
      });

      if (doubleSided) {
        generated.push({
          id: `gen_${baseTs}_${a}_R`,
          type: "rack",
          zone,
          floorM: Number(floorM),
          label: `Hodnik ${aisleName} (D)`,
          aisle: aisleName,
          aisleNumber: aisleNum,
          orientation,
          flipped: false,
          baysCount: bays,
          customBays: evenBays,
          levelsCount: maxL - 3,
          maxLevel: maxL,
          slotsCount: slots,
          bayGap: 0.6,
          x: orientation === "vertical" ? Number(startX) + offsetStep + depthPx + aisleGapPx : Number(startX),
          y: orientation === "vertical" ? Number(startY) : Number(startY) + offsetStep + depthPx + aisleGapPx,
          width: orientation === "vertical" ? depthPx : lengthPx,
          height: orientation === "vertical" ? lengthPx : depthPx,
          fill: "#f8fafc",
          stroke: "#cbd5e1",
          darkFill: "#1e293b",
          darkStroke: "#475569",
          strokeWidth: 0.8,
          rx: 1,
        });
      }
    }

    onGenerate(generated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Brzi Generator Hodnika (2D + 3D)</h3>
              <p className="text-[11px] text-slate-400">
                Jednim klikom kreiraj kompletan blok regala sa tačnom etažom i visinom (4–9)
              </p>
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} className="h-8 w-8 p-0 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
          {/* Zona & Etaža */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Zona</label>
              <div className="grid grid-cols-6 gap-1">
                {["P", "V", "S", "Z", "H", "N"].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => handleZoneChange(z)}
                    className={`py-1.5 rounded-lg font-mono font-bold transition-all cursor-pointer ${
                      zone === z ? "bg-cyan-500 text-slate-950" : "bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Etaža (Visina ploče)</label>
              <div className="grid grid-cols-3 gap-1">
                {[0, 7, 12].map((fl) => (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setFloorM(fl)}
                    className={`py-1.5 rounded-lg font-mono font-bold transition-all cursor-pointer ${
                      floorM === fl ? "bg-amber-500 text-slate-950" : "bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {fl === 0 ? "0m" : `${fl}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Početni hodnik</label>
              <Input value={aislePrefix} onChange={(e) => setAislePrefix(e.target.value)} className="h-8 bg-slate-950 border-slate-800 text-white font-mono text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Broj hodnika</label>
              <Input type="number" min={1} max={8} value={aislesCount} onChange={(e) => setAislesCount(e.target.value)} className="h-8 bg-slate-950 border-slate-800 text-white font-mono text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Stalaža / strani</label>
              <Input type="number" min={1} max={40} value={baysPerSide} onChange={(e) => setBaysPerSide(e.target.value)} className="h-8 bg-slate-950 border-slate-800 text-white font-mono text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Max visina rafa (4–9)</label>
              <select
                value={maxLevel}
                onChange={(e) => setMaxLevel(Number(e.target.value))}
                className="w-full h-8 px-2 rounded-md bg-slate-950 border border-slate-800 text-white font-mono text-xs"
              >
                <option value={5}>4–5 (2 visine)</option>
                <option value={6}>4–6 (3 visine)</option>
                <option value={7}>4–7 (4 visine)</option>
                <option value={8}>4–8 (5 visina)</option>
                <option value={9}>4–9 (6 visina — High-Bay)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Paleta / polju</label>
              <Input type="number" min={1} max={9} value={slotsPerBay} onChange={(e) => setSlotsPerBay(e.target.value)} className="h-8 bg-slate-950 border-slate-800 text-white font-mono text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Orijentacija</label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="w-full h-8 px-2 rounded-md bg-slate-950 border border-slate-800 text-white text-xs"
              >
                <option value="vertical">Uspravno (V)</option>
                <option value="horizontal">Vodoravno (H)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Početni X (CAD)</label>
              <Input type="number" value={startX} onChange={(e) => setStartX(e.target.value)} className="h-8 bg-slate-950 border-slate-800 text-white font-mono text-xs" />
            </div>
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">Početni Y (CAD)</label>
              <Input type="number" value={startY} onChange={(e) => setStartY(e.target.value)} className="h-8 bg-slate-950 border-slate-800 text-white font-mono text-xs" />
            </div>
            <label className="flex items-center gap-2 h-8 px-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
              <input type="checkbox" checked={doubleSided} onChange={(e) => setDoubleSided(e.target.checked)} className="rounded" />
              <span>Dvostrani hodnik</span>
            </label>
          </div>

          <div className="rounded-xl p-2.5 bg-cyan-950/30 border border-cyan-500/20 text-[11px] text-cyan-200 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                Kreiraće se <strong>{Number(aislesCount) * (doubleSided ? 2 : 1)}</strong> regala (etaža {floorM}m, visine 4–{maxLevel})
              </span>
            </span>
            <span className="font-mono text-cyan-400 font-bold">
              +{Number(aislesCount) * (doubleSided ? 2 : 1) * Number(baysPerSide) * (Number(maxLevel) - 3) * Math.min(3, Number(slotsPerBay))} PM
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" size="sm" variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white">
              Odustani
            </Button>
            <Button type="submit" size="sm" className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold">
              <Plus className="w-3.5 h-3.5 mr-1" /> Generiši i dodaj na tlocrt
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
