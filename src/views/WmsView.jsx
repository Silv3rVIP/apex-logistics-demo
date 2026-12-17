import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  Flame,
  Package,
  Ruler,
  Clock,
  Snowflake,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Truck,
  Thermometer,
  Layers,
  Crosshair,
} from 'lucide-react';

const METRICS = {
  picking: {
    label: 'Picking Intensity',
    unit: '0–100 index',
    minLbl: 'Low (High Lv 8–9)',
    maxLbl: 'Hotspot (Floor Lv 4–5)',
    gradient: 'linear-gradient(90deg, #1e3a8a, #0284c7, #10b981, #facc15, #f97316, #ef4444)',
    stops: [
      [0, [30, 58, 138]],
      [0.25, [2, 132, 199]],
      [0.48, [16, 185, 129]],
      [0.68, [250, 204, 21]],
      [0.84, [249, 115, 22]],
      [1, [239, 68, 68]],
    ],
    icon: Flame,
    format: (r) => `${r.picking}/100`,
  },
  occupancy: {
    label: 'Occupancy %',
    unit: '0%–100%',
    minLbl: 'Free (<50%)',
    maxLbl: 'Bottleneck (>92%)',
    gradient: 'linear-gradient(90deg, #0ea5e9, #10b981, #84cc16, #f59e0b, #dc2626)',
    stops: [
      [0, [14, 165, 233]],
      [0.45, [16, 185, 129]],
      [0.72, [132, 204, 22]],
      [0.86, [245, 158, 11]],
      [1, [220, 38, 38]],
    ],
    icon: Package,
    format: (r) => `${r.occupancy}%`,
  },
  heights: {
    label: 'Rack Height',
    unit: 'Level 4–9',
    minLbl: 'Lv 4 (Floor)',
    maxLbl: 'Lv 9 (High-Bay)',
    gradient: 'linear-gradient(90deg, #10b981, #06b6d4, #3b82f6, #6366f1, #a855f7, #f43f5e)',
    stops: [
      [0, [16, 185, 129]],
      [0.2, [6, 182, 212]],
      [0.4, [59, 130, 246]],
      [0.6, [99, 102, 241]],
      [0.8, [168, 85, 247]],
      [1, [244, 63, 94]],
    ],
    icon: Ruler,
    format: (r) => `Level ${r.level}`,
  },
  deadstock: {
    label: 'Dead Stock',
    unit: '90+ Day Risk',
    minLbl: 'Fast Mover',
    maxLbl: '90d+ Aging Risk',
    gradient: 'linear-gradient(90deg, #1e293b, #3b82f6, #8b5cf6, #ec4899, #f43f5e)',
    stops: [
      [0, [51, 65, 85]],
      [0.3, [59, 130, 246]],
      [0.58, [139, 92, 246]],
      [0.82, [236, 72, 153]],
      [1, [244, 63, 94]],
    ],
    icon: Clock,
    format: (r) => `${r.deadstock} risk`,
  },
  temp: {
    label: 'Cold-Chain Temp',
    unit: '-20°C to +21°C',
    minLbl: '-20°C Frozen',
    maxLbl: '+20°C Ambient',
    gradient: 'linear-gradient(90deg, #312e81, #2563eb, #06b6d4, #10b981, #f59e0b, #ea580c)',
    stops: [
      [0, [49, 46, 129]],
      [0.25, [37, 99, 235]],
      [0.5, [6, 182, 212]],
      [0.64, [16, 185, 129]],
      [0.85, [245, 158, 11]],
      [1, [234, 88, 12]],
    ],
    icon: Snowflake,
    format: (r) => `${r.tempC > 0 ? '+' : ''}${r.tempC}°C`,
  },
};

const CAM_PRESETS = {
  iso: { label: 'Isometric', yaw: -0.58, pitch: 0.62, zoom: 1.02 },
  top: { label: 'Top-Down', yaw: 0.0, pitch: 1.48, zoom: 0.96 },
  cold: { label: 'Cold Vault', yaw: -0.92, pitch: 0.56, zoom: 1.24 },
  docks: { label: 'Front Docks', yaw: -0.22, pitch: 0.44, zoom: 1.12 },
};

