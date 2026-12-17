"use client";

import React, { useMemo, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "@/components/ui/tooltip";
import {
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Tv,
  Star,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { useNavigation } from "@/lib/navigation-context";
import { usePermissions } from "@/lib/permissions-context";
import { prefetchRouteData } from "@/lib/route-preloader";

const PINNED_STORAGE_KEY = "logistika_pinned_modules_v1";
const COLLAPSED_CATS_KEY = "logistika_collapsed_nav_cats_v1";

export function Sidebar({
  isCollapsed = false,
  onToggleCollapse = () => {},
  isMobileOpen = false,
  onCloseMobile = () => {},
}) {
  const pathname = usePathname();
  const { navItems, siteConfig } = useNavigation();
  const { canView } = usePermissions();

  // Na mobilnom/tabletu kad je drawer otvoren, sidebar je uvijek proširen (nikada 68px traka bez labela)
  const effectiveCollapsed = isCollapsed && !isMobileOpen;

  const [pinnedIds, setPinnedIds] = useState([]);
  const [collapsedCats, setCollapsedCats] = useState({});

  useEffect(() => {
    try {
      const savedPins = JSON.parse(localStorage.getItem(PINNED_STORAGE_KEY) || "[]");
      if (Array.isArray(savedPins)) setPinnedIds(savedPins);
      const savedCats = JSON.parse(localStorage.getItem(COLLAPSED_CATS_KEY) || "{}");
      if (savedCats && typeof savedCats === "object") setCollapsedCats(savedCats);
    } catch {}
  }, []);

  const togglePin = useCallback((id, e) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleCategory = useCallback((cat) => {
    setCollapsedCats((prev) => {
      const next = { ...prev, [cat]: !prev[cat] };
      try {
        localStorage.setItem(COLLAPSED_CATS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const sourceItems = navItems && navItems.length > 0 ? navItems : NAVIGATION_ITEMS;

  // Sortiranje + RBAC filtriranje prema matrici dozvola uloge
  const sortedNavItems = useMemo(() => {
    return [...sourceItems]
      .filter((item) => item.isVisible !== false && canView(item.id))
      .sort((a, b) => {
        const aDisabled = a.isDisabled ? 1 : 0;
        const bDisabled = b.isDisabled ? 1 : 0;
        if (aDisabled !== bDisabled) return aDisabled - bDisabled;
        return (a.order || 0) - (b.order || 0);
      });
  }, [sourceItems, canView]);

  const pinnedItems = useMemo(() => {
    if (!pinnedIds.length) return [];
    const byId = new Map(sortedNavItems.map((i) => [i.id, i]));
    return pinnedIds.map((id) => byId.get(id)).filter((i) => i && !i.isDisabled);
  }, [pinnedIds, sortedNavItems]);

  const groupedActive = useMemo(() => {
    const active = sortedNavItems.filter((i) => !i.isDisabled);
    const groups = [];
    const map = new Map();
    for (const item of active) {
      const cat = item.category || "Ostali Moduli";
      if (!map.has(cat)) {
        const entry = { category: cat, items: [] };
        map.set(cat, entry);
        groups.push(entry);
      }
      map.get(cat).items.push(item);
    }
    return groups;
  }, [sortedNavItems]);

  const disabledItems = useMemo(() => sortedNavItems.filter((i) => Boolean(i.isDisabled)), [sortedNavItems]);

  const renderNavItem = (item, keyPrefix = "") => {
    const itemBasePath = item.path.split("?")[0];
    const isActive = pathname === item.path || pathname === itemBasePath;
    const isReady = item.isReady === true;
    const isDisabled = Boolean(item.isDisabled);
    const isPinned = pinnedIds.includes(item.id);

    const linkClass = `flex items-center flex-1 min-w-0 h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl ${
      effectiveCollapsed ? "justify-center px-0" : "px-2 py-1.5"
    }`;

    const linkInner = (
      <>
        {/* Ikona modula */}
        <span
          className={`flex items-center justify-center w-6 h-6 rounded-lg flex-shrink-0 transition-colors ${
            isDisabled
              ? "text-slate-400 dark:text-slate-600"
              : isActive
              ? "text-sky-600 dark:text-sky-400"
              : isReady
              ? "text-slate-500 dark:text-slate-400 group-hover/nav:text-sky-600 dark:group-hover/nav:text-sky-400"
              : "text-amber-600 dark:text-amber-400"
          }`}
        >
          {item.icon}
        </span>

        {/* Tekst i badge */}
        <div
          className={`flex items-center justify-between min-w-0 flex-1 overflow-hidden transition-all duration-200 whitespace-nowrap ${
            effectiveCollapsed
              ? "max-w-0 opacity-0 pointer-events-none"
              : "max-w-[175px] opacity-100 ml-2"
          }`}
        >
          <span className="truncate flex-1 text-left">{item.navTitle}</span>

          {isDisabled ? (
            <span className="text-[8.5px] font-mono px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800/60 text-slate-500 ml-1 shrink-0">
              N/A
            </span>
          ) : item.badge ? (
            <span
              className={`text-[9px] font-mono px-1.5 py-0.5 rounded ml-1 shrink-0 ${
                isActive
                  ? "bg-sky-500/15 text-sky-800 dark:text-sky-200"
                  : "bg-[var(--surface-elevated)] text-slate-500 dark:text-slate-400"
              }`}
            >
              {item.badge}
            </span>
          ) : null}
        </div>
      </>
    );

    const rowContainerClass = `group/nav flex items-center rounded-xl text-xs font-medium transition-colors duration-150 relative ${
      isDisabled
        ? "opacity-40 cursor-not-allowed text-slate-400 dark:text-slate-600 bg-transparent select-none"
        : isActive
        ? "bg-sky-50 text-sky-900 border border-sky-200/80 font-semibold dark:bg-sky-500/15 dark:text-sky-100 dark:border-sky-500/30"
        : "text-slate-600 dark:text-slate-400 hover:bg-[var(--surface-elevated)] hover:text-slate-900 dark:hover:text-white border border-transparent"
    } ${effectiveCollapsed ? "justify-center h-9 w-9 mx-auto" : "h-9 pr-1"}`;

    const itemElement = (
      <div key={`${keyPrefix}${item.id}`} className={rowContainerClass}>
        {isDisabled ? (
          <div className={`${linkClass} cursor-not-allowed`}>{linkInner}</div>
        ) : item.isExternal ? (
          <a
            href={item.path}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onCloseMobile}
            className={linkClass}
          >
            {linkInner}
          </a>
        ) : (
          <Link
            href={item.path}
            prefetch={false}
            onClick={onCloseMobile}
            onMouseEnter={() => prefetchRouteData(item.path)}
            onTouchStart={() => prefetchRouteData(item.path)}
            className={linkClass}
          >
            {linkInner}
          </Link>
        )}

        {/* Zvjezdica za favorite kao validan HTML5 sibling van <Link>/<a>, vidljiva i na touch ekranima */}
        {!isDisabled && !effectiveCollapsed && (
          <button
            type="button"
            onClick={(e) => togglePin(item.id, e)}
            aria-label={isPinned ? `Ukloni ${item.navTitle} iz favorita` : `Dodaj ${item.navTitle} u favorite`}
            aria-pressed={isPinned}
            title={isPinned ? "Ukloni iz favorita" : "Prikači u Moje Favorite"}
            className={`p-1 rounded-md transition-opacity cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:opacity-100 ${
              isPinned
                ? "text-amber-500 opacity-100"
                : "text-slate-400 opacity-70 sm:opacity-0 sm:group-hover/nav:opacity-100 hover:text-amber-500"
            }`}
          >
            <Star className={`w-3 h-3 ${isPinned ? "fill-amber-400" : ""}`} />
          </button>
        )}
      </div>
    );

    return (
      <Tooltip
        key={`${keyPrefix}${item.id}`}
        content={
          <div className="px-1.5 py-1 max-w-xs text-left">
            <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center justify-between gap-2">
              <span className="truncate">{item.pageTitle}</span>
              {item.badge && (
                <span className="text-[9px] font-mono px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {item.badge}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
              {item.subtitle}
            </p>
            <div className="mt-1.5 pt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9px] font-mono">
              <span className={isDisabled ? "text-slate-400" : isReady ? "text-emerald-500 font-semibold" : "text-amber-500 font-semibold"}>
                {isDisabled ? "Nije dostupno" : isReady ? "● Fabric Live" : "● Demo"}
              </span>
              <span className="text-slate-400">{item.path}</span>
            </div>
          </div>
        }
        placement="right"
        delay={100}
        isDisabled={!effectiveCollapsed}
      >
        {itemElement}
      </Tooltip>
    );
  };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-200"
        />
      )}

      <aside
        aria-label="Glavna navigacija"
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-[var(--surface-card)] border-r border-[var(--border-subtle)] transition-[width,transform] duration-300 ease-in-out shadow-xl lg:shadow-none overflow-hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${effectiveCollapsed ? "w-[68px]" : "w-64"}`}
      >
        {/* Brand Header */}
        <div className="h-14 flex items-center px-3 border-b border-[var(--border-subtle)] overflow-hidden flex-shrink-0">
          <div className="w-full flex items-center justify-between overflow-hidden">
            <button
              type="button"
              onClick={isMobileOpen ? onCloseMobile : onToggleCollapse}
              aria-label={effectiveCollapsed ? "Proširi navigaciju" : "Skupi navigaciju"}
              title={effectiveCollapsed ? "Proširi navigaciju" : "Skupi navigaciju"}
              className="flex items-center gap-2.5 overflow-hidden min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-500 flex items-center justify-center text-white shadow-sm flex-shrink-0 group-hover:scale-105 transition-transform">
                <Layers className="w-4.5 h-4.5" />
              </div>
              <div
                className={`flex flex-col min-w-0 transition-all duration-200 whitespace-nowrap overflow-hidden ${
                  effectiveCollapsed ? "max-w-0 opacity-0 pointer-events-none" : "max-w-[155px] opacity-100"
                }`}
              >
                <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {siteConfig?.appTitle || "SQL-LOGISTIKA"}
                </span>
                <span className="text-[10px] font-medium tracking-wider text-sky-600 dark:text-sky-400 uppercase font-mono">
                  Apex Distribucija
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={isMobileOpen ? onCloseMobile : onToggleCollapse}
              aria-label={effectiveCollapsed ? "Proširi navigaciju" : "Skupi navigaciju"}
              title={effectiveCollapsed ? "Proširi navigaciju" : "Skupi navigaciju"}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-[var(--surface-elevated)] transition-colors flex-shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                effectiveCollapsed ? "hidden" : "block"
              }`}
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lista navigacije sa Favoritima i sklopivim kategorijama */}
        <nav className="flex-1 overflow-y-auto py-2.5 px-2 space-y-2 no-scrollbar overflow-x-hidden">
          {/* Sekcija: Moji Favoriti */}
          {pinnedItems.length > 0 && (
            <div className="space-y-0.5 pb-1.5 border-b border-[var(--border-subtle)]">
              {!effectiveCollapsed && (
                <div className="px-2 py-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Star className="w-3 h-3 fill-amber-400" />
                  <span>Moji Favoriti</span>
                </div>
              )}
              {pinnedItems.map((item) => renderNavItem(item, "pin_"))}
            </div>
          )}

          {/* Grupisane i sklopive kategorije */}
          {groupedActive.map(({ category, items }) => {
            const isCatCollapsed = !effectiveCollapsed && Boolean(collapsedCats[category]);
            const hasActiveInside = items.some((i) => pathname === i.path || pathname === i.path.split("?")[0]);

            return (
              <div key={category} className="space-y-0.5">
                {!effectiveCollapsed && (
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className="w-full px-2 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  >
                    <span className="truncate flex items-center gap-1.5">
                      {category}
                      {hasActiveInside && isCatCollapsed && (
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                      )}
                    </span>
                    {isCatCollapsed ? (
                      <ChevronRight className="w-3 h-3 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3 h-3 shrink-0" />
                    )}
                  </button>
                )}

                {!isCatCollapsed && (
                  <div className="space-y-0.5">
                    {items.map((item) => renderNavItem(item))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Onemogućeni / u pripremi moduli */}
          {disabledItems.length > 0 && (
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-0.5">
              {!effectiveCollapsed && (
                <span className="text-[9.5px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-600 block px-2 pb-1">
                  U pripremi
                </span>
              )}
              {disabledItems.map((item) => renderNavItem(item))}
            </div>
          )}
        </nav>

        {/* Footer sa TV prečicom */}
        <div className="p-2 border-t border-[var(--border-subtle)] flex-shrink-0 space-y-1.5">
          <Tooltip content="TV Izvještaj za Direkciju Logistike (/tv)" placement="right" delay={100} isDisabled={!effectiveCollapsed}>
            <Link
              href="/tv"
              prefetch={false}
              onClick={onCloseMobile}
              className={`flex items-center rounded-xl text-xs font-medium transition-colors text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300 border border-transparent hover:border-sky-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                effectiveCollapsed ? "justify-center h-9 w-9 mx-auto" : "px-2.5 h-9 gap-2.5"
              }`}
            >
              <Tv className="w-4 h-4 text-sky-500 shrink-0" />
              {!effectiveCollapsed && (
                <>
                  <span className="truncate flex-1">TV Komandni Centar</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400">
                    55&quot;
                  </span>
                </>
              )}
            </Link>
          </Tooltip>
          {effectiveCollapsed ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Proširi navigaciju"
                title="Proširi navigaciju"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-2 py-1 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              <span>v2.0 LIVE</span>
              <button
                type="button"
                onClick={isMobileOpen ? onCloseMobile : onToggleCollapse}
                aria-label="Skupi navigaciju"
                className="p-1 rounded-md hover:bg-[var(--surface-elevated)] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
