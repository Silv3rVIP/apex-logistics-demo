"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Bell,
  Check,
  X,
  Shield,
  ShieldCheck,
  UserCheck,
  UserX,
  Clock,
  Building2,
  Phone,
  Mail,
  Smartphone,
  Laptop,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  ChevronDown,
  GitCommit,
  ExternalLink,
  History,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { useNotifications } from "@/lib/notifications-context";
import { useAuth } from "@/lib/auth-context";
import { getModuleChanges } from "@/lib/module-changes";

export const AVAILABLE_ROLES = [
  { id: "superadmin", label: "Super Administrator", badge: "bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/40" },
  { id: "admin", label: "Administrator", badge: "bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/40" },
  { id: "voditelj", label: "Voditelj Skladišta", badge: "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40" },
  { id: "dispecer", label: "Dispečer / Kontrolor", badge: "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40" },
  { id: "viewer", label: "Preglednik (Viewer)", badge: "bg-slate-500/20 text-slate-700 dark:text-slate-300 border-slate-500/40" },
];

function formatTimeAgo(isoString) {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Upravo sada";
    if (diffMins < 60) return `prije ${diffMins} min`;
    if (diffHours < 24) return `prije ${diffHours} h`;
    if (diffDays === 1) return "Jučer";
    return date.toLocaleDateString("bs-BA", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}

export function NotificationCenter() {
  const pathname = usePathname();
  const { user, role } = useAuth();
  const {
    notifications,
    pendingRegistrations,
    pendingCount,
    unreadCount,
    isLoading,
    pushPermission,
    requestPushPermission,
    approveUserRegistration,
    rejectUserRegistration,
    markAllAsRead,
    refreshNotifications,
  } = useNotifications();

  const isSuperAdminOrAdmin =
    role === "superadmin" ||
    role === "admin" ||
    (user?.email && (user.email.includes("silv3rvip") || user.email.endsWith("@apex-retail.ba")));

  const moduleInfo = getModuleChanges(pathname);

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(
    pendingCount > 0 ? "pending" : (isSuperAdminOrAdmin ? "pending" : "module")
  );
  const [selectedRoles, setSelectedRoles] = useState({}); // notificationId -> role
  const [processingId, setProcessingId] = useState(null);
  const dropdownRef = useRef(null);

  // Zatvaranje dropdowna na klik izvan
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleRoleChange = (notifId, newRole) => {
    setSelectedRoles((prev) => ({ ...prev, [notifId]: newRole }));
  };

  const handleApprove = async (notif) => {
    setProcessingId(notif.id);
    const targetRole = selectedRoles[notif.id] || "viewer";
    await approveUserRegistration(notif.id, notif.userId, targetRole);
    setProcessingId(null);
  };

  const handleReject = async (notif) => {
    if (!confirm(`Da li ste sigurni da želite odbiti zahtjev za korisnika ${notif.userName || notif.userEmail}?`)) {
      return;
    }
    setProcessingId(notif.id);
    await rejectUserRegistration(notif.id, notif.userId);
    setProcessingId(null);
  };

  const openModuleChangelog = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-module-changes", { detail: { pathname } }));
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Dugme u Headeru (Zvončić) */}
      <Tooltip
        content={
          pendingCount > 0
            ? `${pendingCount} novih zahtjeva za odobrenje registracije`
            : `Obavijesti i izmjene modula (${moduleInfo.totalCount})`
        }
        placement="bottom"
        delay={200}
      >
        <Button
          isIconOnly
          size="sm"
          variant="flat"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Obavijesti"
          className={`h-8 w-8 min-w-8 relative transition-colors ${
            pendingCount > 0
              ? "bg-rose-500/15 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25 border border-rose-500/30"
              : "bg-slate-100 dark:bg-[#16161A] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#222226] border border-transparent dark:border-[#222226]"
          }`}
        >
          <Bell className="w-4 h-4" />
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-white text-[9.5px] font-bold shadow-md shadow-rose-700/50 animate-bounce">
              {pendingCount}
            </span>
          )}
        </Button>
      </Tooltip>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[340px] sm:w-[430px] max-w-[calc(100vw-24px)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111218] shadow-2xl shadow-slate-900/40 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          
          {/* Header Popovera */}
          <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#161720]/80 backdrop-blur-md flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 dark:from-cyan-500/20 dark:to-blue-500/20 text-white dark:text-cyan-400 flex items-center justify-center shadow-sm">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    Obavijesti i Izmjene
                  </h3>
                  {pendingCount > 0 && (
                    <Badge className="bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] px-1.5 py-0 font-mono">
                      {pendingCount} novo
                    </Badge>
                  )}
                </div>
                <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {isSuperAdminOrAdmin ? "Odobravanje pristupa korisnicima & izmjene" : "Dnevnik izmjena modula i obavijesti"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                onClick={refreshNotifications}
                title="Osvježi obavijesti"
                className="h-7 w-7 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                onClick={() => setIsOpen(false)}
                title="Zatvori"
                className="h-7 w-7 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Windows / Phone Push Notification Banner */}
          <div className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-b border-blue-100 dark:border-blue-900/30">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 p-1 rounded-md bg-blue-500/20 text-blue-600 dark:text-blue-400">
                  <Smartphone className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <span>Windows & Mobile Notifikacije</span>
                    {pushPermission === "granted" ? (
                      <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Aktivno
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono text-amber-600 dark:text-amber-400">
                        Nije aktivno
                      </span>
                    )}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                    Primajte trenutna obavještenja o novim zahtjevima čak i kada je prozor zatvoren.
                  </p>
                </div>
              </div>

              {pushPermission !== "granted" ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={requestPushPermission}
                  className="h-6 px-2 text-[10px] font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white border-none shadow-sm shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 mr-1" />
                  Aktiviraj
                </Button>
              ) : (
                <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-[9px] shrink-0">
                  Omogućeno
                </Badge>
              )}
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#14151c] px-3 pt-1.5 gap-2 text-xs overflow-x-auto whitespace-nowrap">
            {isSuperAdminOrAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab("pending")}
                className={`pb-2 px-2 font-medium border-b-2 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  activeTab === "pending"
                    ? "border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Zahtjevi</span>
                {pendingCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                    {pendingCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab("module")}
              className={`pb-2 px-2 font-medium border-b-2 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                activeTab === "module"
                  ? "border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Izmjene modula</span>
              <span className="px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[9.5px] font-mono font-bold">
                {moduleInfo.totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`pb-2 px-2 font-medium border-b-2 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                activeTab === "all"
                  ? "border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Sistem ({notifications.length})</span>
            </button>
          </div>

          {/* Popover Body List */}
          <div className="max-h-[390px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-2 sm:p-2.5 space-y-2">
            
            {/* IZMJENE MODULA TAB */}
            {activeTab === "module" && (
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-transparent border border-cyan-500/20 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                        Aktivni Modul
                      </span>
                      <Badge className="bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-none text-[9px] font-mono px-1.5 py-0">
                        {moduleInfo.latestVersion}
                      </Badge>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                      {moduleInfo.moduleTitle}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Ukupno {moduleInfo.totalCount} evidentiranih izmjena
                    </p>
                  </div>

                  <Button
                    size="sm"
                    onClick={openModuleChangelog}
                    className="h-7 px-2.5 text-[10.5px] font-semibold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg shadow-sm flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Detaljan modal</span>
                  </Button>
                </div>

                {moduleInfo.changes.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 text-xs">
                    Nema evidentiranih izmjena za ovaj modul.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {moduleInfo.changes.slice(0, 5).map((change, idx) => (
                      <div
                        key={change.commitHash || idx}
                        className="p-2 rounded-xl border border-slate-200/70 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#161722]/50 hover:bg-slate-100/60 dark:hover:bg-[#1a1c2a] transition-all"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                            {change.commitHash ? `#${change.commitHash}` : `v${change.version}`}
                          </span>
                          <span className="text-[9.5px] font-mono text-slate-400 shrink-0">
                            {change.date || change.groupDate}
                          </span>
                        </div>
                        <p className="text-[10.5px] font-medium text-slate-800 dark:text-slate-200 mt-1 leading-snug">
                          {change.description || change.rawSubject}
                        </p>
                        {change.author && (
                          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5">
                            Autor: {change.author}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={openModuleChangelog}
                  className="w-full h-8 text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer mt-1"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Pregledaj sve izmjene i historijat ({moduleInfo.totalCount})</span>
                </Button>
              </div>
            )}

            {/* PENDING REGISTRATIONS TAB */}
            {activeTab === "pending" && (
              <>
                {pendingRegistrations.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center justify-center gap-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500/60" />
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Nema novih zahtjeva za registraciju
                    </p>
                    <p className="text-[10.5px] text-slate-400">
                      Svi pristigli zahtjevi su obrađeni i dodijeljene su uloge.
                    </p>
                  </div>
                ) : (
                  pendingRegistrations.map((notif) => {
                    const selectedRole = selectedRoles[notif.id] || "viewer";
                    const isProcessing = processingId === notif.id;

                    return (
                      <div
                        key={notif.id}
                        className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#161722]/60 hover:bg-slate-100/60 dark:hover:bg-[#1a1c2a] transition-all space-y-2.5"
                      >
                        {/* User Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-white font-bold text-xs flex items-center justify-center shadow-sm shrink-0">
                              {notif.userName ? notif.userName.charAt(0).toUpperCase() : "U"}
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                                {notif.userName || "Novi korisnik"}
                              </h4>
                              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                <Mail className="w-2.5 h-2.5 text-slate-400" />
                                <span>{notif.userEmail}</span>
                              </p>
                            </div>
                          </div>

                          <span className="text-[9.5px] font-mono text-slate-400 shrink-0">
                            {formatTimeAgo(notif.createdAt)}
                          </span>
                        </div>

                        {/* User Metadata Tags */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <Badge className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-none font-medium flex items-center gap-1">
                            <Building2 className="w-2.5 h-2.5 text-cyan-500" />
                            <span>{notif.department || "Logistika"}</span>
                          </Badge>
                          {notif.position && (
                            <Badge className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-none font-medium">
                              {notif.position}
                            </Badge>
                          )}
                          {notif.phone && (
                            <Badge className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-none font-medium flex items-center gap-1">
                              <Phone className="w-2.5 h-2.5 text-emerald-500" />
                              <span>{notif.phone}</span>
                            </Badge>
                          )}
                        </div>

                        {/* Super Admin Role Assignment Dropdown & Approval Actions */}
                        {isSuperAdminOrAdmin ? (
                          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[10.5px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                                <Shield className="w-3 h-3 text-cyan-500" />
                                Odaberi rolu:
                              </label>

                              <div className="relative">
                                <select
                                  value={selectedRole}
                                  onChange={(e) => handleRoleChange(notif.id, e.target.value)}
                                  disabled={isProcessing}
                                  className="text-[11px] font-semibold py-1 px-2.5 pr-7 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-cyan-500 appearance-none cursor-pointer"
                                >
                                  {AVAILABLE_ROLES.map((r) => (
                                    <option key={r.id} value={r.id}>
                                      {r.label}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 pt-1">
                              <Button
                                size="sm"
                                disabled={isProcessing}
                                onClick={() => handleApprove(notif)}
                                className="flex-1 h-7 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-[11px] font-semibold shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>{isProcessing ? "Odobravam..." : "Odobri pristup"}</span>
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isProcessing}
                                onClick={() => handleReject(notif)}
                                className="h-7 px-2.5 rounded-lg border-rose-300 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>Odbij</span>
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px]">
                            Zahtjev je u obradi kod Super Administratora.
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </>
            )}

            {/* HISTORY TAB */}
            {activeTab === "all" && (
              <>
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs">
                    Nema zabilježenih obavijesti u sistemu.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-[#161722]/50 transition-colors flex items-start gap-2.5 text-xs"
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          n.actionStatus === "approved"
                            ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                            : n.actionStatus === "rejected"
                            ? "bg-rose-500/20 text-rose-600 dark:text-rose-400"
                            : "bg-blue-500/20 text-blue-600 dark:text-blue-400"
                        }`}
                      >
                        {n.actionStatus === "approved" ? (
                          <UserCheck className="w-3.5 h-3.5" />
                        ) : n.actionStatus === "rejected" ? (
                          <UserX className="w-3.5 h-3.5" />
                        ) : (
                          <Bell className="w-3.5 h-3.5" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate text-[11px]">
                            {n.userName || n.title || "Obavijest"}
                          </h4>
                          <span className="text-[9px] font-mono text-slate-400 shrink-0">
                            {formatTimeAgo(n.createdAt)}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                          {n.body || n.userEmail}
                        </p>

                        {n.actionStatus && (
                          <div className="mt-1 flex items-center gap-1.5">
                            <Badge
                              className={`text-[9px] px-1.5 py-0 font-medium ${
                                n.actionStatus === "approved"
                                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                                  : n.actionStatus === "rejected"
                                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30"
                                  : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                              }`}
                            >
                              {n.actionStatus === "approved"
                                ? `✓ Odobren (${n.approvedRole || "Korisnik"})`
                                : n.actionStatus === "rejected"
                                ? "✕ Odbijen"
                                : "⏳ Na čekanju"}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>

          {/* Footer Popovera */}
          <div className="p-2.5 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#161720]/80 flex items-center justify-between text-[10px] text-slate-500">
            <span>Apex Logistika &bull; RBAC Sigurnost</span>
            <button
              type="button"
              onClick={markAllAsRead}
              className="text-cyan-600 dark:text-cyan-400 hover:underline font-semibold cursor-pointer"
            >
              Označi sve pročitano
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
