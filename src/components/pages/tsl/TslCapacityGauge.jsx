"use client";

import React from "react";

export function TslCapacityGauge({
  isporucenoPaleta = 0,
  raspoloziviKapacitet = 0,
  loadCapacityPercent = 0,
  className = "",
}) {
  const percent = Math.min(Math.max(Number(loadCapacityPercent) || 0, 0), 100);

  // SVG Gauge calculations
  // Semi-circle from angle 180° (left) to 0° (right)
  const radius = 80;
  const strokeWidth = 14;
  const cx = 100;
  const cy = 95;

  // Circumference of semi-circle: PI * radius
  const semiCircumference = Math.PI * radius;
  const strokeDashoffset = semiCircumference - (percent / 100) * semiCircumference;

  // Needle angle: 180 (0%) -> 0 (100%)
  const needleAngle = 180 - (percent / 100) * 180;
  const needleRad = (needleAngle * Math.PI) / 180;
  const needleLength = radius - 15;
  const nx = cx + needleLength * Math.cos(needleRad);
  const ny = cy - needleLength * Math.sin(needleRad);

  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center justify-between shadow-sm ${className}`}
    >
      <div className="w-full flex items-center justify-between mb-1">
        <h3 className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          Iskorištenost Tovarnog Prostora
        </h3>
        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
          Target: &gt; 80%
        </span>
      </div>

      {/* SVG Semi-Circle Gauge */}
      <div className="relative w-48 sm:w-56 h-28 sm:h-32 flex items-center justify-center">
        <svg viewBox="0 0 200 115" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="35%" stopColor="#f59e0b" />
              <stop offset="70%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Background Arc */}
          <path
            d="M 20 95 A 80 80 0 0 1 180 95"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="text-slate-200 dark:text-slate-800"
          />

          {/* Value Progress Arc */}
          <path
            d="M 20 95 A 80 80 0 0 1 180 95"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={semiCircumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />

          {/* Center Hub */}
          <circle cx={cx} cy={cy} r="6" className="fill-slate-700 dark:fill-slate-300" />

          {/* Needle Indicator */}
          <line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            stroke="#dc2626"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />

          {/* Ticks & Labels */}
          <text x="15" y="112" className="text-[9px] font-mono fill-slate-400 font-medium">
            0k
          </text>
          <text x="50" y="32" className="text-[9px] font-mono fill-slate-400 font-medium">
            {(raspoloziviKapacitet * 0.25 / 1000).toFixed(0)}k
          </text>
          <text x="95" y="12" className="text-[9px] font-mono fill-slate-400 font-medium">
            {(raspoloziviKapacitet * 0.5 / 1000).toFixed(0)}k
          </text>
          <text x="145" y="32" className="text-[9px] font-mono fill-slate-400 font-medium">
            {(raspoloziviKapacitet * 0.75 / 1000).toFixed(0)}k
          </text>
          <text x="175" y="112" className="text-[9px] font-mono fill-slate-400 font-medium">
            {(raspoloziviKapacitet / 1000).toFixed(0)}k
          </text>
        </svg>

        {/* Value Label in Center */}
        <div className="absolute bottom-1 flex flex-col items-center">
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono tracking-tight leading-tight">
            {Number(isporucenoPaleta).toLocaleString("bs-BA", { maximumFractionDigits: 0 })}
          </div>
          <div className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
            [{percent.toFixed(1)}%]
          </div>
        </div>
      </div>

      {/* Legend & Stats Footer */}
      <div className="w-full grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center text-[10.5px]">
        <div>
          <span className="text-slate-500 dark:text-slate-400 block text-[9.5px]">Isporučeno</span>
          <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
            {Number(isporucenoPaleta).toLocaleString("bs-BA", { maximumFractionDigits: 0 })} pal.
          </span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400 block text-[9.5px]">Kapacitet V+P</span>
          <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
            {Number(raspoloziviKapacitet).toLocaleString("bs-BA", { maximumFractionDigits: 0 })} pal.
          </span>
        </div>
      </div>
    </div>
  );
}
