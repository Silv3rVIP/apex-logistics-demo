import React, { useState } from 'react';
import {
  LayoutDashboard,
  Table2,
  MapPin,
  Warehouse,
  SlidersHorizontal,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Star,
  Lock,
  Layers,
  X,
  ExternalLink,
} from 'lucide-react';

export const NAV_MODULES = [
  {
    id: 'overview',
    label: 'Executive Overview',
    shortDesc: 'KPI Brief, Recharts & Quarantine',
    category: 'Executive',
    icon: LayoutDashboard,
    badge: 'Live',
  },
  {
    id: 'matrix',
    label: 'Cost-to-Serve Matrix',
    shortDesc: '25,000 Rows • Sub-2MB Pack',
    category: 'Analytics & Matrix',
    icon: Table2,
    badge: '25k',
  },
  {
    id: 'simulator',
    label: 'ROI & Flow Simulator',
    shortDesc: 'Growth & Multi-Temp Modeling',
    category: 'Analytics & Matrix',
    icon: SlidersHorizontal,
    badge: 'Sim',
  },
  {
    id: 'fleet',
    label: 'Live Fleet GPS Map',
    shortDesc: 'Leaflet GIS • Cold-Chain OTP',
    category: 'Live Operations',
    icon: MapPin,
    badge: 'GPS',
  },
  {
    id: 'wms',
    label: 'Warehouse CAD & WMS',
    shortDesc: '2D / Isometric Heatmap & Docks',
    category: 'Live Operations',
    icon: Warehouse,
    badge: 'CAD',
  },
  {
    id: 'governance',
    label: 'RBAC, Auth & ETL Audit',
    shortDesc: 'Role Matrix, JWT & RefreshLog',
    category: 'Governance',
    icon: ShieldCheck,
    badge: 'IAM',
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  roleCfg,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}) {
  const [pinnedIds, setPinnedIds] = useState(['overview', 'matrix']);
  const effectiveCollapsed = isCollapsed && !isMobileOpen;

  const togglePin = (id, e) => {
    e.stopPropagation();
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const categories = ['Executive', 'Analytics & Matrix', 'Live Operations', 'Governance'];

  const renderItem = (item, keyPrefix = '') => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    const allowed = roleCfg.permissions[item.id] !== false;
    const isPinned = pinnedIds.includes(item.id);

    return (
      <div
        key={`${keyPrefix}${item.id}`}
        className={`group flex items-center rounded-xl transition-all duration-150 ${
          isActive
            ? 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border border-sky-500/25 shadow-sm'
            : allowed
            ? 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#171b26] border border-transparent'
            : 'text-slate-400 dark:text-slate-600 opacity-55 border border-transparent'
        }`}
      >
        <button
          type="button"
          disabled={!allowed}
          onClick={() => {
            if (!allowed) return;
            onSelectTab(item.id);
            onCloseMobile();
          }}
          title={effectiveCollapsed ? `${item.label} — ${item.shortDesc}` : undefined}
          className={`flex items-center flex-1 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl ${
            effectiveCollapsed ? 'justify-center py-2.5 px-0' : 'gap-2.5 px-2.5 py-2'
          } ${!allowed ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-500 dark:text-sky-400' : ''}`} />
          {!effectiveCollapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-semibold truncate leading-tight">{item.label}</div>
              <div className="text-[10.5px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                {item.shortDesc}
              </div>
            </div>
          )}
          {!effectiveCollapsed && (
            <div className="flex items-center gap-1 shrink-0">
              {!allowed ? (
                <Lock className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <span
                  className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300'
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>
          )}
        </button>

        {!effectiveCollapsed && allowed && (
          <button
            type="button"
            onClick={(e) => togglePin(item.id, e)}
            aria-label={isPinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
            className={`mr-1.5 p-1 rounded-md transition-opacity ${
              isPinned
                ? 'opacity-100 text-amber-500'
                : 'opacity-0 group-hover:opacity-70 hover:!opacity-100 text-slate-400'
            }`}
          >
            <Star className={`w-3 h-3 ${isPinned ? 'fill-amber-500' : ''}`} />
          </button>
        )}
      </div>
    );
  };

  const sidebarContent = (
    <aside
      className={`h-full flex flex-col border-r border-[var(--border-subtle)] bg-white dark:bg-[#0c0f16] transition-all duration-200 ${
        effectiveCollapsed ? 'w-[70px]' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 px-3 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
        <div className={`flex items-center gap-2.5 min-w-0 ${effectiveCollapsed ? 'mx-auto' : ''}`}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-400 text-white flex items-center justify-center shadow-sm shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          {!effectiveCollapsed && (
            <div className="min-w-0">
              <div className="text-[13px] font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                Apex Logistics
              </div>
              <div className="text-[10px] font-mono font-semibold text-sky-600 dark:text-sky-400 truncate">
                VIRTUAL BI SANDBOX
              </div>
            </div>
          )}
        </div>

        {isMobileOpen ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        ) : !effectiveCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {/* Expand button when collapsed */}
      {effectiveCollapsed && (
        <div className="px-2 pt-2 flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Scroll Body */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {!effectiveCollapsed && pinnedIds.length > 0 && (
          <div className="space-y-1">
            <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-amber-500/90 flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-500" /> Pinned
            </div>
            {NAV_MODULES.filter((m) => pinnedIds.includes(m.id)).map((m) => renderItem(m, 'pin-'))}
          </div>
        )}

        {categories.map((cat) => {
          const items = NAV_MODULES.filter((m) => m.category === cat);
          return (
            <div key={cat} className="space-y-1">
              {!effectiveCollapsed && (
                <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {cat}
                </div>
              )}
              {items.map((m) => renderItem(m))}
            </div>
          );
        })}
      </div>

      {/* Author / Portfolio Card */}
      <div className="p-2.5 border-t border-[var(--border-subtle)] shrink-0">
        {effectiveCollapsed ? (
          <a
            href="https://www.linkedin.com/in/silvio-sulji%C4%87/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 mx-auto rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-center text-xs font-extrabold text-sky-500"
            title="Built by Silvio Suljić"
          >
            SS
          </a>
        ) : (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#11141d] border border-[var(--border-subtle)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-900 dark:text-white">Silvio Suljić</span>
              <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Synthetic v2
              </span>
            </div>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-snug">
              Senior Data Engineer &amp; Full-Stack Architect • 0% proprietary data.
            </p>
            <a
              href="https://www.linkedin.com/in/silvio-sulji%C4%87/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              View LinkedIn Profile <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">{sidebarContent}</div>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
