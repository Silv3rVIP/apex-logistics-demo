"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Database,
  Activity,
  HardDrive,
  Zap,
  Send,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  LogIn,
  Users,
  GitCommit,
  TrendingUp,
  Clock,
  Calendar,
  Layers,
  Table2,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Server,
  Filter,
  Truck,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { DataTable } from "@/components/table";
import { DIAGNOSTIC_COLUMNS } from "@/config/tables";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import { usePermissions } from "@/lib/permissions-context";
import { LoginModal } from "@/components/auth/LoginModal";
import { UserRoleManagement } from "@/components/auth/UserRoleManagement";
import { RolePermissionsManagement } from "@/components/auth/RolePermissionsManagement";
import { PatchNotesTab } from "@/components/admin/PatchNotesTab";
import { DistributionPlanTab } from "@/components/admin/DistributionPlanTab";
import { ZonesSettingsTab } from "@/components/admin/ZonesSettingsTab";
import { PagesSettingsTab } from "@/components/admin/PagesSettingsTab";
import { useShareableState } from "@/lib/use-shareable-state";
import { sendTeamsKpiAlert, POWERBI_REPORT_URL } from "@/lib/teams-notifier";
import { ReportFooter } from "@/components/shared";
import {
  TOTAL_GROUPS_COUNT,
  TOTAL_COMMITS_COUNT,
  LATEST_VERSION,
} from "@/data/patchNotesData";
import { MASTER_TABLES_CATALOG } from "@/config/tableGovernance";

