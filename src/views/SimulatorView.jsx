import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, TrendingUp, DollarSign, Truck, Warehouse, RotateCcw } from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { MetricCard } from '../components/MetricCard.jsx';
import { MONTHLY_TREND } from '../synthetic-data.js';

function fmtEur(n) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function SimulatorView({ isDark }) {
  const [growthPct, setGrowthPct] = useState(12);
  const [crossDockShift, setCrossDockShift] = useState(15);
  const [routeEfficiency, setRouteEfficiency] = useState(8);
  const [fuelDelta, setFuelDelta] = useState(4);

  const sim = useMemo(() => {
    const baseAnnualGmv = 237.1; // €M
    const baseCostRate = 4.05; // %
    const simGmv = baseAnnualGmv * (1 + growthPct / 100);
    const effectiveCostRate = Math.max(
      2.6,
      baseCostRate - crossDockShift * 0.028 - routeEfficiency * 0.045 + fuelDelta * 0.032
    );

    const baselineCostM = (simGmv * baseCostRate) / 100;
    const optimizedCostM = (simGmv * effectiveCostRate) / 100;
    const annualSavingsEur = Math.round((baselineCostM - optimizedCostM) * 1_000_000);
    const extraPalletsNeeded = Math.round(28500 * (growthPct / 100) * (1 - crossDockShift / 140));
    const trucksRequired = Math.max(36, Math.round(52 * (1 + growthPct / 100) * (1 - routeEfficiency / 120)));

    const series = MONTHLY_TREND.map((m) => {
      const mGmv = m.gmv * (1 + growthPct / 100);
      const baseCost = Number(((mGmv * m.costPct) / 100).toFixed(2));
      const optRate = Math.max(2.5, m.costPct - (baseCostRate - effectiveCostRate));
      const simCost = Number(((mGmv * optRate) / 100).toFixed(2));
      return {
        month: m.month,
        baselineCost: baseCost,
        simulatedCost: simCost,
        savings: Number((baseCost - simCost).toFixed(2)),
      };
    });

    return {
      simGmv: simGmv.toFixed(1),
      effectiveCostRate: effectiveCostRate.toFixed(2),
      costDeltaPct: Number((((effectiveCostRate - baseCostRate) / baseCostRate) * 100).toFixed(1)),
      annualSavingsEur,
      extraPalletsNeeded,
      trucksRequired,
      series,
    };
  }, [growthPct, crossDockShift, routeEfficiency, fuelDelta]);

  const gridStroke = isDark ? '#1e2433' : '#e2e8f0';
  const axisStroke = isDark ? '#64748b' : '#94a3b8';

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <MetricCard
          title="Simulated Annual GMV"
          value={`€${sim.simGmv}M`}
          secondaryValue={`+${growthPct}% volume growth scenario`}
          target="Baseline €237.1M"
          growthPct={growthPct}
          icon={TrendingUp}
          accentColor="cyan"
        />
        <MetricCard
          title="Projected Cost-to-Serve"
          value={`${sim.effectiveCostRate}%`}
          secondaryValue="Baseline: 4.05% of GMV"
          target="< 3.60%"
          growthPct={sim.costDeltaPct}
          invertTrend={true}
          icon={DollarSign}
          accentColor="emerald"
        />
        <MetricCard
          title="Projected Annual Savings"
          value={fmtEur(sim.annualSavingsEur)}
          secondaryValue="Cross-dock + multi-drop consolidation"
          target="ROI Positive"
          growthPct={sim.annualSavingsEur >= 0 ? 14.2 : -4.5}
          icon={SlidersHorizontal}
          accentColor="purple"
        />
        <MetricCard
          title="Required Fleet & Capacity"
          value={`${sim.trucksRequired} Trucks`}
          secondaryValue={`+${sim.extraPalletsNeeded.toLocaleString()} pallet slots`}
          target="52 Fleet Baseline"
          growthPct={Math.round(((sim.trucksRequired - 52) / 52) * 100)}
          invertTrend={true}
          icon={Truck}
          accentColor="amber"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Controls */}
        <div className="xl:col-span-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-sky-500" /> Scenario Parameters
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Adjust variables to recalculate live ROI</p>
            </div>
            <button
              type="button"
              onClick={() => { setGrowthPct(12); setCrossDockShift(15); setRouteEfficiency(8); setFuelDelta(4); }}
              className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-slate-500 hover:text-sky-500"
              title="Reset scenario"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {[
            { label: 'Annual Volume Growth', val: growthPct, set: setGrowthPct, min: -10, max: 35, unit: '%', color: 'accent-cyan-500' },
            { label: 'Cross-Dock Shift (Direct Flow)', val: crossDockShift, set: setCrossDockShift, min: 0, max: 40, unit: '%', color: 'accent-emerald-500' },
            { label: 'Multi-Drop Route Consolidation', val: routeEfficiency, set: setRouteEfficiency, min: 0, max: 25, unit: '%', color: 'accent-sky-500' },
            { label: 'Fuel & Energy Cost Delta', val: fuelDelta, set: setFuelDelta, min: -10, max: 25, unit: '%', color: 'accent-amber-500' },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{ctrl.label}</span>
                <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                  {ctrl.val > 0 ? `+${ctrl.val}${ctrl.unit}` : `${ctrl.val}${ctrl.unit}`}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className={`w-full h-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 cursor-pointer ${ctrl.color}`}
              />
            </div>
          ))}

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] text-[11.5px] text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Warehouse className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <span>
              Shifting <strong>{crossDockShift}%</strong> of ambient flow into direct cross-docking avoids{' '}
              <strong>{Math.round(28500 * (growthPct / 100) * (crossDockShift / 140)).toLocaleString()}</strong> high-bay rack slots.
            </span>
          </div>
        </div>

        {/* Composed Chart */}
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Baseline vs. Optimized Logistics Cost Curve (€M / Month)
            </h3>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
              Interactive what-if modeling comparing unoptimized cost-to-serve against simulated parameters
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={sim.series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="month" stroke={axisStroke} fontSize={11.5} />
                <YAxis stroke={axisStroke} fontSize={11.5} tickFormatter={(v) => `€${v}M`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#11141d' : '#ffffff',
                    borderColor: isDark ? '#2d3548' : '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="baselineCost" name="Baseline Cost (€M)" fill="#64748b" opacity={0.45} radius={[4, 4, 0, 0]} />
                <Bar dataKey="simulatedCost" name="Optimized Cost (€M)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="savings" name="Monthly Savings (€M)" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