const LIVE_RAMPS = [
  { dock: 'D01', truck: 'TRK-108', regime: 'Ambient', loadPct: 92, status: 'Loading' },
  { dock: 'D03', truck: 'TRK-133', regime: 'Ambient', loadPct: 68, status: 'Loading' },
  { dock: 'D05', truck: 'TRK-104', regime: '+4°C Fresh', loadPct: 84, status: 'Sealing' },
  { dock: 'D07', truck: 'TRK-140', regime: '+4°C Fresh', loadPct: 45, status: 'Dock Delay' },
  { dock: 'D08', truck: 'TRK-101', regime: '-18°C Frozen', loadPct: 100, status: 'Ready' },
  { dock: 'D11', truck: 'TRK-119', regime: 'Cross-Dock', loadPct: 76, status: 'LIFO Staging' },
];

function sampleRgb(metricKey, val0to100) {
  const t = Math.max(0, Math.min(1, val0to100 / 100));
  const stops = METRICS[metricKey].stops;
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const f = (t - t0) / (t1 - t0 || 1);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return stops[stops.length - 1][1];
}

function shade(rgb, mult) {
  return `rgb(${Math.min(255, Math.round(rgb[0] * mult))},${Math.min(255, Math.round(rgb[1] * mult))},${Math.min(
    255,
    Math.round(rgb[2] * mult)
  )})`;
}

// Deterministic synthetic 3D warehouse racks
function buildSyntheticWarehouse() {
  let seed = 918273;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const racks = [];

  // Zone A: Ambient High-Bay (4 aisles x 8 racks = 32)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      const level = 6 + Math.floor(rand() * 4); // 6..9
      const occ = 62 + Math.floor(rand() * 36);
      const picking = 35 + Math.floor(rand() * 64);
      const deadstock = Math.floor(rand() * 75);
      racks.push({
        id: `A-${row + 1}${String(col + 1).padStart(2, '0')}`,
        zone: 'Zone A • Ambient High-Bay',
        x: -235 + col * 36,
        y: -135 + row * 46,
        w: 28,
        d: 26,
        h: level * 9.5,
        level,
        occupancy: occ,
        picking,
        deadstock,
        tempC: Number((18.0 + rand() * 2.2).toFixed(1)),
        pallets: Math.round((occ / 100) * 48),
        capacity: 48,
        skus: 12 + Math.floor(rand() * 24),
      });
    }
  }

  // Zone B: +4°C Ultra-Fresh (4 aisles x 3 racks = 12)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const level = 5 + Math.floor(rand() * 3); // 5..7
      const occ = 78 + Math.floor(rand() * 21);
      const picking = 68 + Math.floor(rand() * 31);
      const deadstock = Math.floor(rand() * 25);
      racks.push({
        id: `B-${row + 1}${String(col + 1).padStart(2, '0')}`,
        zone: 'Zone B • +4°C Ultra-Fresh',
        x: 78 + col * 38,
        y: -135 + row * 46,
        w: 30,
        d: 26,
        h: level * 9.5,
        level,
        occupancy: occ,
        picking,
        deadstock,
        tempC: Number((2.4 + rand() * 1.9).toFixed(1)),
        pallets: Math.round((occ / 100) * 36),
        capacity: 36,
        skus: 8 + Math.floor(rand() * 16),
      });
    }
  }

  // Zone C: -18°C Deep Freeze Vault (4 aisles x 2 racks = 8)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 2; col++) {
      const level = 5 + Math.floor(rand() * 3);
      const occ = 65 + Math.floor(rand() * 28);
      const picking = 42 + Math.floor(rand() * 44);
      const deadstock = 15 + Math.floor(rand() * 55);
      racks.push({
        id: `C-${row + 1}${String(col + 1).padStart(2, '0')}`,
        zone: 'Zone C • -18°C Freeze Vault',
        x: 212 + col * 38,
        y: -135 + row * 46,
        w: 30,
        d: 26,
        h: level * 9.5,
        level,
        occupancy: occ,
        picking,
        deadstock,
        tempC: Number((-19.6 + rand() * 1.8).toFixed(1)),
        pallets: Math.round((occ / 100) * 32),
        capacity: 32,
        skus: 6 + Math.floor(rand() * 14),
      });
    }
  }

  // Zone D: Cross-Dock & LIFO Staging Lanes (10 bays along front dock)
  for (let col = 0; col < 10; col++) {
    const occ = 48 + Math.floor(rand() * 44);
    const picking = 72 + Math.floor(rand() * 27);
    racks.push({
      id: `D-LANE-${String(col + 1).padStart(2, '0')}`,
      zone: 'Zone D • Cross-Dock & LIFO',
      x: -225 + col * 50,
      y: 92,
      w: 38,
      d: 34,
      h: 22,
      level: 4,
      occupancy: occ,
      picking,
      deadstock: Math.floor(rand() * 12),
      tempC: Number((12.5 + rand() * 4.5).toFixed(1)),
      pallets: Math.round((occ / 100) * 28),
      capacity: 28,
      skus: 20 + Math.floor(rand() * 30),
    });
  }

  return racks;
}

