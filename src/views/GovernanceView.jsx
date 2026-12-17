import React from 'react';
import { ShieldCheck, Check, Lock, KeyRound, Database, CheckCircle2 } from 'lucide-react';
import { RBAC_ROLES, ETL_AUDIT_LOG } from '../synthetic-data.js';
import { NAV_MODULES } from '../components/Sidebar.jsx';

export function GovernanceView({ activeRole, onChangeRole }) {
  const roleCfg = RBAC_ROLES[activeRole];

  const mockToken = {
    sub: `demo-${roleCfg.id}@apex-sandbox.internal`,
    role: roleCfg.name,
    rls_predicate: roleCfg.rlsScope,
    financial_columns_visible: roleCfg.canViewFinancials,
    csv_export_allowed: roleCfg.canExportCsv,
    scopes: roleCfg.tokenScope.split(' '),
    auth_flow:
      roleCfg.id === 'partner'
        ? 'B2B Token-Exchange (Short-Lived Scoped JWT)'
        : 'Enterprise SSO + Firestore RBAC Matrix',
    exp: '2026-12-17T18:00:00Z',
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Interactive RBAC Permission Matrix */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              Live RBAC &amp; Row-Level Security Permission Matrix
            </h3>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
              Click any role row below to immediately enforce its module access, RLS scope, and financial masking across the app
            </p>
          </div>
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25">
            Active: {roleCfg.name}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-xs border-separate border-spacing-0">
            <thead>
              <tr className="text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-[#131722]">
                <th className="text-left p-2.5 border-b border-[var(--border-subtle)]">Role Profile</th>
                {NAV_MODULES.map((m) => (
                  <th key={m.id} className="text-center p-2.5 border-b border-[var(--border-subtle)]">
                    {m.badge}
                  </th>
                ))}
                <th className="text-center p-2.5 border-b border-[var(--border-subtle)]">Financials</th>
                <th className="text-center p-2.5 border-b border-[var(--border-subtle)]">CSV Export</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {Object.values(RBAC_ROLES).map((r) => {
                const isSelected = r.id === activeRole;
                return (
                  <tr
                    key={r.id}
                    onClick={() => onChangeRole(r.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-sky-500/10'
                        : 'hover:bg-slate-50 dark:hover:bg-[#171b26]'
                    }`}
                  >
                    <td className="p-3">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {r.name}
                        {isSelected && (
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-sky-600 text-white">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] font-mono text-slate-400 mt-0.5">{r.rlsScope}</div>
                    </td>
                    {NAV_MODULES.map((m) => {
                      const ok = r.permissions[m.id] !== false;
                      return (
                        <td key={m.id} className="p-3 text-center">
                          {ok ? (
                            <span className="inline-flex w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          ) : (
                            <span className="inline-flex w-6 h-6 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 items-center justify-center">
                              <Lock className="w-3 h-3" />
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          r.canViewFinancials
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {r.canViewFinancials ? 'Visible' : 'Masked'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          r.canExportCsv
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {r.canExportCsv ? 'Allowed' : 'Blocked'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 2-Col: JWT Claims + 24-Step ETL Audit */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-sky-500" /> Active Session &amp; B2B Token-Exchange Claims
          </h3>
          <pre className="p-3.5 rounded-xl bg-slate-950 text-sky-200 font-mono text-[11.5px] leading-relaxed overflow-x-auto border border-slate-800">
            {JSON.stringify(mockToken, null, 2)}
          </pre>
        </div>

        <div className="xl:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-500" /> 24-Step Nightly Master ETL Audit (dbo.RefreshLog)
            </h3>
            <span className="font-mono text-[10.5px] text-emerald-500 font-bold">100% Success</span>
          </div>

          <div className="space-y-2">
            {ETL_AUDIT_LOG.map((item) => (
              <div
                key={item.step}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400">#{item.step}</span>
                    <span className="font-bold text-slate-900 dark:text-white truncate">{item.job}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.source} • {item.rows}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{item.duration}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-[10.5px]">
                    <CheckCircle2 className="w-3 h-3" /> {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
