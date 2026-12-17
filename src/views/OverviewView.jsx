import React, { useMemo, useState } from 'react';
import {
  DollarSign,
  Truck,
  AlertTriangle,
  ShieldAlert,
  TrendingUp,
  CheckCircle2,
  Snowflake,
  Sparkles,
  ArrowUpRight,
  Package,
  Clock,
  Activity,
  Flame,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { MetricCard } from '../components/MetricCard.jsx';
import { MONTHLY_TREND, ANOMALY_QUARANTINE_ITEMS } from '../synthetic-data.js';

const TIME_MULT = {
  '7D': { factor: 0.021, label: 'Last 7 Days', gmvTarget: '€4.8M', sla: 97.4, slaGrowth: 1.9 },
  '30D': { factor: 0.089, label: 'Last 30 Days', gmvTarget: '€20.2M', sla: 97.1, slaGrowth: 1.5 },
  '90D': { factor: 0.275, label: 'Last 90 Days', gmvTarget: '€62.0M', sla: 96.9, slaGrowth: 1.8 },
  YTD: { factor: 1.0, label: 'Full Year 2026', gmvTarget: '€225.0M', sla: 96.8, slaGrowth: 2.1 },
};

const REGIME_CARDS = [
  { name: 'Ambient Dry', temp: '+18.5°C', pallets: 14280, fillRate: 98.1, costPal: '€18.40', share: 49, color: 'bg-sky-500' },
  { name: '+4°C Fresh', temp: '+3.2°C', pallets: 8940, fillRate: 96.7, costPal: '€24.90', share: 31, color: 'bg-emerald-500' },
  { name: '-18°C Frozen', temp: '-18.9°C', pallets: 5620, fillRate: 95.9, costPal: '€31.60', share: 20, color: 'bg-cyan-400' },
];

function fmtEur(n) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function OverviewView({ rows, roleCfg, isDark, timeWindow, onNavigate }) {
  const [subTab, setSubTab] = useState('all');
  const tw = TIME_MULT[timeWindow] || TIME_MULT.YTD;

  const { gmvVal, oosCount, auditVal, chartSeries } = useMemo(() => {
    const baseGmv = 237.1 * tw.factor;
    const rawOos = rows.reduce((acc, r) => acc + r.oosRisk, 0);
    const scaledOos = Math.max(24, Math.round(rawOos * Math.min(1, tw.factor * 2.4)));
    const scaledAudit = Math.round(1_006_880 * Math.max(0.14, tw.factor));
    const series = MONTHLY_TREND.map((d) => ({
      ...d,
      gmv: Number((d.gmv * (timeWindow === '7D' ? 0.25 : timeWindow === '30D' ? 0.85 : 1)).toFixed(1)),
      forecast: Number(((d.gmv * 0.96 + 0.45) * (timeWindow === '7D' ? 0.25 : timeWindow === '30D' ? 0.85 : 1)).toFixed(1)),
    }));
    return {
      gmvVal: `€${baseGmv.toFixed(1)}M`,
      oosCount: scaledOos,
      auditVal: fmtEur(scaledAudit),
      chartSeries: series,
    };
  }, [rows, tw, timeWindow]);

  const gridStroke = isDark ? '#1e2433' : '#e2e8f0';
  const axisStroke = isDark ? '#64748b' : '#94a3b8';
  const tooltipStyle = {
    backgroundColor: isDark ? '#11141d' : '#ffffff',
    borderColor: isDark ? '#2d3548' : '#e2e8f0',
    borderRadius: '12px',
    fontSize: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Executive Morning Brief Strip */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r from-sky-500/10 via-[var(--surface-card)] to-cyan-500/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25 shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Executive Morning Brief — {tw.label}
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                24/24 Nightly ETL OK
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              250 virtual retail sites &amp; 2 central DCs synced at <strong className="text-slate-900 dark:text-slate-200">{tw.sla}% On-Time SLA</strong>. Pre-aggregation quarantine trapped 5 anomaly classes before financial posting.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate('wms')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Flame className="w-3.5 h-3.5" /> 3D Warehouse Heatmap
          </button>
          <button
            type="button"
            onClick={() => onNavigate('matrix')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-sky-500/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            25k Matrix <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sub-view Segment Switcher */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#11141d] border border-[var(--border-subtle)] gap-1">
          {[
            { id: 'all', label: 'All KPIs' },
            { id: 'finance', label: 'Finance & Margin' },
            { id: 'operations', label: 'Cold-Chain & Fleet' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                subTab === t.id
                  ? 'bg-white dark:bg-[#171b26] text-sky-600 dark:text-sky-400 shadow-sm border border-[var(--border-subtle)]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          RLS Scope: <strong className="text-slate-700 dark:text-slate-200">{roleCfg.rlsScope}</strong>
        </span>
      </div>

      {/* 4 Clean KPI Cards with Inline Sparklines (Zero Truncation) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <MetricCard
          title="Distribution GMV"
          value={roleCfg.canViewFinancials ? gmvVal : 'RLS Masked'}
          secondaryValue={roleCfg.canViewFinancials ? '250 sites • 2 central DCs' : 'Financials restricted'}
          target={tw.gmvTarget}
          growthPct={8.4}
          icon={DollarSign}
          accentColor="cyan"
          sparkline={[16.4, 15.8, 17.9, 18.6, 19.4, 20.8, 22.1, 21.7, 23.8]}
        />
        <MetricCard
          title="On-Time Delivery SLA"
          value={`${tw.sla}%`}
          secondaryValue="3 regimes (-18°C / +4°C / Dry)"
          target="> 96.0%"
          growthPct={tw.slaGrowth}
          icon={Truck}
          accentColor="emerald"
          sparkline={[95.1, 95.6, 96.0, 96.4, 96.8, 96.5, 97.1, 97.4, 97.6]}
        />
        <MetricCard
          title="OOS Shelf Alerts"
          value={`${oosCount.toLocaleString()} SKUs`}
          secondaryValue="Zero POS with positive DC stock"
          target="< 1,200"
          growthPct={-6.3}
          invertTrend={true}
          icon={AlertTriangle}
          accentColor="amber"
          sparkline={[1280, 1210, 1190, 1150, 1120, 1085, 1060, 1040, 1027]}
        />
        <MetricCard
          title="ERP Audit Recovery"
          value={roleCfg.canViewFinancials ? auditVal : 'RLS Masked'}
          secondaryValue="Quarantined before posting"
          target="0 Key Drift"
          growthPct={12.5}
          icon={ShieldAlert}
          accentColor="purple"
          sparkline={[42, 58, 65, 72, 84, 91, 98, 104, 118]}
        />
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {subTab !== 'operations' && (
          <div className={`${subTab === 'finance' ? 'xl:col-span-12' : 'xl:col-span-7'} rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-cyan-500" />
                  Monthly GMV vs Plan &amp; Cost-to-Serve %
                </h3>
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  Realized throughput (€M) compared against forecast baseline &amp; efficiency trend
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" /> Actual
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" /> Forecast
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradActualV3" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradPlanV3" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="month" stroke={axisStroke} fontSize={11.5} />
                  <YAxis stroke={axisStroke} fontSize={11.5} tickFormatter={(v) => `€${v}M`} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val, name) => [roleCfg.canViewFinancials ? `€${val}M` : 'Masked', name]}
                  />
                  <Area type="monotone" dataKey="gmv" name="Actual GMV" stroke="#06b6d4" strokeWidth={2.5} fill="url(#gradActualV3)" />
                  <Area type="monotone" dataKey="forecast" name="Forecast" stroke="#6366f1" strokeWidth={2} strokeDasharray="4 4" fill="url(#gradPlanV3)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Rich Multi-Temperature Telemetry + Dual-Axis Chart */}
        {subTab !== 'finance' && (
          <div className={`${subTab === 'operations' ? 'xl:col-span-12' : 'xl:col-span-5'} rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Snowflake className="w-4 h-4 text-sky-500" />
                  Cold-Chain Regime Performance
                </h3>
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  Share of pallets, fill-rate &amp; unit cost by temperature zone
                </p>
              </div>
              <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 whitespace-nowrap shrink-0">
                3 Regimes
              </span>
            </div>

            {/* Regime Breakdown Bars */}
            <div className="space-y-3">
              {REGIME_CARDS.map((r) => (
                <div
                  key={r.name}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${r.color}`} />
                      <span className="font-bold text-slate-900 dark:text-white">{r.name}</span>
                      <span className="font-mono text-[10.5px] text-slate-400">{r.temp}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                      {r.pallets.toLocaleString()} PAL ({r.share}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${r.color}`} style={{ width: `${r.share * 1.9}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Fill-Rate: <strong className="text-emerald-500">{r.fillRate}%</strong></span>
                    <span>Avg Cost/PAL: <strong className="font-mono text-slate-700 dark:text-slate-200">{roleCfg.canViewFinancials ? r.costPal : 'RLS'}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: Forensic Quarantine + SLA vs Cost Trend */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Forensic ERP Anomaly Quarantine Queue
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Automated T-SQL validation traps isolating key mismatches before aggregation
              </p>
            </div>
            <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
              Auto-Guard Active
            </span>
          </div>

          <div className="space-y-2">
            {ANOMALY_QUARANTINE_ITEMS.map((item) => {
              const sevCls =
                item.severity === 'High'
                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                  : item.severity === 'Medium'
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                  : 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/25';

              return (
                <div
                  key={item.code}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-sky-500/35 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400">{item.code}</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.type}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${sevCls}`}>{item.severity}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.source} • <span className="font-mono">{item.rule}</span>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-1">
                    <div className="kpi-num text-xs font-extrabold text-slate-900 dark:text-white">
                      {roleCfg.canViewFinancials ? fmtEur(item.impactEur) : 'Masked (RLS)'}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" /> {item.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SLA vs Cost-to-Serve Efficiency ComposedChart */}
        <div className="xl:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-500" />
              SLA % vs Cost-to-Serve Efficiency
            </h3>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Rising SLA paired with declining unit delivery cost (% of GMV)
            </p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={MONTHLY_TREND} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="month" stroke={axisStroke} fontSize={11} />
                <YAxis yAxisId="left" stroke={axisStroke} fontSize={11} domain={[3.4, 4.6]} tickFormatter={(v) => `${v}%`} />
                <YAxis yAxisId="right" orientation="right" stroke={axisStroke} fontSize={11} domain={[94, 98.5]} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar yAxisId="left" dataKey="costPct" name="Cost-to-Serve %" fill="#0284c7" opacity={0.7} radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="sla" name="On-Time SLA %" stroke="#10b981" strokeWidth={2.5} dot={{ r: 2.5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] flex items-center gap-2">
              <Package className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span>Partitions: <strong>WITH CHECK</strong></span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Fabric Sync: <strong>30m Live</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
