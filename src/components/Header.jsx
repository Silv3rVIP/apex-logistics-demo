import React, { useState } from 'react';
import {
  Menu,
  Search,
  Sun,
  Moon,
  ShieldCheck,
  Activity,
  Code2,
  Zap,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { NAV_MODULES } from './Sidebar.jsx';

export function Header({
  activeTab,
  isDark,
  onToggleTheme,
  role,
  onChangeRole,
  timeWindow,
  onChangeTimeWindow,
  telemetry,
  onBenchmark,
  onOpenCommand,
  onOpenBlueprint,
  onOpenMobile,
}) {
  const [healthOpen, setHealthOpen] = useState(false);
  const current = NAV_MODULES.find((m) => m.id === activeTab) || NAV_MODULES[0];
  const CurrentIcon = current.icon;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[var(--border-subtle)] bg-white/95 dark:bg-[#0c0f16]/95 backdrop-blur-xl transition-colors">
      <div className="px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Module Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-500 dark:from-sky-500/20 dark:to-cyan-500/20 text-white dark:text-sky-400 border border-transparent dark:border-sky-500/25 flex items-center justify-center shrink-0 shadow-sm">
            <CurrentIcon className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
                {current.label}
              </h1>
              <span className="hidden xl:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Synthetic Data
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:block whitespace-nowrap">
              {current.shortDesc}
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Global Time Window Filter */}
          <div className="hidden md:inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#11141d] border border-[var(--border-subtle)]">
            {['7D', '30D', '90D', 'YTD'].map((tw) => (
              <button
                key={tw}
                type="button"
                onClick={() => onChangeTimeWindow(tw)}
                className={`px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-colors ${
                  timeWindow === tw
                    ? 'bg-white dark:bg-[#171b26] text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tw}
              </button>
            ))}
          </div>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#11141d] text-xs text-slate-500 dark:text-slate-400 hover:border-sky-500/40 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <kbd className="px-1 py-0.5 text-[10px] font-mono rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Ctrl K
            </kbd>
          </button>

          {/* RBAC Role Switcher */}
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-sky-500/25 bg-sky-500/5 dark:bg-sky-500/10">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
            <select
              aria-label="Active RBAC Role"
              value={role}
              onChange={(e) => onChangeRole(e.target.value)}
              className="bg-transparent text-[11.5px] font-semibold text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
            >
              <option value="architect" className="bg-white dark:bg-[#11141d]">Admin</option>
              <option value="manager" className="bg-white dark:bg-[#11141d]">Regional Mgr</option>
              <option value="analyst" className="bg-white dark:bg-[#11141d]">Store Analyst</option>
              <option value="partner" className="bg-white dark:bg-[#11141d]">B2B Partner</option>
            </select>
          </div>

          {/* Health Popover */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setHealthOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/15 transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="font-mono">{telemetry.loadMs}ms</span>
            </button>

            {healthOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setHealthOpen(false)} />
                <div className="absolute right-0 mt-2 w-80 z-50 rounded-xl border border-[var(--border-subtle)] bg-white dark:bg-[#11141d] shadow-xl p-3.5 space-y-2.5 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-sky-500" />
                      Client Engine Telemetry
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-500 font-bold">
                      <CheckCircle2 className="w-3 h-3" /> Sub-2MB OK
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#171b26]">
                      <div className="text-slate-400">Cache Layer</div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">{telemetry.layer}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#171b26]">
                      <div className="text-slate-400">Load Latency</div>
                      <div className="font-mono font-bold text-sky-500 mt-0.5">{telemetry.loadMs} ms</div>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#171b26] col-span-2">
                      <div className="text-slate-400">Columnar Pack (tabular-pack/v2)</div>
                      <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {telemetry.packSummary}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHealthOpen(false);
                      onBenchmark();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5" /> Run Cold vs L2 Cache Benchmark
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Blueprint Dialog Trigger */}
          <button
            type="button"
            onClick={onOpenBlueprint}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>SQL / Stack</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark/light theme"
            className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#11141d] text-slate-600 dark:text-slate-300 hover:border-sky-500/40 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </div>
    </header>
  );
}
