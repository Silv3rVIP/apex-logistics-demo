/**
 * Kanonski šifarnik WMS logističkih zona
 * Usklađeno sa zvaničnim Brandbook HEX bojama, bazom podataka (dbo.Dim_WMSZone) i Fabric Semantičkim Modelom
 * 14 zvaničnih kanonskih zona sa logističkim tipom, kategorijom, egzaktnim HEX bojama i unificiranim opisima
 * Svaki badge ima tamna slova (#0f172a) za maksimalnu čitljivost na svim pozadinama.
 */

export const WMS_ZONES = [
  {
    code: "N",
    nazivZone: "ZONA N",
    name: "Neprehrana & Domaćinstvo",
    fullName: "ZONA N: Neprehrana & Domaćinstvo",
    shortName: "Neprehrana",
    opis: "Neprehrana & Domaćinstvo",
    logistickiTip: "CD",
    kategorija: "Neprehrana",
    redoslijed: 1,
    color: "#9B9B9B", // Brandbook HEX
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#71717a",
    bgGlow: "rgba(155, 155, 155, 0.25)",
    badgeVariant: "slate",
    isBrandbook: true,
  },
  {
    code: "P",
    nazivZone: "ZONA P",
    name: "Prehrana & Suhi Program",
    fullName: "ZONA P: Prehrana & Suhi Program",
    shortName: "Prehrana",
    opis: "Prehrana & Suhi Program",
    logistickiTip: "Amb",
    kategorija: "Prehrana",
    redoslijed: 2,
    color: "#F4AD48", // Brandbook HEX
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#d97706",
    bgGlow: "rgba(244, 173, 72, 0.25)",
    badgeVariant: "amber",
    isBrandbook: true,
  },
  {
    code: "H",
    nazivZone: "ZONA H",
    name: "Hemija & Kozmetika",
    fullName: "ZONA H: Hemija & Kozmetika",
    shortName: "Hemija",
    opis: "Hemija & Kozmetika",
    logistickiTip: "Amb",
    kategorija: "Hemija",
    redoslijed: 3,
    color: "#EE8149", // Brandbook HEX
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#c2410c",
    bgGlow: "rgba(238, 129, 73, 0.25)",
    badgeVariant: "orange",
    isBrandbook: true,
    aliases: ["H.1", "H.2"],
  },
  {
    code: "OB",
    nazivZone: "ZONA OB",
    name: "Apex Oprema",
    fullName: "ZONA OB: Apex Oprema",
    shortName: "Apex Oprema",
    opis: "Apex Oprema",
    logistickiTip: "CD",
    kategorija: "Oprema",
    redoslijed: 4,
    color: "#f97316", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#ea580c",
    bgGlow: "rgba(249, 115, 22, 0.25)",
    badgeVariant: "orange",
    isBrandbook: false,
  },
  {
    code: "OTP-T",
    nazivZone: "ZONA OTP-T",
    name: "OTP Tehnika",
    fullName: "ZONA OTP-T: OTP Tehnika",
    shortName: "OTP Tehnika",
    opis: "OTP Tehnika",
    logistickiTip: "CD",
    kategorija: "Tehnika",
    redoslijed: 5,
    color: "#0284c7", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#0369a1",
    bgGlow: "rgba(2, 132, 199, 0.25)",
    badgeVariant: "sky",
    isBrandbook: false,
  },
  {
    code: "OTP-N",
    nazivZone: "ZONA OTP-N",
    name: "OTP Namještaj",
    fullName: "ZONA OTP-N: OTP Namještaj",
    shortName: "OTP Namještaj",
    opis: "OTP Namještaj",
    logistickiTip: "CD",
    kategorija: "Namještaj",
    redoslijed: 6,
    color: "#854d0e", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#713f12",
    bgGlow: "rgba(133, 77, 14, 0.25)",
    badgeVariant: "yellow",
    isBrandbook: false,
  },
  {
    code: "S",
    nazivZone: "ZONA S",
    name: "Svježi Asortiman & Mliječni",
    fullName: "ZONA S: Svježi Asortiman & Mliječni",
    shortName: "Svježe & Mliječni",
    opis: "Svježi Asortiman & Mliječni",
    logistickiTip: "Amb",
    kategorija: "Hlađeno",
    redoslijed: 7,
    color: "#487DCF", // Brandbook HEX
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#2563eb",
    bgGlow: "rgba(72, 125, 207, 0.25)",
    badgeVariant: "blue",
    isBrandbook: true,
    aliases: ["S.1", "S.2"],
  },
  {
    code: "Z",
    nazivZone: "ZONA Z",
    name: "Zamrznuti Asortiman",
    fullName: "ZONA Z: Zamrznuti Asortiman",
    shortName: "Zamrznuto",
    opis: "Zamrznuti Asortiman",
    logistickiTip: "Amb",
    kategorija: "Zamrznuto",
    redoslijed: 8,
    color: "#9F5EBC", // Brandbook HEX
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#7e22ce",
    bgGlow: "rgba(159, 94, 188, 0.25)",
    badgeVariant: "purple",
    isBrandbook: true,
    aliases: ["G"],
  },
  {
    code: "V",
    nazivZone: "ZONA V",
    name: "Voće i Povrće",
    fullName: "ZONA V: Voće i Povrće",
    shortName: "Voće i Povrće",
    opis: "Voće i Povrće",
    logistickiTip: "CD",
    kategorija: "Svježe",
    redoslijed: 9,
    color: "#18A194", // Brandbook HEX
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#0f766e",
    bgGlow: "rgba(24, 161, 148, 0.25)",
    badgeVariant: "teal",
    isBrandbook: true,
  },
  {
    code: "M",
    nazivZone: "ZONA M",
    name: "Svježe Meso",
    fullName: "ZONA M: Svježe Meso",
    shortName: "Svježe Meso",
    opis: "Svježe Meso",
    logistickiTip: "Amb",
    kategorija: "Svježe Meso",
    redoslijed: 10,
    color: "#ef4444", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#dc2626",
    bgGlow: "rgba(239, 68, 68, 0.25)",
    badgeVariant: "rose",
    isBrandbook: false,
  },
  {
    code: "CV",
    nazivZone: "ZONA CV",
    name: "Cvijeće",
    fullName: "ZONA CV: Cvijeće",
    shortName: "Cvijeće",
    opis: "Cvijeće",
    logistickiTip: "Amb",
    kategorija: "Cvijeće",
    redoslijed: 11,
    color: "#ec4899", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#db2777",
    bgGlow: "rgba(236, 72, 153, 0.25)",
    badgeVariant: "pink",
    isBrandbook: false,
  },
  {
    code: "AS",
    nazivZone: "ZONA AS",
    name: "AutoSaobraćaj",
    fullName: "ZONA AS: AutoSaobraćaj",
    shortName: "AutoSaobraćaj",
    opis: "AutoSaobraćaj",
    logistickiTip: "Amb",
    kategorija: "Održavanje",
    redoslijed: 12,
    color: "#78716c", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#57534e",
    bgGlow: "rgba(120, 113, 108, 0.25)",
    badgeVariant: "stone",
    isBrandbook: false,
  },
  {
    code: "J",
    nazivZone: "ZONA J",
    name: "Jaja",
    fullName: "ZONA J: Jaja",
    shortName: "Jaja",
    opis: "Jaja",
    logistickiTip: "Amb",
    kategorija: "Svježe",
    redoslijed: 13,
    color: "#FFF6DD", // Brandbook HEX (Svijetla krem boja)
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#fde68a",
    bgGlow: "rgba(255, 246, 221, 0.35)",
    badgeVariant: "amber",
    isBrandbook: true,
  },
  {
    code: "CI",
    nazivZone: "ZONA CI",
    name: "Cigarete & Duhanski Asortiman",
    fullName: "ZONA CI: Cigarete & Duhanski Asortiman",
    shortName: "Cigarete",
    opis: "Cigarete & Duhanski Asortiman",
    logistickiTip: "Amb",
    kategorija: "Duhan",
    redoslijed: 14,
    color: "#8b5cf6", // Standard fallback
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#7c3aed",
    bgGlow: "rgba(139, 92, 246, 0.25)",
    badgeVariant: "purple",
    isBrandbook: false,
    aliases: ["C"], // Povratna kompatibilnost za stari kod 'C'
  },
  {
    code: "A",
    nazivZone: "ZONA A",
    name: "Ambalaža & Palete",
    fullName: "ZONA A: Ambalaža & Palete",
    shortName: "Ambalaža",
    opis: "Ambalaža & Palete",
    logistickiTip: "Amb",
    kategorija: "Ambalaža",
    redoslijed: 15,
    color: "#a3e635", // Jasna prepoznatljiva boja za ambalažu
    textColor: "#0f172a", // Uvijek tamna slova za maksimalnu čitljivost
    borderColor: "#65a30d",
    bgGlow: "rgba(163, 230, 53, 0.25)",
    badgeVariant: "lime",
    isBrandbook: false,
  },
];

