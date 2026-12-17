"use client";

import React from "react";
import * as Icons from "lucide-react";

// Proširena biblioteka ikona kategorizovana za logistiku, skladišta, trgovinu i analitiku
export const AVAILABLE_ICONS = [
  // 1. Logistika & Transport
  { name: "Truck", label: "Kamion / Prevoz", category: "Transport" },
  { name: "VanIcon", label: "Kombi / Dostava", category: "Transport" },
  { name: "Navigation", label: "Navigacija", category: "Transport" },
  { name: "Compass", label: "Kompas / Rute", category: "Transport" },
  { name: "Route", label: "Ruta / Putanja", category: "Transport" },
  { name: "MapPin", label: "Lokacija / Tačka", category: "Transport" },
  { name: "Map", label: "Karta / Mapa", category: "Transport" },
  { name: "LocateFixed", label: "GPS Pozicija", category: "Transport" },
  { name: "ArrowRightLeft", label: "Tokovi / Prijenos", category: "Transport" },
  { name: "MoveRight", label: "Smjer Kretanja", category: "Transport" },
  { name: "Waypoints", label: "Međutačke / Rute", category: "Transport" },
  { name: "Car", label: "Auto / Vozilo", category: "Transport" },
  { name: "Fuel", label: "Gorivo / Potrošnja", category: "Transport" },
  { name: "Sofa", label: "Sofa / Namještaj OTP", category: "Transport" },
  { name: "Armchair", label: "Fotelja / Namještaj", category: "Transport" },
  { name: "Tv", label: "TV / Tehnika OTP", category: "Transport" },

  // 2. Skladište & Artikli
  { name: "Warehouse", label: "Skladište / LDC", category: "Skladište" },
  { name: "Package", label: "Paket / Artikal", category: "Skladište" },
  { name: "PackageOpen", label: "Otvoren Paket", category: "Skladište" },
  { name: "PackagePlus", label: "Prijem Paketa", category: "Skladište" },
  { name: "PackageCheck", label: "Verifikovan Paket", category: "Skladište" },
  { name: "PackageX", label: "Odbijen Paket", category: "Skladište" },
  { name: "Boxes", label: "Kutije / Zbirno", category: "Skladište" },
  { name: "Layers", label: "Slojevi / Zone", category: "Skladište" },
  { name: "Tag", label: "Deklarisanje / Etiketa", category: "Skladište" },
  { name: "Barcode", label: "Barkod", category: "Skladište" },
  { name: "QrCode", label: "QR Kod", category: "Skladište" },
  { name: "ScanBarcode", label: "Skeniranje Barkoda", category: "Skladište" },
  { name: "ScanLine", label: "Skener / Čitač", category: "Skladište" },
  { name: "Archive", label: "Arhiva", category: "Skladište" },
  { name: "Inbox", label: "Prijemno Sanduče", category: "Skladište" },

  // 3. Distribucija & Prodaja
  { name: "LucideShoppingCartPlus", label: "Korpa Plus / CD'is", category: "Distribucija" },
  { name: "ShoppingCart", label: "Shopping Korpa", category: "Distribucija" },
  { name: "ShoppingBasket", label: "Korpa / Naručivanje", category: "Distribucija" },
  { name: "ShoppingBag", label: "Vrećica / MP Trgovina", category: "Distribucija" },
  { name: "Store", label: "Trgovina / MPJ", category: "Distribucija" },
  { name: "Building2", label: "Objekat / Poslovnica", category: "Distribucija" },
  { name: "BadgePercent", label: "Akcija / Popust", category: "Finansije" },
  { name: "Receipt", label: "Račun / KALK", category: "Finansije" },
  { name: "CreditCard", label: "Kartica / Plaćanje", category: "Finansije" },
  { name: "Wallet", label: "Novčanik / Saldo", category: "Finansije" },
  { name: "Coins", label: "Kovanice / Sitni novac", category: "Finansije" },
  { name: "Banknote", label: "Gotovina", category: "Finansije" },
  { name: "CircleDollarSign", label: "Novac / Iznos", category: "Finansije" },

  // 4. Svježe Namirnice & Temperaturni Režimi
  { name: "Apple", label: "Voće / VIP 402", category: "Režimi & Svježe" },
  { name: "Banana", label: "Banana / Voće", category: "Režimi & Svježe" },
  { name: "Grape", label: "Grožđe / Delikates", category: "Režimi & Svježe" },
  { name: "Citrus", label: "Citrusi / Limun", category: "Režimi & Svježe" },
  { name: "Fish", label: "Riba / Minus Režim", category: "Režimi & Svježe" },
  { name: "Beef", label: "Meso / Režim M", category: "Režimi & Svježe" },
  { name: "Milk", label: "Mliječni Proizvodi", category: "Režimi & Svježe" },
  { name: "Snowflake", label: "Minus / Smrznuto", category: "Režimi & Svježe" },
  { name: "Thermometer", label: "Temperatura", category: "Režimi & Svježe" },
  { name: "ThermometerSnowflake", label: "Hladni Lanac", category: "Režimi & Svježe" },
  { name: "Flame", label: "Grijanje / Termo", category: "Režimi & Svježe" },
  { name: "Sun", label: "Ambijent / Suho", category: "Režimi & Svježe" },
  { name: "Droplets", label: "Vlažnost / Rashlada", category: "Režimi & Svježe" },

  // 5. Zapisnici, Dokumentacija & Operativa
  { name: "ClipboardList", label: "Zapisnici / Liste", category: "Dokumentacija" },
  { name: "ClipboardCheck", label: "Ovjereni Zapisnik", category: "Dokumentacija" },
  { name: "ClipboardCopy", label: "Kopija Zapisnika", category: "Dokumentacija" },
  { name: "FileText", label: "Dokument / Nalog", category: "Dokumentacija" },
  { name: "FileSpreadsheet", label: "Excel / Tabela", category: "Dokumentacija" },
  { name: "FileCheck", label: "Potvrđen Dokument", category: "Dokumentacija" },
  { name: "Files", label: "Više Dokumenata", category: "Dokumentacija" },
  { name: "BookOpen", label: "Knjiga / Pravilnik", category: "Dokumentacija" },
  { name: "Edit3", label: "Uređivanje / Unos", category: "Dokumentacija" },
  { name: "PenTool", label: "Potpis / Ovjera", category: "Dokumentacija" },
  { name: "CheckSquare", label: "Čeklista / Kontrola", category: "Dokumentacija" },

  // 6. Kontrola, Sigurnost & Alarmi
  { name: "AlertCircle", label: "Upozorenje / KO", category: "Kontrola" },
  { name: "AlertTriangle", label: "Kritični Alarm", category: "Kontrola" },
  { name: "ShieldCheck", label: "Sigurnost / Permisije", category: "Kontrola" },
  { name: "ShieldAlert", label: "Sigurnosni Alarm", category: "Kontrola" },
  { name: "Shield", label: "Zaštita", category: "Kontrola" },
  { name: "Lock", label: "Zaključano", category: "Kontrola" },
  { name: "Unlock", label: "Otključano", category: "Kontrola" },
  { name: "Key", label: "Ključ / Pristup", category: "Kontrola" },
  { name: "Eye", label: "Nadzor / Pregled", category: "Kontrola" },
  { name: "EyeOff", label: "Skriveno / Anonimno", category: "Kontrola" },
  { name: "Bell", label: "Notifikacija", category: "Kontrola" },
  { name: "BellRing", label: "Aktivno Zvono", category: "Kontrola" },
  { name: "HelpCircle", label: "Pomoć / Uputstvo", category: "Kontrola" },
  { name: "Info", label: "Informacija", category: "Kontrola" },

  // 7. Sistem, Baze Podataka & Tehnologija
  { name: "LayoutDashboard", label: "Dashboard / Pregled", category: "Sistem" },
  { name: "Settings", label: "Postavke / Sistem", category: "Sistem" },
  { name: "SlidersHorizontal", label: "Parametri / Podešavanje", category: "Sistem" },
  { name: "Cpu", label: "Simulator / Algoritam", category: "Sistem" },
  { name: "Activity", label: "Status / Aktivnost", category: "Sistem" },
  { name: "Database", label: "SQL Baza Podataka", category: "Sistem" },
  { name: "Server", label: "SQL Server / Klaster", category: "Sistem" },
  { name: "HardDrive", label: "VertiPaq Memorija", category: "Sistem" },
  { name: "Zap", label: "Brzina / Performanse", category: "Sistem" },
  { name: "Cloud", label: "Azure / Cloud", category: "Sistem" },
  { name: "Network", label: "Mreža / Povezivanje", category: "Sistem" },
  { name: "Terminal", label: "Konzola / Naredbe", category: "Sistem" },
  { name: "Code2", label: "Programski Kod", category: "Sistem" },
  { name: "Workflow", label: "Tok Procesa / ETL", category: "Sistem" },
  { name: "Bot", label: "Robot / Asistent", category: "Sistem" },
  { name: "Sparkles", label: "AI / Pametno", category: "Sistem" },
  { name: "RefreshCw", label: "Osvježavanje / Sync", category: "Sistem" },

  // 8. Analitika & Mjerenja
  { name: "BarChart3", label: "Stupčasti Grafikon", category: "Analitika" },
  { name: "BarChart2", label: "Vertikalni Grafikon", category: "Analitika" },
  { name: "LineChart", label: "Linijski Trend", category: "Analitika" },
  { name: "PieChart", label: "Kružni Grafikon", category: "Analitika" },
  { name: "AreaChart", label: "Površinski Grafikon", category: "Analitika" },
  { name: "TrendingUp", label: "Rast / Pozitivan Trend", category: "Analitika" },
  { name: "TrendingDown", label: "Pad / Smanjenje", category: "Analitika" },
  { name: "Gauge", label: "Brzinomjer / KPI", category: "Analitika" },
  { name: "Target", label: "Cilj / Target", category: "Analitika" },
  { name: "Percent", label: "Procenat / Udio", category: "Analitika" },
  { name: "Calculator", label: "Kalkulator / Proračun", category: "Analitika" },
  { name: "Scale", label: "Vaga / Težina", category: "Analitika" },
  { name: "Filter", label: "Filter Podataka", category: "Analitika" },
  { name: "Search", label: "Pretraga", category: "Analitika" },

  // 9. Vrijeme & Planiranje
  { name: "Calendar", label: "Kalendar", category: "Vrijeme" },
  { name: "CalendarDays", label: "Radni Dani", category: "Vrijeme" },
  { name: "CalendarRange", label: "Period / Raspon", category: "Vrijeme" },
  { name: "Clock", label: "Sat / Vrijeme", category: "Vrijeme" },
  { name: "Timer", label: "Štoperica / Trajanje", category: "Vrijeme" },
  { name: "Hourglass", label: "Pješčani Sat / Čekanje", category: "Vrijeme" },
  { name: "History", label: "Historija / Dnevnik", category: "Vrijeme" },

  // 10. Korisnici & Komunikacija
  { name: "User", label: "Korisnik", category: "Korisnici" },
  { name: "Users", label: "Tim / Zaposlenici", category: "Korisnici" },
  { name: "UserCheck", label: "Verifikovan Korisnik", category: "Korisnici" },
  { name: "UserPlus", label: "Novi Korisnik", category: "Korisnici" },
  { name: "UserCog", label: "Uloge & Permisije", category: "Korisnici" },
  { name: "Send", label: "Slanje Notifikacija", category: "Komunikacija" },
  { name: "MessageSquare", label: "Poruka / Komentar", category: "Komunikacija" },
  { name: "Share2", label: "Podijeli / Link", category: "Komunikacija" },
  { name: "ExternalLink", label: "Vanjski Link", category: "Navigacija" },
  { name: "GitCommit", label: "Commit / Verzija", category: "Administracija" },
  { name: "GitBranch", label: "Grana / Branch", category: "Administracija" },
];