export function PostavkePage({ defaultTab = "zones" }) {
  const { getParam, syncToUrl } = useShareableState();
  const [rawTab, setRawTab] = useState(() => getParam("tab", defaultTab) || defaultTab);
  // Preusmjeravanje sa zastarjelog tab=tables na Server Status (fabric_diagnostics)
  const activeTab = rawTab === "tables" ? "fabric_diagnostics" : rawTab;
  const setActiveTab = useCallback((val) => {
    setRawTab(val);
    syncToUrl({ tab: val });
  }, [syncToUrl]);

  useEffect(() => {
    if (rawTab === "tables") {
      setActiveTab("fabric_diagnostics");
    }
  }, [rawTab, setActiveTab]);

  const { isAuthenticated, role } = useAuth();
  const { isAdminRole, canView } = usePermissions();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const [isChecking, setIsChecking] = useState(false);
  const [isRefreshingModel, setIsRefreshingModel] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [lastChecked, setLastChecked] = useState("");
  const [isOnline, setIsOnline] = useState(false);
  const [totalTodayNewRows, setTotalTodayNewRows] = useState(0);
  const [latestRefreshInfo, setLatestRefreshInfo] = useState(null);

  // Inicijalno stanje: tabele iz kanonskog kataloga tableGovernance
  const [tables, setTables] = useState(MASTER_TABLES_CATALOG);

  const runDiagnosticsAndLoadData = useCallback(async (isManual = false) => {
    setIsChecking(true);
    const t0 = performance.now();

    try {
      const url = `/api/matrix/admin?type=diagnostic${isManual ? "&force=true" : ""}&_t=${Date.now()}`;
      const resDiag = await fetch(url, {
        cache: "no-store",
        headers: { "Pragma": "no-cache", "Cache-Control": "no-cache" },
      }).then((r) => r.json());
      const t1 = performance.now();
      setLatencyMs(Math.round(t1 - t0));
      setIsOnline(true);

      if (resDiag.success && Array.isArray(resDiag.tables) && resDiag.tables.length > 0) {
        const liveMap = new Map();
        resDiag.tables.forEach((t) => {
          if (t.name) liveMap.set(t.name.toLowerCase(), t);
          if (t.id) liveMap.set(t.id.toLowerCase(), t);
        });

        // Garantovano spajanje svih tabela iz MASTER_TABLES_CATALOG
        const merged = MASTER_TABLES_CATALOG.map((cat) => {
          const live = liveMap.get(cat.name.toLowerCase()) || liveMap.get(cat.id.toLowerCase());
          return live ? { ...cat, ...live } : cat;
        });

        setTables(merged);
        if (resDiag.totalTodayNewRows !== undefined) {
          setTotalTodayNewRows(resDiag.totalTodayNewRows);
        }
        if (resDiag.latestRefresh) {
          setLatestRefreshInfo(resDiag.latestRefresh);
        }
        if (resDiag.diagnosticsRunAt) {
          setLastChecked(resDiag.diagnosticsRunAt);
        } else {
          setLastChecked(new Date().toLocaleTimeString("bs-BA"));
        }
      }
    } catch (err) {
      console.error("Admin diagnostic error:", err);
      setIsOnline(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  const handleTriggerModelRefresh = async (profile = "dimensions_only") => {
    setIsRefreshingModel(true);
    setRefreshMessage(null);
    try {
      const res = await fetch("/api/matrix/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "trigger_refresh", profile }),
      }).then((r) => r.json());

      if (res.success) {
        setRefreshMessage({ type: "success", text: res.message || "Osvježavanje uspješno pokrenuto na Fabric servisu." });
        setTimeout(() => runDiagnosticsAndLoadData(true), 3000);
      } else {
        setRefreshMessage({ type: "error", text: res.error || "Neuspjelo pokretanje osvježavanja." });
      }
    } catch (e) {
      setRefreshMessage({ type: "error", text: e.message || "Greška pri pozivu servera." });
    } finally {
      setIsRefreshingModel(false);
    }
  };

  // Pokretanje dijagnostike kada je aktivan tab Server Status
  useEffect(() => {
    if (activeTab === "fabric_diagnostics") {
      runDiagnosticsAndLoadData();
    }
  }, [activeTab, runDiagnosticsAndLoadData]);

  const totalInMemRows = useMemo(() => {
    return tables.reduce((acc, t) => acc + (t.rowCount || t.estimatedRows || 0), 0);
  }, [tables]);

  // Collapsible Row Details Renderer za VertiPaq tabele
  const renderDiagnosticExpandedRow = useCallback(({ row }) => {
    const dailyTrend = row.dailyTrend || [];
    const maxDayRows = Math.max(...dailyTrend.map((d) => d.rows || 0), 1);

    return (
      <div className="p-3 sm:p-4 bg-slate-50/80 dark:bg-[#12141e]/90 border-t border-slate-200/80 dark:border-slate-800/80 space-y-3">
        {/* Top Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{row.name}</span>
                <Badge
                  className={`text-[10px] px-2 py-0 border font-medium ${
                    row.type === "Incremental Fact"
                      ? "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30"
                      : row.type === "Full Dimension"
                      ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30"
                      : "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30"
                  }`}
                >
                  {row.type}
                </Badge>
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Pravilo osvježavanja: <span className="font-semibold text-slate-700 dark:text-slate-300">{row.policy}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {row.moduleUrl && (
              <Link
                href={row.moduleUrl}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-200/70 hover:bg-slate-300/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
              >
                <span>Otvori Modul</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* 7-Dnevni Trend Novih Redova ili Obavijest o Mjesečnoj Agregaciji */}
        {dailyTrend.length > 0 ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                7-Dnevni Trend Prirasta Redova (ETL Ingestija):
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400 text-[10px]">
                Zadnjih 7 dana
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {dailyTrend.map((item, idx) => {
                const heightPct = Math.max(12, Math.round((item.rows / maxDayRows) * 100));
                const isToday = idx === 0;
                return (
                  <div
                    key={item.day + item.date}
                    className={`p-2 rounded-lg border flex flex-col justify-between items-center text-center transition-colors ${
                      isToday
                        ? "bg-emerald-500/10 border-emerald-500/30 dark:bg-emerald-500/15"
                        : "bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>{item.day}</span>
                      <span className="text-[9px] text-slate-400">{item.date}</span>
                    </div>

                    <div className="w-full h-8 flex items-end justify-center my-1">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[28px] rounded-t-sm transition-all ${
                          isToday
                            ? "bg-gradient-to-t from-emerald-500 to-teal-400"
                            : "bg-gradient-to-t from-blue-500/70 to-cyan-400/80"
                        }`}
                      />
                    </div>

                    <div className="font-mono text-[10.5px] font-bold text-slate-800 dark:text-slate-200 truncate w-full">
                      {item.rows > 0 ? `+${new Intl.NumberFormat("bs-BA").format(item.rows)}` : "0"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : row.grain?.toLowerCase().includes("mjesec") ? (
          <div className="p-2.5 rounded-lg border border-amber-200/60 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
            <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              <strong>Mjesečni nivo agregacije:</strong> Tabela se procesira i osvježava na mjesečnom nivou (nema dnevni ETL prirast redova). Zadnji evidentirani obračunati mjesec u modelu je <strong>{row.maxDate}</strong>.
            </span>
          </div>
        ) : null}

        {/* SQL Meta Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs pt-1">
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">SQL Izvor:</span>
            <code className="text-[11px] font-mono text-slate-700 dark:text-slate-300 break-all">{row.sqlSource}</code>
          </div>
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">SQL Indeks:</span>
            <code className="text-[11px] font-mono text-purple-600 dark:text-purple-400 break-all">{row.sqlIndex}</code>
          </div>
          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Power BI Refresh Faza:</span>
            <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">{row.refreshStage}</span>
          </div>
        </div>
      </div>
    );
  }, []);



  return (
    <div className="flex flex-col flex-1 min-h-0 h-full gap-1 animate-fadeIn overflow-hidden">
      {/* Top Menu: WMS Zone, Tabele, Plan Distribucije, Korisnici, Server Status, Teams Notify, Patch Notes */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <TabsList className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto no-scrollbar w-full sm:w-auto max-w-full">
            {/* Tab: WMS Zone */}
            <TabsTrigger
              value="zones"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-blue-700 dark:data-[state=active]:text-blue-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <Layers className="w-3 h-3 text-blue-500 shrink-0" />
              <span>WMS Zone & Režimi</span>
            </TabsTrigger>

            {/* Tab: Plan distribucije */}
            <TabsTrigger
              value="distribution_plan"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-emerald-700 dark:data-[state=active]:text-emerald-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <Truck className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>Plan distribucije</span>
            </TabsTrigger>

            {/* Tab: Stranice & Navigacija */}
            <TabsTrigger
              value="pages"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <LayoutDashboard className="w-3 h-3 text-purple-500 shrink-0" />
              <span>Stranice & Navigacija</span>
            </TabsTrigger>

            {/* Tab: Korisnici */}
            <TabsTrigger
              value="users"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-cyan-700 dark:data-[state=active]:text-cyan-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <Users className="w-3 h-3 text-cyan-500 shrink-0" />
              <span>Korisnici</span>
            </TabsTrigger>

            {/* Tab: Uloge & Permisije */}
            <TabsTrigger
              value="roles"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-indigo-700 dark:data-[state=active]:text-indigo-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <ShieldCheck className="w-3 h-3 text-indigo-500 shrink-0" />
              <span>Uloge & Dozvole</span>
            </TabsTrigger>

            {/* Tab: Server Status */}
            <TabsTrigger
              value="fabric_diagnostics"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-emerald-700 dark:data-[state=active]:text-emerald-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <Activity className="w-3 h-3 text-emerald-500 shrink-0" />
              <span>Server Status</span>
            </TabsTrigger>

            {/* Tab: Teams Notify */}
            <TabsTrigger
              value="teams_notifications"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-blue-700 dark:data-[state=active]:text-blue-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <Send className="w-3 h-3 text-blue-500 shrink-0" />
              <span>Teams Notify</span>
            </TabsTrigger>

            {/* Tab: Patch Notes */}
            <TabsTrigger
              value="patch_notes"
              className="text-[11px] flex items-center justify-center gap-1 font-bold data-[state=active]:text-amber-600 dark:data-[state=active]:text-amber-400 py-1 px-2.5 shrink-0 whitespace-nowrap"
            >
              <GitCommit className="w-3 h-3 text-amber-500 shrink-0" />
              <span>Dnevnik Izmjena</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Auth Banner za neautentifikovane korisnike */}
        {!isAuthenticated && (
          <div className="p-2 sm:p-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between gap-2 shadow-sm shrink-0 text-xs my-0.5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                <span className="font-semibold">Režim Pregleda</span> &bull; Prijavite se sa Apex nalogom za pristup korisničkim ulogama i postavkama.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsLoginModalOpen(true)}
              className="text-xs h-6.5 px-2.5 bg-amber-600 hover:bg-amber-700 text-white shrink-0"
            >
              <LogIn className="w-3 h-3 mr-1" />
              Prijava
            </Button>
          </div>
        )}

        {/* Tab 1: WMS Zone & Režimi */}
        <TabsContent
          value="zones"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col overflow-hidden w-full data-[state=inactive]:hidden"
        >
          <ZonesSettingsTab />
        </TabsContent>

        {/* Tab 2: Plan Distribucije */}
        <TabsContent
          value="distribution_plan"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col overflow-hidden w-full data-[state=inactive]:hidden"
        >
          {/* Brzi Info Banner o novoj integraciji sa Mapom */}
          <div className="px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 flex items-center justify-between gap-2 shadow-sm shrink-0 text-xs my-0.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <p className="text-[11px] text-blue-900 dark:text-blue-300">
                <span className="font-semibold">Integrisani Prikaz:</span> Plan Distribucije je sada direktno dostupan i u sklopu interaktivne geografske karte objekata.
              </p>
            </div>
            <Link
              href="/mapa?tab=plan"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-700 px-2.5 py-1 rounded-md transition-colors shrink-0"
            >
              <span>Otvori na Karti</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
          <DistributionPlanTab />
        </TabsContent>

        {/* Tab 3: Stranice & Navigacija (Admin RBAC) */}
        <TabsContent
          value="pages"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col overflow-hidden w-full data-[state=inactive]:hidden"
        >
          {isAdminRole ? (
            <PagesSettingsTab />
          ) : (
            <div className="p-8 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
              <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Pristup ograničen (RBAC)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upravljanje stranicama i navigacijom zahtijeva ulogu Administrator ili Super Administrator (trenutna uloga: <strong>{role || "viewer"}</strong>).
              </p>
            </div>
          )}
        </TabsContent>

        {/* Tab 4: Korisnici (Admin RBAC) */}
        <TabsContent
          value="users"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col overflow-hidden w-full data-[state=inactive]:hidden"
        >
          {isAdminRole || canView("postavke_users") ? (
            <UserRoleManagement />
          ) : (
            <div className="p-8 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
              <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Pristup ograničen (RBAC)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upravljanje korisnicima zahtijeva administratorsku ulogu (trenutna uloga: <strong>{role || "viewer"}</strong>).
              </p>
            </div>
          )}
        </TabsContent>

        {/* Tab: Uloge & Permisije (Admin RBAC) */}
        <TabsContent
          value="roles"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col overflow-hidden w-full data-[state=inactive]:hidden"
        >
          {isAdminRole || canView("postavke_roles") ? (
            <RolePermissionsManagement />
          ) : (
            <div className="p-8 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
              <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Pristup ograničen (RBAC)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upravljanje RBAC ulogama i dozvolama zahtijeva administratorsku ulogu (trenutna uloga: <strong>{role || "viewer"}</strong>).
              </p>
            </div>
          )}
        </TabsContent>

        {/* Tab 5: Server Status (Fabric VertiPaq Diagnostika) */}
        <TabsContent
          value="fabric_diagnostics"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col gap-2 overflow-hidden data-[state=inactive]:hidden"
        >
          {/* Dijagnostika modela i status aktivnog modela */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 shrink-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant={latestRefreshInfo?.status === "Failed" ? "destructive" : isOnline ? "success" : "secondary"}
                className="h-6.5 text-[11px] font-semibold px-2.5 flex items-center gap-1.5"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    latestRefreshInfo?.status === "Failed"
                      ? "bg-rose-500"
                      : latestRefreshInfo?.status === "In Progress"
                      ? "bg-amber-400 animate-pulse"
                      : isOnline
                      ? "bg-emerald-400 animate-pulse"
                      : "bg-slate-400"
                  }`}
                />
                {latestRefreshInfo?.status === "Failed"
                  ? "Greška u Osvježavanju (APEX-FABRIC-DEMO)"
                  : latestRefreshInfo?.status === "In Progress"
                  ? "Osvježavanje u Toku (APEX-FABRIC-DEMO)"
                  : isOnline
                  ? "Model Aktivan (APEX-FABRIC-DEMO)"
                  : "Provjera Modela"}
              </Badge>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline font-medium">
                Azure Fabric Semantic Model &bull; VertiPaq Engine
              </span>
              {lastChecked && (
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono hidden md:inline">
                  (Dijagnostika: {lastChecked})
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => runDiagnosticsAndLoadData(true)}
                disabled={isChecking}
                className="text-xs h-7 px-3 rounded-lg border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isChecking ? "animate-spin text-cyan-600" : ""}`} />
                Dijagnostika Modela
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => handleTriggerModelRefresh("dimensions_only")}
                disabled={isRefreshingModel}
                className="text-xs h-7 px-2.5 rounded-lg border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                title="Pokreni sinhrono osvježavanje dimenzija (Stage 1)"
              >
                <Sparkles className={`w-3.5 h-3.5 mr-1.5 ${isRefreshingModel ? "animate-spin text-emerald-600" : "text-emerald-500"}`} />
                Osvježi Dimenzije
              </Button>
            </div>
          </div>

          {/* Banner ako je zadnji refresh neuspio */}
          {latestRefreshInfo?.status === "Failed" && (
            <div className="p-2 sm:p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center justify-between gap-2 shadow-sm shrink-0 text-xs my-0.5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <p className="text-[11px] text-rose-800 dark:text-rose-300">
                  <span className="font-semibold">Upozorenje:</span> Zadnje osvježavanje modela ({latestRefreshInfo.formattedStartTime || "danas"}) nije uspjelo:{" "}
                  <span className="font-mono text-[10.5px]">{latestRefreshInfo.errorDescription || "Greška pri obradi modela"}</span>
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => handleTriggerModelRefresh("dimensions_only")}
                disabled={isRefreshingModel}
                className="text-xs h-6 px-2.5 bg-rose-600 hover:bg-rose-700 text-white shrink-0"
              >
                Ponovi Osvježavanje
              </Button>
            </div>
          )}

          {/* Feedback poruka o pokretanju osvježavanja */}
          {refreshMessage && (
            <div
              className={`p-2 rounded-lg text-xs flex items-center gap-2 ${
                refreshMessage.type === "success"
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                  : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{refreshMessage.text}</span>
            </div>
          )}

          {/* Ultra-kompaktne KPI kartice u jednom redu */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
            {/* Kartica 1: Fabric VertiPaq Redova */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-cyan-500/40 transition-colors">
              <div className="min-w-0 pr-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                  Fabric VertiPaq Redova
                </div>
                <div className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-tight font-mono">
                  {new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(totalInMemRows)}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shrink-0" />
                  <span>Aktivno u memoriji</span>
                </div>
              </div>
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 shrink-0">
                <HardDrive className="w-4 h-4" />
              </div>
            </div>

            {/* Kartica 2: Dnevni Prirast Redova */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-emerald-500/40 transition-colors">
              <div className="min-w-0 pr-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                  Dnevni Prirast Redova
                </div>
                <div className="text-base sm:text-lg font-black tracking-tight text-emerald-600 dark:text-emerald-400 leading-tight font-mono flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>+{new Intl.NumberFormat("bs-BA", { maximumFractionDigits: 0 }).format(totalTodayNewRows)}</span>
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Nove stavke danas</span>
                </div>
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            {/* Kartica 3: DAX Upit Odziv */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-purple-500/40 transition-colors">
              <div className="min-w-0 pr-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                  DAX Upit Odziv
                </div>
                <div className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-tight font-mono">
                  {latencyMs ? `${latencyMs} ms` : "—"}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                  <span>Azure REST latencija</span>
                </div>
              </div>
              <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
            </div>

            {/* Kartica 4: Zadnje Osvježavanje */}
            <div className={`flex items-center justify-between px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 shadow-sm transition-colors ${
              latestRefreshInfo?.status === "Failed"
                ? "border-rose-400/60 hover:border-rose-500"
                : latestRefreshInfo?.status === "In Progress"
                ? "border-amber-400/60 hover:border-amber-500"
                : "border-slate-200 dark:border-slate-800 hover:border-emerald-500/40"
            }`}>
              <div className="min-w-0 pr-1.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                  Zadnji Update Modela
                </div>
                <div className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white leading-tight font-mono truncate">
                  {latestRefreshInfo?.formattedLastSuccessful || latestRefreshInfo?.formattedEndTime || latestRefreshInfo?.formattedStartTime || lastChecked || "—"}
                </div>
                <div className="text-[10px] truncate flex items-center gap-1 mt-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    latestRefreshInfo?.status === "Failed"
                      ? "bg-rose-500"
                      : latestRefreshInfo?.status === "In Progress"
                      ? "bg-amber-500 animate-pulse"
                      : "bg-emerald-500"
                  }`} />
                  <span className={
                    latestRefreshInfo?.status === "Failed"
                      ? "text-rose-600 dark:text-rose-400 font-semibold"
                      : latestRefreshInfo?.status === "In Progress"
                      ? "text-amber-600 dark:text-amber-400 font-semibold"
                      : "text-slate-500 dark:text-slate-400"
                  }>
                    {latestRefreshInfo?.status === "Failed"
                      ? "Neuspješno ❌"
                      : latestRefreshInfo?.status === "In Progress"
                      ? "U toku ⏳"
                      : `Uspješno ✅ (${latestRefreshInfo?.refreshType || "Enhanced API"})`}
                  </span>
                </div>
              </div>
              <div className={`p-2 rounded-lg border shrink-0 ${
                latestRefreshInfo?.status === "Failed"
                  ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                  : latestRefreshInfo?.status === "In Progress"
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400"
                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              }`}>
                <Clock className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Tabela statusa - skrolabilna unutar sebe, sa rasklopivim redovima */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden pt-1">
            <DataTable
              title="Azure Fabric VertiPaq Tabele & Particije"
              rows={tables}
              columns={DIAGNOSTIC_COLUMNS}
              renderExpandedRow={renderDiagnosticExpandedRow}
              getRowKey={(row) => row.id || row.name}
              exportFilename="Azure_Fabric_Server_Status"
              isLoading={isChecking}
              className="flex-1 min-h-0 flex flex-col"
              tableHeight="100%"
            />
          </div>
        </TabsContent>

        {/* Tab 6: Teams Notify */}
        <TabsContent
          value="teams_notifications"
          className="mt-0 outline-none flex-1 min-h-0 overflow-y-auto data-[state=inactive]:hidden"
        >
          <Card>
            <CardContent className="p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-blue-500" />
                    Microsoft Teams Obavijesti & Dnevni Snapshot Izvještaji
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Automatsko slanje KPI sažetaka u Teams kanale prema standardu kompanije.
                  </p>
                </div>
                <Badge variant="outline" className="text-[11px] font-mono text-emerald-600 border-emerald-500/30">
                  Standard Link Aktiviran
                </Badge>
              </div>

              {/* Power BI Hyperlink Standard Banner */}
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex flex-col gap-1.5 text-xs text-blue-950 dark:text-blue-200">
                <div className="flex items-center gap-1.5 font-bold">
                  <ExternalLink className="w-4 h-4 text-blue-600" />
                  <span>Obavezni Power BI Hyperlink Standard:</span>
                </div>
                <code className="text-[11px] bg-white/80 dark:bg-slate-900 p-1.5 rounded font-mono break-all text-slate-800 dark:text-slate-200 select-all">
                  {POWERBI_REPORT_URL}
                </code>
              </div>

              {/* Webhook Configuration */}
              <div className="space-y-2.5 pt-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Incoming Webhook URL kanala:
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="https://outlook.office.com/webhook/..."
                    defaultValue={typeof window !== "undefined" ? localStorage.getItem("teams_webhook_url") || "" : ""}
                    id="teams_webhook_input"
                    className="flex-1 text-xs"
                  />
                  <Button
                    onClick={async () => {
                      const input = document.getElementById("teams_webhook_input");
                      const url = input?.value?.trim();
                      if (!url) {
                        alert("Molimo unesite validan Webhook URL.");
                        return;
                      }
                      localStorage.setItem("teams_webhook_url", url);
                      try {
                        await sendTeamsKpiAlert({
                          webhookUrl: url,
                          title: "Testni Logistički KPI Snapshot",
                          summary: "Uspješna verifikacija veze između SQL-Logistika aplikacije i Microsoft Teams kanala.",
                          facts: [
                            { name: "Izvor Podataka", value: "Azure Fabric Live Semantic Model" },
                            { name: "Verifikacija", value: "Uspješna (200 OK)" },
                            { name: "Vrijeme", value: new Date().toLocaleTimeString("bs-BA") },
                          ],
                          status: "success",
                        });
                        alert("Testna poruka sa Power BI linkom je uspješno poslata u Microsoft Teams kanal!");
                      } catch (err) {
                        alert(`Greška: ${err.message}`);
                      }
                    }}
                    className="text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white font-semibold shrink-0"
                  >
                    <Send className="w-3.5 h-3.5 mr-1" />
                    Pošalji Testni Snapshot
                  </Button>
                </div>
              </div>

              {/* Jutarnji Sažetak Kartica */}
              <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Automatski Jutarnji Alarmni Sažetak (07:30 h)
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    Prikuplja vodeća 3 odstupanja iz Z-score engine-a (otpis, KO, tranzit) i šalje strukturirani MessageCard sa obaveznim Power BI embed linkom.
                  </p>
                </div>

                <Button
                  onClick={async () => {
                    const input = document.getElementById("teams_webhook_input");
                    const url = input?.value?.trim() || (typeof window !== "undefined" ? localStorage.getItem("teams_webhook_url") : "");
                    try {
                      const res = await fetch("/api/admin/notifications/morning-digest", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ webhookUrl: url }),
                      });
                      const json = await res.json();
                      if (json.delivered) {
                        alert(`Uspjeh: ${json.message}`);
                      } else {
                        alert(`${json.message}\nNaslov: ${json.payload?.title}\nBroj stavki: ${json.payload?.facts?.length}`);
                      }
                    } catch (err) {
                      alert(`Greška: ${err.message}`);
                    }
                  }}
                  className="text-xs h-8 bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0"
                >
                  <Send className="w-3.5 h-3.5 mr-1" />
                  Pošalji Jutarnji Sažetak Odmah
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 7: Patch Notes */}
        <TabsContent
          value="patch_notes"
          className="mt-0 outline-none flex-1 min-h-0 flex flex-col overflow-hidden w-full data-[state=inactive]:hidden"
        >
          <PatchNotesTab />
        </TabsContent>
      </Tabs>

      {/* Footer Info */}
      <ReportFooter
        tipText={
          activeTab === "zones"
            ? "WMS Zone & Režimi Transporta • 14 kanonskih zona usklađenih sa Brandbook HEX bojama i transportnim režimima (Ambijent, Plus, Minus)"
            : activeTab === "patch_notes"
            ? `Dnevnik Izmjena • Prikazano ${TOTAL_GROUPS_COUNT} grupa (${TOTAL_COMMITS_COUNT} commita) • Verzije: v1.00 – ${LATEST_VERSION} • Autor: Silvio Suljić`
            : activeTab === "pages"
            ? "Stranice & Navigacija • Upravljanje nazivima stranica, podnaslovima, statusima spremnosti (Live/Demo), bedževima, ikonama i globalnim sistemskim vrijednostima"
            : activeTab === "distribution_plan"
            ? "Plan Distribucije & Satnice Isporuka (Sedmični Patern) • Uređivanje rasporeda po LDC-u, režimima i zonama"
            : activeTab === "fabric_diagnostics"
            ? "Azure Fabric Semantic Model (APEX-FABRIC-DEMO) & VertiPaq Engine • Katalog svih 24 SQL & PBI tabela, pravila indeksiranja i refresh telemetrija"
            : activeTab === "users"
            ? "Korisnički Nalozi • Upravljanje pristupom za Apex zaposlenike, vanjske korisnike i servisne API tokene"
            : activeTab === "roles"
            ? "Uloge & Matrica Dozvola (RBAC) • Podešavanje granularnih prava pregleda, izmjene i eksporta po modulima za svaku ulogu"
            : "Microsoft Teams Obavijesti & Dnevni Snapshot Standard"
        }
      />

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </div>
  );
}

// Povratna kompatibilnost
export const AdministracijaPage = PostavkePage;
