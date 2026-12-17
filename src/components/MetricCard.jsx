import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';

const COLOR_MAP = {
  cyan: {
    border: 'border-cyan-500/25',
    bg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    stroke: '#06b6d4',
  },
  emerald: {
    border: 'border-emerald-500/25',
    bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    stroke: '#10b981',
  },
  purple: {
    border: 'border-purple-500/25',
    bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    stroke: '#a855f7',
  },
  amber: {
    border: 'border-amber-500/25',
    bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    stroke: '#f59e0b',
  },
  blue: {
    border: 'border-sky-500/25',
    bg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    stroke: '#0284c7',
  },
};

export function MetricCard({
  title,
  value,
  secondaryValue,
  target,
  growthPct,
  invertTrend = false,
  icon: Icon,
  accentColor = 'cyan',
  sparkline = null,
}) {
  const isPositive = (growthPct || 0) > 0;
  const isGood = invertTrend ? !isPositive : isPositive;
  const isNeutral = growthPct === 0 || growthPct === undefined;
  const scheme = COLOR_MAP[accentColor] || COLOR_MAP.cyan;

  const badgeCls = isNeutral
    ? 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
    : isGood
    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
    : 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25';

  const gradId = `sp-${accentColor}-${title.replace(/\W+/g, '')}`;

  return (
    <div className="border border-[var(--border-subtle)] bg-[var(--surface-card)] rounded-xl shadow-sm hover:shadow-md hover:border-sky-500/30 transition-all duration-200 hover:-translate-y-0.5 p-4 flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-tight">
          {title}
        </span>
        {Icon && (
          <div className={`p-1.5 rounded-lg ${scheme.bg} border ${scheme.border} shrink-0`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="kpi-num text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
            {value}
          </div>
          {secondaryValue && (
            <div className="text-[11.5px] text-slate-500 dark:text-slate-400 font-medium mt-1.5 leading-snug">
              {secondaryValue}
            </div>
          )}
        </div>

        {sparkline && sparkline.length > 0 && (
          <div className="w-20 h-9 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkline.map((v, i) => ({ i, v }))} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={scheme.stroke} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={scheme.stroke} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={scheme.stroke}
                  strokeWidth={2}
                  fill={`url(#${gradId})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">
          {target ? (
            <>
              Target: <span className="font-semibold text-slate-700 dark:text-slate-200">{target}</span>
            </>
          ) : (
            'Status: Live'
          )}
        </span>

        {growthPct !== undefined && (
          <span
            className={`kpi-num inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[10.5px] font-bold shrink-0 ${badgeCls}`}
          >
            {isNeutral ? (
              <Minus className="w-3 h-3" />
            ) : isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {growthPct > 0 ? `+${growthPct}%` : `${growthPct}%`}
          </span>
        )}
      </div>
    </div>
  );
}
