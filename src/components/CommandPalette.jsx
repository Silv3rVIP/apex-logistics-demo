"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Search,
  Sun,
  Moon,
  RefreshCw,
  Maximize2,
  Share2,
  X,
  Command,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Store,
  MapPin,
  Tag,
  ShieldCheck,
  Cpu,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { useRefresh } from "@/lib/refresh-context";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { useNavigation } from "@/lib/navigation-context";
import { fuzzyFilter } from "@/lib/fuzzy-search";
import { WMS_ZONES } from "@/config/wmsZones";
import { WmsZoneBadge } from "@/components/shared";

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  }
}

export function CommandPalette({ isOpen, onClose }) {
  const router = useRouter();
  const { toggleTheme, isDark } = useTheme();
  const { triggerRefresh } = useRefresh();
  const { navItems } = useNavigation();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef(null);

  // Reset upita prilikom zatvaranja palete
  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const copyCurrentUrl = useCallback(async () => {
    if (typeof window === "undefined") return false;
    try {
      await navigator.clipboard.writeText(window.location.href);
      return true;
    } catch (err) {
      console.error("Failed to copy link:", err);
      return false;
    }
  }, []);

  // Standard commands
  const baseItems = useMemo(() => {
    const sourcePages = navItems && navItems.length > 0 ? navItems : NAVIGATION_ITEMS;
    const pageItems = sourcePages
      .filter((item) => !item.isDisabled && item.isVisible !== false)
      .map((item) => ({
        id: `page_${item.id}`,
        title: `${item.navTitle} — ${item.pageTitle}`,
        subtitle: item.subtitle,
        category: "Navigacija",
        icon: () => item.icon,
        action: () => {
          if (item.isExternal) {
            window.open(item.path, "_blank");
          } else {
            router.push(item.path);
          }
        },
      }));

    const actionItems = [
      {
        id: "act_theme",
        title: isDark ? "Prebaci na Svijetlu Temu (Light Mode)" : "Prebaci na Tamnu Temu (Dark Mode)",
        subtitle: "Promjena izgleda korisničkog interfejsa",
        category: "Brze Akcije",
        icon: () => (isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-400" />),
        action: () => toggleTheme(),
      },
      {
        id: "act_refresh",
        title: "Osvježi Podatke iz Azure Modela",
        subtitle: "Ponovno pokretanje DAX upita i sinhronizacija keša",
        category: "Brze Akcije",
        icon: () => <RefreshCw className="w-4 h-4 text-cyan-500" />,
        action: () => triggerRefresh(),
      },
      {
        id: "act_fullscreen",
        title: "Cijeli Ekran (Fullscreen Toggle)",
        subtitle: "Uključi ili isključi prikaz preko čitavog ekrana",
        category: "Brze Akcije",
        icon: () => <Maximize2 className="w-4 h-4 text-purple-500" />,
        action: () => {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.();
          } else {
            document.exitFullscreen?.();
          }
        },
      },
      {
        id: "act_copy_link",
        title: "Kopiraj Link Trenutnog Prikaza (Share Link)",
        subtitle: "Kopira trenutni URL sa svim aktivnim parametrima i filterima",
        category: "Brze Akcije",
        icon: () => <Share2 className="w-4 h-4 text-emerald-500" />,
        action: async () => {
          const ok = await copyCurrentUrl();
          if (ok) {
            toast.success("Link trenutnog prikaza je kopiran u međuspremnik");
          } else {
            toast.error("Kopiranje linka nije uspjelo");
          }
        },
      },
    ];

    return [...pageItems, ...actionItems];
  }, [router, isDark, toggleTheme, triggerRefresh, copyCurrentUrl, navItems]);

  // AI & NLP Natural Language Query Resolver
  const nlpItems = useMemo(() => {
    if (!query.trim() || query.trim().length < 2) return [];

    const q = query.toLowerCase().trim();
    const suggestions = [];

    // Pametna detekcija entiteta: Šifra PJ (npr. "PJ 18", "MPJ 247")
    const pjMatch = q.match(/^(?:pj|mpj)\s*[-#:]?\s*(\d{1,4})$/i);
    if (pjMatch) {
      const pjCode = pjMatch[1];
      suggestions.push(
        {
          id: `entity_pj_mapa_${pjCode}`,
          title: `Otvori PJ ${pjCode} na Interaktivnoj Mapi`,
          subtitle: "Lokacija objekta, aktivne rute i status dostava",
          category: "Brzi Skok na Entitet",
          icon: () => <MapPin className="w-4 h-4 text-sky-500" />,
          action: () => router.push(`/mapa?q=${encodeURIComponent(pjCode)}`),
        },
        {
          id: `entity_pj_cts_${pjCode}`,
          title: `Cost-to-Serve analiza za PJ ${pjCode}`,
          subtitle: "Trošak dostave, broj tura, paleta i profitabilnost objekta",
          category: "Brzi Skok na Entitet",
          icon: () => <Store className="w-4 h-4 text-emerald-500" />,
          action: () => router.push(`/cost-to-serve?q=${encodeURIComponent(pjCode)}`),
        },
        {
          id: `entity_pj_otp_${pjCode}`,
          title: `OTP nalozi za PJ ${pjCode}`,
          subtitle: "Aktivni i arhivirani OTP predračuni za maloprodajnu jedinicu",
          category: "Brzi Skok na Entitet",
          icon: () => <TrendingUp className="w-4 h-4 text-amber-500" />,
          action: () => router.push(`/otp?tab=live&q=${encodeURIComponent(pjCode)}`),
        }
      );
    }

    // Pametna detekcija entiteta: Registracija vozila (npr. E42-K-123, O12-A-345)
    if (/^[a-z]\d{2}[-\s]?[a-z][-\s]?\d{3}$/i.test(q) || /^\d{3}[-\s]?[a-z][-\s]?\d{3}$/i.test(q)) {
      const reg = query.trim().toUpperCase();
      suggestions.push(
        {
          id: `entity_veh_mapa_${reg}`,
          title: `Prati vozilo ${reg} uživo na Mapi`,
          subtitle: "GPS lokacija, vozač, aktivna tura i planirani objekti",
          category: "Brzi Skok na Entitet",
          icon: () => <MapPin className="w-4 h-4 text-sky-500" />,
          action: () => router.push(`/mapa?q=${encodeURIComponent(reg)}`),
        },
        {
          id: `entity_veh_tsl_${reg}`,
          title: `TSL tovarni nalozi za vozilo ${reg}`,
          subtitle: "Historija utovara, kašnjenja i popunjenost kamiona",
          category: "Brzi Skok na Entitet",
          icon: () => <TrendingUp className="w-4 h-4 text-emerald-500" />,
          action: () => router.push(`/tsl?q=${encodeURIComponent(reg)}`),
        }
      );
    }

    // Pametna detekcija entiteta: Šifra dobavljača (9 cifara, npr. 432002266)
    if (/^\d{9}$/.test(q)) {
      suggestions.push(
        {
          id: `entity_dob_cdis_${q}`,
          title: `CDIS ulazi za dobavljača ${q}`,
          subtitle: "Cross-docking ulazi, artikli i dinamika isporuka dobavljača",
          category: "Brzi Skok na Entitet",
          icon: () => <Store className="w-4 h-4 text-sky-500" />,
          action: () => router.push(`/cdis?q=${encodeURIComponent(q)}`),
        },
        {
          id: `entity_dob_nar_${q}`,
          title: `Pametno Naručivanje za dobavljača ${q}`,
          subtitle: "FTL optimizacija narudžbe i prijedlog dopune zaliha",
          category: "Brzi Skok na Entitet",
          icon: () => <TrendingUp className="w-4 h-4 text-emerald-500" />,
          action: () => router.push(`/pametno-narucivanje?q=${encodeURIComponent(q)}`),
        }
      );
    }

    // Pametna detekcija entiteta: Šifra artikla (5-8 cifara) ili predračun/TL (4-8 cifara)
    if (/^\d{4,8}$/.test(q)) {
      if (q.length >= 5) {
        suggestions.push(
          {
            id: `entity_art_cd_${q}`,
            title: `Pronađi artikal ${q} u CD-Artikli matrici`,
            subtitle: "365-dnevni promet, WMS zona, dobavljač i ABC/XYZ klasa",
            category: "Brzi Skok na Entitet",
            icon: () => <Tag className="w-4 h-4 text-sky-500" />,
            action: () => router.push(`/cd-artikli?q=${encodeURIComponent(q)}`),
          },
          {
            id: `entity_art_zal_${q}`,
            title: `Provjeri zalihe i DOS za artikal ${q}`,
            subtitle: "Stanje na VP skladištima, dnevna potrošnja i mrtve zalihe",
            category: "Brzi Skok na Entitet",
            icon: () => <Store className="w-4 h-4 text-emerald-500" />,
            action: () => router.push(`/zalihe?q=${encodeURIComponent(q)}`),
          }
        );
      }
      suggestions.push({
        id: `entity_otp_num_${q}`,
        title: `Pretraži OTP predračun / narudžbu #${q}`,
        subtitle: "Trenutni status isporuke, vozač i artikli na predračunu",
        category: "Brzi Skok na Entitet",
        icon: () => <Sparkles className="w-4 h-4 text-amber-500" />,
        action: () => router.push(`/otp?tab=live&q=${encodeURIComponent(q)}`),
      });
    }

    // Detect NLP intents
    if (q.includes("tehnika") || q.includes("namjestaj") || q.includes("namještaj") || q.includes("dostava") || q.includes("otpremnica") || q.includes("isporuka")) {
      suggestions.push({
        id: "nlp_otp",
        title: `Prikaži OTP dostavu tehnike i namještaja za: "${query}"`,
        subtitle: "Praćenje naloga kućne dostave, statusa i isporuke kupcima",
        category: "AI Smart Intent",
        icon: () => <Sparkles className="w-4 h-4 text-emerald-500" />,
        action: () => router.push(`/otp?q=${encodeURIComponent(query)}`),
      });
    }

    if (q.includes("otpis") || q.includes("rashod") || q.includes("lom") || q.includes("kalo")) {
      suggestions.push({
        id: "nlp_vip_402",
        title: `Prikaži ViP Kontrolu 402 i analizu otpisa za: "${query}"`,
        subtitle: "Analitika otpisa, povrata, loma i finansijskih odstupanja po skladištima",
        category: "AI Smart Intent",
        icon: () => <Sparkles className="w-4 h-4 text-amber-500" />,
        action: () => router.push(`/vip-kontrola-402?q=${encodeURIComponent(query)}`),
      });
    }

    if (q.includes("sarajevo") || q.includes("tuzla") || q.includes("mostar") || q.includes("banja luka") || q.includes("zapadni-terminal")) {
      suggestions.push({
        id: "nlp_mapa",
        title: `Pronađi objekte i skladišta u regiji: "${query}"`,
        subtitle: "Geografska mapa sa prikazom lokacija i LDC/DC centara",
        category: "AI Smart Intent",
        icon: () => <MapPin className="w-4 h-4 text-cyan-500" />,
        action: () => router.push(`/mapa?q=${encodeURIComponent(query)}`),
      });
    }

    if (q.includes("402") || q.includes("ko") || q.includes("voce") || q.includes("voće") || q.includes("banana") || q.includes("jabuk")) {
      suggestions.push({
        id: "nlp_402",
        title: `Analiziraj ViP-402 odstupanja za artikle: "${query}"`,
        subtitle: "Kontrola obračuna 402 i komercijalnih odstupanja",
        category: "AI Smart Intent",
        icon: () => <ShieldCheck className="w-4 h-4 text-purple-500" />,
        action: () => router.push(`/vip-kontrola-402?q=${encodeURIComponent(query)}`),
      });
    }

    if (q.includes("norma") || q.includes("deklar") || q.includes("etiket")) {
      suggestions.push({
        id: "nlp_deklar",
        title: `Prikaži WMS deklarisanje i učinke: "${query}"`,
        subtitle: "Praćenje normi, deklaranata i grupovođa",
        category: "AI Smart Intent",
        icon: () => <Tag className="w-4 h-4 text-rose-500" />,
        action: () => router.push(`/deklarisanje?q=${encodeURIComponent(query)}`),
      });
    }

    // Detekcija WMS Zone i Simulator namjera
    const matchedZone = WMS_ZONES.find((z) => {
      const c = z.code.toLowerCase();
      const n = z.name.toLowerCase();
      return (
        q === `zona ${c}` ||
        q === c ||
        q.includes(`zona ${c}`) ||
        q.includes(n) ||
        (z.aliases && z.aliases.some((a) => q === a.toLowerCase() || q.includes(`zona ${a.toLowerCase()}`)))
      );
    });

    if (matchedZone) {
      suggestions.push({
        id: `nlp_zona_${matchedZone.code}`,
        title: `Simulator: Filtriraj za ${matchedZone.fullName}`,
        subtitle: `Simulacija rasta za ${matchedZone.opis || matchedZone.name} (${matchedZone.logistickiTip} • ${matchedZone.kategorija})`,
        category: "WMS Zone Intent",
        icon: () => <WmsZoneBadge code={matchedZone.code} size="md" />,
        action: () => router.push(`/simulator?zona=${encodeURIComponent(matchedZone.code)}&tab=zona`),
      });
    } else if (q.includes("zona") || q.includes("zone") || q.includes("simulator") || q.includes("rast")) {
      suggestions.push({
        id: "nlp_simulator_all",
        title: `Prikaži Simulator rasta za WMS zone: "${query}"`,
        subtitle: "14 kanonskih WMS zona, regionalna distribucija i simulacija rasta",
        category: "WMS Zone Intent",
        icon: () => <Cpu className="w-4 h-4 text-cyan-500" />,
        action: () => router.push(`/simulator`),
      });
    }

    return suggestions;
  }, [query, router]);

  // Combined and fuzzy-ranked items
  const filteredItems = useMemo(() => {
    if (!query.trim()) return baseItems;

    const fuzzyBase = fuzzyFilter(baseItems, query, [
      (x) => x.title,
      (x) => x.subtitle || "",
      (x) => x.category,
      (x) => x.id,
    ]);

    return [...nlpItems, ...fuzzyBase];
  }, [baseItems, nlpItems, query]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Automatski scroll aktivne stavke u vidno polje pri kretanju strelicama
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-option-index="${selectedIndex}"]`);
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex, isOpen]);

  // Keyboard navigation inside palette
  const handleKeyDown = useCallback(
    (e) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1 < filteredItems.length ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredItems.length - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
          onClose();
        }
      }
    },
    [isOpen, onClose, filteredItems, selectedIndex]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const activeOptionId = filteredItems[selectedIndex] ? `cmd-option-${filteredItems[selectedIndex].id}` : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/60 backdrop-blur-sm animate-in fade-in-0 duration-150"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Brza pretraga modula, entiteta i komandi"
        className="w-full max-w-2xl bg-[var(--surface-card)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-listbox"
            aria-activedescendant={activeOptionId}
            aria-label="Pretraži module, PJ, šifre artikala, vozila ili akcije"
            placeholder="Pretraži modul, PJ 18, artikal, registraciju, dobavljača ili akciju..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Očisti pretragu"
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 ml-2 text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-[var(--surface-elevated)] border border-[var(--border-subtle)] rounded-md">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          id="command-palette-listbox"
          role="listbox"
          aria-label="Rezultati pretrage"
          className="flex-1 overflow-y-auto p-2 space-y-1"
        >
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500">
              <Command className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nema rezultata za &quot;{query}&quot;</p>
              <p className="text-xs mt-1">Pokušajte sa sinonimima ili šiframa skladišta/artikala.</p>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  type="button"
                  key={item.id}
                  id={`cmd-option-${item.id}`}
                  role="option"
                  aria-selected={isSelected}
                  data-option-index={index}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    isSelected
                      ? "bg-sky-50 dark:bg-sky-500/15 text-sky-900 dark:text-sky-100 border border-sky-500/25"
                      : "text-slate-700 dark:text-slate-300 hover:bg-[var(--surface-elevated)] border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-sky-500/20 text-sky-600 dark:text-sky-400"
                          : "bg-[var(--surface-elevated)] text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {item.icon()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold truncate">{item.title}</span>
                      {item.subtitle && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.subtitle}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--surface-elevated)] text-slate-500 dark:text-slate-400 border border-[var(--border-subtle)]">
                      {item.category}
                    </span>
                    {isSelected && <ArrowRight className="w-3.5 h-3.5 text-sky-500" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-[var(--surface-elevated)] border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ za kretanje</span>
            <span>↵ za odabir</span>
            <span>ESC za zatvaranje</span>
          </div>
          <span className="hidden sm:inline font-mono text-[10px] text-slate-400">
            PJ • Artikal • Vozilo • Dobavljač
          </span>
        </div>
      </div>
    </div>
  );
}
