import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  SlidersHorizontal,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  X,
  Lock,
  Database,
  Truck,
  Package,
  DollarSign,
  CheckCircle2,
} from 'lucide-react';

const PAGE_SIZE = 25;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const ALL_COLUMNS = [
  { key: 'id', label: 'TRX ID', type: 'text', defaultVisible: true },
  { key: 'date', label: 'Date', type: 'text', defaultVisible: true },
  { key: 'store', label: 'Store / DC', type: 'text', defaultVisible: true },
  { key: 'region', label: 'Region', type: 'text', defaultVisible: true },
  { key: 'regime', label: 'Temp Regime', type: 'text', defaultVisible: true },
  { key: 'supplier', label: 'Synthetic Supplier', type: 'text', defaultVisible: true },
  { key: 'pallets', label: 'Pallets', type: 'number', defaultVisible: true },
  { key: 'revenue', label: 'Revenue (€)', type: 'number', defaultVisible: true, financial: true },
  { key: 'costPct', label: 'Cost-to-Serve', type: 'number', defaultVisible: true, financial: true },
  { key: 'slaStatus', label: 'SLA Status', type: 'text', defaultVisible: true },
];

function fmtEur(n) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function MatrixView({ rows, roleCfg }) {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('ALL');
  const [sla, setSla] = useState('ALL');
  const [regime, setRegime] = useState('ALL');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('descending');
  const [page, setPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState(null);
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState(() =>
    Object.fromEntries(ALL_COLUMNS.map((c) => [c.key, c.defaultVisible]))
  );

  const { filtered, queryMs, summary } = useMemo(() => {
    const t0 = performance.now();
    const q = search.trim().toLowerCase();
    const out = [];
    let totalRev = 0;
    let totalPal = 0;
    let totalCost = 0;
    let onTimeCount = 0;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (roleCfg.id === 'manager' && r.region !== 'North Corridor' && r.region !== 'Central Hub') continue;
      if (roleCfg.id === 'analyst' && Number(r.store.slice(7)) > 142) continue;
      if (region !== 'ALL' && r.region !== region) continue;
      if (sla !== 'ALL' && r.slaStatus !== sla) continue;
      if (regime !== 'ALL' && r.regimeId !== regime) continue;
      if (q) {
        const hay = `${r.id} ${r.store} ${r.dc} ${r.supplier} ${r.region} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      out.push(r);
      totalRev += r.revenue;
      totalPal += r.pallets;
      totalCost += r.deliveryCost;
      if (r.slaStatus !== 'Dock Delay') onTimeCount++;
    }

    const factor = sortDir === 'ascending' ? 1 : -1;
    const isNum = sortKey === 'pallets' || sortKey === 'revenue' || sortKey === 'costPct';
    out.sort((a, b) =>
      isNum ? factor * (a[sortKey] - b[sortKey]) : factor * collator.compare(String(a[sortKey]), String(b[sortKey]))
    );

    return {
      filtered: out,
      queryMs: (performance.now() - t0).toFixed(1),
      summary: {
        totalRev,
        totalPal,
        avgCostPct: totalRev > 0 ? ((totalCost / totalRev) * 100).toFixed(2) : '0.00',
        onTimePct: out.length > 0 ? ((onTimeCount / out.length) * 100).toFixed(1) : '0.0',
      },
    };
  }, [rows, roleCfg.id, region, sla, regime, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageSlice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const activeColumns = ALL_COLUMNS.filter((c) => visibleCols[c.key]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'ascending' ? 'descending' : 'ascending'));
    } else {
      setSortKey(key);
      setSortDir('ascending');
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    if (!roleCfg.canExportCsv) return;
    const headers = ['TRX_ID', 'Date', 'DC', 'Store', 'Region', 'Regime', 'Supplier', 'Pallets', 'Revenue_EUR', 'Cost_Pct', 'SLA'];
    const lines = [headers.join(',')];
    for (const r of filtered.slice(0, 5000)) {
      lines.push(
        [
          r.id,
          r.date,
          r.dc,
          `"${r.store}"`,
          `"${r.region}"`,
          `"${r.regime}"`,
          `"${r.supplier}"`,
          r.pallets,
          roleCfg.canViewFinancials ? r.revenue : 'MASKED',
          roleCfg.canViewFinancials ? r.costPct : 'MASKED',
          r.slaStatus,
        ].join(',')
      );
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex_virtual_matrix_${filtered.length}_rows.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Live Filtered Aggregate Strip (Updates in <10ms on every keystroke/filter) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Filtered Revenue</div>
            <div className="kpi-num text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {roleCfg.canViewFinancials ? fmtEur(summary.totalRev) : 'RLS Masked'}
            </div>
          </div>
          <DollarSign className="w-5 h-5 text-cyan-500 opacity-80" />
        </div>
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Filtered Pallets</div>
            <div className="kpi-num text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
              {summary.totalPal.toLocaleString()} PAL
            </div>
          </div>
          <Package className="w-5 h-5 text-sky-500 opacity-80" />
        </div>
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Weighted Cost-to-Serve</div>
            <div className="kpi-num text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
              {roleCfg.canViewFinancials ? `${summary.avgCostPct}%` : 'RLS'}
            </div>
          </div>
          <Truck className="w-5 h-5 text-amber-500 opacity-80" />
        </div>
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Filtered On-Time SLA</div>
            <div className="kpi-num text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {summary.onTimePct}%
            </div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-emerald-500 opacity-80" />
        </div>
      </div>

      {/* Canonical TableActions Bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-[#171b26] border border-[var(--border-subtle)]">
            {[
              { id: 'ALL', label: 'All Regimes' },
              { id: 'frozen', label: '-18°C Frozen' },
              { id: 'fresh', label: '+4°C Fresh' },
              { id: 'ambient', label: 'Ambient' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setRegime(chip.id);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-all ${
                  regime === chip.id
                    ? 'bg-white dark:bg-[#0c0f16] text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by region"
            value={region}
            onChange={(e) => { setRegion(e.target.value); setPage(1); }}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-xs font-medium text-slate-700 dark:text-slate-200 outline-none focus:border-sky-500"
          >
            <option value="ALL">All Regions</option>
            <option value="North Corridor">North Corridor</option>
            <option value="Central Hub">Central Hub</option>
            <option value="South Adriatic">South Adriatic</option>
            <option value="West Alpine">West Alpine</option>
            <option value="East Danube">East Danube</option>
          </select>

          <select
            aria-label="Filter by SLA status"
            value={sla}
            onChange={(e) => { setSla(e.target.value); setPage(1); }}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-xs font-medium text-slate-700 dark:text-slate-200 outline-none focus:border-sky-500"
          >
            <option value="ALL">All SLA</option>
            <option value="Delivered">Delivered</option>
            <option value="On Schedule">On Schedule</option>
            <option value="In Transit">In Transit</option>
            <option value="Dock Delay">Dock Delay</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search Store, Supplier, ID…"
              className="pl-8 pr-3 py-1.5 w-52 sm:w-60 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-sky-500"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setColMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-slate-50 dark:bg-[#171b26] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500/40"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Columns
            </button>
            {colMenuOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setColMenuOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-48 z-40 rounded-xl border border-[var(--border-subtle)] bg-white dark:bg-[#11141d] shadow-xl p-2 space-y-1">
                  {ALL_COLUMNS.map((c) => (
                    <label
                      key={c.key}
                      className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#171b26] text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={visibleCols[c.key]}
                        onChange={() => setVisibleCols((prev) => ({ ...prev, [c.key]: !prev[c.key] }))}
                        className="accent-sky-500"
                      />
                      <span className="text-slate-700 dark:text-slate-200">{c.label}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={!roleCfg.canExportCsv}
            onClick={handleExportCsv}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              roleCfg.canExportCsv
                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            {roleCfg.canExportCsv ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            Export CSV
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm overflow-hidden">
        <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-slate-50/70 dark:bg-[#131722] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-900 dark:text-white">{filtered.length.toLocaleString()}</strong> of{' '}
            {rows.length.toLocaleString()} virtual rows • Click any row to open detail drawer
          </span>
          <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            Client Filter &amp; Aggregate: {queryMs} ms
          </span>
        </div>

        <div tabIndex={0} role="region" aria-label="Cost-to-Serve transaction matrix" className="overflow-auto max-h-[500px]">
          <table className="w-full min-w-[840px] border-separate border-spacing-0 text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[#131722]">
              <tr>
                {activeColumns.map((col) => {
                  const isSorted = sortKey === col.key;
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={isSorted ? sortDir : undefined}
                      className="border-b border-[var(--border-subtle)] p-0 text-left"
                    >
                      <button
                        type="button"
                        aria-description="Sortable"
                        onClick={() => handleSort(col.key)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/5 transition-colors"
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortDir === 'ascending' ? (
                            <ArrowUp className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          ) : (
                            <ArrowDown className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          )
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-35 shrink-0" />
                        )}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {pageSlice.map((r) => {
                const slaCls =
                  r.slaStatus === 'Delivered' || r.slaStatus === 'On Schedule'
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                    : r.slaStatus === 'Dock Delay'
                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20'
                    : 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20';

                const costBarW = Math.min(100, Math.round((r.costPct / 28) * 100));

                return (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedRow(r)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-[#191e2c] transition-colors"
                  >
                    {visibleCols.id && (
                      <th scope="row" className="px-3.5 py-2.5 text-left font-mono text-[11.5px] font-semibold text-sky-600 dark:text-sky-400 whitespace-nowrap">
                        {r.id}
                      </th>
                    )}
                    {visibleCols.date && (
                      <td className="px-3.5 py-2.5 font-mono text-[11.5px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {r.date}
                      </td>
                    )}
                    {visibleCols.store && (
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <span className="font-semibold text-slate-900 dark:text-white">{r.store}</span>
                        <span className="ml-1.5 text-[10.5px] text-slate-400">({r.dc})</span>
                      </td>
                    )}
                    {visibleCols.region && (
                      <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {r.region}
                      </td>
                    )}
                    {visibleCols.regime && (
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#171b26] border border-[var(--border-subtle)] text-[11px] font-medium">
                          {r.regime}
                        </span>
                      </td>
                    )}
                    {visibleCols.supplier && (
                      <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {r.supplier}
                      </td>
                    )}
                    {visibleCols.pallets && (
                      <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {r.pallets} PAL
                      </td>
                    )}
                    {visibleCols.revenue && (
                      <td className="px-3.5 py-2.5 font-mono font-semibold whitespace-nowrap">
                        {roleCfg.canViewFinancials ? (
                          <span className="text-slate-900 dark:text-white">{fmtEur(r.revenue)}</span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10.5px]">
                            *** Masked ***
                          </span>
                        )}
                      </td>
                    )}
                    {visibleCols.costPct && (
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {roleCfg.canViewFinancials ? (
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11.5px] font-semibold w-12">{r.costPct}%</span>
                            <div className="w-14 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${r.costPct > 18 ? 'bg-amber-500' : 'bg-cyan-500'}`}
                                style={{ width: `${costBarW}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10.5px] font-mono">
                            RLS
                          </span>
                        )}
                      </td>
                    )}
                    {visibleCols.slaStatus && (
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md border text-[10.5px] font-bold ${slaCls}`}>
                          {r.slaStatus}
                        </span>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] bg-slate-50/70 dark:bg-[#131722] flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            Page <strong className="text-slate-900 dark:text-white">{safePage}</strong> of {totalPages.toLocaleString()}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-white dark:bg-[#171b26] disabled:opacity-40 font-semibold"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-white dark:bg-[#171b26] disabled:opacity-40 font-semibold"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row Detail Slide-Over Drawer */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedRow(null)} />
          <div className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#11141d] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col animate-fadeIn">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <div className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">{selectedRow.id}</div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {selectedRow.store} — Dispatch Detail
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                  <div className="text-slate-400 flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Origin DC</div>
                  <div className="font-bold text-sm mt-1">{selectedRow.dc}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                  <div className="text-slate-400 flex items-center gap-1"><Package className="w-3.5 h-3.5" /> Volume</div>
                  <div className="font-mono font-bold text-sm mt-1">
                    {selectedRow.pallets} PAL ({selectedRow.units.toLocaleString()} u)
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                  <div className="text-slate-400 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Revenue</div>
                  <div className="font-mono font-bold text-sm mt-1 text-sky-600 dark:text-sky-400">
                    {roleCfg.canViewFinancials ? fmtEur(selectedRow.revenue) : 'Masked (RLS)'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)]">
                  <div className="text-slate-400">Cost-to-Serve %</div>
                  <div className="font-mono font-bold text-sm mt-1 text-emerald-600 dark:text-emerald-400">
                    {roleCfg.canViewFinancials ? `${selectedRow.costPct}% (€${selectedRow.costPerUnit}/u)` : 'Masked (RLS)'}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#171b26] border border-[var(--border-subtle)] space-y-2">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-sky-500" /> Data Lineage &amp; Governance
                </div>
                <div className="flex justify-between"><span className="text-slate-400">Supplier</span><span className="font-semibold">{selectedRow.supplier}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Category</span><span className="font-semibold">{selectedRow.category}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Regime</span><span className="font-semibold">{selectedRow.regime}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Region</span><span className="font-semibold">{selectedRow.region}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">SQL View</span><span className="font-mono text-[11px] text-sky-500">dbo.vw_Store_Cost_To_Serve</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
