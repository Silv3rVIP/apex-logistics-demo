import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Search, ShieldCheck, Zap, Sun, Moon, Code2, ArrowRight, X } from 'lucide-react';
import { NAV_MODULES } from './Sidebar.jsx';

export function CommandPalette({
  isOpen,
  onClose,
  onSelectTab,
  onChangeRole,
  onBenchmark,
  onToggleTheme,
  onOpenBlueprint,
  isDark,
  roleCfg,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onSelectTab('__OPEN_CMD__');
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, onSelectTab]);

  const actions = useMemo(() => {
    const mods = NAV_MODULES.filter((m) => roleCfg.permissions[m.id] !== false).map((m) => ({
      id: `nav-${m.id}`,
      group: 'Modules',
      label: m.label,
      desc: m.shortDesc,
      icon: m.icon,
      run: () => onSelectTab(m.id),
    }));

    const quick = [
      {
        id: 'act-bench',
        group: 'Engineering Actions',
        label: 'Run Cold vs L2 IndexedDB Benchmark',
        desc: 'Measure live columnar deserialization speed over 25,000 rows',
        icon: Zap,
        run: onBenchmark,
      },
      {
        id: 'act-blueprint',
        group: 'Engineering Actions',
        label: 'Open SQL, Fabric & Columnar Blueprint',
        desc: 'Inspect T-SQL #Staging swap, DAX measure & wire-size savings',
        icon: Code2,
        run: onOpenBlueprint,
      },
      {
        id: 'act-theme',
        group: 'Appearance',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Obsidian Dark Mode',
        desc: 'Toggle 3-layer enterprise surface palette',
        icon: isDark ? Sun : Moon,
        run: onToggleTheme,
      },
      {
        id: 'role-analyst',
        group: 'RBAC Simulation',
        label: 'Simulate Store Analyst Role (Mask Financials)',
        desc: 'Apply Row-Level Security & mask revenue/cost columns',
        icon: ShieldCheck,
        run: () => onChangeRole('analyst'),
      },
      {
        id: 'role-admin',
        group: 'RBAC Simulation',
        label: 'Restore Solutions Architect (Admin)',
        desc: 'Full module access & unmasked financial telemetry',
        icon: ShieldCheck,
        run: () => onChangeRole('architect'),
      },
    ];

    const all = [...mods, ...quick];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.desc.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [query, roleCfg, isDark, onSelectTab, onBenchmark, onOpenBlueprint, onToggleTheme, onChangeRole]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-white dark:bg-[#11141d] shadow-2xl overflow-hidden animate-fadeIn">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-sky-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, switch RBAC role, run benchmark…"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {actions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">No matching commands found.</div>
          ) : (
            actions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    act.run();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-[#171b26] transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {act.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {act.desc}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-slate-400">{act.group}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
