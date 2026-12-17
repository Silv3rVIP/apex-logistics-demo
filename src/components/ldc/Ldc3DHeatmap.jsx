"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Box,
  Layers,
  Flame,
  Ruler,
  Package,
  Clock,
  Snowflake,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Home,
  Building2,
  Utensils,
  PanelRight,
  PanelRightClose,
  X,
  Cloud,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { loadFullWarehouseElements } from "./editor/ldcWarehouseImporter";
import {
  build3DModelFromElements,
  DECK_7M_WINGS,
  DECK_12M_WINGS,
  AUTOMATION_EQUIPMENT,
  PILLARS_7M,
  PILLARS_12M,
  ROOM_COLORS,
} from "./ldc3dModelData";

const WORLD_CX = 1268;
const WORLD_CY = 705;

const CAM_PRESETS = {
  iso:     { yaw: -0.52, pitch: 0.62, zoom: 0.44, tx: 0,    ty: 20 },
  top:     { yaw: 0.0,   pitch: 1.53, zoom: 0.42, tx: 0,    ty: 0 },
  offices: { yaw: -0.28, pitch: 0.64, zoom: 1.35, tx: -970, ty: -630 },
  kitchen: { yaw: -0.32, pitch: 0.62, zoom: 1.25, tx: -940, ty: 615 },
  bridges: { yaw: -0.68, pitch: 0.46, zoom: 0.56, tx: -260, ty: 40 },
  plat7:   { yaw: -0.45, pitch: 0.58, zoom: 0.66, tx: 180,  ty: -230 },
  plat12:  { yaw: -0.55, pitch: 0.56, zoom: 0.66, tx: 540,  ty: 250 },
  side:    { yaw: -0.14, pitch: 0.22, zoom: 0.50, tx: 120,  ty: 40 },
};

