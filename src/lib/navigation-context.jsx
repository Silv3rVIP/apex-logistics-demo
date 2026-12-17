"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  NAVIGATION_ITEMS,
  DEFAULT_SITE_CONFIG,
} from "@/config/navigation";
import { DynamicIcon } from "@/components/shared/DynamicIcon";
import { toast } from "sonner";
import { authFetch } from "@/lib/auth-fetch";

const STORAGE_KEY = "apex_site_config_v1";

const NavigationContext = createContext({
  navItems: [],
  siteConfig: DEFAULT_SITE_CONFIG,
  getRouteInfo: () => ({}),
  updatePage: () => {},
  addPage: () => {},
  deletePage: () => {},
  movePage: () => {},
  updateSiteConfig: () => {},
  saveChanges: async () => {},
  revertChanges: () => {},
  resetToDefaults: async () => {},
  isDirty: false,
  isLoading: true,
  isSaving: false,
  lastSaved: null,
  lastUpdatedBy: null,
  refreshConfig: async () => {},
});

// Pomoćna funkcija za pripremu inicijalnih stranica
function prepareInitialPages() {
  return NAVIGATION_ITEMS.map((item, idx) => ({
    id: item.id,
    order: item.order || idx + 1,
    path: item.path,
    navTitle: item.navTitle,
    pageTitle: item.pageTitle,
    subtitle: item.subtitle,
    badge: item.badge,
    isReady: item.isReady,
    isDisabled: Boolean(item.isDisabled),
    isVisible: item.isVisible !== false,
    category: item.category || "Općenito",
    iconName: item.iconName || "LayoutDashboard",
    sqlTables: item.sqlTables || "",
    biTables: item.biTables || "",
    isCustom: false,
    isExternal: false,
  }));
}

function formatToastError(err) {
  if (!err) return "Greška pri spremanju konfiguracije.";
  if (typeof err === "string") {
    if (err.includes("ACCESS_TOKEN_EXPIRED") || err.includes("401")) {
      return "Pristupni token je istekao. Sistem je automatski obnovio sesiju — kliknite ponovo na 'Spremi u Bazu'.";
    }
    if (err.startsWith("Firestore upis neuspješan")) {
      const idx = err.indexOf("{");
      if (idx > -1) {
        try {
          const parsed = JSON.parse(err.slice(idx));
          if (parsed.error?.message) {
            return `Firestore greška: ${parsed.error.message}`;
          }
        } catch {}
      }
    }
    return err;
  }
  return err.message || "Greška pri spremanju konfiguracije.";
}

