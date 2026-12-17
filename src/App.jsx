import React, { useEffect, useState, useCallback } from 'react';
import { Sidebar, NAV_MODULES } from './components/Sidebar.jsx';
import { Header } from './components/Header.jsx';
import { CommandPalette } from './components/CommandPalette.jsx';
import { BlueprintDialog } from './components/BlueprintDialog.jsx';
import { OverviewView } from './views/OverviewView.jsx';
import { MatrixView } from './views/MatrixView.jsx';
import { SimulatorView } from './views/SimulatorView.jsx';
import { FleetMapView } from './views/FleetMapView.jsx';
import { WmsView } from './views/WmsView.jsx';
import { GovernanceView } from './views/GovernanceView.jsx';
import { packTabular, unpackTabular, measureSerializationSavings } from './tabular-pack.js';
import { getCachedDataset, setCachedDataset, clearAllCache } from './indexed-db-cache.js';
import { generateSyntheticTransactions, RBAC_ROLES } from './synthetic-data.js';

const DATASET_KEY = 'apex_virtual_transactions_25k_v2';

function fmtBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [role, setRole] = useState('architect');
  const [timeWindow, setTimeWindow] = useState('YTD');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [savings, setSavings] = useState(null);
  const [nextForceCold, setNextForceCold] = useState(true);
  const [telemetry, setTelemetry] = useState({
    layer: 'Initializing…',
    loadMs: '—',
    packSummary: 'Measuring…',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  const loadDataset = useCallback(async (forceCold = false) => {
    if (forceCold) await clearAllCache();

    const cached = await getCachedDataset(DATASET_KEY);
    let dataRows;
    let layer;
    let loadMs;

    if (cached && cached.payload) {
      const t0 = performance.now();
      dataRows = unpackTabular(cached.payload);
      loadMs = (cached.elapsedMs + (performance.now() - t0)).toFixed(1);
      layer = cached.layer;
    } else {
      const t0 = performance.now();
      dataRows = generateSyntheticTransactions(25000);
      const packed = packTabular(dataRows);
      await setCachedDataset(DATASET_KEY, packed);
      loadMs = (performance.now() - t0).toFixed(1);
      layer = 'Cold Generate + L2 Write';
    }

    const s = measureSerializationSavings(dataRows);
    setRows(dataRows);
    setSavings(s);
    setTelemetry({
      layer,
      loadMs,
      packSummary: `${fmtBytes(s.packedBytes)} (-${s.savingsPct}% vs JSON)`,
    });
  }, []);

  useEffect(() => {
    loadDataset(false);
  }, [loadDataset]);

  const roleCfg = RBAC_ROLES[role];

  const handleRoleChange = useCallback(
    (newRole) => {
      setRole(newRole);
      const cfg = RBAC_ROLES[newRole];
      if (cfg && cfg.permissions[activeTab] === false) {
        setActiveTab('matrix');
      }
    },
    [activeTab]
  );

  const handleSelectTab = useCallback((id) => {
    if (id === '__OPEN_CMD__') {
      setCmdOpen(true);
      return;
    }
    setActiveTab(id);
  }, []);

  const handleBenchmark = useCallback(async () => {
    await loadDataset(nextForceCold);
    setNextForceCold((prev) => !prev);
  }, [loadDataset, nextForceCold]);

  return (
    <div className="min-h-screen flex bg-[var(--surface-canvas)] text-[var(--foreground)] transition-colors duration-200">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        roleCfg={roleCfg}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((c) => !c)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          role={role}
          onChangeRole={handleRoleChange}
          timeWindow={timeWindow}
          onChangeTimeWindow={setTimeWindow}
          telemetry={telemetry}
          onBenchmark={handleBenchmark}
          onOpenCommand={() => setCmdOpen(true)}
          onOpenBlueprint={() => setBlueprintOpen(true)}
          onOpenMobile={() => setIsMobileOpen(true)}
        />

        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1600px] w-full mx-auto pb-20 lg:pb-8">
          {activeTab === 'overview' && (
            <OverviewView
              rows={rows}
              roleCfg={roleCfg}
              isDark={isDark}
              timeWindow={timeWindow}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'matrix' && <MatrixView rows={rows} roleCfg={roleCfg} />}
          {activeTab === 'simulator' && <SimulatorView isDark={isDark} />}
          {activeTab === 'fleet' && <FleetMapView isDark={isDark} />}
          {activeTab === 'wms' && <WmsView />}
          {activeTab === 'governance' && (
            <GovernanceView activeRole={role} onChangeRole={handleRoleChange} />
          )}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-subtle)] bg-white/95 dark:bg-[#0c0f16]/95 backdrop-blur-xl px-2 py-1.5 flex items-center justify-around">
          {NAV_MODULES.slice(0, 5).map((m) => {
            const Icon = m.icon;
            const active = activeTab === m.id;
            const allowed = roleCfg.permissions[m.id] !== false;
            return (
              <button
                key={m.id}
                type="button"
                disabled={!allowed}
                onClick={() => setActiveTab(m.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                  active
                    ? 'text-sky-600 dark:text-sky-400'
                    : allowed
                    ? 'text-slate-500 dark:text-slate-400'
                    : 'text-slate-400 opacity-35'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{m.badge}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onSelectTab={handleSelectTab}
        onChangeRole={handleRoleChange}
        onBenchmark={handleBenchmark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenBlueprint={() => setBlueprintOpen(true)}
        isDark={isDark}
        roleCfg={roleCfg}
      />

      <BlueprintDialog
        isOpen={blueprintOpen}
        onClose={() => setBlueprintOpen(false)}
        savings={savings}
        telemetry={telemetry}
      />
    </div>
  );
}
