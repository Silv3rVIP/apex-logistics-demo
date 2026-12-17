"use client";

import React, { useState, useMemo } from "react";
import {
  LayoutDashboard,
  Save,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Search,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Edit3,
  ExternalLink,
  Layers,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Info,
  SlidersHorizontal,
  X,
  Palette,
  Eye,
  EyeOff,
  Globe,
  Bell,
  RefreshCw,
  Database,
  BarChart3,
  Image,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { useNavigation } from "@/lib/navigation-context";
import { DynamicIcon, AVAILABLE_ICONS, ALL_LUCIDE_NAMES } from "@/components/shared/DynamicIcon";
import { toast } from "sonner";

// Pomoćne kategorije za filtriranje stranica
const CATEGORIES = [
  "Sve",
  "Analitika & KPI",
  "Logistički Tokovi",
  "Distribucija",
  "Skladište & Zalihe",
  "Operativni Zapisnici",
  "Kontrola & Odstupanja",
  "Mreža & Layout",
  "Dispečing & Rute",
  "Planiranje & Asistenti",
  "Administracija",
];

// Kategorije ikona za brzi filter u preporučenom biraču
const ICON_CATEGORIES = [
  "Sve",
  "Transport",
  "Skladište",
  "Distribucija",
  "Finansije",
  "Režimi & Svježe",
  "Dokumentacija",
  "Kontrola",
  "Sistem",
  "Analitika",
  "Vrijeme",
  "Korisnici",
  "Komunikacija",
];

/**
 * Reusable Icon Picker sa pretragom preko svih 2.100+ Lucide ikona,
 * preporučenim kategorijama, direktnim unosom i živim previewom.
 */
function IconPickerSection({ value, onChange }) {
  const [mode, setMode] = useState("all"); // "all" | "curated"
  const [filter, setFilter] = useState("");
  const [category, setCategory] = useState("Sve");
  const [limit, setLimit] = useState(120);

  const { items, totalCount, hasMore } = useMemo(() => {
    const q = filter.toLowerCase().trim();
    if (mode === "all") {
      const filtered = !q
        ? ALL_LUCIDE_NAMES
        : ALL_LUCIDE_NAMES.filter((name) => name.toLowerCase().includes(q));
      return {
        items: filtered.slice(0, limit),
        totalCount: filtered.length,
        hasMore: filtered.length > limit,
      };
    }

    // Curated
    const filtered = AVAILABLE_ICONS.filter((ic) => {
      const matchesSearch =
        !q ||
        ic.name.toLowerCase().includes(q) ||
        ic.label.toLowerCase().includes(q) ||
        ic.category.toLowerCase().includes(q);
      const matchesCat = category === "Sve" || ic.category === category;
      return matchesSearch && matchesCat;
    });

    return {
      items: filtered.slice(0, limit),
      totalCount: filtered.length,
      hasMore: filtered.length > limit,
    };
  }, [mode, filter, category, limit]);

  return (
    <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Palette className="w-3 h-3 text-purple-500" />
            <span>Izbor Ikone:</span>
          </label>
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-bold">
            <DynamicIcon name={value} className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span className="font-mono">{value || "LayoutDashboard"}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode("all");
                setLimit(120);
              }}
              className={`px-1.5 py-0.5 text-[9px] font-bold rounded transition-colors ${
                mode === "all"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Sve Lucide ({ALL_LUCIDE_NAMES.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("curated");
                setLimit(120);
              }}
              className={`px-1.5 py-0.5 text-[9px] font-bold rounded transition-colors ${
                mode === "curated"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Logističke ({AVAILABLE_ICONS.length})
            </button>
          </div>

          {mode === "curated" && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-6 text-[9.5px] rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1"
            >
              {ICON_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          <Input
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setLimit(120);
            }}
            placeholder="Pretraži ikone..."
            className="h-6 w-28 sm:w-36 text-[9.5px]"
          />
        </div>
      </div>

      {/* Ručni unos naziva sa previewom */}
      <div className="flex items-center gap-1.5 p-1 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-[9.5px]">
        <span className="text-slate-400 shrink-0 font-medium">Ili unesite tačan naziv ikone:</span>
        <Input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="npr. Truck, Warehouse, Cpu, Sparkles, Database, BarChart3..."
          className="h-6 text-[10px] font-mono flex-1 bg-white dark:bg-slate-900"
        />
        <div className="w-6 h-6 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center shrink-0">
          <DynamicIcon name={value} className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
        </div>
      </div>

      {/* Grid sa ikonama */}
      <div className="max-h-40 overflow-y-auto p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-1">
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1">
          {items.map((ic) => {
            const iconName = typeof ic === "string" ? ic : ic.name;
            const iconLabel = typeof ic === "string" ? ic : ic.label || ic.name;
            const isSelected = value === iconName;

            return (
              <button
                key={iconName}
                type="button"
                onClick={() => onChange(iconName)}
                className={`p-1 rounded-md flex flex-col items-center justify-center gap-0.5 text-center transition-all ${
                  isSelected
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60"
                }`}
                title={`${iconLabel} (${iconName})`}
              >
                <DynamicIcon name={iconName} className="w-3.5 h-3.5" />
                <span className="text-[7.5px] truncate w-full leading-tight font-sans">
                  {iconName.replace("Lucide", "")}
                </span>
              </button>
            );
          })}
        </div>

        {hasMore && (
          <div className="text-center pt-1 pb-0.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setLimit((prev) => prev + 120)}
              className="h-5 text-[9px] px-2 font-semibold text-purple-600 dark:text-purple-400"
            >
              Prikaži još (+120 od ukupno {totalCount} ikona)...
            </Button>
          </div>
        )}

        {items.length === 0 && (
          <div className="text-center py-3 text-[11px] text-slate-400">
            Nema ikona koje odgovaraju pretrazi "{filter}".
          </div>
        )}
      </div>
    </div>
  );
}

export function PagesSettingsTab() {
  const { user, role } = useAuth();
  const {
    navItems,
    siteConfig,
    updatePage,
    addPage,
    deletePage,
    movePage,
    updateSiteConfig,
    saveChanges,
    revertChanges,
    resetToDefaults,
    isDirty,
    isLoading,
    isSaving,
    lastSaved,
    lastUpdatedBy,
  } = useNavigation();

  // Superadmin provjera
  const isSuperadmin =
    role === "superadmin" ||
    user?.role === "superadmin" ||
    process.env.NODE_ENV === "development";

  // Pretraga i filteri
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Sve");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all"); // "all" | "live" | "dev" | "disabled" | "hidden"

  // Stanje modala za uređivanje stranice
  const [editingPage, setEditingPage] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);

  // Forma za novu stranicu
  const [newPageForm, setNewPageForm] = useState({
    id: "",
    path: "/",
    navTitle: "",
    pageTitle: "",
    subtitle: "",
    badge: "",
    category: "Analitika & KPI",
    iconName: "LayoutDashboard",
    sqlTables: "",
    biTables: "",
    isReady: true,
    isDisabled: false,
    isVisible: true,
    isExternal: false,
  });

  // KPI statistika
  const stats = useMemo(() => {
    const total = navItems.length;
    const live = navItems.filter((p) => p.isReady !== false && !p.isDisabled).length;
    const inDev = navItems.filter((p) => p.isReady === false).length;
    const disabled = navItems.filter((p) => p.isDisabled).length;
    const hidden = navItems.filter((p) => p.isVisible === false).length;
    return { total, live, inDev, disabled, hidden };
  }, [navItems]);

  // Filtrirane stranice
  const filteredPages = useMemo(() => {
    return navItems.filter((page) => {
      // 1. Pretraga
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (page.navTitle && page.navTitle.toLowerCase().includes(q)) ||
        (page.pageTitle && page.pageTitle.toLowerCase().includes(q)) ||
        (page.subtitle && page.subtitle.toLowerCase().includes(q)) ||
        (page.path && page.path.toLowerCase().includes(q)) ||
        (page.id && page.id.toLowerCase().includes(q)) ||
        (page.sqlTables && page.sqlTables.toLowerCase().includes(q)) ||
        (page.biTables && page.biTables.toLowerCase().includes(q));

      // 2. Kategorija
      const matchesCategory =
        selectedCategory === "Sve" || page.category === selectedCategory;

      // 3. Status filter
      let matchesStatus = true;
      if (selectedStatusFilter === "live") {
        matchesStatus = page.isReady !== false && !page.isDisabled;
      } else if (selectedStatusFilter === "dev") {
        matchesStatus = page.isReady === false;
      } else if (selectedStatusFilter === "disabled") {
        matchesStatus = Boolean(page.isDisabled);
      } else if (selectedStatusFilter === "hidden") {
        matchesStatus = page.isVisible === false;
      }

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [navItems, searchQuery, selectedCategory, selectedStatusFilter]);

  // Otvaranje modala za uređivanje stranice
  const handleOpenEdit = (page) => {
    setEditingPage({
      ...page,
      sqlTables: page.sqlTables || "",
      biTables: page.biTables || "",
    });
  };

  // Spremanje forme iz modala u radno stanje
  const handleSavePageModal = () => {
    if (!editingPage) return;
    if (!editingPage.navTitle.trim()) {
      toast.error("Navigacijski naziv ne može biti prazan.");
      return;
    }
    updatePage(editingPage.id, {
      ...editingPage,
      pageTitle: editingPage.pageTitle?.trim() || editingPage.navTitle?.trim(),
      subtitle: editingPage.subtitle?.trim() || "",
      badge: editingPage.badge?.trim() || null,
      sqlTables: editingPage.sqlTables?.trim() || "",
      biTables: editingPage.biTables?.trim() || "",
    });
    setEditingPage(null);
    toast.success(`Stranica "${editingPage.navTitle}" je ažurirana u radnom stanju.`);
  };

  // Kreiranje nove stranice / linka
  const handleCreateNewPage = () => {
    if (!newPageForm.navTitle.trim() || !newPageForm.path.trim()) {
      toast.error("Navigacijski naziv i putanja su obavezna polja.");
      return;
    }
    const cleanId =
      newPageForm.id.trim() ||
      newPageForm.navTitle
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "_")
        .replace(/_+/g, "_");

    addPage({
      ...newPageForm,
      id: cleanId,
      pageTitle: newPageForm.pageTitle.trim() || newPageForm.navTitle.trim(),
      badge: newPageForm.badge.trim() || null,
      sqlTables: newPageForm.sqlTables.trim() || "",
      biTables: newPageForm.biTables.trim() || "",
    });

    setIsAddModalOpen(false);
    setNewPageForm({
      id: "",
      path: "/",
      navTitle: "",
      pageTitle: "",
      subtitle: "",
      badge: "",
      category: "Analitika & KPI",
      iconName: "LayoutDashboard",
      sqlTables: "",
      biTables: "",
      isReady: true,
      isDisabled: false,
      isVisible: true,
      isExternal: false,
    });
    toast.success("Nova stavka je uspješno dodana u navigaciju.");
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full gap-1 overflow-hidden animate-fadeIn">
      {/* Superadmin vs Read-Only Bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 py-1 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          {isSuperadmin ? (
            <Badge
              variant="outline"
              className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 border-purple-500/30 bg-purple-500/10 flex items-center gap-1 h-5.5 px-2"
            >
              <ShieldCheck className="w-3 h-3 text-purple-500" />
              <span>Superadmin Režim</span>
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 border-amber-500/30 bg-amber-500/10 flex items-center gap-1 h-5.5 px-2"
            >
              <ShieldAlert className="w-3 h-3 text-amber-500" />
              <span>Režim Pregleda</span>
            </Badge>
          )}

          {lastSaved && (
            <span className="text-[9.5px] text-slate-400 dark:text-slate-500 font-mono hidden sm:inline">
              Zadnje spremanje: {new Date(lastSaved).toLocaleTimeString("bs-BA")} ({lastUpdatedBy || "Sistem"})
            </span>
          )}

          {isDirty && (
            <span className="text-[9.5px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>Nespremljene izmjene</span>
            </span>
          )}
        </div>

        {/* Globalne sistemske postavke Toggle & Glavne akcije */}
        <div className="flex items-center gap-1 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowGlobalSettings((v) => !v)}
            className={`text-[10px] h-6 px-2 rounded-md border-slate-300 dark:border-slate-700 transition-colors ${
              showGlobalSettings ? "bg-slate-100 dark:bg-slate-800 border-purple-500/40 text-purple-600 dark:text-purple-400 font-bold" : ""
            }`}
          >
            <SlidersHorizontal className="w-3 h-3 mr-1 text-purple-500" />
            <span>Sistem & Favicon</span>
          </Button>

          {isSuperadmin && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsAddModalOpen(true)}
                className="text-[10px] h-6 px-2 rounded-md border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
              >
                <Plus className="w-3 h-3 mr-1" />
                <span>Dodaj Stranicu</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsResetConfirmOpen(true)}
                disabled={isSaving}
                className="text-[10px] h-6 px-1.5 rounded-md border-rose-300 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                title="Vrati sve stranice i sistemske postavke na tvorničke vrijednosti iz koda"
              >
                <RotateCcw className="w-3 h-3 mr-0.5" />
                <span className="hidden sm:inline">Tvorničke</span>
              </Button>

              {isDirty && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={revertChanges}
                  disabled={isSaving}
                  className="text-[10px] h-6 px-2 rounded-md border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  <X className="w-3 h-3 mr-0.5" />
                  <span>Odbaci</span>
                </Button>
              )}

              <Button
                size="sm"
                onClick={() => saveChanges(user?.email || "Superadministrator")}
                disabled={!isDirty || isSaving}
                className={`text-[10px] h-6 px-2.5 rounded-md font-bold transition-all ${
                  isDirty
                    ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm hover:from-emerald-500 hover:to-teal-500"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                }`}
              >
                <Save className={`w-3 h-3 mr-1 ${isSaving ? "animate-spin" : ""}`} />
                <span>{isSaving ? "Spremanje..." : "Spremi u Bazu"}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Globalne Postavke Panel (Expandable) sa opcijama za Favicon i Tab Title */}
      {showGlobalSettings && (
        <div className="p-2 sm:p-2.5 rounded-lg border border-purple-200 dark:border-purple-900/60 bg-purple-50/50 dark:bg-purple-950/20 space-y-2 shrink-0 animate-fadeIn text-xs max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-purple-200/60 dark:border-purple-900/40 pb-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
              <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Globalne Sistemske Vrijednosti, Favicon & Naslov Taba</span>
            </h4>
            <span className="text-[10px] text-purple-700 dark:text-purple-300 font-mono">
              Prikazuje se na nivou cijele aplikacije i preglednika
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
            {/* Naziv Aplikacije (UI) */}
            <div className="space-y-0.5">
              <label className="text-[9.5px] font-semibold text-slate-700 dark:text-slate-300">
                Glavni Naziv Aplikacije (Header / Sidebar):
              </label>
              <Input
                value={siteConfig.appTitle || ""}
                disabled={!isSuperadmin}
                onChange={(e) => updateSiteConfig({ appTitle: e.target.value })}
                placeholder="SQL-LOGISTIKA"
                className="h-6.5 text-[10.5px] bg-white dark:bg-slate-900"
              />
            </div>

            {/* Naziv u Tabu Preglednika (Browser Tab Title) */}
            <div className="space-y-0.5">
              <label className="text-[9.5px] font-semibold text-slate-700 dark:text-slate-300">
                Naziv u Tabu Preglednika (Browser Tab Title):
              </label>
              <Input
                value={siteConfig.browserTabTitle || ""}
                disabled={!isSuperadmin}
                onChange={(e) => updateSiteConfig({ browserTabTitle: e.target.value })}
                placeholder="SQL-LOGISTIKA | Apex Centralna Distribucija"
                className="h-6.5 text-[10.5px] bg-white dark:bg-slate-900 font-medium"
              />
            </div>

            {/* Favicon URL */}
            <div className="space-y-0.5">
              <label className="text-[9.5px] font-semibold text-slate-700 dark:text-slate-300">
                Favicon URL (.svg / .ico / .png):
              </label>
              <div className="flex items-center gap-1">
                <div className="w-6.5 h-6.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 flex items-center justify-center shrink-0">
                  <img
                    src={siteConfig.faviconUrl || "/icon.svg"}
                    alt="Favicon"
                    className="w-4 h-4 object-contain"
                    onError={(e) => {
                      e.currentTarget.src = "/icon.svg";
                    }}
                  />
                </div>
                <Input
                  value={siteConfig.faviconUrl || ""}
                  disabled={!isSuperadmin}
                  onChange={(e) => updateSiteConfig({ faviconUrl: e.target.value })}
                  placeholder="/icon.svg ili https://..."
                  className="h-6.5 text-[10px] font-mono bg-white dark:bg-slate-900 flex-1 truncate"
                />
              </div>
            </div>

            {/* Podnaslov Aplikacije */}
            <div className="space-y-0.5">
              <label className="text-[9.5px] font-semibold text-slate-700 dark:text-slate-300">
                Podnaslov Aplikacije (Brand Subtitle):
              </label>
              <Input
                value={siteConfig.appSubtitle || ""}
                disabled={!isSuperadmin}
                onChange={(e) => updateSiteConfig({ appSubtitle: e.target.value })}
                placeholder="Analitički centar i upravljanje logističkim operacijama"
                className="h-6.5 text-[10.5px] bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          {/* Power BI Embed URL */}
          <div className="space-y-0.5 pt-0.5">
            <label className="text-[9.5px] font-semibold text-slate-700 dark:text-slate-300">
              Standardni Power BI Embed URL Izvještaja:
            </label>
            <Input
              value={siteConfig.powerBiReportUrl || ""}
              disabled={!isSuperadmin}
              onChange={(e) => updateSiteConfig({ powerBiReportUrl: e.target.value })}
              placeholder=""
              className="h-6.5 text-[10px] font-mono bg-white dark:bg-slate-900 truncate"
            />
          </div>

          {/* Globalni Sistemski Baner Obavijesti */}
          <div className="p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-bold text-slate-900 dark:text-white text-[11px]">
                  Globalni Sistemski Baner Obavijesti (Announcement Banner)
                </span>
              </div>
              <label className="flex items-center gap-1.5 cursor-pointer text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  disabled={!isSuperadmin}
                  checked={Boolean(siteConfig.globalBanner?.active)}
                  onChange={(e) =>
                    updateSiteConfig({
                      globalBanner: { ...siteConfig.globalBanner, active: e.target.checked },
                    })
                  }
                  className="rounded border-slate-300 text-purple-600 focus:ring-purple-500 h-3.5 w-3.5"
                />
                <span>Aktiviraj baner</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-1.5">
              <div className="md:col-span-3">
                <Input
                  disabled={!isSuperadmin || !siteConfig.globalBanner?.active}
                  value={siteConfig.globalBanner?.message || ""}
                  onChange={(e) =>
                    updateSiteConfig({
                      globalBanner: { ...siteConfig.globalBanner, message: e.target.value },
                    })
                  }
                  placeholder="Unesite tekst obavijesti za sve korisnike..."
                  className="h-6.5 text-[10px]"
                />
              </div>

              <div>
                <select
                  disabled={!isSuperadmin || !siteConfig.globalBanner?.active}
                  value={siteConfig.globalBanner?.type || "info"}
                  onChange={(e) =>
                    updateSiteConfig({
                      globalBanner: { ...siteConfig.globalBanner, type: e.target.value },
                    })
                  }
                  className="w-full h-6.5 text-[10px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 text-slate-800 dark:text-slate-200"
                >
                  <option value="info">Info (Plava oznaka)</option>
                  <option value="warning">Upozorenje (Amber oznaka)</option>
                  <option value="alert">Kritično (Crvena oznaka)</option>
                  <option value="success">Uspjeh (Zelena oznaka)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ultra-Kompaktne KPI Kartice - 4 kolone na desktopu, 2 na mobilnom */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 shrink-0">
        <div className="flex items-center justify-between px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="min-w-0 pr-1">
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
              Ukupno Stranica
            </div>
            <div className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white leading-tight font-mono">
              {stats.total}
            </div>
            <div className="text-[9px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
              <span>Svi moduli</span>
            </div>
          </div>
          <div className="p-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 shrink-0">
            <LayoutDashboard className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-center justify-between px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="min-w-0 pr-1">
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
              Produkcija (Live)
            </div>
            <div className="text-sm sm:text-base font-black tracking-tight text-emerald-600 dark:text-emerald-400 leading-tight font-mono">
              {stats.live}
            </div>
            <div className="text-[9px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Aktivne stranice</span>
            </div>
          </div>
          <div className="p-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-center justify-between px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="min-w-0 pr-1">
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
              U Izradi / Demo
            </div>
            <div className="text-sm sm:text-base font-black tracking-tight text-amber-600 dark:text-amber-400 leading-tight font-mono">
              {stats.inDev}
            </div>
            <div className="text-[9px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span>U razvoju</span>
            </div>
          </div>
          <div className="p-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
            <Activity className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="flex items-center justify-between px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="min-w-0 pr-1">
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
              Isključeno / Skriveno
            </div>
            <div className="text-sm sm:text-base font-black tracking-tight text-slate-600 dark:text-slate-300 leading-tight font-mono">
              {stats.disabled + stats.hidden}
            </div>
            <div className="text-[9px] text-slate-400 dark:text-slate-500 truncate flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
              <span>Privremeno onemogućeno</span>
            </div>
          </div>
          <div className="p-1 rounded-md bg-slate-500/10 border border-slate-500/20 text-slate-600 dark:text-slate-400 shrink-0">
            <EyeOff className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Ultra-Kompaktna traka za pretragu i brze filtere */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 shrink-0">
        <div className="flex items-center gap-1 flex-1 min-w-[200px] max-w-md">
          <div className="relative w-full">
            <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pretraži po nazivu, opisu, putanji ili SQL/BI tabelama..."
              className="h-6 pl-7 text-[10px] bg-white dark:bg-slate-900 rounded-md"
            />
          </div>
          {searchQuery && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSearchQuery("")}
              className="h-6 px-1.5 text-[9.5px]"
            >
              Reset
            </Button>
          )}
        </div>

        {/* Brzi filteri kategorija i statusa */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-6 text-[10px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 text-slate-700 dark:text-slate-300 font-medium"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "Sve" ? "Sve Kategorije" : cat}
              </option>
            ))}
          </select>

          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="h-6 text-[10px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 text-slate-700 dark:text-slate-300 font-medium"
          >
            <option value="all">Svi Statusi</option>
            <option value="live">Samo Live</option>
            <option value="dev">Samo U Izradi</option>
            <option value="disabled">Samo Onemogućeno</option>
            <option value="hidden">Samo Skriveno</option>
          </select>
        </div>
      </div>

      {/* Glavna Tabela Stranica sa fiksnim zaglavljem i internim skrolovanjem */}
      <div className="flex-1 min-h-0 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden flex flex-col shadow-sm">
        <div className="overflow-x-auto overflow-y-auto flex-1 min-h-0 h-full">
          <table className="w-full text-left border-collapse border-spacing-0">
            <thead className="sticky top-0 bg-slate-100 dark:bg-[#12141e] z-10 border-b border-slate-200 dark:border-slate-800 shadow-sm select-none">
              <tr>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center w-8 whitespace-nowrap">
                  Red.
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center w-8 whitespace-nowrap">
                  Ikona
                </th>
                <th className="py-1 px-2 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 min-w-[140px] whitespace-nowrap">
                  Navigacija & Naslov Stranice
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 min-w-[110px] whitespace-nowrap">
                  Putanja & Kategorija
                </th>
                <th className="py-1 px-2 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 min-w-[160px] whitespace-nowrap">
                  Opis / Podnaslov
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 text-center min-w-[120px] whitespace-nowrap">
                  SQL Izvori
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 text-center min-w-[120px] whitespace-nowrap">
                  BI Tabele
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center w-16 whitespace-nowrap">
                  Oznaka
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center w-20 whitespace-nowrap">
                  Status
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center w-18 whitespace-nowrap">
                  Pristup
                </th>
                <th className="py-1 px-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center w-22 whitespace-nowrap">
                  Akcije
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {filteredPages.map((page, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === filteredPages.length - 1;

                return (
                  <tr
                    key={page.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                  >
                    {/* Redoslijed */}
                    <td className="py-0.5 px-1.5 text-center text-[9px] font-bold text-slate-400">
                      {page.order || idx + 1}
                    </td>

                    {/* Ikona */}
                    <td className="py-0.5 px-1.5 text-center">
                      <div className="w-5 h-5 mx-auto rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center">
                        <DynamicIcon name={page.iconName} className="w-3 h-3" />
                      </div>
                    </td>

                    {/* Nav Title & Page Title */}
                    <td className="py-0.5 px-2">
                      <div className="font-sans font-bold text-[10px] text-slate-900 dark:text-white flex items-center gap-1">
                        <span className="truncate">{page.navTitle}</span>
                        {page.isCustom && (
                          <Badge className="text-[8px] px-1 py-0 bg-purple-500/10 text-purple-600 border-purple-500/20">
                            Custom
                          </Badge>
                        )}
                        {!page.isVisible && (
                          <Badge className="text-[8px] px-1 py-0 bg-slate-500/10 text-slate-500 border-slate-500/20">
                            Skriveno
                          </Badge>
                        )}
                      </div>
                      <div className="font-sans text-[9px] text-slate-500 dark:text-slate-400 truncate max-w-[170px]">
                        {page.pageTitle}
                      </div>
                    </td>

                    {/* Putanja & Kategorija */}
                    <td className="py-0.5 px-1.5">
                      <code className="text-[9px] font-mono text-cyan-600 dark:text-cyan-400 block truncate max-w-[110px]">
                        {page.path}
                      </code>
                      <span className="font-sans text-[8.5px] text-slate-400 dark:text-slate-500 truncate block">
                        {page.category}
                      </span>
                    </td>

                    {/* Opis / Subtitle */}
                    <td className="py-0.5 px-2">
                      <span
                        className="font-sans text-[9.5px] font-medium text-slate-700 dark:text-slate-300 line-clamp-1 max-w-[220px]"
                        title={page.subtitle}
                      >
                        {page.subtitle || "—"}
                      </span>
                    </td>

                    {/* SQL Izvori Kolona */}
                    <td className="py-0.5 px-1.5 text-center">
                      {page.sqlTables ? (
                        <div className="flex flex-wrap items-center justify-center gap-0.5 max-w-[140px] mx-auto">
                          {page.sqlTables.split(",").map((tbl, i) => (
                            <span
                              key={i}
                              className="text-[8.5px] font-mono font-semibold px-1 py-0 rounded bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/25 truncate max-w-[130px]"
                              title={tbl.trim()}
                            >
                              {tbl.trim()}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[9px] text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>

                    {/* BI Tabele Kolona */}
                    <td className="py-0.5 px-1.5 text-center">
                      {page.biTables ? (
                        <div className="flex flex-wrap items-center justify-center gap-0.5 max-w-[140px] mx-auto">
                          {page.biTables.split(",").map((tbl, i) => (
                            <span
                              key={i}
                              className="text-[8.5px] font-mono font-semibold px-1 py-0 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/25 truncate max-w-[130px]"
                              title={tbl.trim()}
                            >
                              {tbl.trim()}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[9px] text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>

                    {/* Badge */}
                    <td className="py-0.5 px-1.5 text-center">
                      {page.badge ? (
                        <Badge
                          variant="secondary"
                          className="text-[8.5px] font-mono px-1 py-0 h-4 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30"
                        >
                          {page.badge}
                        </Badge>
                      ) : (
                        <span className="text-[9px] text-slate-300 dark:text-slate-600">—</span>
                      )}
                    </td>

                    {/* Status Spremnosti (Live vs U Izradi) */}
                    <td className="py-0.5 px-1.5 text-center">
                      <button
                        type="button"
                        disabled={!isSuperadmin}
                        onClick={() => updatePage(page.id, { isReady: !page.isReady })}
                        className={`inline-flex items-center gap-1 px-1.5 py-0 h-4.5 rounded-full text-[8.5px] font-sans font-bold border transition-colors ${
                          page.isReady !== false
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/25"
                        }`}
                        title={isSuperadmin ? "Kliknite za promjenu statusa" : "Status"}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            page.isReady !== false ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                          }`}
                        />
                        <span>{page.isReady !== false ? "Live" : "U izradi"}</span>
                      </button>
                    </td>

                    {/* Pristup (Aktivno vs Onemogućeno) */}
                    <td className="py-0.5 px-1.5 text-center">
                      <button
                        type="button"
                        disabled={!isSuperadmin}
                        onClick={() => updatePage(page.id, { isDisabled: !page.isDisabled })}
                        className={`inline-flex items-center gap-1 px-1.5 py-0 h-4.5 rounded-full text-[8.5px] font-sans font-bold border transition-colors ${
                          !page.isDisabled
                            ? "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 hover:bg-blue-500/20"
                            : "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20 hover:bg-rose-500/20"
                        }`}
                        title={isSuperadmin ? "Kliknite za promjenu dostupnosti" : "Dostupnost"}
                      >
                        <span>{!page.isDisabled ? "Aktivno" : "Isključeno"}</span>
                      </button>
                    </td>

                    {/* Akcije */}
                    <td className="py-0.5 px-1.5 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        {isSuperadmin && (
                          <>
                            <button
                              type="button"
                              disabled={isFirst}
                              onClick={() => movePage(page.id, "up")}
                              className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20"
                              title="Pomjeri gore"
                            >
                              <ArrowUp className="w-2.5 h-2.5" />
                            </button>
                            <button
                              type="button"
                              disabled={isLast}
                              onClick={() => movePage(page.id, "down")}
                              className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-20"
                              title="Pomjeri dolje"
                            >
                              <ArrowDown className="w-2.5 h-2.5" />
                            </button>
                          </>
                        )}

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenEdit(page)}
                          className="h-5 px-1.5 text-[9.5px] font-semibold text-purple-600 dark:text-purple-400 hover:bg-purple-500/10"
                        >
                          <Edit3 className="w-2.5 h-2.5 mr-0.5" />
                          <span>Uredi</span>
                        </Button>

                        {page.isCustom && isSuperadmin && (
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Želite li obrisati prilagođenu stranicu "${page.navTitle}"?`)) {
                                deletePage(page.id);
                              }
                            }}
                            className="p-0.5 rounded text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="Obriši custom stranicu"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredPages.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-6 text-[11px] text-slate-400">
                    Nema stranica koje odgovaraju odabranim kriterijima pretrage.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal za Detaljno Uređivanje Stranice */}
      {editingPage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header Modala */}
            <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <DynamicIcon name={editingPage.iconName} className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Uređivanje Stranice: {editingPage.navTitle}</span>
                    <Badge variant="outline" className="text-[9px] font-mono">
                      ID: {editingPage.id}
                    </Badge>
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Prilagodite naslove, opise, SQL/BI tabele, bedževe i postavke prikaza.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tijelo Modala */}
            <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1 text-xs">
              {/* Uživo Preview Box */}
              <div className="p-2.5 rounded-lg border border-purple-200 dark:border-purple-900/40 bg-purple-50/40 dark:bg-purple-950/20 space-y-1.5">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
                  Uživo Pregled Prikaza (Live Preview):
                </span>
                <div className="p-2 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0">
                      <DynamicIcon name={editingPage.iconName} className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[11px] text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                        <span>{editingPage.pageTitle || editingPage.navTitle || "Naslov Stranice"}</span>
                        <Badge className="text-[9px] px-1 py-0 font-mono bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30">
                          {editingPage.badge || (editingPage.isReady !== false ? "Azure Fabric Live" : "U izradi / Demo")}
                        </Badge>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {editingPage.subtitle || "Opis stranice će se ovdje prikazivati..."}
                      </div>
                    </div>
                  </div>

                  {/* NavRail Dugme Preview */}
                  <div className="shrink-0 flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-2.5">
                    <div className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold text-[10px] text-slate-800 dark:text-slate-200 flex items-center gap-1 shadow-sm">
                      <DynamicIcon name={editingPage.iconName} className="w-3 h-3 text-cyan-500" />
                      <span>{editingPage.navTitle || "Nav"}</span>
                      {editingPage.badge && (
                        <span className="text-[8.5px] font-mono px-1 rounded bg-cyan-500/20 text-cyan-700 dark:text-cyan-300">
                          {editingPage.badge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form polja */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Navigacijski Naziv (NavTitle - prikaz u traci):
                  </label>
                  <Input
                    value={editingPage.navTitle}
                    onChange={(e) => setEditingPage({ ...editingPage, navTitle: e.target.value })}
                    className="h-7 text-xs font-semibold"
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Puni Naslov Stranice (PageTitle - prikaz u Headeru):
                  </label>
                  <Input
                    value={editingPage.pageTitle}
                    onChange={(e) => setEditingPage({ ...editingPage, pageTitle: e.target.value })}
                    className="h-7 text-xs"
                  />
                </div>

                <div className="sm:col-span-2 space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Podnaslov / Opis (Subtitle - Header & Tooltip):
                  </label>
                  <Input
                    value={editingPage.subtitle || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, subtitle: e.target.value })}
                    className="h-7 text-xs"
                  />
                </div>

                {/* SQL i BI Tabele Inputi */}
                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1">
                    <Database className="w-3 h-3" />
                    <span>SQL Izvori / Tabele (odvojene zarezom):</span>
                  </label>
                  <Input
                    value={editingPage.sqlTables || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, sqlTables: e.target.value })}
                    placeholder="npr. Kalkulacije, PrometMP, PL_Promet"
                    className="h-7 text-[10.5px] font-mono"
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1">
                    <BarChart3 className="w-3 h-3" />
                    <span>Power BI / Fabric Tabele (odvojene zarezom):</span>
                  </label>
                  <Input
                    value={editingPage.biTables || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, biTables: e.target.value })}
                    placeholder="npr. Kalkulacije, ProdajaPJ, PL"
                    className="h-7 text-[10.5px] font-mono"
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    URL Putanja (Path):
                  </label>
                  <Input
                    value={editingPage.path}
                    disabled={!editingPage.isCustom}
                    onChange={(e) => setEditingPage({ ...editingPage, path: e.target.value })}
                    className="h-7 text-[10.5px] font-mono"
                  />
                  {!editingPage.isCustom && (
                    <span className="text-[9px] text-slate-400 block">
                      Putanja sistemskih modula je zaključana radi integriteta ruta.
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Kategorija Modula:
                  </label>
                  <select
                    value={editingPage.category || "Analitika & KPI"}
                    onChange={(e) => setEditingPage({ ...editingPage, category: e.target.value })}
                    className="w-full h-7 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-slate-800 dark:text-slate-200"
                  >
                    {CATEGORIES.filter((c) => c !== "Sve").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Tekst Oznake (Badge - npr. 'PL', '402', '365d', prazno):
                  </label>
                  <Input
                    value={editingPage.badge || ""}
                    onChange={(e) => setEditingPage({ ...editingPage, badge: e.target.value })}
                    placeholder="Ostavite prazno za automatski live status"
                    className="h-7 text-[10.5px] font-mono"
                  />
                </div>

                {/* Prekidači */}
                <div className="space-y-1.5 pt-0.5">
                  <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block">
                    Postavke Statusa i Vidljivosti:
                  </span>
                  <div className="space-y-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPage.isReady !== false}
                        onChange={(e) => setEditingPage({ ...editingPage, isReady: e.target.checked })}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                      />
                      <span className="text-[10.5px] font-medium text-slate-800 dark:text-slate-200">
                        Spremno za produkciju (Live)
                      </span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingPage.isDisabled)}
                        onChange={(e) => setEditingPage({ ...editingPage, isDisabled: e.target.checked })}
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-3.5 w-3.5"
                      />
                      <span className="text-[10.5px] font-medium text-slate-800 dark:text-slate-200">
                        Privremeno onemogućeno (zaključano u traci)
                      </span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPage.isVisible !== false}
                        onChange={(e) => setEditingPage({ ...editingPage, isVisible: e.target.checked })}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                      />
                      <span className="text-[10.5px] font-medium text-slate-800 dark:text-slate-200">
                        Vidljivo u navigacijskoj traci i meniju
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Birač Ikone (Preko 2.100+ Lucide ikona) */}
              <IconPickerSection
                value={editingPage.iconName}
                onChange={(name) => setEditingPage({ ...editingPage, iconName: name })}
              />
            </div>

            {/* Footer Modala */}
            <div className="flex items-center justify-end gap-1.5 p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditingPage(null)}
                className="text-xs h-7 px-3"
              >
                Otkaži
              </Button>
              <Button
                size="sm"
                onClick={handleSavePageModal}
                disabled={!isSuperadmin}
                className="text-xs h-7 px-3.5 bg-purple-600 hover:bg-purple-700 text-white font-bold"
              >
                Primijeni Izmjene
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal za Dodavanje Nove Stranice / Vanjskog Linka */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-emerald-500" />
                <span>Dodavanje Nove Stranice ili Vanjskog Linka</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 text-xs overflow-y-auto flex-1">
              <div className="space-y-0.5">
                <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  Navigacijski Naziv (NavTitle)*:
                </label>
                <Input
                  value={newPageForm.navTitle}
                  onChange={(e) =>
                    setNewPageForm({
                      ...newPageForm,
                      navTitle: e.target.value,
                      pageTitle: newPageForm.pageTitle || e.target.value,
                    })
                  }
                  placeholder="npr. Analitika Centra"
                  className="h-7 text-xs"
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  Puni Naslov Stranice (PageTitle):
                </label>
                <Input
                  value={newPageForm.pageTitle}
                  onChange={(e) => setNewPageForm({ ...newPageForm, pageTitle: e.target.value })}
                  placeholder="npr. Detaljna Analitika Distributivnog Centra"
                  className="h-7 text-xs"
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  URL Putanja (npr. '/nova-stranica' ili 'https://fabric-demo.apex-retail.ba/...'):
                </label>
                <Input
                  value={newPageForm.path}
                  onChange={(e) => setNewPageForm({ ...newPageForm, path: e.target.value })}
                  placeholder="/moja-putanja"
                  className="h-7 text-[10.5px] font-mono"
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                  Podnaslov / Kratki Opis:
                </label>
                <Input
                  value={newPageForm.subtitle}
                  onChange={(e) => setNewPageForm({ ...newPageForm, subtitle: e.target.value })}
                  placeholder="Kratki operativni opis stranice..."
                  className="h-7 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                    SQL Tabele (zarezom):
                  </label>
                  <Input
                    value={newPageForm.sqlTables}
                    onChange={(e) => setNewPageForm({ ...newPageForm, sqlTables: e.target.value })}
                    placeholder="npr. Kalkulacije, PL"
                    className="h-7 text-[10px] font-mono"
                  />
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-purple-700 dark:text-purple-300">
                    BI Tabele (zarezom):
                  </label>
                  <Input
                    value={newPageForm.biTables}
                    onChange={(e) => setNewPageForm({ ...newPageForm, biTables: e.target.value })}
                    placeholder="npr. Kalkulacije, Prodaja"
                    className="h-7 text-[10px] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Kategorija:
                  </label>
                  <select
                    value={newPageForm.category}
                    onChange={(e) => setNewPageForm({ ...newPageForm, category: e.target.value })}
                    className="w-full h-7 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2"
                  >
                    {CATEGORIES.filter((c) => c !== "Sve").map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300">
                    Badge Oznaka:
                  </label>
                  <Input
                    value={newPageForm.badge}
                    onChange={(e) => setNewPageForm({ ...newPageForm, badge: e.target.value })}
                    placeholder="npr. Novo / PBI"
                    className="h-7 text-[10px] font-mono"
                  />
                </div>
              </div>

              {/* Birač Ikone (Preko 2.100+ Lucide ikona) */}
              <IconPickerSection
                value={newPageForm.iconName}
                onChange={(name) => setNewPageForm({ ...newPageForm, iconName: name })}
              />
            </div>

            <div className="flex items-center justify-end gap-1.5 p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsAddModalOpen(false)}
                className="text-xs h-7 px-3"
              >
                Otkaži
              </Button>
              <Button
                size="sm"
                onClick={handleCreateNewPage}
                className="text-xs h-7 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                Dodaj u Navigaciju
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal za Potvrdu Vraćanja na Tvorničke Postavke */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md shadow-2xl p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  Potvrda Vraćanja na Tvorničke Postavke
                </h3>
                <p className="text-[11px] text-slate-500">
                  Ova akcija će poništiti sve prilagođene nazive, tabele, favicone, statuse, bedževe i ikone, te vratiti originalne vrijednosti definisane u kodu.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsResetConfirmOpen(false)}
                className="text-xs h-7 px-3"
              >
                Odustani
              </Button>
              <Button
                size="sm"
                onClick={async () => {
                  setIsResetConfirmOpen(false);
                  await resetToDefaults(user?.email || "Superadministrator");
                }}
                className="text-xs h-7 px-3 bg-rose-600 hover:bg-rose-700 text-white font-bold"
              >
                Da, Vrati na Tvorničke Postavke
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
