"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  X,
  User,
  Shield,
  Key,
  Sliders,
  MessageSquarePlus,
  Camera,
  CheckCircle2,
  AlertCircle,
  LogOut,
  LogIn,
  Sun,
  Moon,
  Clock,
  Send,
  Loader2,
  Copy,
  ExternalLink,
  Layers,
  Sparkles,
  Building2,
  Phone,
  Briefcase,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { fetchUserSuggestions, submitUserSuggestion } from "@/lib/user-profile";
import { toast } from "sonner";

export function UserProfileModal({ isOpen, onClose, initialTab = "profile" }) {
  const {
    user,
    role,
    isAuthenticated,
    loginWithEmail,
    logout,
    updateUserProfile,
    uploadAvatar,
    changePassword,
    saveFavoriteFilters,
  } = useAuth();

  const { theme, toggleTheme, isDark } = useTheme();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef(null);

  // Login form states (for unauthenticated view)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Profile Edit states
  const [displayName, setDisplayName] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [phone, setPhone] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Password change states
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Favorite filters states (optional, default to no filters)
  const [defaultWarehouse, setDefaultWarehouse] = useState("");
  const [defaultYear, setDefaultYear] = useState("");
  const [defaultMonth, setDefaultMonth] = useState("");
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(0);
  const [isSavingFilters, setIsSavingFilters] = useState(false);

  // Suggestions states
  const [suggestionCategory, setSuggestionCategory] = useState("Poboljšanje UI / Izvještaj");
  const [suggestionModule, setSuggestionModule] = useState("/dashboard");
  const [suggestionPriority, setSuggestionPriority] = useState("medium");
  const [suggestionTitle, setSuggestionTitle] = useState("");
  const [suggestionDesc, setSuggestionDesc] = useState("");
  const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);
  const [userSuggestions, setUserSuggestions] = useState([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const loadSuggestions = useCallback(async (email) => {
    if (!email) return;
    setIsLoadingSuggestions(true);
    try {
      const items = await fetchUserSuggestions(email);
      setUserSuggestions(items);
    } catch (e) {
      console.warn("Failed to load user suggestions:", e);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync state when user changes
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setDepartment(user.department || "Logistika");
      setPosition(user.position || "Korisnik");
      setPhone(user.phone || "");

      const fav = user.favoriteFilters || {};
      setDefaultWarehouse(fav.defaultWarehouse || "");
      setDefaultYear(fav.defaultYear != null && fav.defaultYear !== "" ? parseInt(fav.defaultYear, 10) : "");
      setDefaultMonth(fav.defaultMonth || "");
      setAutoRefreshInterval(Number(fav.autoRefreshInterval) || 0);

      loadSuggestions(user.email);
    }
  }, [user, loadSuggestions]);

  if (!isOpen || !mounted || typeof document === "undefined") return null;

  // Handle Login
  const handleLoginSubmit = async (e) => {
    e?.preventDefault();
    if (!loginEmail.trim()) {
      setLoginError("Unesite email adresu.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Unesite lozinku.");
      return;
    }
    try {
      setLoginLoading(true);
      setLoginError("");
      await loginWithEmail(loginEmail, loginPassword);
      setLoginPassword("");
      toast.success("Uspješno ste se prijavili na sistem!");
    } catch (err) {
      setLoginError(err.message || "Pogrešan email ili lozinka.");
    } finally {
      setLoginLoading(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    await logout();
    toast.info("Odjavljeni ste sa sistema.");
    onClose();
  };

  // Handle Avatar Upload
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Molimo odaberite sliku (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Maksimalna veličina slike je 5 MB.");
      return;
    }

    try {
      setIsUploadingAvatar(true);
      await uploadAvatar(file);
      toast.success("Profilna slika je uspješno ažurirana u Firebase Storage bazi!");
    } catch (err) {
      toast.error(err.message || "Greška pri prijenosu slike.");
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Handle Profile Save
  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    try {
      setIsSavingProfile(true);
      await updateUserProfile({
        displayName: displayName.trim(),
        department: department.trim(),
        position: position.trim(),
        phone: phone.trim(),
      });
      toast.success("Korisnički profil je uspješno sačuvan u Firestore bazi!");
    } catch (err) {
      toast.error(err.message || "Greška pri spremanju profila.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e) => {
    e?.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error("Lozinka mora imati najmanje 6 znakova.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Lozinke se ne podudaraju.");
      return;
    }

    try {
      setIsChangingPassword(true);
      await changePassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Lozinka uspješno ažurirana u Firebase Authentication!");
    } catch (err) {
      toast.error(err.message || "Greška pri promjeni lozinke.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Handle Save Favorite Filters (Optional)
  const handleSaveFilters = async (e) => {
    e?.preventDefault();
    try {
      setIsSavingFilters(true);
      await saveFavoriteFilters({
        defaultWarehouse: defaultWarehouse || null,
        defaultYear: defaultYear !== "" && defaultYear != null ? parseInt(defaultYear, 10) : null,
        defaultMonth: defaultMonth || null,
        autoRefreshInterval: Number(autoRefreshInterval) || 0,
      });
      toast.success("Postavke filtera su uspješno ažurirane!");
    } catch (err) {
      toast.error(err.message || "Greška pri spremanju filtera.");
    } finally {
      setIsSavingFilters(false);
    }
  };

  // Handle Reset to No Filters
  const handleResetFilters = async () => {
    try {
      setIsSavingFilters(true);
      setDefaultWarehouse("");
      setDefaultYear("");
      setDefaultMonth("");
      setAutoRefreshInterval(0);
      await saveFavoriteFilters({
        defaultWarehouse: null,
        defaultYear: null,
        defaultMonth: null,
        autoRefreshInterval: 0,
      });
      toast.success("Zadani filteri su poništeni (nema filtera).");
    } catch (err) {
      toast.error(err.message || "Greška pri resetovanju filtera.");
    } finally {
      setIsSavingFilters(false);
    }
  };

  // Handle Suggestion Submit
  const handleSubmitSuggestion = async (e) => {
    e?.preventDefault();
    if (!suggestionTitle.trim()) {
      toast.error("Unesite naslov prijedloga.");
      return;
    }
    if (!suggestionDesc.trim()) {
      toast.error("Unesite detaljan opis prijedloga.");
      return;
    }

    try {
      setIsSubmittingSuggestion(true);
      const res = await submitUserSuggestion({
        uid: user?.uid,
        authorName: user?.displayName || user?.email?.split("@")[0] || "Korisnik",
        authorEmail: user?.email,
        category: suggestionCategory,
        pageUrl: suggestionModule,
        priority: suggestionPriority,
        title: suggestionTitle.trim(),
        description: suggestionDesc.trim(),
      });

      toast.success("Prijedlog je uspješno poslan i arhiviran! Administrator je obaviješten.");
      setSuggestionTitle("");
      setSuggestionDesc("");
      loadSuggestions(user?.email);
    } catch (err) {
      toast.error(err.message || "Greška pri slanju prijedloga.");
    } finally {
      setIsSubmittingSuggestion(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.info(`${label} kopiran u međuspremnik!`);
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-200 dark:border-[#222226] bg-white dark:bg-[#0D0D11] shadow-2xl overflow-hidden transition-all">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#222226] bg-slate-50/70 dark:bg-[#131318]/70 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white flex items-center justify-center shadow-sm">
              {isAuthenticated ? (
                user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Avatar"}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <User className="w-5 h-5" />
                )
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {isAuthenticated ? (user?.displayName || user?.email) : "Prijava na Sistem"}
                </h2>
                {isAuthenticated && (
                  <Badge
                    variant={role === "admin" ? "default" : "secondary"}
                    className="uppercase text-[10px] tracking-wider px-2 py-0.5"
                  >
                    {role}
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAuthenticated
                  ? `${user?.email} • Firestore & Storage Synced`
                  : "Apex Logistika &bull; Upravljanje Pristupom"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Unauthenticated View */}
        {!isAuthenticated ? (
          <div className="p-6 overflow-y-auto">
            {loginError && (
              <div className="mb-4 p-3 rounded-lg text-xs bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{loginError}</p>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4 max-w-md mx-auto py-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email adresa:
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seid.krvavac@apex-retail.ba"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Lozinka:
                </label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Unesite lozinku..."
                    className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loginLoading}
                className="w-full h-10 bg-cyan-600 hover:bg-cyan-700 text-white font-medium rounded-xl shadow-md transition-all mt-4"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Prijava u toku...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-2" />
                    Prijavi se na sistem
                  </>
                )}
              </Button>
            </form>
          </div>
        ) : (
          /* Authenticated Tabbed View */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <Tabs
              defaultValue={activeTab}
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex-1 flex flex-col min-h-0"
            >
              {/* Tab Navigation */}
              <div className="px-5 pt-3 border-b border-slate-200 dark:border-[#222226] bg-slate-50/40 dark:bg-[#131318]/40 shrink-0">
                <TabsList className="w-full grid grid-cols-4 bg-slate-200/60 dark:bg-[#18181F] p-1 rounded-xl">
                  <TabsTrigger
                    value="profile"
                    className="text-xs font-semibold py-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-[#24242F] data-[state=active]:text-cyan-600 dark:data-[state=active]:text-cyan-400 flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Moj Profil</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="security"
                    className="text-xs font-semibold py-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-[#24242F] data-[state=active]:text-cyan-600 dark:data-[state=active]:text-cyan-400 flex items-center justify-center gap-1.5"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Sigurnost</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="preferences"
                    className="text-xs font-semibold py-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-[#24242F] data-[state=active]:text-cyan-600 dark:data-[state=active]:text-cyan-400 flex items-center justify-center gap-1.5"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Filteri & Tema</span>
                  </TabsTrigger>

                  <TabsTrigger
                    value="suggestions"
                    className="text-xs font-semibold py-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-[#24242F] data-[state=active]:text-cyan-600 dark:data-[state=active]:text-cyan-400 flex items-center justify-center gap-1.5"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Prijedlozi</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Scrollable Tab Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                
                {/* 1. TAB: PROFIL & SLIKA (AVATAR) */}
                <TabsContent value="profile" className="m-0 space-y-5">
                  {/* Avatar Upload Section */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226]">
                    <div className="relative group shrink-0">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-tr from-cyan-600 to-blue-600 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-slate-800">
                        {user?.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="w-10 h-10" />
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingAvatar}
                        className="absolute -bottom-1.5 -right-1.5 p-2 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg border-2 border-white dark:border-slate-900 transition-transform active:scale-95"
                        title="Promijeni profilnu sliku (Firebase Storage)"
                      >
                        {isUploadingAvatar ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Camera className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </div>

                    <div className="text-center sm:text-left space-y-1">
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Profilna Slika
                        </h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-mono font-medium">
                          Firebase Storage
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Kliknite na ikonicu kamere da postavite sliku profila (JPG, PNG, max 5 MB).
                      </p>
                    </div>
                  </div>

                  {/* Profile Form */}
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          Ime i Prezime:
                        </label>
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="npr. Seid Krvavac"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          Odjel / Poslovna Jedinica:
                        </label>
                        <input
                          type="text"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder="npr. LDC Skladište & Uprava"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          Pozicija / Radno Mjesto:
                        </label>
                        <input
                          type="text"
                          value={position}
                          onChange={(e) => setPosition(e.target.value)}
                          placeholder="npr. Rukovodilac Logistike"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          Kontakt Telefon:
                        </label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="npr. +387 61 123 456"
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                      </div>
                    </div>

                    {/* Metadata Read-only details */}
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226] text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Email račun:</span>
                        <span className="font-mono font-medium text-slate-900 dark:text-slate-200">
                          {user?.email}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Zadnja prijava:</span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {user?.lastLogin ? new Date(user.lastLogin).toLocaleString("bs-BA") : "Tekuća sesija"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Status aktivnosti:</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-semibold text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Online sada
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Firebase UID:</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(user?.uid, "UID")}
                          className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline"
                        >
                          <span className="truncate max-w-[180px] sm:max-w-[280px]">{user?.uid}</span>
                          <Copy className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <Button
                        type="submit"
                        disabled={isSavingProfile}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold px-4 h-9 rounded-xl shadow-sm"
                      >
                        {isSavingProfile ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            Spremanje...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            Sačuvaj Profil
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </TabsContent>

                {/* 2. TAB: SIGURNOST & LOZINKA */}
                <TabsContent value="security" className="m-0 space-y-5">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226] space-y-1">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      Sigurnost Računa & Lozinka
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Promijenite svoju pristupnu lozinku direktno unutar Firebase Authentication servisa.
                    </p>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-slate-400" />
                        Nova Lozinka:
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimalno 6 znakova..."
                          className="w-full px-3 py-2 pr-10 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-slate-400" />
                        Potvrdite Novu Lozinku:
                      </label>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ponovite lozinku..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <Button
                        type="submit"
                        disabled={isChangingPassword || !newPassword}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 h-9 rounded-xl shadow-sm"
                      >
                        {isChangingPassword ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            Ažuriranje...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            Promijeni Lozinku
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </TabsContent>

                {/* 3. TAB: PERSONALIZACIJA, FILTERI & TEMA */}
                <TabsContent value="preferences" className="m-0 space-y-5">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                          Tema Aplikacije
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Sinkronizirano na svim Vašim uređajima putem Firestore baze.
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="flat"
                        size="sm"
                        onClick={() => toggleTheme()}
                        className="h-8 px-3 text-xs bg-slate-200 dark:bg-[#22222B] text-slate-800 dark:text-slate-200 rounded-lg flex items-center gap-1.5"
                      >
                        {isDark ? (
                          <>
                            <Sun className="w-3.5 h-3.5 text-amber-400" />
                            <span>Tamna (Dark)</span>
                          </>
                        ) : (
                          <>
                            <Moon className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Svijetla (Light)</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226] space-y-1">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                      Zadani Filteri (Opcionalne postavke)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ove postavke su potpuno opcionalne. Po zadanom stanju nema filtera (prikazuju se svi podaci). Ako želite, možete postaviti zadano skladište ili godinu koja će se automatski selektovati.
                    </p>
                  </div>

                  <form onSubmit={handleSaveFilters} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Zadano Skladište / Magacin:
                      </label>
                      <select
                        value={defaultWarehouse}
                        onChange={(e) => setDefaultWarehouse(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      >
                        <option value="">Bez zadanog skladišta (Sve lokacije / Nema filtera)</option>
                        <option value="LDC Centralno Skladište">LDC Centralno Skladište</option>
                        <option value="PJ 102 Sarajevo">PJ 102 Sarajevo</option>
                        <option value="PJ 105 Mostar">PJ 105 Mostar</option>
                        <option value="PJ 108 Banja Luka">PJ 108 Banja Luka</option>
                        <option value="PJ 112 Tuzla">PJ 112 Tuzla</option>
                        <option value="PJ 120 Bihać">PJ 120 Bihać</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Zadana Godina:
                        </label>
                        <select
                          value={defaultYear}
                          onChange={(e) => setDefaultYear(e.target.value ? parseInt(e.target.value, 10) : "")}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        >
                          <option value="">Bez zadane godine (Sve godine / Nema filtera)</option>
                          <option value={2026}>2026 (Tekuća godina)</option>
                          <option value={2025}>2025</option>
                          <option value={2024}>2024</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Automatsko Osvježavanje:
                        </label>
                        <select
                          value={autoRefreshInterval}
                          onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        >
                          <option value={0}>Isključeno (Bez automatskog osvježavanja)</option>
                          <option value={30}>Svakih 30 sekundi</option>
                          <option value={60}>Svaki 1 minut</option>
                          <option value={300}>Svakih 5 minuta</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleResetFilters}
                        disabled={isSavingFilters}
                        className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-slate-300 dark:border-slate-700 h-9 px-3 rounded-xl"
                      >
                        Poništi filtere (Bez filtera)
                      </Button>

                      <Button
                        type="submit"
                        disabled={isSavingFilters}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold px-4 h-9 rounded-xl shadow-sm"
                      >
                        {isSavingFilters ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            Spremanje...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            Sačuvaj Postavke
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </TabsContent>

                {/* 4. TAB: PRIJEDLOZI & ZAHTJEVI ZA IZMJENE */}
                <TabsContent value="suggestions" className="m-0 space-y-5">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226] space-y-1">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <MessageSquarePlus className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      Prijedlog / Zahtjev za Izmjenu
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Pošaljite novu ideju, zahtjev za novim tabom ili prijavite grešku. Poruka se automatski arhivira u Firestore i šalje administratoru (Silvio Suljić).
                    </p>
                  </div>

                  <form onSubmit={handleSubmitSuggestion} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Kategorija:
                        </label>
                        <select
                          value={suggestionCategory}
                          onChange={(e) => setSuggestionCategory(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        >
                          <option value="Novi Izvještaj / Tab">Novi Izvještaj / Tab</option>
                          <option value="Poboljšanje Brzine / UI">Poboljšanje Brzine / UI</option>
                          <option value="Ispravka Podataka">Ispravka Podataka</option>
                          <option value="Novi Filteri / Izvoz">Novi Filteri / Izvoz</option>
                          <option value="Prijavi Grešku (Bug)">Prijavi Grešku (Bug)</option>
                          <option value="Ostalo">Ostalo</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Modul / Stranica:
                        </label>
                        <select
                          value={suggestionModule}
                          onChange={(e) => setSuggestionModule(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        >
                          <option value="/dashboard">Glavni Dashboard</option>
                          <option value="/cdis">CDIS Narudžbe</option>
                          <option value="/otp">OTP Realizacija</option>
                          <option value="/vip/ko">VIP Komercijala</option>
                          <option value="/ldc-layout">LDC Layout & Kapaciteti</option>
                          <option value="/simulator">Simulator Rasta</option>
                          <option value="/deklarisanje">Deklarisanje & VPMP</option>
                          <option value="/admin">Administracija & RBAC</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Prioritet:
                        </label>
                        <select
                          value={suggestionPriority}
                          onChange={(e) => setSuggestionPriority(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        >
                          <option value="low">Nizak (Low)</option>
                          <option value="medium">Srednji (Normal)</option>
                          <option value="high">Visok (High)</option>
                          <option value="critical">Kritično (Urgent)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Naslov Prijedloga:
                      </label>
                      <input
                        type="text"
                        value={suggestionTitle}
                        onChange={(e) => setSuggestionTitle(e.target.value)}
                        placeholder="npr. Dodati filter po robnoj grupi u CDIS..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Detaljan Opis Zahtjeva:
                      </label>
                      <textarea
                        rows={3}
                        value={suggestionDesc}
                        onChange={(e) => setSuggestionDesc(e.target.value)}
                        placeholder="Opišite detaljno šta biste željeli poboljšati ili dodati..."
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#16161C] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-1">
                      <Button
                        type="submit"
                        disabled={isSubmittingSuggestion}
                        className="bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold px-4 h-9 rounded-xl shadow-sm"
                      >
                        {isSubmittingSuggestion ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            Slanje...
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5 mr-1.5" />
                            Pošalji Prijedlog
                          </>
                        )}
                      </Button>
                    </div>
                  </form>

                  {/* Previous suggestions list */}
                  <div className="pt-3 border-t border-slate-200 dark:border-[#222226] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        Moji Prethodni Zahtjevi ({userSuggestions.length})
                      </h4>
                      <button
                        type="button"
                        onClick={() => loadSuggestions(user?.email)}
                        className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        <RefreshCw className={`w-3 h-3 ${isLoadingSuggestions ? "animate-spin" : ""}`} />
                        Osvježi
                      </button>
                    </div>

                    {isLoadingSuggestions ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        <Loader2 className="w-4 h-4 mx-auto mb-1 animate-spin" />
                        Učitavanje prijedloga...
                      </div>
                    ) : userSuggestions.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-[#15151B] rounded-xl border border-dashed border-slate-200 dark:border-[#222226]">
                        Nemate prethodno poslanih prijedloga.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {userSuggestions.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-[#15151B] border border-slate-200 dark:border-[#222226] text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900 dark:text-white truncate">
                                {item.title}
                              </span>
                              <Badge
                                variant={
                                  item.status === "implemented"
                                    ? "default"
                                    : item.status === "in_review"
                                    ? "secondary"
                                    : "outline"
                                }
                                className="text-[10px] uppercase font-mono px-2 py-0.5 shrink-0"
                              >
                                {item.status === "implemented"
                                  ? "Realizovano"
                                  : item.status === "in_review"
                                  ? "U Obradi"
                                  : "Novo"}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                              {item.description}
                            </p>
                            <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                              <span>Modul: {item.pageUrl || "/"}</span>
                              <span>{new Date(item.createdAt).toLocaleDateString("bs-BA")}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </div>
            </Tabs>

            {/* Footer with Logout */}
            <div className="px-5 py-3 border-t border-slate-200 dark:border-[#222226] bg-slate-50/70 dark:bg-[#131318]/70 flex items-center justify-between shrink-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Firebase Auth & Firestore Live
              </div>

              <Button
                variant="destructive"
                size="sm"
                className="h-8 px-3 text-xs flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
                onClick={handleLogout}
              >
                <LogOut className="w-3.5 h-3.5" />
                Odjavi se
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