/**
 * Lista svih dostupnih Lucide naziva ikona (preko 2.100+ ikona iz biblioteke lucide-react)
 */
export const ALL_LUCIDE_NAMES = Object.keys(Icons)
  .filter(
    (k) =>
      /^[A-Z]/.test(k) &&
      !k.endsWith("Icon") &&
      !k.startsWith("Lucide") &&
      k !== "Icon" &&
      k !== "createLucideIcon" &&
      (typeof Icons[k] === "function" || (typeof Icons[k] === "object" && Icons[k] !== null))
  )
  .sort();

/**
 * Dinamičko renderovanje ikone na osnovu naziva.
 * Ako ikona ne postoji, vraća fallback ikonu.
 */
export function DynamicIcon({ name, className = "w-4 h-4", fallback = null }) {
  if (!name) {
    return fallback || <Icons.LayoutDashboard className={className} />;
  }

  // 1. Provjeri postoji li ikona direktno pod datim nazivom
  const IconComponent = Icons[name];
  if (IconComponent) {
    return <IconComponent className={className} />;
  }

  // 2. Alternativni lookup (npr. ako je proslijeđen Lucide prefiks ili bez njega)
  const normalized = name.startsWith("Lucide") ? name.replace("Lucide", "") : `Lucide${name}`;
  const AltComponent = Icons[normalized];
  if (AltComponent) {
    return <AltComponent className={className} />;
  }

  // 3. Case-insensitive lookup (npr. unos 'warehouse' ili 'truck')
  const lower = name.toLowerCase().trim();
  const match = ALL_LUCIDE_NAMES.find((n) => n.toLowerCase() === lower);
  if (match && Icons[match]) {
    const MatchedComponent = Icons[match];
    return <MatchedComponent className={className} />;
  }

  return fallback || <Icons.LayoutDashboard className={className} />;
}
