"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import {
  RefreshCw,
  Sun,
  Moon,
  User,
  ShieldCheck,
  LayoutDashboard,
  Menu,
  Search,
  Sparkles,
  Bell,
  X,
  Globe,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/lib/i18n-context";
import { useAuth } from "@/lib/auth-context";
import { useRefresh } from "@/lib/refresh-context";
import { HealthPopover } from "@/components/HealthPopover";
import { UserProfileModal } from "@/components/auth/UserProfileModal";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { AnomalyAlertPopover } from "@/components/notifications/AnomalyAlertPopover";
import { openCommandPalette } from "@/components/CommandPalette";
import { getRouteInfo, NAVIGATION_ITEMS } from "@/config/navigation";
import { useNavigation } from "@/lib/navigation-context";
import { getModuleChanges } from "@/lib/module-changes";

export function Header({ onOpenMobile, onOpenCommandPalette }) {
  const pathname = usePathname();
  const { toggleTheme, isDark } = useTheme();
  const { lang, setLang } = useLanguage();
  const { user, role, isAuthenticated } = useAuth();
  const { isRefreshing, triggerRefresh, healthStatus } = useRefresh();
  const { getRouteInfo: getDynamicRouteInfo, navItems, siteConfig } = useNavigation();
  const [isHealthOpen, setIsHealthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);

  const currentInfo = getDynamicRouteInfo ? getDynamicRouteInfo(pathname) : getRouteInfo(pathname);
  const sourceList = navItems && navItems.length > 0 ? navItems : NAVIGATION_ITEMS;
  const currentNavItem = sourceList.find(
    (n) => n.path === pathname || n.path.split("?")[0] === pathname
  );
  const moduleData = getModuleChanges(pathname);
  const isDemoModule = currentNavItem?.isReady === false;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[var(--border-subtle)] bg-white/95 dark:bg-[#0c0f16]/95 backdrop-blur-xl transition-colors duration-200">
      {/* Globalni Sistemski Baner Obavijesti */}
      {siteConfig?.globalBanner?.active && siteConfig?.globalBanner?.message && !isBannerDismissed && (
        <div
          className={`w-full py-1 px-3 sm:px-4 text-[11px] font-semibold flex items-center justify-between border-b transition-colors ${
            siteConfig.globalBanner.type === "warning"
              ? "bg-amber-500/15 border-amber-500/30 text-amber-900 dark:text-amber-200"
              : siteConfig.globalBanner.type === "alert"
              ? "bg-rose-500/15 border-rose-500/30 text-rose-900 dark:text-rose-200"
              : siteConfig.globalBanner.type === "success"
              ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-900 dark:text-emerald-200"
              : "bg-blue-500/15 border-blue-500/30 text-blue-900 dark:text-blue-200"
          }`}
        >
          <div className="flex items-center gap-2 truncate pr-2">
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{siteConfig.globalBanner.message}</span>
          </div>
          {siteConfig.globalBanner.dismissible !== false && (
            <button
              type="button"
              onClick={() => setIsBannerDismissed(true)}
              className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/10 shrink-0 text-current opacity-70 hover:opacity-100"
              aria-label="Zatvori obavijest"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="w-full px-2.5 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-4">
        {/* Lijevo: Čist kontekst stranice (bez vizuelnog šuma i stalnog treperenja) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {onOpenMobile && (
            <button
              type="button"
              onClick={onOpenMobile}
              className="hidden md:inline-flex lg:hidden p-1.5 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 touch-manipulation"
              aria-label="Otvori navigaciju"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-500 dark:from-sky-500/20 dark:to-cyan-500/20 text-white dark:text-sky-400 border border-transparent dark:border-sky-500/25 flex items-center justify-center flex-shrink-0 shadow-sm">
            {currentNavItem ? currentNavItem.icon : <LayoutDashboard className="w-4 h-4" />}
          </div>

          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
                {currentInfo.title}
              </h1>

              {/* Diskretni status za Demo modul (samo kad nije produkcijski) */}
              {isDemoModule && (
                <span
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 flex-shrink-0"
                  title="Modul je u statusu izrade sa demonstracijskim podacima"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Demo
                </span>
              )}

              {/* Diskretni indikator novosti modula (samo na desktopu, bez jakog kontrasta) */}
              {moduleData && moduleData.totalCount > 0 && (
                <Tooltip
                  content={`Dnevnik izmjena za ${currentInfo.title} (${moduleData.totalCount} izmjena)`}
                  placement="bottom"
                  delay={250}
                >
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("open-module-changes"))}
                    aria-label={`Dnevnik izmjena za ${currentInfo.title}`}
                    className="hidden md:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer flex-shrink-0"
                    title="Dnevnik izmjena za ovaj modul"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span className="font-mono text-[10px]">{moduleData.latestVersion || `${moduleData.totalCount}`}</span>
                  </button>
                </Tooltip>
              )}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal truncate leading-tight">
              {currentInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Desno: 5 jasnih, mirnih sistemskih akcija */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* 0. Odabir jezika (BS / EN) */}
          <div
            data-no-translate="true"
            role="group"
            aria-label="Language switcher (BS / EN)"
            className="inline-flex items-center h-8 p-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/80 shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1 hidden sm:inline-block" />
            <button
              type="button"
              onClick={() => setLang("bs")}
              className={`h-6 px-2 rounded-md text-[10.5px] font-mono font-bold transition-colors cursor-pointer ${
                lang === "bs"
                  ? "bg-sky-600 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              title="Bosanski jezik"
            >
              BS
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`h-6 px-2 rounded-md text-[10.5px] font-mono font-bold transition-colors cursor-pointer ${
                lang === "en"
                  ? "bg-sky-600 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              title="English language"
            >
              EN
            </button>
          </div>

          {/* 1. Brza pretraga & Command Palette (Ctrl+K) — dostupna i na mobitelu */}
          <button
            type="button"
            onClick={() => {
              if (onOpenCommandPalette) onOpenCommandPalette();
              else openCommandPalette();
            }}
            aria-label="Brza pretraga modula, artikala i PJ (Ctrl+K)"
            className="inline-flex items-center justify-center sm:justify-start gap-2 h-8 w-8 sm:w-auto sm:px-2.5 rounded-lg text-xs border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/70 hover:bg-[var(--surface-elevated)] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            title="Brza pretraga modula, artikala, PJ i komandi (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden lg:inline text-[11px]">Pretraga...</span>
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded text-[9.5px] font-mono bg-white dark:bg-[#11141d] border border-[var(--border-subtle)] text-slate-500 dark:text-slate-400">
              Ctrl K
            </kbd>
          </button>

          {/* 2. Ujedinjeni mirni Status-Pill (spaja Azure Fabric Live + realni Health status) */}
          <Tooltip content="Status Azure Fabric & DAX servisa (klik za dijagnostiku)" placement="bottom" delay={200}>
            <button
              type="button"
              onClick={() => setIsHealthOpen(true)}
              aria-label="Status Power BI i DAX servisa"
              className={`inline-flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                healthStatus === "offline"
                  ? "border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/15 text-rose-700 dark:text-rose-400"
                  : healthStatus === "degraded"
                  ? "border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  : "border-emerald-500/25 bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  healthStatus === "offline"
                    ? "bg-rose-500"
                    : healthStatus === "degraded"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
              />
              <span className="hidden md:inline font-mono text-[10.5px]">
                {healthStatus === "offline"
                  ? "Offline"
                  : healthStatus === "degraded"
                  ? "Kasni"
                  : pathname?.startsWith("/otp")
                  ? "Live OTP"
                  : "Fabric Live"}
              </span>
            </button>
          </Tooltip>

          {/* 3. Osvježi podatke */}
          <Tooltip content="Osvježi podatke sa servera" placement="bottom" delay={200}>
            <Button
              isIconOnly
              size="sm"
              variant="flat"
              isLoading={isRefreshing}
              onClick={triggerRefresh}
              aria-label="Potpuna sinhronizacija podataka"
              className="h-8 w-8 min-w-8 rounded-lg bg-[var(--surface-elevated)] text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 border border-[var(--border-subtle)]"
            >
              {!isRefreshing && <RefreshCw className="w-3.5 h-3.5" />}
            </Button>
          </Tooltip>

          {/* 4. Alarmi, Obavijesti & Tema */}
          <AnomalyAlertPopover />
          <NotificationCenter />

          <Tooltip content={isDark ? "Prebaci na svijetlu temu" : "Prebaci na tamnu temu"} placement="bottom" delay={200}>
            <Button
              isIconOnly
              size="sm"
              variant="flat"
              onClick={() => toggleTheme()}
              aria-label="Prebaci temu"
              className="h-8 w-8 min-w-8 rounded-lg bg-[var(--surface-elevated)] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-[var(--border-subtle)]"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
            </Button>
          </Tooltip>

          {/* 5. Korisnički profil */}
          <Tooltip
            content={
              isAuthenticated
                ? `Prijavljen: ${user?.displayName || user?.email} (${role})`
                : "Prijava korisnika"
            }
            placement="bottom"
            delay={200}
          >
            <Button
              isIconOnly
              size="sm"
              variant="flat"
              onClick={() => setIsProfileOpen(true)}
              aria-label="Prijava / Profil"
              className="h-8 w-8 min-w-8 p-0 rounded-lg overflow-hidden bg-[var(--surface-elevated)] text-slate-700 dark:text-slate-200 border border-[var(--border-subtle)]"
            >
              {isAuthenticated ? (
                user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Avatar"}
                    className="w-full h-full object-cover"
                    suppressHydrationWarning
                  />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                )
              ) : (
                <User className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              )}
            </Button>
          </Tooltip>
        </div>
      </div>

      {/* Health & User Profile Modals */}
      <HealthPopover isOpen={isHealthOpen} onClose={() => setIsHealthOpen(false)} />
      <UserProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </header>
  );
}