const METRIC_CFG = {
  picking: {
    label: "WMS Komisioniranje",
    title: "Intenzitet komisioniranja (WMS)",
    unit: "0 — 100 indeks",
    minLabel: "Nizak (visoki SK 7–9)",
    midLabel: "Umjeren",
    maxLabel: "Hotspot (Pod 4–5)",
    gradient: "linear-gradient(90deg, #1e3a8a, #0284c7, #10b981, #facc15, #f97316, #ef4444)",
    stops: [[0, [30, 58, 138]], [0.25, [2, 132, 199]], [0.48, [16, 185, 129]], [0.68, [250, 204, 21]], [0.84, [249, 115, 22]], [1, [239, 68, 68]]],
    format: (v) => `${v}/100`,
    icon: Flame,
  },
  heights: {
    label: "Visine rafa (4–9)",
    title: "Visine rafa · Stvarni nivoi (4 = Pod → 9 = Vrh)",
    unit: "Nivo 4 do Nivo 9",
    minLabel: "4 (Pod)",
    midLabel: "6–7 (Srednji)",
    maxLabel: "8–9 (Visoki P)",
    gradient: "linear-gradient(90deg, #10b981, #06b6d4, #3b82f6, #6366f1, #a855f7, #f43f5e)",
    stops: [[0, [16, 185, 129]], [0.20, [6, 182, 212]], [0.40, [59, 130, 246]], [0.60, [99, 102, 241]], [0.80, [168, 85, 247]], [1, [244, 63, 94]]],
    format: (v, extra) => `Nivo ${extra ?? Math.round(4 + v / 20)}`,
    icon: Ruler,
  },
  occupancy: {
    label: "Popunjenost %",
    title: "Popunjenost regala (%)",
    unit: "0% — 100%",
    minLabel: "Slobodno (<50%)",
    midLabel: "Optimalno (75–85%)",
    maxLabel: "Usko grlo (>92%)",
    gradient: "linear-gradient(90deg, #0ea5e9, #10b981, #84cc16, #f59e0b, #dc2626)",
    stops: [[0, [14, 165, 233]], [0.45, [16, 185, 129]], [0.72, [132, 204, 22]], [0.86, [245, 158, 11]], [1, [220, 38, 38]]],
    format: (v) => `${v}%`,
    icon: Package,
  },
  deadstock: {
    label: "Dead Stock",
    title: "Dead Stock & Spori obrt (90+ dana)",
    unit: "Rizik 0 — 100",
    minLabel: "Brzi obrt",
    midLabel: "Srednji (45–80d)",
    maxLabel: "Kritični Dead Stock",
    gradient: "linear-gradient(90deg, #1e293b, #3b82f6, #8b5cf6, #ec4899, #f43f5e)",
    stops: [[0, [51, 65, 85]], [0.30, [59, 130, 246]], [0.58, [139, 92, 246]], [0.82, [236, 72, 153]], [1, [244, 63, 94]]],
    format: (v) => `${v} rizik`,
    icon: Clock,
  },
  temp: {
    label: "Temp.",
    title: "Temperaturni režimi hladnog lanca",
    unit: "-22°C do +23°C",
    minLabel: "-20°C (Z)",
    midLabel: "+2..+6°C (S / V)",
    maxLabel: "+18..+21°C (P / H / N)",
    gradient: "linear-gradient(90deg, #312e81, #2563eb, #06b6d4, #10b981, #f59e0b, #ea580c)",
    stops: [[0, [49, 46, 129]], [0.25, [37, 99, 235]], [0.50, [6, 182, 212]], [0.64, [16, 185, 129]], [0.85, [245, 158, 11]], [1, [234, 88, 12]]],
    format: (v, extra) => (extra !== undefined ? `${extra > 0 ? "+" : ""}${extra}°C` : `${Math.round(v * 0.45 - 22)}°C`),
    icon: Snowflake,
  },
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function sampleColor(metric, val0to100) {
  const t = clamp(val0to100 / 100, 0, 1);
  const stops = METRIC_CFG[metric].stops;
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / Math.max(0.0001, t1 - t0);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return stops[stops.length - 1][1];
}

function rgbStr(rgb, mult = 1, alpha = 1) {
  const r = clamp(Math.round(rgb[0] * mult), 0, 255);
  const g = clamp(Math.round(rgb[1] * mult), 0, 255);
  const b = clamp(Math.round(rgb[2] * mult), 0, 255);
  return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
}

export function Ldc3DHeatmap({
  elements = null,
  layoutSource = "seed",
  selectedWarehouseId = "tuzla",
}) {
  const themeContext = useTheme();
  const isDark = themeContext ? themeContext.isDark : true;

  // Live WMS data from /data/wms-matrix.json
  const [wmsZoneRows, setWmsZoneRows] = useState(null);
  useEffect(() => {
    let active = true;
    fetch("/data/wms-matrix.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.quadrant1_zone)) {
          setWmsZoneRows(data.quadrant1_zone);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  // Build 3D model from active 2D/Firestore elements (or CAD seed fallback)
  const model = useMemo(() => {
    const baseElements = Array.isArray(elements) && elements.length > 0 ? elements : loadFullWarehouseElements();
    return build3DModelFromElements(baseElements, wmsZoneRows);
  }, [elements, wmsZoneRows]);

  // UI & Visual Controls State
  const [metric, setMetric] = useState("picking");
  const [activeCamPreset, setActiveCamPreset] = useState("iso");
  const [floorFilter, setFloorFilter] = useState("ALL");
  const [zoneFilter, setZoneFilter] = useState("ALL");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [floorLift, setFloorLift] = useState(15);
  const [explode, setExplode] = useState(12);
  const [showRooms, setShowRooms] = useState(true);
  const [showWalls, setShowWalls] = useState(true);
  const [xrayDeck, setXrayDeck] = useState(true);
  const [showBuffers, setShowBuffers] = useState(true);
  const [showRoomLabels, setShowRoomLabels] = useState(true);
  const [heightByHeat, setHeightByHeat] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [hoverInfo, setHoverInfo] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsInspectorOpen(false);
    }
  }, []);

  // Refs for 60 FPS Canvas animation loop without React re-render overhead
  const viewportRef = useRef(null);
  const canvasRef = useRef(null);
  const hitListRef = useRef([]);
  const hoveredIdRef = useRef(null);
  const selectedIdRef = useRef(null);
  const camRef = useRef({ ...CAM_PRESETS.iso });
  const targetCamRef = useRef({ ...CAM_PRESETS.iso });
  const dragRef = useRef({ mode: null, lastX: 0, lastY: 0, downX: 0, downY: 0 });
  const optsRef = useRef({});

  optsRef.current = {
    isDark,
    model,
    metric,
    floorFilter,
    zoneFilter,
    levelFilter,
    floorLift: floorLift / 100,
    explode: explode / 100,
    showRooms,
    showWalls,
    xrayDeck,
    showBuffers,
    showRoomLabels,
    heightByHeat,
    autoRotate,
  };
  selectedIdRef.current = selectedEntity?.id || null;

  const applyCamPreset = useCallback((presetKey) => {
    const preset = CAM_PRESETS[presetKey];
    if (!preset) return;
    targetCamRef.current = { ...preset };
    setActiveCamPreset(presetKey);
  }, []);

  const handleSelectZoneCard = useCallback((code) => {
    setZoneFilter((prev) => {
      const next = prev === code ? "ALL" : code;
      if (next === "P") {
        targetCamRef.current = { yaw: -0.38, pitch: 0.58, zoom: 0.62, tx: -580, ty: 30 };
      } else if (next === "H") {
        setFloorFilter("ALL");
        targetCamRef.current = { ...CAM_PRESETS.plat7 };
      } else if (next === "N") {
        setFloorFilter("ALL");
        targetCamRef.current = { ...CAM_PRESETS.plat12 };
      } else if (next === "V") {
        setFloorFilter("0");
        targetCamRef.current = { ...CAM_PRESETS.plat7 };
      } else if (next === "S" || next === "Z") {
        setFloorFilter("0");
        targetCamRef.current = { ...CAM_PRESETS.plat12 };
      } else {
        setFloorFilter("ALL");
        targetCamRef.current = { ...CAM_PRESETS.iso };
      }
      return next;
    });
  }, []);

  // Main 3D Canvas Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 800;
    let H = 600;
    let rafId = 0;

    const resize = () => {
      const rect = viewport.getBoundingClientRect();
      W = Math.max(300, Math.floor(rect.width));
      H = Math.max(300, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(viewport);
    resize();

    const project = (wx, wy, wz, B) => {
      const x = wx - WORLD_CX - B.tx;
      const y = wy - WORLD_CY - B.ty;
      const rx = x * B.cy - y * B.sy;
      const ry = x * B.sy + y * B.cy;
      const depth = -ry * B.cp - wz * B.sp;
      const syRaw = ry * B.sp - wz * B.cp;
      const pFactor = B.perspDist / Math.max(800, B.perspDist + depth);
      return {
        x: W * 0.5 + rx * B.scale * pFactor,
        y: H * 0.56 + syRaw * B.scale * pFactor,
        d: depth,
      };
    };

    const drawQuad = (p0, p1, p2, p3, fill, stroke, lw = 0.6) => {
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };

    const drawFloorRect = (x0, y0, x1, y1, zElev, fill, stroke, B, lw = 0.9, hitEntity = null, subdivisions = 0) => {
      const p0 = project(x0, y0, zElev, B);
      const p1 = project(x1, y0, zElev, B);
      const p2 = project(x1, y1, zElev, B);
      const p3 = project(x0, y1, zElev, B);
      drawQuad(p0, p1, p2, p3, fill, stroke, lw);

      // Unutrašnje iscrtane podne linije za paletna mjesta (kao žute kocke na betonu)
      if (subdivisions > 1 && stroke) {
        const horiz = (x1 - x0) >= (y1 - y0);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = Math.max(0.45, lw * 0.65);
        ctx.beginPath();
        for (let i = 1; i < subdivisions; i++) {
          const f = i / subdivisions;
          if (horiz) {
            const gx = x0 + (x1 - x0) * f;
            const a = project(gx, y0, zElev, B);
            const b = project(gx, y1, zElev, B);
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          } else {
            const gy = y0 + (y1 - y0) * f;
            const a = project(x0, gy, zElev, B);
            const b = project(x1, gy, zElev, B);
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          }
        }
        ctx.stroke();
      }

      if (hitEntity) {
        const xs = [p0.x, p1.x, p2.x, p3.x];
        const ys = [p0.y, p1.y, p2.y, p3.y];
        hitListRef.current.push({
          entity: hitEntity,
          levelIdx: -1,
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minY: Math.min(...ys),
          maxY: Math.max(...ys),
        });
      }
    };

    const drawBox3D = (x0, y0, x1, y1, z0, z1, rgb, alpha, B, boxOpts = {}) => {
      const b00 = project(x0, y0, z0, B);
      const b10 = project(x1, y0, z0, B);
      const b11 = project(x1, y1, z0, B);
      const b01 = project(x0, y1, z0, B);
      const t00 = project(x0, y0, z1, B);
      const t10 = project(x1, y0, z1, B);
      const t11 = project(x1, y1, z1, B);
      const t01 = project(x0, y1, z1, B);

      const strokeCol = boxOpts.highlight
        ? "#ffffff"
        : boxOpts.stroke || rgbStr(rgb, 0.45, Math.min(0.65, alpha));
      const lw = boxOpts.highlight ? 1.9 : (boxOpts.lineWidth || 0.55);

      if (B.cy >= 0) {
        drawQuad(b01, b11, t11, t01, rgbStr(rgb, 0.74, alpha), strokeCol, lw);
      } else {
        drawQuad(b00, b10, t10, t00, rgbStr(rgb, 0.74, alpha), strokeCol, lw);
      }
      if (B.sy >= 0) {
        drawQuad(b10, b11, t11, t10, rgbStr(rgb, 0.56, alpha), strokeCol, lw);
      } else {
        drawQuad(b00, b01, t01, t00, rgbStr(rgb, 0.56, alpha), strokeCol, lw);
      }
      drawQuad(t00, t10, t11, t01, rgbStr(rgb, boxOpts.highlight ? 1.2 : 1.0, alpha), strokeCol, lw);

      if (boxOpts.hitEntity) {
        const xs = [b00.x, b10.x, b11.x, b01.x, t00.x, t10.x, t11.x, t01.x];
        const ys = [b00.y, b10.y, b11.y, b01.y, t00.y, t10.y, t11.y, t01.y];
        hitListRef.current.push({
          entity: boxOpts.hitEntity,
          levelIdx: boxOpts.levelIdx ?? -1,
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minY: Math.min(...ys),
          maxY: Math.max(...ys),
        });
      }
    };

    const renderFrame = () => {
      const O = optsRef.current;
      const cam = camRef.current;
      const tCam = targetCamRef.current;

      if (O.autoRotate) tCam.yaw -= 0.004;
      const k = 0.14;
      cam.yaw += (tCam.yaw - cam.yaw) * k;
      cam.pitch += (tCam.pitch - cam.pitch) * k;
      cam.zoom += (tCam.zoom - cam.zoom) * k;
      cam.tx += (tCam.tx - cam.tx) * k;
      cam.ty += (tCam.ty - cam.ty) * k;

      const B = {
        cy: Math.cos(cam.yaw),
        sy: Math.sin(cam.yaw),
        cp: Math.cos(cam.pitch),
        sp: Math.sin(cam.pitch),
        scale: cam.zoom * Math.min(W / 1080, H / 720),
        perspDist: 4400,
        tx: cam.tx,
        ty: cam.ty,
      };

      const theme = O.isDark
        ? {
            bgTop: "#09101f", bgBot: "#04070e", floorBase: "#0d1627",
            floorGrid: "rgba(148,163,184,0.07)", labelBg: "rgba(9,16,31,0.90)", labelText: "#e2e8f0",
          }
        : {
            bgTop: "#eef3f9", bgBot: "#d8e3f0", floorBase: "#e2e8f0",
            floorGrid: "rgba(15,23,42,0.06)", labelBg: "rgba(255,255,255,0.92)", labelText: "#0f172a",
          };

      hitListRef.current = [];

      // Background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, theme.bgTop);
      grad.addColorStop(1, theme.bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const isFloorVis = (fl) => O.floorFilter === "ALL" || Number(O.floorFilter) === fl;
      const isDim = (z, fl = 0) => (O.zoneFilter !== "ALL" && z !== O.zoneFilter) || (O.floorFilter !== "ALL" && Number(O.floorFilter) !== fl);
      const isLvlInc = (lvNum) => {
        if (O.levelFilter === "ALL") return true;
        if (O.levelFilter === "KOM") return lvNum <= 5;
        if (O.levelFilter === "SK") return lvNum >= 6;
        return lvNum === Number(O.levelFilter);
      };

      const lift = O.floorLift * 145;
      const z7 = 88 + lift;
      const z12 = 154 + lift * 1.95;

      // Foundation & Ground Pads
      const foundation = [
        { x0: 56, y0: 8, x1: 2016, y1: 715 },
        { x0: 56, y0: 715, x1: 2480, y1: 1402 },
      ];
      for (const f of foundation) {
        drawBox3D(f.x0, f.y0, f.x1, f.y1, -12, 0, [58, 72, 92], 0.55, B, { stroke: "rgba(100,116,139,0.28)", lineWidth: 0.7 });
      }

      const padRects = [
        { z: "P", x0: 61, y0: 13, x1: 1290, y1: 1396 },
        { z: "V", x0: 1296, y0: 13, x1: 2012, y1: 710 },
        { z: "S", x0: 1296, y0: 716, x1: 2008, y1: 1396 },
        { z: "Z", x0: 2014, y0: 716, x1: 2475, y1: 1396 },
      ];
      for (const pad of padRects) {
        const dim = isDim(pad.z, 0);
        const zm = O.model.zoneMeta[pad.z];
        const p0 = project(pad.x0, pad.y0, 0.2, B);
        const p1 = project(pad.x1, pad.y0, 0.2, B);
        const p2 = project(pad.x1, pad.y1, 0.2, B);
        const p3 = project(pad.x0, pad.y1, 0.2, B);
        drawQuad(p0, p1, p2, p3, theme.floorBase, null);
        drawQuad(p0, p1, p2, p3, `rgba(${zm.floor[0]},${zm.floor[1]},${zm.floor[2]},${dim ? 0.04 : 0.13})`, `rgba(${zm.floor[0]},${zm.floor[1]},${zm.floor[2]},${dim ? 0.14 : 0.48})`, 1.2);
      }

      // Floor Grid
      ctx.strokeStyle = theme.floorGrid;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let gx = 100; gx <= 2450; gx += 120) {
        const a = project(gx, gx > 2012 ? 716 : 13, 0.4, B);
        const b = project(gx, 1396, 0.4, B);
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      }
      for (let gy = 100; gy <= 1350; gy += 120) {
        const a = project(61, gy, 0.4, B);
        const b = project(gy < 714 ? 2010 : 2475, gy, 0.4, B);
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      // Perimeter orientation labels
      ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const dockSigns = [
        { text: "▲ SJEVER · ULAZ / PRIJEM (101–121) · IZNAD: KANCELARIJE 7m", x: 960, y: -44 },
        { text: "▼ JUG · IZLAZ / OTPREMA (201–236) · IZNAD: TRPEZARIJA & KUHINJA 7m", x: 1180, y: 1456 },
      ];
      for (const ds of dockSigns) {
        const p = project(ds.x, ds.y, 1, B);
        const tw = ctx.measureText(ds.text).width + 14;
        ctx.fillStyle = theme.labelBg;
        ctx.beginPath();
        ctx.roundRect(p.x - tw / 2, p.y - 9, tw, 18, 5);
        ctx.fill();
        ctx.fillStyle = theme.labelText;
        ctx.fillText(ds.text, p.x, p.y);
      }

      const items = [];
      const show0 = isFloorVis(0);
      const show7 = isFloorVis(7);
      const show12 = isFloorVis(12);
      const selId = selectedIdRef.current;
      const hovId = hoveredIdRef.current;

      // 1) Walls
      if (O.showWalls && show0) {
        for (const w of O.model.walls) {
          const dim = w.z !== "ALL" && isDim(w.z, 0);
          const wallH = w.isOuter ? 128 : w.isThermal ? 92 : 46;
          const wallRgb = w.isThermal ? [56, 189, 248] : [130, 148, 172];
          const alpha = dim ? 0.05 : (w.isOuter ? 0.14 : w.isThermal ? 0.20 : 0.28);
          const segs = Math.max(1, Math.min(8, Math.round(Math.max(w.w, w.h) / 280)));
          const horiz = w.w >= w.h;
          for (let s = 0; s < segs; s++) {
            const sx0 = horiz ? w.x + (w.w * s) / segs : w.x;
            const sx1 = horiz ? w.x + (w.w * (s + 1)) / segs : w.x + w.w;
            const sy0 = horiz ? w.y : w.y + (w.h * s) / segs;
            const sy1 = horiz ? w.y + w.h : w.y + (w.h * (s + 1)) / segs;
            const p = project((sx0 + sx1) * 0.5, (sy0 + sy1) * 0.5, wallH * 0.5, B);
            items.push({
              d: p.d,
              draw: () => drawBox3D(sx0, sy0, sx1, sy1, 0, wallH, wallRgb, alpha, B, {
                stroke: rgbStr(wallRgb, 1.15, dim ? 0.1 : 0.42), lineWidth: 0.7,
              }),
            });
          }
        }
      }

      // 2) Ground Rooms (0m) + Lift/Stepenište shaft
      if (O.showRooms && show0) {
        for (const rm of O.model.rooms0) {
          const dim = isDim(rm.z, 0);
          const hi = selId === rm.id || hovId === rm.id;
          const hTop = rm.isShaft ? (show12 ? z12 + 30 : show7 ? z7 + 30 : 48) : 34;
          const rgb = ROOM_COLORS[rm.cat] || [148, 163, 184];
          const p = project(rm.cx, rm.cy, hTop * 0.5, B);
          items.push({
            d: p.d,
            draw: () => drawBox3D(rm.x, rm.y, rm.x + rm.w, rm.y + rm.h, 0, hTop, rgb, dim && !rm.isShaft ? 0.12 : (rm.isShaft ? 0.52 : (hi ? 0.94 : 0.62)), B, {
              highlight: hi, hitEntity: rm, lineWidth: 0.7,
            }),
          });
        }
      }

      // 3) Buffers, X-Dock & Rampe — ravno iscrtana podna polja za palete na betonu (bez 3D kocki!)
      if (show0 && O.showBuffers) {
        for (const bf of O.model.buffers) {
          const dim = isDim(bf.z, 0);
          const hi = selId === bf.id || hovId === bf.id;
          const val = bf.metrics[O.metric];
          const rgb = O.metric === "heights" ? [250, 204, 21] : sampleColor(O.metric, val);
          const fillCol = rgbStr(rgb, 1.0, dim ? 0.04 : (hi ? 0.45 : 0.18));
          const strokeCol = hi
            ? "#ffffff"
            : rgbStr(O.metric === "heights" ? [250, 204, 21] : rgb, 1.15, dim ? 0.12 : 0.78);
          const maxDim = Math.max(bf.w, bf.h);
          const slotsDiv = Math.min(8, Math.max(2, Math.round(maxDim / 18)));
          drawFloorRect(bf.x, bf.y, bf.x + bf.w, bf.y + bf.h, 0.7, fillCol, strokeCol, B, hi ? 1.6 : 0.85, bf, slotsDiv);
        }

        for (const rp of O.model.ramps) {
          const dim = isDim(rp.z, 0);
          const hi = selId === rp.id || hovId === rp.id;
          const rgb = rp.dir === "U" ? [34, 197, 94] : rp.dir === "O" ? [245, 158, 11] : [239, 68, 68];
          const fillCol = rgbStr(rgb, 1.0, dim ? 0.06 : (hi ? 0.55 : 0.28));
          const strokeCol = hi ? "#ffffff" : rgbStr(rgb, 1.1, dim ? 0.16 : 0.9);
          drawFloorRect(rp.x, rp.y, rp.x + rp.w, rp.y + rp.h, 0.85, fillCol, strokeCol, B, hi ? 1.8 : 1.15, rp, 0);

          if (!dim && cam.zoom >= 0.55) {
            const c = project(rp.cx, rp.cy, 1.0, B);
            ctx.font = "700 8px ui-monospace, SFMono-Regular, Menlo, monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = theme.labelText;
            ctx.fillText(String(rp.door), c.x, c.y);
          }
        }
      }

      // 4) Mezzanine Decks (7m all 3 wings + 12m) & Steel Columns
      const pushDeckWings = (wings, pillars, zElev, floorM) => {
        const slabThick = 6;
        for (const [px, py] of pillars) {
          const p = project(px, py, zElev * 0.5, B);
          items.push({
            d: p.d + 2,
            draw: () => drawBox3D(px - 3.5, py - 3.5, px + 3.5, py + 3.5, 0, zElev, [148, 163, 184], 0.42, B, { lineWidth: 0.4 }),
          });
        }
        for (const wing of wings) {
          if (!O.showRooms && (wing.wing === "N7" || wing.wing === "S7")) continue;
          const dim = isDim(wing.zone, floorM);
          const deckAlpha = dim ? 0.08 : (O.xrayDeck ? 0.25 : 0.72);
          const edgeCol = rgbStr(wing.rgb, 1.0, dim ? 0.18 : 0.65);
          const dx = (wing.x1 - wing.x0) / wing.cols;
          const dy = (wing.y1 - wing.y0) / wing.rows;
          for (let i = 0; i < wing.cols; i++) {
            for (let j = 0; j < wing.rows; j++) {
              const tx0 = wing.x0 + i * dx;
              const tx1 = tx0 + dx;
              const ty0 = wing.y0 + j * dy;
              const ty1 = ty0 + dy;
              const p = project((tx0 + tx1) * 0.5, (ty0 + ty1) * 0.5, zElev + slabThick * 0.5, B);
              items.push({
                d: p.d,
                draw: () => drawBox3D(tx0, ty0, tx1, ty1, zElev, zElev + slabThick, wing.rgb, deckAlpha, B, {
                  stroke: edgeCol, lineWidth: 0.8,
                }),
              });
            }
          }
        }
      };

      if (show7) pushDeckWings(DECK_7M_WINGS, PILLARS_7M, z7, 7);
      if (show12) pushDeckWings(DECK_12M_WINGS, PILLARS_12M, z12, 12);

      // 4b) Stvarna automatizacija sa terenskih slika: Crveni vertikalni paletni lift (0m<->7m) + valjkasti transporteri
      if (O.showBuffers) {
        for (const eq of AUTOMATION_EQUIPMENT) {
          if (!isFloorVis(eq.floorM) && !(eq.kind === "lift" && show7)) continue;
          const hi = selId === eq.id || hovId === eq.id;
          const z0 = eq.floorM === 7 ? z7 + 6.5 : 0;
          const z1 = eq.kind === "lift" ? (show7 ? z7 + 44 : 88) : (z0 + 9);
          const p = project(eq.x + eq.w * 0.5, eq.y + eq.h * 0.5, (z0 + z1) * 0.5, B);
          items.push({
            d: p.d,
            draw: () => drawBox3D(eq.x, eq.y, eq.x + eq.w, eq.y + eq.h, z0, z1, eq.rgb, eq.kind === "lift" ? 0.88 : 0.92, B, {
              highlight: hi,
              hitEntity: eq,
              stroke: eq.kind === "lift" ? "rgba(254,202,202,0.8)" : "rgba(226,232,240,0.7)",
              lineWidth: eq.kind === "lift" ? 1.1 : 0.7,
            }),
          });
        }
      }

      // 4c) Zaštitne ograde na 7m mostovima i rubu 12m platforme (kao na terenskim fotografijama!)
      if (show7) {
        const rails7 = [
          [534, 93, 1016, 97],     // Sjeverni 7m most ograda prema Zoni P
          [590, 1267, 1016, 1271], // Južni 7m most ograda prema P15-P16
          [1014, 96, 1018, 1270],  // Zapadni rub 7m Hemija platforme prema P16
        ];
        for (const [rx0, ry0, rx1, ry1] of rails7) {
          const segs = 4;
          const horiz = (rx1 - rx0) >= (ry1 - ry0);
          for (let s = 0; s < segs; s++) {
            const sx0 = horiz ? rx0 + ((rx1 - rx0) * s) / segs : rx0;
            const sx1 = horiz ? rx0 + ((rx1 - rx0) * (s + 1)) / segs : rx1;
            const sy0 = horiz ? ry0 : ry0 + ((ry1 - ry0) * s) / segs;
            const sy1 = horiz ? ry1 : ry0 + ((ry1 - ry0) * (s + 1)) / segs;
            const p = project((sx0 + sx1) * 0.5, (sy0 + sy1) * 0.5, z7 + 12, B);
            items.push({
              d: p.d,
              draw: () => drawBox3D(sx0, sy0, sx1, sy1, z7 + 6, z7 + 16, [203, 213, 225], 0.55, B, {
                stroke: "rgba(241,245,249,0.75)", lineWidth: 0.7,
              }),
            });
          }
        }
      }
      if (show12) {
        for (let s = 0; s < 3; s++) {
          const sy0 = 690 + (575 * s) / 3;
          const sy1 = 690 + (575 * (s + 1)) / 3;
          const p = project(1352, (sy0 + sy1) * 0.5, z12 + 12, B);
          items.push({
            d: p.d,
            draw: () => drawBox3D(1350, sy0, 1354, sy1, z12 + 6, z12 + 16, [216, 180, 254], 0.62, B, {
              stroke: "rgba(243,232,255,0.8)", lineWidth: 0.8,
            }),
          });
        }
      }

      // 5) 7m Platform Rooms (21 Offices North + Kitchen/Dining/Wardrobes South + Service)
      if (O.showRooms && show7) {
        const zBase7 = z7 + 6.5;
        const roomH7 = 34;
        for (const rm of O.model.rooms7) {
          const dim = isDim(rm.z, 7);
          const hi = selId === rm.id || hovId === rm.id;
          const rgb = ROOM_COLORS[rm.cat] || [56, 189, 248];
          const p = project(rm.cx, rm.cy, zBase7 + roomH7 * 0.5, B);
          items.push({
            d: p.d,
            draw: () => drawBox3D(rm.x, rm.y, rm.x + rm.w, rm.y + rm.h, zBase7, zBase7 + roomH7, rgb, dim ? 0.14 : (hi ? 0.98 : 0.78), B, {
              highlight: hi, hitEntity: rm, lineWidth: 0.85,
            }),
          });
        }
      }

      // 6) Racks across all 3 Floors with Real Stepped Heights calibrated to site photos!
      // Zona P (4-9) rises ~12.5m CLEARLY ABOVE the 7m walkway rail (z7=88), while V stays tucked under 7m and S/Z under 12m!
      const tierGap = O.explode * 9.5;
      for (const rk of O.model.racks) {
        if (!isFloorVis(rk.floorM)) continue;
        const dim = isDim(rk.z, rk.floorM);
        const hi = selId === rk.id || hovId === rk.id;
        const baseZ = rk.floorM === 0 ? 0 : (rk.floorM === 7 ? z7 + 6.5 : z12 + 6.5);
        const tierH = rk.z === "P" ? 21.0 : rk.z === "V" ? 17.5 : rk.floorM > 0 ? 16.0 : 18.5;

        if (O.heightByHeat && O.metric !== "heights") {
          let sum = 0;
          let cnt = 0;
          for (let i = 0; i < rk.levelsCount; i++) {
            if (isLvlInc(rk.levelNums[i])) {
              sum += rk.levelMetrics[i][O.metric];
              cnt++;
            }
          }
          if (cnt === 0) continue;
          const avg = Math.round(sum / cnt);
          const rgb = sampleColor(O.metric, avg);
          const maxH = rk.z === "V" ? 64 : (rk.z === "P" ? 142 : rk.floorM > 0 ? 78 : 112);
          const barH = 12 + (avg / 100) * maxH;
          const p = project(rk.cx, rk.cy, baseZ + barH * 0.5, B);
          items.push({
            d: p.d,
            draw: () => drawBox3D(rk.x, rk.y, rk.x + rk.w, rk.y + rk.h, baseZ, baseZ + barH, rgb, dim ? 0.09 : (hi ? 1 : 0.92), B, {
              highlight: hi, hitEntity: rk,
            }),
          });
        } else {
          for (let i = 0; i < rk.levelsCount; i++) {
            const lm = rk.levelMetrics[i];
            if (!isLvlInc(lm.lvNum)) continue;
            const val = lm[O.metric];
            const rgb = sampleColor(O.metric, val);
            const z0 = baseZ + i * (tierH + tierGap);
            const z1 = z0 + tierH;
            const p = project(rk.cx, rk.cy, (z0 + z1) * 0.5, B);
            items.push({
              d: p.d,
              draw: () => drawBox3D(rk.x, rk.y, rk.x + rk.w, rk.y + rk.h, z0, z1, rgb, dim ? 0.09 : (hi ? 1 : 0.91), B, {
                highlight: hi, hitEntity: rk, levelIdx: i, lineWidth: 0.45,
              }),
            });
          }
        }
      }

      // Painter's Sort (Farthest first, closest last)
      items.sort((a, b) => b.d - a.d);
      for (let i = 0; i < items.length; i++) items[i].draw();

      // 7) Micro room labels when zoomed in
      if (O.showRooms && O.showRoomLabels && cam.zoom >= 0.72) {
        ctx.font = "700 9px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const rm of O.model.allRooms) {
          if (!isFloorVis(rm.floorM)) continue;
          if (rm.w < 22 && cam.zoom < 1.1) continue;
          const zTop = rm.floorM === 0 ? 38 : (z7 + 44);
          const p = project(rm.cx, rm.cy, zTop, B);
          if (p.x < -60 || p.x > W + 60 || p.y < -30 || p.y > H + 30) continue;
          const shortTxt = rm.label.length > 20 ? `${rm.label.slice(0, 18)}…` : rm.label;
          const tw = ctx.measureText(shortTxt).width + 8;
          ctx.fillStyle = theme.labelBg;
          ctx.beginPath();
          ctx.roundRect(p.x - tw / 2, p.y - 7, tw, 14, 4);
          ctx.fill();
          ctx.fillStyle = theme.labelText;
          ctx.fillText(shortTxt, p.x, p.y);
        }
      }

      // 8) Floating Zone & Mezzanine Badges
      const badges = [
        { z: "P", floorM: 0, x: 510, y: 650, zH: 158, text: "ZONA P · AMBIJENT (Vis. 4–9 / 4–8 · ~12.5m)" },
        { z: "V", floorM: 0, x: 1650, y: 420, zH: 52, text: "ZONA V · VOĆE (0m · Vis. 4–5)" },
        { z: "S", floorM: 0, x: 1650, y: 980, zH: 88, text: "ZONA S · SVJEŽE (0m · Vis. 4–7)" },
        { z: "Z", floorM: 0, x: 2245, y: 980, zH: 98, text: "ZONA Z · -20°C (0m · Vis. 4–8)" },
        { z: "H", floorM: 7, x: 1460, y: 370, zH: z7 + 84, text: "PLATFORMA 7m · ZONA H (H01–H17)" },
        { z: "N", floorM: 12, x: 1960, y: 970, zH: z12 + 88, text: "PLATFORMA 12m · ZONA N (NEPREHRANA)" },
        { z: "P", floorM: 7, x: 300, y: 55, zH: z7 + 52, text: "KANCELARIJE UPRAVE (7m · Ulaz)", roomWing: true },
        { z: "P", floorM: 7, x: 315, y: 1330, zH: z7 + 52, text: "TRPEZARIJA, KUHINJA & GARDEROBE (7m · Izlaz)", roomWing: true },
      ];
      ctx.font = "800 10px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const zb of badges) {
        if (zb.roomWing && !O.showRooms) continue;
        if (!isFloorVis(zb.floorM) || isDim(zb.z, zb.floorM)) continue;
        if (zb.roomWing && cam.zoom > 1.05) continue;
        const p = project(zb.x, zb.y, zb.zH, B);
        const accent = zb.roomWing ? (zb.y < 500 ? "#38bdf8" : "#fb923c") : O.model.zoneMeta[zb.z].accent;
        const tw = ctx.measureText(zb.text).width + 16;
        ctx.fillStyle = theme.labelBg;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(p.x - tw / 2, p.y - 10, tw, 20, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = theme.labelText;
        ctx.fillText(zb.text, p.x, p.y);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  // Pointer & Wheel Handlers
  const findHit = useCallback((mx, my) => {
    const list = hitListRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const h = list[i];
      if (mx >= h.minX && mx <= h.maxX && my >= h.minY && my <= h.maxY) return h;
    }
    return null;
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (e.target !== canvasRef.current) return;
    dragRef.current = {
      mode: e.button === 2 || e.shiftKey ? "pan" : "orbit",
      lastX: e.clientX,
      lastY: e.clientY,
      downX: e.clientX,
      downY: e.clientY,
    };
    setAutoRotate(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const d = dragRef.current;

    if (d.mode) {
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      if (d.mode === "orbit") {
        targetCamRef.current.yaw -= dx * 0.0075;
        targetCamRef.current.pitch = clamp(targetCamRef.current.pitch + dy * 0.0065, 0.14, 1.54);
      } else {
        const cy = Math.cos(camRef.current.yaw);
        const sy = Math.sin(camRef.current.yaw);
        const speed = 1.6 / camRef.current.zoom;
        targetCamRef.current.tx -= (dx * cy + dy * sy) * speed;
        targetCamRef.current.ty -= (-dx * sy + dy * cy) * speed;
      }
      setHoverInfo(null);
      return;
    }

    const hit = findHit(mx, my);
    if (hit) {
      hoveredIdRef.current = hit.entity.id;
      const ent = hit.entity;
      const mCfg = METRIC_CFG[metric];
      let title = "";
      let sub = "";
      let badge = "";
      if (ent.kind === "rack") {
        const lvIdx = hit.levelIdx >= 0 ? hit.levelIdx : 0;
        const lm = ent.levelMetrics[lvIdx];
        const flr = ent.floorM === 0 ? "0m" : `Plat. ${ent.floorM}m`;
        title = `Regal ${ent.aisle} · Visina ${lm.lvNum}${lm.lvNum === 4 ? " (Pod)" : ""}`;
        sub = `${flr} · Opseg 4–${ent.maxLvl} (${ent.levelsCount} niv.) · ${ent.capacityPal} PM`;
        const extra = metric === "temp" ? lm.tempC : metric === "heights" ? lm.lvNum : undefined;
        badge = mCfg.format(lm[metric], extra);
      } else if (ent.kind === "buffer") {
        title = `${ent.isXDock ? "X-Dock" : "Buffer"} ${ent.code}`;
        sub = `Prizemlje 0m · Zona ${ent.z} · ${ent.capacityPal} pal`;
        badge = mCfg.format(ent.metrics[metric], metric === "temp" ? ent.metrics.tempC : undefined);
      } else if (ent.kind === "ramp") {
        title = `Rampa ${ent.door}`;
        sub = `${ent.dirLabel} · Zona ${ent.z}`;
        badge = `Promet ${ent.metrics.picking}/100`;
      } else if (ent.kind === "lift" || ent.kind === "conveyor") {
        title = ent.label;
        sub = ent.kind === "lift" ? "Automatski vertikalni transport paleta (P16 ↔ H15/H16)" : `Valjkasti transporter · Etaža ${ent.floorM}m`;
        badge = ent.kind === "lift" ? "0m↔7m" : `${ent.floorM}m`;
      } else {
        title = ent.label;
        sub = ent.wing === "N7" ? "Sjeverna galerija 7m (Ulaz)" : ent.wing === "S7" ? "Južna galerija 7m (Izlaz)" : ent.isShaft ? "Toranj 0m ↔ 7m ↔ 12m" : `Prizemlje 0m · Zona ${ent.z}`;
        badge = ent.floorM === 7 ? "7m" : ent.isShaft ? "0–12m" : "0m";
      }
      setHoverInfo({ x: mx, y: my, title, sub, badge });
    } else {
      hoveredIdRef.current = null;
      setHoverInfo(null);
    }
  }, [findHit, metric]);

  const handlePointerUp = useCallback((e) => {
    const d = dragRef.current;
    const moved = Math.hypot(e.clientX - d.downX, e.clientY - d.downY);
    d.mode = null;
    if (moved < 6 && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const hit = findHit(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) {
        setSelectedEntity(hit.entity);
        setIsInspectorOpen(true);
      }
    }
  }, [findHit]);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    targetCamRef.current.zoom = clamp(targetCamRef.current.zoom * factor, 0.22, 2.2);
  }, []);

  const currentMetricCfg = METRIC_CFG[metric];
  const panelCls = isDark
    ? "bg-slate-900/90 border-slate-800/90 text-slate-100"
    : "bg-white/92 border-slate-200 text-slate-900 shadow-sm";
  const chipInactive = isDark
    ? "bg-slate-950/70 border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/60"
    : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-950 hover:border-sky-500/60";
  const chipActive = "bg-cyan-500 border-cyan-500 text-slate-950 font-bold shadow-sm";

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
      {/* Sub-toolbar: Metrics + Camera Presets */}
      <div className={`flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b backdrop-blur-md shrink-0 ${panelCls}`}>
        {/* 5 Analytical Heatmap Modes */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {Object.entries(METRIC_CFG).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMetric(key)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] transition-all cursor-pointer shrink-0 ${
                  metric === key ? chipActive : chipInactive
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Camera Presets + Inspector Toggle */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: "iso", label: "Izometrija" },
            { id: "top", label: "Ptica 2D" },
            { id: "bridges", label: "Mostovi 7m" },
            { id: "offices", label: "Kanc. 7m", icon: Building2 },
            { id: "kitchen", label: "Kuhinja 7m", icon: Utensils },
            { id: "plat7", label: "Plat. 7m (H)" },
            { id: "plat12", label: "Plat. 12m (N)" },
            { id: "side", label: "Presjek" },
          ].map((cam) => {
            const Icon = cam.icon;
            return (
              <button
                key={cam.id}
                type="button"
                onClick={() => applyCamPreset(cam.id)}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeCamPreset === cam.id ? chipActive : chipInactive
                }`}
              >
                {Icon && <Icon className="w-3 h-3" />}
                <span>{cam.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
              autoRotate ? chipActive : chipInactive
            }`}
            title="Lagana 360° rotacija"
          >
            <RotateCw className={`w-3 h-3 ${autoRotate ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => setIsInspectorOpen((v) => !v)}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
              isInspectorOpen ? chipActive : chipInactive
            }`}
            title="Prikaži ili sakrij desni inspektor"
          >
            {isInspectorOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRight className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">Inspektor</span>
          </button>
        </div>
      </div>

      {/* Main 3D Viewport + Collapsible Right Inspector */}
      <div className="relative flex-1 min-h-0 flex overflow-hidden">
        <div
          ref={viewportRef}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onWheel={handleWheel}
          className="relative flex-1 min-w-0 overflow-hidden cursor-grab active:cursor-grabbing select-none"
        >
          <canvas ref={canvasRef} className="block w-full h-full" />

          {/* Top-Left Floating Slicers: Floor (0m/7m/12m) + Zone + Real Rack Height (4..9) */}
          <div className={`absolute top-2.5 left-2.5 z-10 rounded-xl p-1.5 px-2 border backdrop-blur-md shadow-lg flex flex-wrap items-center gap-2 max-w-[calc(100%-20px)] ${panelCls}`}>
            <div className="flex items-center gap-1 pr-2 border-r border-slate-700/40">
              <span className="text-[10px] font-mono font-bold uppercase opacity-60">Etaža:</span>
              {[
                { id: "ALL", label: "Sve" },
                { id: "0", label: "0m" },
                { id: "7", label: "7m (H+Uprava)" },
                { id: "12", label: "12m (N)" },
              ].map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => setFloorFilter(fl.id)}
                  className={`px-1.5 py-0.5 rounded-md border text-[10.5px] cursor-pointer transition-all ${
                    floorFilter === fl.id ? chipActive : chipInactive
                  }`}
                >
                  {fl.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 pr-2 border-r border-slate-700/40">
              <span className="text-[10px] font-mono font-bold uppercase opacity-60">Zona:</span>
              {["ALL", "P", "V", "S", "Z", "H", "N"].map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoneFilter(z)}
                  className={`px-1.5 py-0.5 rounded-md border text-[10.5px] font-mono cursor-pointer transition-all ${
                    zoneFilter === z ? chipActive : chipInactive
                  }`}
                >
                  {z === "ALL" ? "Sve" : z}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-[10px] font-mono font-bold uppercase opacity-60">Visina:</span>
              {[
                { id: "ALL", label: "4–9" },
                { id: "KOM", label: "Pod/KOM (4–5)" },
                { id: "SK", label: "SK (6–9)" },
                { id: "4", label: "4" },
                { id: "5", label: "5" },
                { id: "6", label: "6" },
                { id: "7", label: "7" },
                { id: "8", label: "8" },
                { id: "9", label: "9" },
              ].map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevelFilter(lv.id)}
                  className={`px-1.5 py-0.5 rounded-md border text-[10.5px] font-mono cursor-pointer transition-all ${
                    levelFilter === lv.id ? chipActive : chipInactive
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bottom-Left Floating Legend & Architectural Controls */}
          <div className={`absolute bottom-2.5 left-2.5 z-10 rounded-xl p-2.5 border backdrop-blur-md shadow-lg flex flex-col gap-2 w-[355px] max-w-[calc(100%-64px)] ${panelCls}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold">{currentMetricCfg.title}</span>
              <span className="text-[10px] font-mono opacity-65">{currentMetricCfg.unit}</span>
            </div>
            <div className="h-2.5 w-full rounded-full" style={{ background: currentMetricCfg.gradient }} />
            <div className="flex justify-between text-[10px] font-mono opacity-70">
              <span>{currentMetricCfg.minLabel}</span>
              <span>{currentMetricCfg.midLabel}</span>
              <span>{currentMetricCfg.maxLabel}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1.5 border-t border-slate-700/30 text-[10.5px]">
              <label className="flex flex-col gap-0.5">
                <span className="flex justify-between opacity-75">
                  <span>Podigni platforme</span>
                  <span className="font-mono font-bold">{floorLift}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={floorLift}
                  onChange={(e) => setFloorLift(Number(e.target.value))}
                  className="w-full h-1.5 accent-cyan-500 cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="flex justify-between opacity-75">
                  <span>Razmak visina (4–9)</span>
                  <span className="font-mono font-bold">{explode}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={explode}
                  onChange={(e) => setExplode(Number(e.target.value))}
                  className="w-full h-1.5 accent-cyan-500 cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10.5px]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showRooms} onChange={(e) => setShowRooms(e.target.checked)} className="rounded accent-cyan-500" />
                <span>Kancelarije & Kuhinja</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showWalls} onChange={(e) => setShowWalls(e.target.checked)} className="rounded accent-cyan-500" />
                <span>Zidovi hale (staklo)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={xrayDeck} onChange={(e) => setXrayDeck(e.target.checked)} className="rounded accent-cyan-500" />
                <span>Providne ploče 7m/12m</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showBuffers} onChange={(e) => setShowBuffers(e.target.checked)} className="rounded accent-cyan-500" />
                <span>Rampe & X-Dock</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={showRoomLabels} onChange={(e) => setShowRoomLabels(e.target.checked)} className="rounded accent-cyan-500" />
                <span>Natpisi prostorija</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={heightByHeat} onChange={(e) => setHeightByHeat(e.target.checked)} className="rounded accent-cyan-500" />
                <span>Visina = Intenzitet</span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-700/30 text-[9.5px] font-mono opacity-70">
              <span>Lijevi: Orbit · Desni/Shift: Pomak · Scroll: Zoom</span>
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <Cloud className="w-3 h-3" />
                {layoutSource === "firestore" ? "Firestore Live" : "CAD 1:1"}
              </span>
            </div>
          </div>

          {/* Bottom-Right Zoom Controls */}
          <div className={`absolute bottom-2.5 right-2.5 z-10 rounded-xl p-1 border backdrop-blur-md shadow-lg flex flex-col gap-1 ${panelCls}`}>
            <button
              type="button"
              onClick={() => { targetCamRef.current.zoom = clamp(targetCamRef.current.zoom * 1.22, 0.22, 2.2); }}
              className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${chipInactive}`}
              title="Približi"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => { targetCamRef.current.zoom = clamp(targetCamRef.current.zoom * 0.82, 0.22, 2.2); }}
              className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${chipInactive}`}
              title="Udalji"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => applyCamPreset("iso")}
              className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer ${chipInactive}`}
              title="Reset kamere"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Hover HUD Tooltip */}
          {hoverInfo && (
            <div
              className={`pointer-events-none absolute z-30 rounded-lg px-2.5 py-1.5 border shadow-xl text-xs max-w-[260px] ${panelCls}`}
              style={{
                left: Math.min(Math.max(8, hoverInfo.x + 14), 680),
                top: Math.max(8, hoverInfo.y + 14),
              }}
            >
              <div className="flex items-center justify-between gap-2.5">
                <span className="font-bold">{hoverInfo.title}</span>
                <span className="font-mono font-bold px-1.5 py-0.5 rounded text-[10px] bg-cyan-500 text-slate-950 shrink-0">
                  {hoverInfo.badge}
                </span>
              </div>
              <div className="text-[10px] mt-0.5 opacity-70">{hoverInfo.sub}</div>
            </div>
          )}
        </div>

        {/* Collapsible Right Inspector Panel */}
        {isInspectorOpen && (
          <aside className={`w-[310px] shrink-0 border-l flex flex-col overflow-y-auto no-scrollbar z-10 ${panelCls}`}>
            <div className="p-3 border-b border-slate-700/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider opacity-70">
                  {selectedWarehouseId === "sarajevo" ? "LDC Sarajevo" : "LDC Tuzla"} · 3 Etaže
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 font-bold">
                  35.729 PM
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className={`rounded-lg p-1.5 ${isDark ? "bg-slate-950/70" : "bg-slate-100"}`}>
                  <div className="text-[9.5px] opacity-65">Regala</div>
                  <div className="text-xs font-black font-mono">{model.racks.length}</div>
                  <div className="text-[9px] font-mono text-amber-400">Vis. 4–9</div>
                </div>
                <div className={`rounded-lg p-1.5 ${isDark ? "bg-slate-950/70" : "bg-slate-100"}`}>
                  <div className="text-[9.5px] opacity-65">Prostorija</div>
                  <div className="text-xs font-black font-mono">{model.allRooms.length}</div>
                  <div className="text-[9px] font-mono text-sky-400">0m + 7m</div>
                </div>
                <div className={`rounded-lg p-1.5 ${isDark ? "bg-slate-950/70" : "bg-slate-100"}`}>
                  <div className="text-[9.5px] opacity-65">Rampi</div>
                  <div className="text-xs font-black font-mono">{model.ramps.length}</div>
                  <div className="text-[9px] font-mono text-emerald-400">101–236</div>
                </div>
              </div>
            </div>

            {/* Zone Breakdown */}
            <div className="p-3 border-b border-slate-700/30 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-65">
                Zone & visine rafa (klik za fokus)
              </div>
              {["P", "V", "S", "Z", "H", "N"].map((code) => {
                const z = model.zoneMeta[code];
                const pct = clamp(Math.round((z.kapacitet / 17639) * 100), 8, 100);
                const active = zoneFilter === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleSelectZoneCard(code)}
                    className={`w-full text-left rounded-lg p-1.5 px-2 transition-all cursor-pointer border ${
                      isDark ? "bg-slate-950/60" : "bg-slate-50"
                    }`}
                    style={{ borderColor: active ? z.accent : "transparent" }}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: z.accent }} />
                        <span>{z.short}</span>
                        <span className="text-[9px] font-mono px-1 rounded bg-slate-500/20">
                          {z.floorM === 0 ? "0m" : `${z.floorM}m`}
                        </span>
                      </span>
                      <span className="font-mono text-[10.5px]">Vis. {z.lvlText}</span>
                    </div>
                    <div className="h-1 w-full rounded-full mt-1 overflow-hidden bg-slate-500/20">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: z.accent }} />
                    </div>
                    <div className="flex justify-between text-[10px] mt-0.5 font-mono opacity-65">
                      <span>{z.kapacitet.toLocaleString("bs-BA")} PM · {z.stavki.toLocaleString("bs-BA")} st.</span>
                      <span>{z.tempLabel}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected 3D Entity Inspector */}
            <div className="p-3 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-65">Inspektor 3D Elementa</span>
                {selectedEntity && (
                  <button
                    type="button"
                    onClick={() => setSelectedEntity(null)}
                    className="text-[10px] font-semibold text-cyan-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> Poništi
                  </button>
                )}
              </div>

              {!selectedEntity ? (
                <div className="rounded-xl p-3.5 text-center border border-dashed border-slate-600/40 opacity-75">
                  <Box className="w-6 h-6 mx-auto mb-1.5 text-cyan-400" />
                  <div className="text-xs font-semibold">Kliknite na regal, kancelariju, kuhinju ili rampu</div>
                  <p className="text-[11px] mt-1 leading-relaxed opacity-80">
                    Prikazuje se tačna etaža (0m / 7m / 12m), vertikalni profil visina (4 = pod do 9 = vrh) i WMS lokacijski ključ.
                  </p>
                </div>
              ) : selectedEntity.kind === "rack" ? (
                <div className="space-y-2.5">
                  <div
                    className={`rounded-xl p-2.5 border ${isDark ? "bg-slate-950/70" : "bg-slate-50"}`}
                    style={{ borderColor: (model.zoneMeta[selectedEntity.z] || model.zoneMeta.P).accent }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black">Hodnik {selectedEntity.aisle}</span>
                      <span
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded text-white"
                        style={{ background: (model.zoneMeta[selectedEntity.z] || model.zoneMeta.P).accent }}
                      >
                        Vis. 4–{selectedEntity.maxLvl}
                      </span>
                    </div>
                    <div className="text-[10px] font-semibold text-cyan-400 mt-0.5">
                      {selectedEntity.floorM === 0
                        ? "Prizemlje (0m)"
                        : selectedEntity.floorM === 7
                          ? "Platforma 7m (iznad X-Docka / V)"
                          : "Platforma 12m (iznad S / Z)"}
                    </div>
                    <div className="text-[11px] font-mono mt-1 opacity-75">
                      WMS: <strong className="opacity-100">{selectedEntity.wmsSampleCode}</strong> · {selectedEntity.bays} st. × {selectedEntity.levelsCount} vis.
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase opacity-65 mb-1">
                      Vertikalni profil (vrh {selectedEntity.maxLvl} → pod 4)
                    </div>
                    {[...selectedEntity.levelMetrics].reverse().map((lm) => {
                      const val = lm[metric];
                      const rgb = sampleColor(metric, val);
                      const extra = metric === "temp" ? lm.tempC : metric === "heights" ? lm.lvNum : undefined;
                      return (
                        <div key={lm.lvNum} className="flex items-center gap-1.5 text-[11px]">
                          <span className="w-16 font-mono font-bold shrink-0">
                            Niv.{lm.lvNum}{" "}
                            <span className="text-[9px] font-normal opacity-60">
                              {lm.lvNum === 4 ? "Pod" : lm.lvNum === 5 ? "KOM" : "SK"}
                            </span>
                          </span>
                          <div className="flex-1 h-2.5 rounded-full overflow-hidden bg-slate-500/20">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${clamp(metric === "heights" ? 20 + (lm.lvNum - 4) * 16 : val, 8, 100)}%`,
                                background: rgbStr(rgb),
                              }}
                            />
                          </div>
                          <span className="w-12 text-right font-mono font-bold shrink-0">
                            {currentMetricCfg.format(val, extra)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : selectedEntity.kind === "room" ? (
                <div className={`rounded-xl p-3 border space-y-1.5 ${isDark ? "bg-slate-950/70 border-sky-500/40" : "bg-slate-50 border-sky-400/50"}`}>
                  <div className="text-xs font-black">{selectedEntity.label}</div>
                  <div className="text-[11px] opacity-75">
                    {selectedEntity.wing === "N7"
                      ? "Platforma 7m — Sjeverna kancelarijska galerija iznad ulaznih rampi (101–104)"
                      : selectedEntity.wing === "S7"
                        ? "Platforma 7m — Južna galerija iznad izlaznih rampi (201–208)"
                        : selectedEntity.isShaft
                          ? "Vertikalni toranj koji povezuje 0m ↔ 7m ↔ 12m"
                          : `Prizemlje 0m · Zona ${selectedEntity.z}`}
                  </div>
                  <div className="text-[10px] font-mono opacity-65 pt-1">
                    Etaža: {selectedEntity.isShaft ? "0m–12m" : `${selectedEntity.floorM}m`} · CAD: {selectedEntity.w} × {selectedEntity.h}
                  </div>
                </div>
              ) : selectedEntity.kind === "lift" || selectedEntity.kind === "conveyor" ? (
                <div className={`rounded-xl p-3 border space-y-1.5 ${isDark ? "bg-slate-950/70 border-rose-500/40" : "bg-slate-50 border-rose-400/50"}`}>
                  <div className="text-xs font-black">{selectedEntity.label}</div>
                  <div className="text-[11px] opacity-75">
                    {selectedEntity.kind === "lift"
                      ? "Vertikalni paletni lift koji prebacuje palete direktno između prizemlja (P15/P16 i 4 podna transportera) i 7m platforme (H15/H16)."
                      : `Valjkasti paletni transporter na etaži ${selectedEntity.floorM}m.`}
                  </div>
                </div>
              ) : (
                <div className={`rounded-xl p-3 border ${isDark ? "bg-slate-950/70 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
                  <div className="text-xs font-black">
                    {selectedEntity.kind === "ramp" ? `Rampa ${selectedEntity.door}` : `${selectedEntity.isXDock ? "X-Dock" : "Buffer"} ${selectedEntity.code}`}
                  </div>
                  <div className="text-[11px] opacity-75 mt-1">
                    {selectedEntity.kind === "ramp" ? selectedEntity.dirLabel : `Kapacitet: ${selectedEntity.capacityPal} paleta`} · Zona {selectedEntity.z}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default Ldc3DHeatmap;