function getMetricValue0to100(rack, metric) {
  if (metric === 'picking') return rack.picking;
  if (metric === 'occupancy') return rack.occupancy;
  if (metric === 'heights') return ((rack.level - 4) / 5) * 100;
  if (metric === 'deadstock') return rack.deadstock;
  if (metric === 'temp') return ((rack.tempC + 22) / 45) * 100;
  return 50;
}

export function WmsView() {
  const canvasRef = useRef(null);
  const projectedRef = useRef([]);
  const dragRef = useRef(null);

  const racks = useMemo(() => buildSyntheticWarehouse(), []);
  const [metric, setMetric] = useState('picking');
  const [cam, setCam] = useState(CAM_PRESETS.iso);
  const [selectedId, setSelectedId] = useState('B-202');
  const [animPhase, setAnimPhase] = useState(0);

  const selectedRack = useMemo(
    () => racks.find((r) => r.id === selectedId) || racks[0],
    [racks, selectedId]
  );

  // Subtle AGV / Forklift motion animation
  useEffect(() => {
    const timer = setInterval(() => {
      setAnimPhase((p) => (p + 0.025) % 1);
    }, 80);
    return () => clearInterval(timer);
  }, []);

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(320, Math.round(rect.width));
    const H = Math.max(300, Math.round(rect.height));

    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep obsidian engineering floor backdrop
    const bgGrad = ctx.createRadialGradient(W * 0.55, H * 0.4, 30, W * 0.5, H * 0.5, W * 0.72);
    bgGrad.addColorStop(0, '#121a2d');
    bgGrad.addColorStop(1, '#070a12');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const cosY = Math.cos(cam.yaw);
    const sinY = Math.sin(cam.yaw);
    const cosP = Math.cos(cam.pitch);
    const sinP = Math.sin(cam.pitch);
    const scale = (Math.min(W, H * 1.45) / 640) * cam.zoom;
    const cx = W * 0.5;
    const cy = H * 0.54;

    const project = (x, y, z) => {
      const rx = x * cosY - y * sinY;
      const ry = x * sinY + y * cosY;
      const sy = ry * sinP - z * cosP;
      const depth = ry * cosP + z * sinP;
      return { sx: cx + rx * scale, sy: cy + sy * scale, depth };
    };

    const drawPoly = (pts, fill, stroke, lineWidth = 1) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    };

    // Warehouse Floor Slab
    const floorPts = [
      project(-280, -170, 0),
      project(295, -170, 0),
      project(295, 165, 0),
      project(-280, 165, 0),
    ];
    drawPoly(floorPts, 'rgba(15, 23, 42, 0.88)', 'rgba(56, 189, 248, 0.25)', 1.5);

    // Subtle zone floor highlights
    drawPoly(
      [project(64, -162, 0.5), project(196, -162, 0.5), project(196, 60, 0.5), project(64, 60, 0.5)],
      'rgba(245, 158, 11, 0.07)',
      'rgba(245, 158, 11, 0.28)',
      1
    );
    drawPoly(
      [project(202, -162, 0.5), project(288, -162, 0.5), project(288, 60, 0.5), project(202, 60, 0.5)],
      'rgba(34, 211, 238, 0.08)',
      'rgba(34, 211, 238, 0.35)',
      1
    );
    drawPoly(
      [project(-270, 74, 0.5), project(286, 74, 0.5), project(286, 152, 0.5), project(-270, 152, 0.5)],
      'rgba(16, 185, 129, 0.06)',
      'rgba(16, 185, 129, 0.25)',
      1
    );

    // Loading dock bays along y = 158
    for (let i = 0; i < 12; i++) {
      const dx = -250 + i * 44;
      const dp = [
        project(dx, 152, 0.5),
        project(dx + 32, 152, 0.5),
        project(dx + 32, 165, 0.5),
        project(dx, 165, 0.5),
      ];
      drawPoly(dp, 'rgba(30, 41, 59, 0.9)', 'rgba(56, 189, 248, 0.45)', 1);
    }

    // Animated AGV / Forklift dots in main cross-aisle (y = 66)
    const agvPositions = [
      { x: -240 + ((animPhase * 490) % 490), y: 66, color: '#38bdf8' },
      { x: 250 - (((animPhase + 0.45) * 490) % 490), y: 66, color: '#34d399' },
      { x: 56, y: -145 + (((animPhase + 0.2) * 200) % 200), color: '#fbbf24' },
    ];
    agvPositions.forEach((a) => {
      const p = project(a.x, a.y, 4);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, 8.5, 0, Math.PI * 2);
      ctx.strokeStyle = a.color;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // Painter's algorithm sort racks back-to-front
    const sorted = racks
      .map((r) => {
        const center = project(r.x + r.w / 2, r.y + r.d / 2, r.h / 2);
        return { rack: r, depth: center.depth };
      })
      .sort((a, b) => a.depth - b.depth);

    const hitList = [];

    for (const { rack: r } of sorted) {
      const val = getMetricValue0to100(r, metric);
      const rgb = sampleRgb(metric, val);
      const isSel = r.id === selectedId;

      const x0 = r.x;
      const x1 = r.x + r.w;
      const y0 = r.y;
      const y1 = r.y + r.d;
      const z0 = 0;
      const z1 = r.h;

      const b00 = project(x0, y0, z0);
      const b10 = project(x1, y0, z0);
      const b11 = project(x1, y1, z0);
      const b01 = project(x0, y1, z0);

      const t00 = project(x0, y0, z1);
      const t10 = project(x1, y0, z1);
      const t11 = project(x1, y1, z1);
      const t01 = project(x0, y1, z1);

      const strokeCol = isSel ? '#ffffff' : 'rgba(9, 11, 16, 0.55)';
      const lw = isSel ? 2.2 : 0.85;

      // Visible vertical faces based on yaw
      if (cosY >= 0) {
        drawPoly([b01, b11, t11, t01], shade(rgb, 0.78), strokeCol, lw);
      } else {
        drawPoly([b00, b10, t10, t00], shade(rgb, 0.78), strokeCol, lw);
      }
      if (sinY <= 0) {
        drawPoly([b10, b11, t11, t10], shade(rgb, 0.62), strokeCol, lw);
      } else {
        drawPoly([b00, b01, t01, t00], shade(rgb, 0.62), strokeCol, lw);
      }

      // Top face (brightest)
      const topPts = [t00, t10, t11, t01];
      drawPoly(topPts, shade(rgb, isSel ? 1.25 : 1.06), isSel ? '#38bdf8' : 'rgba(255,255,255,0.16)', isSel ? 2.2 : 0.7);

      const minX = Math.min(b00.sx, b10.sx, b11.sx, b01.sx, t00.sx, t10.sx, t11.sx, t01.sx);
      const maxX = Math.max(b00.sx, b10.sx, b11.sx, b01.sx, t00.sx, t10.sx, t11.sx, t01.sx);
      const minY = Math.min(b00.sy, b10.sy, b11.sy, b01.sy, t00.sy, t10.sy, t11.sy, t01.sy);
      const maxY = Math.max(b00.sy, b10.sy, b11.sy, b01.sy, t00.sy, t10.sy, t11.sy, t01.sy);
      hitList.push({ id: r.id, minX, maxX, minY, maxY });
    }

    projectedRef.current = hitList;

    // Floating Zone Labels
    const labels = [
      { text: 'ZONE A • AMBIENT (32 RACKS)', pt: project(-120, -158, 12), col: '#38bdf8' },
      { text: 'ZONE B • +4°C', pt: project(130, -158, 12), col: '#fbbf24' },
      { text: 'ZONE C • -18°C', pt: project(245, -158, 12), col: '#22d3ee' },
      { text: 'DOCKS D01 – D12 • LIFO STAGING', pt: project(10, 178, 4), col: '#34d399' },
    ];
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    labels.forEach((l) => {
      ctx.fillStyle = l.col;
      ctx.fillText(l.text, l.pt.sx, l.pt.sy);
    });
  }, [cam, metric, racks, selectedId, animPhase]);

  useEffect(() => {
    drawScene();
  }, [drawScene]);

  useEffect(() => {
    const onResize = () => drawScene();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawScene]);

  const handlePointerDown = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
    setCam((prev) => ({
      ...prev,
      yaw: dragRef.current.yaw + dx * 0.006,
      pitch: Math.max(0.25, Math.min(1.52, dragRef.current.pitch + dy * 0.005)),
    }));
  };

  const handlePointerUp = (e) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d && !d.moved && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      // Search front-to-back
      const list = projectedRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        if (px >= b.minX && px <= b.maxX && py >= b.minY && py <= b.maxY) {
          setSelectedId(b.id);
          break;
        }
      }
    }
  };

  const mCfg = METRICS[metric];

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Heatmap Metric Switcher Bar (matching Ldc3DHeatmap.jsx) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.entries(METRICS).map(([key, cfg]) => {
            const MIcon = cfg.icon;
            const active = metric === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMetric(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  active
                    ? 'bg-sky-600 text-white border-sky-500 shadow-sm'
                    : 'bg-slate-50 dark:bg-[#171b26] text-slate-600 dark:text-slate-300 border-[var(--border-subtle)] hover:border-sky-500/40'
                }`}
              >
                <MIcon className="w-3.5 h-3.5" />
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Camera Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {Object.entries(CAM_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCam(preset)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-500/40 hover:text-sky-500 transition-colors"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCam((c) => ({ ...c, zoom: Math.min(1.8, c.zoom + 0.14) }))}
            aria-label="Zoom in"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-slate-600 dark:text-slate-300 hover:text-sky-500"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCam((c) => ({ ...c, zoom: Math.max(0.65, c.zoom - 0.14) }))}
            aria-label="Zoom out"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-slate-600 dark:text-slate-300 hover:text-sky-500"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCam(CAM_PRESETS.iso)}
            aria-label="Reset camera"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-slate-600 dark:text-slate-300 hover:text-sky-500"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 3D Canvas + Right Rack Telemetry */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 shadow-sm flex flex-col gap-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#070a12]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-[430px] block cursor-grab active:cursor-grabbing touch-none"
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0c0f16]/85 backdrop-blur-md border border-slate-700/70 text-[11px] text-slate-300 flex items-center gap-1.5 pointer-events-none">
              <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
              Drag to orbit 3D camera • Click any of 62 racks to inspect
            </div>
          </div>

          {/* Gradient Legend Bar */}
          <div className="px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-sky-500" /> {mCfg.label} ({mCfg.unit})
            </span>
            <div className="flex items-center gap-2.5 flex-1 max-w-md">
              <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{mCfg.minLbl}</span>
              <div className="h-2.5 flex-1 rounded-full border border-slate-700/40" style={{ background: mCfg.gradient }} />
              <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{mCfg.maxLbl}</span>
            </div>
          </div>
        </div>

        {/* Right Telemetry Inspector + Live Ramps Monitor */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mono text-xs font-extrabold text-sky-600 dark:text-sky-400">
                  RACK {selectedRack.id}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{selectedRack.zone}</h3>
              </div>
              <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25">
                {mCfg.format(selectedRack)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold">Occupancy</div>
                <div className="kpi-num text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {selectedRack.occupancy}% ({selectedRack.pallets}/{selectedRack.capacity} PAL)
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Thermometer className="w-3 h-3 text-cyan-500" /> Temp Sensor
                </div>
                <div className="kpi-num text-base font-extrabold text-cyan-600 dark:text-cyan-400 mt-0.5">
                  {selectedRack.tempC > 0 ? `+${selectedRack.tempC}°C` : `${selectedRack.tempC}°C`}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold">Picking Index</div>
                <div className="kpi-num text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {selectedRack.picking} / 100
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                <div className="text-[10.5px] text-slate-400 uppercase font-semibold">Dead Stock Risk</div>
                <div className="kpi-num text-base font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                  {selectedRack.deadstock} • Lv {selectedRack.level}
                </div>
              </div>
            </div>
          </div>

          {/* Live Ramps Monitor */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-sm space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-500" /> Live Ramps Monitor (D01–D12)
            </h3>
            <div className="space-y-2">
              {LIVE_RAMPS.map((r) => (
                <div
                  key={r.dock}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-sky-600 dark:text-sky-400">{r.dock}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{r.truck}</span>
                      <span className="text-[10.5px] text-slate-400">({r.regime})</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">{r.loadPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${r.status === 'Dock Delay' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${r.loadPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
