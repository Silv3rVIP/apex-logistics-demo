import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { MetricCard } from '../components/MetricCard.jsx';
import { MONTHLY_TREND, ANOMALY_QUARANTINE_ITEMS } from '../synthetic-data.js';

const CHART_DATA = MONTHLY_TREND.map((d) => ({
  ...d,
  forecast: Number((d.gmv * 0.96 + 0.5).toFixed(1)),
}));

const REGIME_BREAKDOWN = [
  { name: 'Ambient Dry', pallets: 14280, costPct: 3.12, fillRate: 97.9 },
  { name: '+4°C Fresh', pallets: 8940, costPct: 4.18, fillRate: 96.4 },
  { name: '-18°C Frozen', pallets: 5620, costPct: 5.04, fillRate: 95.8 },
];

function fmtEur(n) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function OverviewView({ rows, roleCfg, isDark, onNavigate }) {
  const [subTab, setSubTab] = useState('all');
  const oosCount = rows.reduce((acc, r) => acc + r.oosRisk, 0);
  const delayedCount = rows.filter((r) => r.slaStatus === 'Dock Delay').length;
  const totalPallets = rows.reduce((acc, r) => acc + r.pallets, 0);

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
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-r from-sky-500/10 via-[var(--surface-card)] to-cyan-500/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25 shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Executive Morning Brief — Multi-Temp Network Pulse
              </h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                24/24 Nightly ETL OK
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              250 virtual retail sites &amp; 2 DCs synced. <strong>96.8% On-Time SLA</strong> achieved across 3 temperature regimes;{' '}
              <strong>5 anomaly patterns</strong> trapped in pre-aggregation quarantine before financial posting.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('matrix')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
          >
            Explore 25k Matrix <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('simulator')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-sky-500/40 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            Open Simulator
          </button>
        </div>
      </div>

      {/* Sub-view Segment Switcher (matching production DashboardPage tabs) */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#11141d] border border-[var(--border-subtle)] gap-1">
          {[
            { id: 'all', label: 'All KPIs' },
            { id: 'finance', label: 'Finance & Margin' },
            { id: 'operations', label: 'Fleet & Cold-Chain' },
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

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <MetricCard
          title="Annualized Virtual GMV"
          value={roleCfg.canViewFinancials ? '€237.1M' : 'Restricted (RLS)'}
          secondaryValue={roleCfg.canViewFinancials ? '250 Synthetic Sites • 2 Central DCs' : 'Masked for current RBAC role'}
          target="€225.0M"
          growthPct={8.4}
          icon={DollarSign}
          accentColor="cyan"
        />
        <MetricCard
          title="Multi-Temp On-Time SLA"
          value="96.8%"
          secondaryValue={`${delayedCount.toLocaleString()} dock-delay exceptions (90d)`}
          target="> 96.0%"
          growthPct={1.7}
          icon={Truck}
          accentColor="emerald"
        />
        <MetricCard
          title="OOS Empty-Shelf Alerts"
          value={`${oosCount.toLocaleString()} SKUs`}
          secondaryValue="2+ days zero POS with positive WMS stock"
          target="< 1,200"
          growthPct={-6.3}
          invertTrend={true}
          icon={AlertTriangle}
          accentColor="amber"
        />
        <MetricCard
          title="Quarantined ERP Audit"
          value={roleCfg.canViewFinancials ? '€1.01M' : 'Restricted (RLS)'}
          secondaryValue={`${totalPallets.toLocaleString()} pallets reconciled`}
          target="0 Unmapped Keys"
          growthPct={12.5}
          icon={ShieldAlert}
          accentColor="purple"
        />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* 12-Month Area Chart (Recharts) */}
        {subTab !== 'operations' && (
          <div className={`${subTab === 'finance' ? 'xl:col-span-12' : 'xl:col-span-7'} rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-cyan-500" />
                  Monthly Distribution GMV vs Plan (€M)
                </h3>
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  Realized synthetic wholesale-to-retail throughput vs forecast baseline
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
                <AreaChart data={CHART_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradPlan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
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
                  <Area type="monotone" dataKey="gmv" name="Actual GMV" stroke="#06b6d4" strokeWidth={2.5} fill="url(#gradActual)" />
                  <Area type="monotone" dataKey="forecast" name="Forecast" stroke="#6366f1" strokeWidth={2} strokeDasharray="4 4" fill="url(#gradPlan)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Multi-Temp Regime BarChart */}
        {subTab !== 'finance' && (
          <div className={`${subTab === 'operations' ? 'xl:col-span-12' : 'xl:col-span-5'} rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Snowflake className="w-4 h-4 text-sky-500" />
                  Multi-Temperature Volume &amp; Cost %
                </h3>
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  Pallet throughput across Ambient, +4°C Fresh &amp; -18°C Frozen
                </p>
              </div>
              <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                3 Regimes
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REGIME_BREAKDOWN} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="name" stroke={axisStroke} fontSize={11.5} />
                  <YAxis stroke={axisStroke} fontSize={11.5} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="pallets" name="Pallets (30d)" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Row: Forensic Anomaly Quarantine + Operational Pulse */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Forensic ERP Anomaly Quarantine Queue
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                Automated T-SQL reconciliation traps isolating broken joins and UoM anomalies before BI load
              </p>
            </div>
            <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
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
                      <span className="font-mono text-[11px] font-bold text-sky-600 dark:text-sky-400">
                        {item.code}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.type}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${sevCls}`}>
                        {item.severity}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Source: {item.source} • Rule: <span className="font-mono">{item.rule}</span>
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

        <div className="xl:col-span-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-3">
              <Activity className="w-4 h-4 text-emerald-500" />
              Live Pipeline Health
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                { label: 'ERP Proxy Gateway (OPENQUERY)', val: 'Online • 4.2s', icon: CheckCircle2, color: 'text-emerald-500' },
                { label: 'SQL Columnstore Partitions', val: 'WITH CHECK Valid', icon: Package, color: 'text-sky-500' },
                { label: 'Microsoft Fabric Semantic Sync', val: 'Every 30m • OK', icon: Clock, color: 'text-cyan-500' },
                { label: 'Edge ALPR & MQTT Telemetry', val: '12 Docks Active', icon: Truck, color: 'text-purple-500' },
              ].map((s) => {
                const SIcon = s.icon;
                return (
                  <div
                    key={s.label}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <SIcon className={`w-4 h-4 shrink-0 ${s.color}`} />
                      <span className="text-slate-700 dark:text-slate-200 font-medium truncate">{s.label}</span>
                    </div>
                    <span className="font-mono text-[10.5px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                      {s.val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('governance')}
            className="w-full py-2 px-3 rounded-xl border border-[var(--border-subtle)] hover:border-sky-500/40 bg-slate-50 dark:bg-[#171b26] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            Inspect Full 24-Step ETL Audit Log →
          </button>
        </div>
      </div>
    </div>
  );
}