export function NavigationProvider({ children }) {
  const [pages, setPages] = useState(prepareInitialPages);
  const [initialPages, setInitialPages] = useState(prepareInitialPages);
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [initialSiteConfig, setInitialSiteConfig] = useState(DEFAULT_SITE_CONFIG);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [lastUpdatedBy, setLastUpdatedBy] = useState(null);

  // 1. Učitavanje keširanih postavki iz localStorage pri pokretanju (0ms render)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Array.isArray(cached.pages) && cached.pages.length > 0) {
          setPages(cached.pages);
          setInitialPages(cached.pages);
        }
        if (cached.siteConfig) {
          setSiteConfig(cached.siteConfig);
          setInitialSiteConfig(cached.siteConfig);
        }
        if (cached.updatedAt) setLastSaved(cached.updatedAt);
        if (cached.updatedBy) setLastUpdatedBy(cached.updatedBy);
      }
    } catch (e) {
      console.warn("Greška pri čitanju keša navigacije:", e);
    }
  }, []);

  // 2. Osvježavanje postavki sa servera (Firestore live)
  const fetchConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/admin/site-config", {
        cache: "no-store",
        headers: { Pragma: "no-cache", "Cache-Control": "no-cache" },
      });
      const data = await res.json();

      if (data.success && Array.isArray(data.pages)) {
        setPages(data.pages);
        setInitialPages(JSON.parse(JSON.stringify(data.pages)));

        if (data.siteConfig) {
          setSiteConfig(data.siteConfig);
          setInitialSiteConfig(JSON.parse(JSON.stringify(data.siteConfig)));
        }

        if (data.updatedAt) setLastSaved(data.updatedAt);
        if (data.updatedBy) setLastUpdatedBy(data.updatedBy);

        // Ažuriraj lokalni keš
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              pages: data.pages,
              siteConfig: data.siteConfig,
              updatedAt: data.updatedAt,
              updatedBy: data.updatedBy,
            })
          );
        } catch (e) {}
      }
    } catch (err) {
      console.error("Greška pri dohvatu konfiguracije stranica:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  // 3. Sinhronizacija naslova taba preglednika i favicone sa siteConfig
  useEffect(() => {
    if (typeof document === "undefined") return;

    // Ažuriraj naslov u kartici preglednika (Browser Tab Title)
    const tabTitle = siteConfig?.browserTabTitle || siteConfig?.appTitle;
    if (tabTitle && document.title !== tabTitle) {
      document.title = tabTitle;
    }

    // Ažuriraj favicon ikonicu (.ico / .svg / .png)
    if (siteConfig?.faviconUrl) {
      let link = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      if (link.href !== siteConfig.faviconUrl && !link.href.endsWith(siteConfig.faviconUrl)) {
        link.href = siteConfig.faviconUrl;
      }
    }
  }, [siteConfig?.browserTabTitle, siteConfig?.appTitle, siteConfig?.faviconUrl]);

  // Provjera ima li nespremljenih izmjena
  const isDirty = useMemo(() => {
    const pagesChanged = JSON.stringify(pages) !== JSON.stringify(initialPages);
    const configChanged = JSON.stringify(siteConfig) !== JSON.stringify(initialSiteConfig);
    return pagesChanged || configChanged;
  }, [pages, initialPages, siteConfig, initialSiteConfig]);

  // Dinamička lista obogaćena React elementom za ikonu
  const enrichedNavItems = useMemo(() => {
    return pages.map((page) => ({
      ...page,
      icon: <DynamicIcon name={page.iconName} className="w-4 h-4" />,
    }));
  }, [pages]);

  // Dinamičko dohvatanje informacija o ruti za Header i breadcrumb
  const getRouteInfo = useCallback(
    (pathname) => {
      const normalizedPath = pathname === "/administracija" ? "/postavke" : pathname;

      if (normalizedPath === "/uloge") {
        return {
          title: "Uloge & Matrica Dozvola",
          subtitle:
            "Upravljanje korisničkim ulogama i definisanje granularnih prava pristupa po modulima",
          badge: "RBAC Live",
          isReady: true,
          navTitle: "Uloge",
          iconName: "ShieldCheck",
        };
      }

      const item = pages.find(
        (nav) => nav.path === normalizedPath || nav.path.split("?")[0] === normalizedPath
      );

      if (item) {
        let badgeText = item.badge;
        if (!badgeText) {
          badgeText = item.isReady === false ? siteConfig.defaultDevBadge || "U izradi / Demo" : siteConfig.defaultLiveBadge || "Azure Fabric Live";
        } else if (item.isReady !== false && !badgeText.includes("Live") && !badgeText.includes("365d") && !badgeText.includes("Sim")) {
          badgeText = `${badgeText} Live`;
        }

        return {
          title: item.pageTitle || item.navTitle,
          subtitle: item.subtitle || "",
          badge: badgeText,
          isReady: item.isReady,
          isDisabled: item.isDisabled,
          navTitle: item.navTitle,
          iconName: item.iconName,
        };
      }

      return {
        title: siteConfig.appTitle || DEFAULT_SITE_CONFIG.appTitle,
        subtitle: siteConfig.appSubtitle || DEFAULT_SITE_CONFIG.appSubtitle,
        badge: "Fabric Direct",
        navTitle: "Pregled",
        iconName: "LayoutDashboard",
      };
    },
    [pages, siteConfig]
  );

  // Ažuriranje jedne stranice
  const updatePage = useCallback((id, updates) => {
    setPages((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  // Dodavanje nove stranice / vanjskog linka
  const addPage = useCallback((newPage) => {
    setPages((prev) => {
      const id = newPage.id || `custom_${Date.now()}`;
      const order = prev.length + 1;
      const created = {
        id,
        order,
        path: newPage.path || "#",
        navTitle: newPage.navTitle || "Nova Stranica",
        pageTitle: newPage.pageTitle || newPage.navTitle || "Nova Stranica",
        subtitle: newPage.subtitle || "",
        badge: newPage.badge || null,
        isReady: newPage.isReady !== undefined ? newPage.isReady : true,
        isDisabled: Boolean(newPage.isDisabled),
        isVisible: newPage.isVisible !== undefined ? newPage.isVisible : true,
        category: newPage.category || "Prilagođeno",
        iconName: newPage.iconName || "ExternalLink",
        sqlTables: newPage.sqlTables || "",
        biTables: newPage.biTables || "",
        isExternal: Boolean(newPage.isExternal),
        isCustom: true,
      };
      return [...prev, created];
    });
  }, []);

  // Brisanje custom stranice
  const deletePage = useCallback((id) => {
    setPages((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Pomjeranje stranice gore/dolje (promjena redoslijeda)
  const movePage = useCallback((id, direction) => {
    setPages((prev) => {
      const index = prev.findIndex((p) => p.id === id);
      if (index < 0) return prev;

      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const updated = [...prev];
      const [moved] = updated.splice(index, 1);
      updated.splice(newIndex, 0, moved);

      // Ponovo numerisati order
      return updated.map((item, idx) => ({ ...item, order: idx + 1 }));
    });
  }, []);

  // Ažuriranje globalnih sistemskih postavki
  const updateSiteConfig = useCallback((updates) => {
    setSiteConfig((prev) => ({
      ...prev,
      ...updates,
      globalBanner: {
        ...(prev.globalBanner || {}),
        ...(updates?.globalBanner || {}),
      },
    }));
  }, []);

  // Poništavanje izmjena (revert na zadnje sačuvano)
  const revertChanges = useCallback(() => {
    setPages(JSON.parse(JSON.stringify(initialPages)));
    setSiteConfig(JSON.parse(JSON.stringify(initialSiteConfig)));
    toast.info("Izmjene su poništene na prethodno sačuvano stanje.");
  }, [initialPages, initialSiteConfig]);

  // Spremanje promjena u Firestore bazu
  const saveChanges = useCallback(
    async (updatedBy = "Superadministrator") => {
      try {
        setIsSaving(true);
        const res = await authFetch("/api/admin/site-config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pages,
            siteConfig,
            updatedBy,
          }),
        });

        const data = await res.json();

        if (data.success) {
          setInitialPages(JSON.parse(JSON.stringify(pages)));
          setInitialSiteConfig(JSON.parse(JSON.stringify(siteConfig)));
          setLastSaved(data.updatedAt || new Date().toISOString());
          setLastUpdatedBy(data.updatedBy || updatedBy);

          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                pages,
                siteConfig,
                updatedAt: data.updatedAt,
                updatedBy: data.updatedBy,
              })
            );
          } catch (e) {}

          toast.success("Postavke stranica i navigacije su uspješno spremljene.");
          return true;
        } else {
          toast.error(formatToastError(data.error));
          return false;
        }
      } catch (err) {
        console.error("Greška pri spremanju:", err);
        toast.error(formatToastError(err));
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [pages, siteConfig]
  );

  // Vraćanje na tvorničke postavke iz koda
  const resetToDefaults = useCallback(
    async (updatedBy = "Superadministrator") => {
      const defaultPages = prepareInitialPages();
      const defaultConfig = DEFAULT_SITE_CONFIG;

      setPages(defaultPages);
      setSiteConfig(defaultConfig);

      try {
        setIsSaving(true);
        const res = await authFetch("/api/admin/site-config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pages: defaultPages,
            siteConfig: defaultConfig,
            updatedBy: `${updatedBy} (Reset na tvorničke postavke)`,
          }),
        });

        const data = await res.json();
        if (data.success) {
          setInitialPages(JSON.parse(JSON.stringify(defaultPages)));
          setInitialSiteConfig(JSON.parse(JSON.stringify(defaultConfig)));
          setLastSaved(data.updatedAt || new Date().toISOString());
          setLastUpdatedBy(data.updatedBy);

          try {
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                pages: defaultPages,
                siteConfig: defaultConfig,
                updatedAt: data.updatedAt,
                updatedBy: data.updatedBy,
              })
            );
          } catch (e) {}

          toast.success("Konfiguracija je uspješno vraćena na tvorničke postavke.");
          return true;
        }
      } catch (err) {
        toast.error(`Greška pri vraćanju na tvorničke postavke: ${err.message}`);
      } finally {
        setIsSaving(false);
      }
      return false;
    },
    []
  );

  return (
    <NavigationContext.Provider
      value={{
        navItems: enrichedNavItems,
        siteConfig,
        getRouteInfo,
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
        refreshConfig: fetchConfig,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  return useContext(NavigationContext);
}
