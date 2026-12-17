"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { CommandPalette } from "./CommandPalette";
import { ModuleChangesModal } from "./notifications/ModuleChangesModal";
import { getModuleChanges } from "@/lib/module-changes";
import { toast } from "sonner";

// Stranice sa gustim tabelama i višestrukim kolonama gdje je potreban maksimalan radni prostor
const WIDE_DATA_PAGES = [
  "/vp-mp",
  "/cdis",
  "/otp",
  "/deklarisanje",
  "/simulator",
  "/vip-kontrola-402",
  "/vip-ko",
  "/zapisnici",
  "/mapa",
  "/cd-artikli",
  "/postavke",
  "/administracija",
  "/ldc-layout",
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const isTvRoute = pathname === "/tv" || pathname?.startsWith("/tv/");
  const isWide = WIDE_DATA_PAGES.some((p) => pathname === p || pathname?.startsWith(p));
  const isLockedPage = isWide || pathname === "/mapa" || isTvRoute;

  // Command palette modal state
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Globalni Fullscreen state (praćenje browser i app fullscreen-a)
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Modal za prikaz izmjena na trenutnom modulu
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [activeModuleData, setActiveModuleData] = useState(() => getModuleChanges(pathname));
  const lastPathRef = useRef("");

  // Praćenje navigacije: automatsko obavještenje na modulu (bez automatskog popup modala)
  useEffect(() => {
    if (!pathname || pathname === lastPathRef.current || pathname === "/tv" || pathname.startsWith("/tv/")) return;
    lastPathRef.current = pathname;

    const data = getModuleChanges(pathname);
    setActiveModuleData(data);

    if (data && data.totalCount > 0 && data.latestCommitHash) {
      const storageKey = `seen_module_changes_${data.moduleId}`;
      const sessionKey = `notified_module_${data.moduleId}_${data.latestCommitHash}`;
      let lastSeenHash = null;
      let alreadyNotifiedInSession = false;

      try {
        lastSeenHash = localStorage.getItem(storageKey);
        alreadyNotifiedInSession = sessionStorage.getItem(sessionKey) === "1";
      } catch (e) {}

      // Ako korisnik još nije vidio najnovije izmjene za ovaj modul i nije već obaviješten u sesiji
      if (lastSeenHash !== data.latestCommitHash && !alreadyNotifiedInSession) {
        try {
          sessionStorage.setItem(sessionKey, "1");
        } catch (e) {}

        const timer = setTimeout(() => {
          // VAŽNO: Automatski popup modal je uklonjen po korisničkom zahtjevu.
          // Prikazuje se isključivo diskretna notifikacija, a klikom na nju korisnik otvara modal sa svim detaljima.
          const handleOpenDetails = () => {
            setActiveModuleData(data);
            setIsModuleModalOpen(true);
            handleAcknowledgeChanges(data.latestCommitHash);
          };

          toast.info(`✨ ${data.moduleName}: Ažuriran na ${data.latestVersion}`, {
            description: data.latestChange?.description
              ? `${data.latestChange.description}`
              : "Dostupne su nove funkcionalnosti i optimizacije na ovom modulu.",
            action: {
              label: "Pregledaj detalje",
              onClick: handleOpenDetails,
            },
            onClick: handleOpenDetails,
            duration: 9000,
          });
        }, 400);

        return () => clearTimeout(timer);
      }
    }
  }, [pathname]);

  // Slušanje globalnog događaja za ručno otvaranje modala iz Headera ili Notifikacija
  useEffect(() => {
    const handleOpenModuleChanges = (e) => {
      const targetPath = e?.detail?.pathname || pathname;
      setActiveModuleData(getModuleChanges(targetPath));
      setIsModuleModalOpen(true);
    };

    window.addEventListener("open-module-changes", handleOpenModuleChanges);
    return () => {
      window.removeEventListener("open-module-changes", handleOpenModuleChanges);
    };
  }, [pathname]);

  const handleAcknowledgeChanges = (commitHash) => {
    if (activeModuleData?.moduleId && commitHash) {
      try {
        localStorage.setItem(`seen_module_changes_${activeModuleData.moduleId}`, commitHash);
      } catch (e) {}
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
      setIsFullscreen(active);
      if (active) {
        document.documentElement.classList.add("is-fullscreen");
        document.body.classList.add("is-fullscreen");
      } else {
        document.documentElement.classList.remove("is-fullscreen");
        document.body.classList.remove("is-fullscreen");
      }
    };

    const handleCustomFullscreen = (e) => {
      const active = e?.detail !== undefined ? Boolean(e.detail) : !isFullscreen;
      setIsFullscreen(active);
      if (active) {
        document.documentElement.classList.add("is-fullscreen");
        document.body.classList.add("is-fullscreen");
      } else {
        document.documentElement.classList.remove("is-fullscreen");
        document.body.classList.remove("is-fullscreen");
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);
    window.addEventListener("app-fullscreen-toggle", handleCustomFullscreen);

    handleFullscreenChange();

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
      window.removeEventListener("app-fullscreen-toggle", handleCustomFullscreen);
    };
  }, [isFullscreen]);

  // Globalne tastaturne prečice (Ctrl+K paleta, / fokus pretrage, ? pomoć)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
        return;
      }

      const tag = (e.target?.tagName || "").toLowerCase();
      const isTyping =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        Boolean(e.target?.isContentEditable);
      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "/") {
        const searchInput = document.querySelector(
          'main input[type="text"], main input[type="search"], main input[placeholder*="Pretraž"]'
        );
        if (searchInput) {
          e.preventDefault();
          searchInput.focus();
          searchInput.select?.();
        }
      } else if (e.key === "?") {
        e.preventDefault();
        toast.info("Tastaturne prečice", {
          description: "Ctrl+K: Brza pretraga • / : Fokus na pretragu tabele • ESC: Zatvori modal/fullscreen",
          duration: 5000,
        });
      }
    };
    const handleOpenEvent = () => setIsCommandOpen(true);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-command-palette", handleOpenEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-command-palette", handleOpenEvent);
    };
  }, []);

  // Inicijalizacija stanja sidebara: ako smo na širokoj stranici skupljen, inače raširen
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => isWide);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Automatsko animirano skupljanje na stranicama sa gustim podacima (72px)
  // i automatsko animirano širenje na preglednim stranicama (256px)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth >= 1024) {
      if (isWide) {
        setIsSidebarCollapsed(true);
      } else {
        setIsSidebarCollapsed(false);
      }
    }
  }, [pathname, isWide]);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  const hideChrome = isFullscreen || isTvRoute;

  return (
    <div
      className={`min-h-screen bg-background text-foreground flex ${
        hideChrome
          ? "h-screen max-h-screen overflow-hidden"
          : isLockedPage
          ? "lg:h-screen lg:max-h-screen lg:overflow-hidden min-h-screen"
          : ""
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-3 focus:py-2 focus:rounded-lg focus:bg-sky-600 focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Preskoči na sadržaj
      </a>
      {/* Collapsible Left Sidebar with Fluid CSS Animation - completely hidden in Fullscreen or TV mode */}
      {!hideChrome && (
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />
      )}

      {/* Main App Container with Synchronized Margin-Left Animation (0 in Fullscreen / TV mode) */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-[margin-left] duration-300 ease-in-out ${
          hideChrome ? "ml-0 lg:ml-0" : isSidebarCollapsed ? "lg:ml-[68px]" : "lg:ml-64"
        } ${
          hideChrome
            ? "h-screen max-h-screen overflow-hidden"
            : isLockedPage
            ? "lg:h-screen lg:max-h-screen lg:overflow-hidden"
            : ""
        }`}
      >
        {!hideChrome && (
          <Header
            onOpenMobile={() => setIsMobileOpen(true)}
            onOpenCommandPalette={() => setIsCommandOpen(true)}
          />
        )}

        <main
          id="main-content"
          tabIndex={-1}
          className={`w-full mx-auto focus:outline-none ${
            isTvRoute
              ? "max-w-none p-0 m-0 flex-1 min-h-0 flex flex-col overflow-hidden"
              : isFullscreen
              ? "max-w-none p-1.5 sm:p-2.5 flex-1 min-h-0 flex flex-col overflow-auto"
              : pathname === "/mapa"
              ? "max-w-none px-1.5 sm:px-2 py-1 flex-1 min-h-0 flex flex-col overflow-hidden"
              : pathname === "/ldc-layout"
              ? "max-w-none p-0 m-0 flex-1 min-h-0 flex flex-col overflow-hidden h-full"
              : pathname === "/administracija" || pathname === "/postavke"
              ? "max-w-none px-1.5 sm:px-2.5 pb-0.5 pt-0.5 flex-1 min-h-0 flex flex-col overflow-hidden"
              : isWide
              ? "max-w-none px-1 sm:px-1.5 md:px-2 pb-0 pt-0.5 flex-1 min-h-0 flex flex-col overflow-y-auto lg:overflow-hidden"
              : "flex-1 max-w-[1600px] px-2.5 sm:px-6 lg:px-8 py-3 sm:py-5 overflow-y-auto"
          } ${
            hideChrome
              ? ""
              : pathname === "/ldc-layout" || pathname === "/mapa"
              ? "pb-14 md:pb-0"
              : "pb-16 md:pb-2"
          }`}
        >
          {children}
        </main>
      </div>

      {!hideChrome && <MobileBottomNav onOpenMenu={() => setIsMobileOpen(true)} />}

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
      />

      {/* Modal za prikaz svih izmjena rađenih na trenutnom modulu */}
      <ModuleChangesModal
        isOpen={isModuleModalOpen}
        onClose={() => setIsModuleModalOpen(false)}
        moduleData={activeModuleData}
        onAcknowledge={handleAcknowledgeChanges}
      />
    </div>
  );
}