/**
 * Mapa zona prema primarnom kodu i pseudonimima (npr. 'C' -> 'CI', 'S.1' -> 'S')
 */
export const WMS_ZONES_MAP = WMS_ZONES.reduce((acc, zone) => {
  acc[zone.code] = zone;
  if (zone.aliases) {
    zone.aliases.forEach((alias) => {
      acc[alias] = zone;
    });
  }
  return acc;
}, {});

/**
 * Kanonski rječnik opisa zona unificiran sa bazom podataka (dbo.Dim_WMSZone)
 */
export const ZONE_DESCRIPTIONS = WMS_ZONES.reduce((acc, zone) => {
  acc[zone.code] = zone.opis;
  if (zone.aliases) {
    zone.aliases.forEach((alias) => {
      acc[alias] = zone.opis;
    });
  }
  return acc;
}, {});

/**
 * Rječnik punih naziva zona kompatibilan sa ranijim ZONA_NAMES
 */
export const ZONA_NAMES = WMS_ZONES.reduce((acc, zone) => {
  acc[zone.code] = zone.fullName;
  if (zone.aliases) {
    zone.aliases.forEach((alias) => {
      acc[alias] = zone.fullName;
    });
  }
  return acc;
}, {});

/**
 * Normalizacija koda WMS zone (npr. stari kod 'C' se mapira u 'CI', 'Zona P' -> 'P')
 */
