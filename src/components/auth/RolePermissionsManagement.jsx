"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShieldCheck,
  Shield,
  Eye,
  Edit3,
  Download,
  Save,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Check,
  X,
  Layers,
  Sparkles,
  Lock,
  Unlock,
  AlertCircle,
  HelpCircle,
  Grid3X3,
  ListFilter,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import { authFetch } from "@/lib/auth-fetch";
import {
  AVAILABLE_ROLES,
  SYSTEM_MODULES,
  getDefaultPermissions,
} from "@/config/rolesConfig";

export function RolePermissionsManagement() {
  const { user: currentAuthUser, role: currentAuthRole } = useAuth();

  const [permissions, setPermissions] = useState(getDefaultPermissions());
  const [initialPermissions, setInitialPermissions] = useState(getDefaultPermissions());
  const [selectedRoleId, setSelectedRoleId] = useState("admin");
  const [activeViewMode, setActiveViewMode] = useState("role"); // "role" | "matrix"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [lastUpdatedBy, setLastUpdatedBy] = useState(null);

  // Dohvat permisija iz Firestore baze
  const fetchPermissions = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/roles");
      const data = await res.json();

      if (data.success && data.permissions) {
        setPermissions(data.permissions);
        setInitialPermissions(JSON.parse(JSON.stringify(data.permissions)));
        if (data.updatedAt) setLastUpdated(data.updatedAt);
        if (data.updatedBy) setLastUpdatedBy(data.updatedBy);
      }
    } catch (err) {
      console.error("Greška pri dohvatu permisija:", err);
      toast.error("Nije uspjelo učitavanje permisija iz baze.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  // Provjera ima li nespremljenih promjena
  const isDirty = useMemo(() => {
    return JSON.stringify(permissions) !== JSON.stringify(initialPermissions);
  }, [permissions, initialPermissions]);

  // Kategorije modula za brzi filter
  const categories = useMemo(() => {
    const set = new Set(SYSTEM_MODULES.map((m) => m.category));
    return ["all", ...Array.from(set)];
  }, []);

  // Filtrirani moduli po pretrazi i kategoriji
  const filteredModules = useMemo(() => {
    return SYSTEM_MODULES.filter((mod) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        mod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mod.path.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || mod.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const activeRole = useMemo(() => {
    return AVAILABLE_ROLES.find((r) => r.id === selectedRoleId) || AVAILABLE_ROLES[1];
  }, [selectedRoleId]);

  // Izmjena pojedinačne permisije
  const handleToggle = (roleId, moduleId, action) => {
    if (roleId === "superadmin") {
      toast.info("Super Administrator uloga trajno posjeduje sva prava pristupa.");
      return;
    }

    setPermissions((prev) => {
      const rolePerms = prev[roleId] || {};
      const modPerms = rolePerms[moduleId] || { view: false, edit: false, export: false };
      const currentVal = !!modPerms[action];
      const nextVal = !currentVal;

      const updatedMod = { ...modPerms, [action]: nextVal };

      // Ako je uključen "edit", automatski uključi i "view"
      if (action === "edit" && nextVal) {
        updatedMod.view = true;
      }
      // Ako je isključen "view", automatski isključi i "edit" i "export"
      if (action === "view" && !nextVal) {
        updatedMod.edit = false;
        updatedMod.export = false;
      }

      return {
        ...prev,
        [roleId]: {
          ...rolePerms,
          [moduleId]: updatedMod,
        },
      };
    });
  };

  // Skupne akcije za odabranu ulogu
  const handleBulkAction = (actionType) => {
    if (selectedRoleId === "superadmin") return;

    setPermissions((prev) => {
      const updatedRole = { ...(prev[selectedRoleId] || {}) };

      SYSTEM_MODULES.forEach((mod) => {
        if (actionType === "allow_all") {
          updatedRole[mod.id] = { view: true, edit: true, export: true };
        } else if (actionType === "readonly") {
          updatedRole[mod.id] = { view: true, edit: false, export: true };
        } else if (actionType === "deny_all") {
          updatedRole[mod.id] = { view: false, edit: false, export: false };
        }
      });

      return {
        ...prev,
        [selectedRoleId]: updatedRole,
      };
    });

    toast.info(
      actionType === "allow_all"
        ? `Sva prava dodijeljena za ulogu ${activeRole.name}.`
        : actionType === "readonly"
        ? `Postavljen isključivo režim pregleda za ulogu ${activeRole.name}.`
        : `Sva prava ukinuta za ulogu ${activeRole.name}.`
    );
  };

  // Vraćanje na sistemske tvorničke postavke
  const handleResetToDefaults = () => {
    if (confirm("Da li ste sigurni da želite vratiti matricu permisija na početne tvorničke postavke?")) {
      const defaults = getDefaultPermissions();
      setPermissions(defaults);
      toast.info("Vraćene zadane tvorničke postavke. Kliknite 'Spremi Promjene' za trajni upis u bazu.");
    }
  };

  // Spremanje u Firestore
  const handleSave = async () => {
    try {
      setIsSaving(true);
      const res = await authFetch("/api/admin/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          permissions,
          updatedBy: currentAuthUser?.displayName || currentAuthUser?.email || "Administrator",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Greška pri spremanju.");
      }

      setInitialPermissions(JSON.parse(JSON.stringify(permissions)));
      setLastUpdated(data.updatedAt);
      setLastUpdatedBy(data.updatedBy);
      toast.success("Uloge i permisije su uspješno spremljene i aktivne za sve korisnike!");
    } catch (err) {
      console.error("Greška pri spremanju permisija:", err);
      toast.error(`Neuspješno spremanje: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-h-full w-full min-h-0 justify-between gap-2 animate-fadeIn overflow-hidden">
      {/* 1. Header & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent border border-indigo-500/20 shrink-0 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                Upravljanje Ulogama & Pravima Pristupa (RBAC)
              </h3>
              <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 text-[9.5px] px-1.5 py-0 font-mono">
                Firestore Sinhronizovano
              </Badge>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[10.5px]">
              Odredite tačno šta svaka uloga ima pravo pogledati, izmijeniti ili preuzeti.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isDirty && (
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 animate-pulse text-[10px] px-2 py-0.5">
              Imate nespremljenih izmjena
            </Badge>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={handleResetToDefaults}
            disabled={isSaving}
            className="h-7 text-xs px-2.5 border-slate-300 dark:border-slate-700 gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3 text-slate-500" />
            <span className="hidden sm:inline">Tvorničke Postavke</span>
          </Button>

          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving || !isDirty}
            className={`h-7 px-3 text-xs font-semibold gap-1.5 shadow-sm transition-all cursor-pointer ${
              isDirty
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white animate-pulse"
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 border border-transparent cursor-not-allowed"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? "Spremanje..." : "Spremi Promjene"}</span>
          </Button>
        </div>
      </div>

      {/* 2. Controls Toolbar: Role Pills + View Mode + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 rounded-xl bg-slate-100/80 dark:bg-[#121318] border border-slate-200/80 dark:border-[#222228] shrink-0 text-xs">
        {/* Left: Role Switcher Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          {AVAILABLE_ROLES.map((r) => {
            const isSelected = selectedRoleId === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedRoleId(r.id);
                  setActiveViewMode("role");
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isSelected && activeViewMode === "role"
                    ? "bg-indigo-600 text-white shadow-sm font-bold"
                    : "bg-white dark:bg-[#1A1C24] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#252834] border border-slate-200/80 dark:border-slate-800"
                }`}
              >
                <Shield className="w-3 h-3 shrink-0" />
                <span>{r.name}</span>
                {r.isImmutable && (
                  <span className="text-[9px] font-mono opacity-80">(Puni)</span>
                )}
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1" />

          {/* Matrix view toggle */}
          <button
            type="button"
            onClick={() => setActiveViewMode(activeViewMode === "matrix" ? "role" : "matrix")}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeViewMode === "matrix"
                ? "bg-purple-600 text-white shadow-sm font-bold"
                : "bg-white dark:bg-[#1A1C24] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#252834] border border-slate-200/80 dark:border-slate-800"
            }`}
          >
            <Grid3X3 className="w-3 h-3 text-purple-400 shrink-0" />
            <span>Matrica Svih Uloga</span>
          </button>
        </div>

        {/* Right: Search & Bulk Action Shortcuts */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {activeViewMode === "role" && selectedRoleId !== "superadmin" && (
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleBulkAction("allow_all")}
                className="h-6.5 text-[10.5px] px-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
              >
                <Check className="w-3 h-3 mr-1" />
                Dozvoli Sve
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleBulkAction("readonly")}
                className="h-6.5 text-[10.5px] px-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30"
              >
                <Eye className="w-3 h-3 mr-1" />
                Samo Pregled
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleBulkAction("deny_all")}
                className="h-6.5 text-[10.5px] px-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <X className="w-3 h-3 mr-1" />
                Zabrani Sve
              </Button>
            </div>
          )}

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtriraj module..."
              className="h-7 pl-7 pr-2 text-xs w-36 sm:w-48 bg-white dark:bg-[#1A1C24]"
            />
          </div>
        </div>
      </div>

      {/* 3. Main Permissions Table / Grid Container (flex-1 min-h-0 with internal scroll) */}
      <div className="flex-1 min-h-0 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101116] overflow-hidden flex flex-col shadow-sm">
        
        {/* A. VIEW MODE 1: Granular Role View */}
        {activeViewMode === "role" && (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Active role banner */}
            <div className="p-2 sm:p-2.5 bg-slate-50 dark:bg-[#161720] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <Badge className={`text-xs px-2 py-0.5 font-bold ${activeRole.badgeColor}`}>
                  {activeRole.name}
                </Badge>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                  {activeRole.description}
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Prikazano: {filteredModules.length} od {SYSTEM_MODULES.length} modula
              </span>
            </div>

            {/* Table of Modules */}
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#161722] border-b border-slate-200 dark:border-slate-800 text-[10.5px] uppercase font-bold text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2 px-3 w-72">Sistemski Modul / Funkcionalnost</th>
                    <th className="py-2 px-3 w-36 text-center">
                      <span className="flex items-center justify-center gap-1">
                        <Eye className="w-3 h-3 text-cyan-500" />
                        <span>Pogledati</span>
                      </span>
                    </th>
                    <th className="py-2 px-3 w-36 text-center">
                      <span className="flex items-center justify-center gap-1">
                        <Edit3 className="w-3 h-3 text-amber-500" />
                        <span>Izmijeniti</span>
                      </span>
                    </th>
                    <th className="py-2 px-3 w-36 text-center">
                      <span className="flex items-center justify-center gap-1">
                        <Download className="w-3 h-3 text-emerald-500" />
                        <span>Eksport</span>
                      </span>
                    </th>
                    <th className="py-2 px-3 text-right">Status Pristupa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredModules.map((mod) => {
                    const rolePerms = permissions[selectedRoleId]?.[mod.id] || {
                      view: false,
                      edit: false,
                      export: false,
                    };
                    const isImmutable = activeRole.isImmutable;

                    let statusLabel = "Zabranjeno";
                    let statusColor = "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
                    if (rolePerms.view && rolePerms.edit) {
                      statusLabel = "Puni pristup (Pregled + Izmjena)";
                      statusColor = "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20";
                    } else if (rolePerms.view) {
                      statusLabel = "Samo pregled (Read-only)";
                      statusColor = "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20";
                    }

                    return (
                      <tr
                        key={mod.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-[#161724] transition-colors"
                      >
                        {/* Module Info */}
                        <td className="py-2 px-3">
                          <div className="flex items-start gap-2">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-900 dark:text-white text-[11px]">
                                  {mod.name}
                                </span>
                                <Badge className="text-[8.5px] px-1 py-0 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-none font-normal">
                                  {mod.category}
                                </Badge>
                              </div>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                {mod.description}
                              </p>
                              <code className="text-[9px] font-mono text-cyan-600 dark:text-cyan-400">
                                {mod.path}
                              </code>
                            </div>
                          </div>
                        </td>

                        {/* Pogledati (View) Checkbox */}
                        <td className="py-2 px-3 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!rolePerms.view}
                              disabled={isImmutable}
                              onChange={() => handleToggle(selectedRoleId, mod.id, "view")}
                              className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500 dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer disabled:cursor-not-allowed"
                            />
                          </label>
                        </td>

                        {/* Izmijeniti (Edit) Checkbox */}
                        <td className="py-2 px-3 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!rolePerms.edit}
                              disabled={isImmutable}
                              onChange={() => handleToggle(selectedRoleId, mod.id, "edit")}
                              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer disabled:cursor-not-allowed"
                            />
                          </label>
                        </td>

                        {/* Eksport (Export) Checkbox */}
                        <td className="py-2 px-3 text-center">
                          <label className="inline-flex items-center justify-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!rolePerms.export}
                              disabled={isImmutable}
                              onChange={() => handleToggle(selectedRoleId, mod.id, "export")}
                              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer disabled:cursor-not-allowed"
                            />
                          </label>
                        </td>

                        {/* Status Badge */}
                        <td className="py-2 px-3 text-right">
                          <Badge className={`text-[9.5px] px-1.5 py-0.5 border ${statusColor}`}>
                            {statusLabel}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* B. VIEW MODE 2: Full Matrix Overview (All Roles Side-by-Side) */}
        {activeViewMode === "matrix" && (
          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#161722] border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="py-2 px-3 w-56">Modul</th>
                  {AVAILABLE_ROLES.map((r) => (
                    <th key={r.id} className="py-2 px-2 text-center min-w-[130px]">
                      <span className="block font-bold">{r.name}</span>
                      <span className="text-[8.5px] font-mono text-slate-400 lowercase font-normal">
                        [P] Pogled &bull; [I] Izmjena
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredModules.map((mod) => (
                  <tr key={mod.id} className="hover:bg-slate-50/80 dark:hover:bg-[#161724]">
                    <td className="py-2 px-3">
                      <div className="font-semibold text-slate-900 dark:text-white text-[11px]">
                        {mod.name}
                      </div>
                      <span className="text-[9.5px] text-slate-400 font-mono">
                        {mod.category}
                      </span>
                    </td>

                    {AVAILABLE_ROLES.map((role) => {
                      const p = permissions[role.id]?.[mod.id] || {
                        view: false,
                        edit: false,
                        export: false,
                      };
                      return (
                        <td key={role.id} className="py-2 px-2 text-center">
                          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            {/* View Pill */}
                            <button
                              type="button"
                              onClick={() => handleToggle(role.id, mod.id, "view")}
                              disabled={role.isImmutable}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono transition-all cursor-pointer ${
                                p.view
                                  ? "bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40"
                                  : "text-slate-400 opacity-40 line-through"
                              }`}
                              title={p.view ? "Pravo pregleda aktivno" : "Bez prava pregleda"}
                            >
                              P
                            </button>

                            {/* Edit Pill */}
                            <button
                              type="button"
                              onClick={() => handleToggle(role.id, mod.id, "edit")}
                              disabled={role.isImmutable}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono transition-all cursor-pointer ${
                                p.edit
                                  ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40"
                                  : "text-slate-400 opacity-40 line-through"
                              }`}
                              title={p.edit ? "Pravo izmjene aktivno" : "Bez prava izmjene"}
                            >
                              I
                            </button>

                            {/* Export Pill */}
                            <button
                              type="button"
                              onClick={() => handleToggle(role.id, mod.id, "export")}
                              disabled={role.isImmutable}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono transition-all cursor-pointer ${
                                p.export
                                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40"
                                  : "text-slate-400 opacity-40 line-through"
                              }`}
                              title={p.export ? "Pravo preuzimanja (Export) aktivno" : "Bez eksporta"}
                            >
                              E
                            </button>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Footer & Audit Info */}
      <div className="py-1 px-3 rounded-lg border border-slate-200/60 dark:border-slate-800/80 bg-slate-50/80 dark:bg-[#121318]/80 flex flex-wrap items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
        <div className="flex items-center gap-2">
          <span>Apex Logistika &bull; RBAC Matrica Prava Pristupa</span>
          {lastUpdated && (
            <span className="font-mono text-slate-400">
              (Zadnja izmjena: {new Date(lastUpdated).toLocaleString("bs-BA")} od strane {lastUpdatedBy || "Admin"})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> [P] Pogledati
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> [I] Izmijeniti
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> [E] Eksport
          </span>
        </div>
      </div>
    </div>
  );
}