export function normalizeWmsZoneCode(code) {
  if (!code) return "Nepoznato";
  const str = String(code).trim();
  const cleaned = str.replace(/^zona\s+/i, "").trim().toUpperCase();
  if (cleaned === "C") return "CI";
  if (cleaned === "G") return "Z";
  return cleaned || str;
}

/**
 * Dohvat metapodataka za zonu sa brandbook stilovima
 */
export function getWmsZone(code) {
  const norm = normalizeWmsZoneCode(code);
  return (
    WMS_ZONES_MAP[norm] ||
    WMS_ZONES_MAP[code] || {
      code: norm,
      nazivZone: `ZONA ${norm}`,
      name: `Zona ${norm}`,
      fullName: `ZONA ${norm}`,
      shortName: norm,
      opis: `WMS Zona ${norm}`,
      logistickiTip: "Amb",
      kategorija: "Ostalo",
      redoslijed: 99,
      color: "#94a3b8",
      textColor: "#0f172a",
      borderColor: "#cbd5e1",
      bgGlow: "rgba(148, 163, 184, 0.25)",
      badgeVariant: "slate",
      isBrandbook: false,
    }
  );
}

/**
 * Dohvat punog naziva zone
 */
export function getWmsZoneName(code) {
  return getWmsZone(code).fullName;
}

/**
 * Dohvat unificiranog opisa zone (identičan u cijeloj aplikaciji)
 */
export function getWmsZoneDescription(code) {
  if (!code) return "Nepoznato";
  const norm = normalizeWmsZoneCode(code);
  return (
    WMS_ZONES_MAP[norm]?.opis ||
    WMS_ZONES_MAP[code]?.opis ||
    ZONE_DESCRIPTIONS[norm] ||
    ZONE_DESCRIPTIONS[code] ||
    `ZONA ${norm}`
  );
}

/**
 * Dohvat primarne Brandbook HEX boje zone
 */
export function getWmsZoneColor(code) {
  return getWmsZone(code).color;
}

/**
 * Dohvat boje teksta za zonu - UVIJEK tamna boja (#0f172a) radi maksimalne čitljivosti
 */
export function getWmsZoneTextColor(code) {
  return getWmsZone(code).textColor || "#0f172a";
}

/**
 * Generiše inline style objekat za badge pozadinu u Brandbook HEX boji sa tamnim slovima
 */
export function getWmsZoneBadgeStyle(code, options = {}) {
  const zone = getWmsZone(code);
  return {
    backgroundColor: zone.color,
    color: "#0f172a", // Uvijek tamna slova
    borderColor: zone.borderColor || zone.color,
    ...(options.glow ? { boxShadow: `0 0 10px ${zone.bgGlow}` } : {}),
    ...options,
  };
}

/**
 * Dohvat svih 14 kanonskih zona sortiranih po definisanom redoslijedu
 */
export function getAllWmsZones() {
  return [...WMS_ZONES].sort((a, b) => a.redoslijed - b.redoslijed);
}
