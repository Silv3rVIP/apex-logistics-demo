/**
 * LDC 3D Digital Twin & Heatmap Data Model
 * Pretvara žive 2D CAD / Firestore elemente + stvarne Excel podatke za
 * Platformu 7m (Kancelarije ulaz, Trpezarija/Kuhinja izlaz, Zona H.1/H.2) i
 * Platformu 12m (Zona N) u jedinstveni 3D model sa tačnim visinama rafa (4=Pod do 9=Vrh).
 */

// Platforma 7m (Zona H01–H17) i Platforma 12m (Zona N) — usklađeno 1:1 sa Excel LayOut TZ-SA i terenskim fotografijama
// Format: [x, y, w, h, zone, aisle, bays, maxLvl(4..9), slots, orient, floorM]
export const MEZZANINE_RACKS_SEED = [
  // PLATFORMA 7M — ZONA H.1 (Hodnici H01–H10, visine 4..7 iznad 7m ploče, narandžaste table H01..H10)
  [1067, 72,  764, 14, "H", "H01", 32, 7, 3, "h", 7],
  [1067, 122, 752, 13, "H", "H02", 32, 7, 3, "h", 7],
  [1067, 138, 752, 13, "H", "H02", 32, 7, 3, "h", 7],
  [1067, 186, 752, 13, "H", "H03", 32, 7, 3, "h", 7],
  [1067, 202, 752, 13, "H", "H03", 32, 7, 3, "h", 7],
  [1067, 250, 752, 13, "H", "H04", 32, 7, 3, "h", 7],
  [1067, 266, 752, 13, "H", "H04", 32, 7, 3, "h", 7],
  [1067, 314, 752, 13, "H", "H05", 32, 7, 3, "h", 7],
  [1067, 330, 752, 13, "H", "H05", 32, 7, 3, "h", 7],
  [1067, 378, 752, 13, "H", "H06", 32, 7, 3, "h", 7],
  [1067, 394, 752, 13, "H", "H06", 32, 7, 3, "h", 7],
  [1067, 442, 752, 13, "H", "H07", 32, 7, 3, "h", 7],
  [1067, 458, 752, 13, "H", "H07", 32, 7, 3, "h", 7],
  [1067, 506, 752, 13, "H", "H08", 32, 7, 3, "h", 7],
  [1067, 522, 752, 13, "H", "H08", 32, 7, 3, "h", 7],
  [1067, 570, 752, 13, "H", "H09", 32, 7, 3, "h", 7],
  [1067, 586, 752, 13, "H", "H09", 32, 7, 3, "h", 7],
  [1067, 634, 752, 13, "H", "H10", 32, 7, 3, "h", 7],
  [1067, 650, 752, 13, "H", "H10", 32, 7, 3, "h", 7],
  // PLATFORMA 7M — ZONA H.2 (Hodnici H11–H17, južno krilo do 12m zida i južnog mosta ka kuhinji!)
  [1061, 765, 174, 15, "H", "H11", 7, 6, 3, "h", 7],
  [1061, 807, 174, 15, "H", "H12", 7, 6, 3, "h", 7],
  [1061, 860, 174, 15, "H", "H13", 7, 6, 3, "h", 7],
  [1061, 914, 174, 15, "H", "H14", 7, 6, 3, "h", 7],
  [1061, 967, 174, 15, "H", "H15", 7, 6, 3, "h", 7],
  [1061, 1020, 176, 16, "H", "H15", 8, 6, 3, "h", 7],
  [1061, 1072, 176, 13, "H", "H16", 8, 6, 3, "h", 7],
  [1061, 1088, 176, 13, "H", "H16", 8, 6, 3, "h", 7],
  [1061, 1130, 176, 15, "H", "H17", 8, 6, 3, "h", 7],
  // PLATFORMA 12M — ZONA N (Neprehrana: visine 4..7 iznad 12m ploče, 5m iznad H17!)
  [1466, 702, 990, 16, "N", "N1",  42, 7, 3, "h", 12],
  [1572, 754, 884, 15, "N", "N2",  38, 7, 3, "h", 12],
  [1572, 807, 884, 15, "N", "N3",  38, 7, 3, "h", 12],
  [1572, 860, 884, 15, "N", "N4",  38, 7, 3, "h", 12],
  [1572, 914, 884, 15, "N", "N5",  38, 7, 3, "h", 12],
  [1572, 967, 884, 15, "N", "N6",  38, 7, 3, "h", 12],
  [1572, 1020, 884, 15, "N", "N7", 38, 7, 3, "h", 12],
  [1572, 1074, 884, 15, "N", "N8", 38, 7, 3, "h", 12],
  [1572, 1127, 884, 15, "N", "N9", 38, 7, 3, "h", 12],
  [1466, 1228, 990, 16, "N", "N10", 42, 7, 3, "h", 12],
];

// Sve 32 prostorije na Platformi 7m (Sjeverna kancelarijska galerija iznad ulaza + Južna galerija Kuhinja/Trpezarija iznad izlaza + Servisne)
export const ROOMS_7M_SEED = [
  // Sjeverna kancelarijska galerija na 7m (iznad ulaznih rampi 101–104)
  [67,  16, 29, 40, "N7", "ASISTENT DIREKTORA LOGISTIKE", "off"],
  [100, 16, 43, 40, "N7", "DIREKTOR LOGISTIKE", "off"],
  [147, 16, 32, 40, "N7", "R. UPR. SISTEMA LOGISTIKE", "off"],
  [183, 16, 49, 40, "N7", "UVOZ-IZVOZ", "off"],
  [236, 16, 43, 40, "N7", "KONTROLA ZALIHA", "off"],
  [283, 16, 49, 40, "N7", "PLANIRANJE I ANALIZE", "off"],
  [336, 16, 32, 40, "N7", "RUKOV. ZALIHAMA", "off"],
  [372, 16, 31, 40, "N7", "VODITELJ VOZNOG PARKA", "off"],
  [407, 16, 37, 40, "N7", "VOZNI PARK 1", "off"],
  [448, 16, 37, 40, "N7", "VOZNI PARK 2", "off"],
  [489, 16, 39, 40, "N7", "SISTEMSKA PODRŠKA", "off"],
  [100, 72, 61, 36, "N7", "SALA ZA SASTANKE", "off"],
  [165, 72, 67, 36, "N7", "ČAJNA KUHINJA", "kit"],
  [236, 72, 20, 36, "N7", "ELE. SOBA", "svc"],
  [260, 72, 37, 36, "N7", "WC M. (7m)", "wc"],
  [301, 72, 37, 36, "N7", "WC Ž. (7m)", "wc"],
  [342, 72, 38, 36, "N7", "VODITELJ SIS. PODRŠKE", "off"],
  [384, 72, 43, 36, "N7", "SISTEMSKA PODRŠKA 1", "off"],
  [431, 72, 37, 36, "N7", "SISTEMSKA PODRŠKA 2", "off"],
  [472, 72, 25, 36, "N7", "URED ZA GOSTE", "off"],
  [501, 72, 27, 36, "N7", "OSTAVA I ARHIVA", "svc"],
  // Južna galerija na 7m (iznad izlaznih rampi 201–208)
  [67,  1276, 154, 114, "S7", "TRPEZARIJA", "kit"],
  [225, 1276, 65,  42,  "S7", "KUHINJA WC / GARDEROBA", "kit"],
  [242, 1322, 48,  68,  "S7", "KUHINJA", "kit"],
  [294, 1276, 67,  114, "S7", "ŽENSKA GARDEROBA", "wc"],
  [365, 1276, 131, 114, "S7", "MUŠKA GARDEROBA", "wc"],
  [528, 1296, 22,  22,  "S7", "WC M. (Jug 7m)", "wc"],
  [528, 1322, 22,  22,  "S7", "WC Ž. (Jug 7m)", "wc"],
  [500, 1348, 50,  42,  "S7", "PROSTOR ZA PUŠAČE", "wc"],
  [554, 1272, 32,  118, "S7", "PUNIONICA VILJUŠKARA (7m)", "svc"],
  // Centralni i istočni objekti na 7m
  [1265, 800, 22, 44, "M7", 'ZEBRA "H" (7m)', "svc"],
  [1910, 18,  68, 56, "M7", "SERVISNE PROSTORIJE (7m)", "svc"],
];

export const DECK_7M_WINGS = [
  // 1) Sjeverna kancelarijska galerija na 7m (iznad ulaznih rampi 101–104)
  { x0: 63,   y0: 14,   x1: 534,  y1: 112,  cols: 4, rows: 1, rgb: [56, 189, 248], zone: "P", wing: "N7" },
  // 2) SJEVERNI 7m MOST / HODNIK (povezuje Kancelarije -> Zonu H01 iznad ulaznog dijela P zone, sa ogradom!)
  { x0: 534,  y0: 14,   x1: 1016, y1: 96,   cols: 4, rows: 1, rgb: [16, 185, 129], zone: "P", wing: "B7N" },
  // 3) Južna galerija na 7m: Trpezarija, Kuhinja, Garderobe (iznad izlaznih rampi 201–208)
  { x0: 63,   y0: 1264, x1: 590,  y1: 1393, cols: 4, rows: 1, rgb: [251, 146, 60], zone: "P", wing: "S7" },
  // 4) JUŽNI 7m MOST / HODNIK (povezuje Zonu H17 -> Trpezariju/Kuhinju iznad P15–P16 i 4 transportera!)
  { x0: 590,  y0: 1268, x1: 1016, y1: 1388, cols: 4, rows: 1, rgb: [16, 185, 129], zone: "P", wing: "B7S" },
  // 5) Glavna skladišna platforma 7m — Zona H.1 (H01–H10 iznad X-Docka i Zone V)
  { x0: 1016, y0: 16,   x1: 1995, y1: 712,  cols: 5, rows: 4, rgb: [249, 115, 22], zone: "H", wing: "M7" },
  // 6) Južno krilo 7m — Zona H.2 (H11–H17 + podna priprema ispred 12m zida)
  { x0: 1016, y0: 712,  x1: 1348, y1: 1388, cols: 2, rows: 4, rgb: [249, 115, 22], zone: "H", wing: "M7" },
];

export const DECK_12M_WINGS = [
  { x0: 1350, y0: 688, x1: 2468, y1: 1265, cols: 6, rows: 3, rgb: [168, 85, 247], zone: "N", wing: "N12" },
];

// Stvarna mehanizacija sa terenskih fotografija: Crveni vertikalni paletni lift (0m<->7m) i valjkasti transporteri!
export const AUTOMATION_EQUIPMENT = [
  // Crveni vertikalni paletni lift (povezuje prizemlje 0m kod P16 i 7m kod H15/H16)
  { id: "eq_red_lift", kind: "lift", x: 1004, y: 1035, w: 28, h: 42, floorM: 0, zTopFloor: 7, label: "Vertikalni paletni lift (0m ↔ 7m)", rgb: [220, 38, 38] },
  // Narandžasti izlazni valjkasti transporter na 7m kod H15/H16 (pored crvenog lifta)
  { id: "eq_conv_7m_s", kind: "conveyor", x: 1034, y: 1044, w: 68, h: 18, floorM: 7, label: "Valjkasti transporter (7m · H15/H16)", rgb: [249, 115, 22] },
  // 2 valjkasta transportera na sjevernom spoju 7m mosta i Zone H01
  { id: "eq_conv_7m_n1", kind: "conveyor", x: 920, y: 44, w: 112, h: 12, floorM: 7, label: "Sjeverni transporter #1 (7m · H01)", rgb: [148, 163, 184] },
  { id: "eq_conv_7m_n2", kind: "conveyor", x: 920, y: 66, w: 112, h: 12, floorM: 7, label: "Sjeverni transporter #2 (7m · H01)", rgb: [148, 163, 184] },
  // 4 paralelna podna valjkasta transportera na prizemlju 0m ispod južnog 7m mosta (kod P15/P16!)
  { id: "eq_conv_0m_1", kind: "conveyor", x: 932, y: 1150, w: 14, h: 115, floorM: 0, label: "Podni transporter #1 (0m · P15)", rgb: [148, 163, 184] },
  { id: "eq_conv_0m_2", kind: "conveyor", x: 952, y: 1150, w: 14, h: 115, floorM: 0, label: "Podni transporter #2 (0m · P15/16)", rgb: [148, 163, 184] },
  { id: "eq_conv_0m_3", kind: "conveyor", x: 972, y: 1150, w: 14, h: 115, floorM: 0, label: "Podni transporter #3 (0m · P16)", rgb: [148, 163, 184] },
  { id: "eq_conv_0m_4", kind: "conveyor", x: 992, y: 1150, w: 14, h: 115, floorM: 0, label: "Podni transporter #4 (0m · Lift)", rgb: [148, 163, 184] },
];

export const PILLARS_7M = [
  [68, 108], [220, 108], [380, 108], [530, 108],
  [690, 92], [850, 92], [1012, 92],
  [68, 1268], [220, 1268], [390, 1268], [585, 1268],
  [730, 1272], [880, 1272], [1012, 1272],
  [1020, 60], [1285, 60], [1600, 60], [1985, 60],
  [1020, 380], [1285, 380], [1600, 380], [1985, 380],
  [1020, 705], [1285, 705], [1600, 705], [1985, 705],
  [1020, 950], [1285, 950], [1020, 1175], [1285, 1175], [1020, 1375], [1340, 1375],
];

export const PILLARS_12M = [
  [1360, 700], [1720, 700], [2012, 700], [2458, 700],
  [1360, 980], [1720, 980], [2012, 980], [2458, 980],
  [1360, 1255], [1720, 1255], [2012, 1255], [2458, 1255],
];

export const BASE_ZONE_META = {
  P: { name: "Zona P · Ambijent / Prehrana", short: "P · Ambijent",  floorM: 0,  lvlText: "4–9 / 4–8", temp: 18.5, tempLabel: "+18°C", stavki: 1023610, palete: 35163, kapacitet: 17639, accent: "#f59e0b", floor: [245, 158, 11] },
  V: { name: "Zona V · Voće i Povrće",       short: "V · Voće",      floorM: 0,  lvlText: "4–5 / 4–6", temp: 6.0,  tempLabel: "+6°C",  stavki: 597754,  palete: 26525, kapacitet: 872,   accent: "#10b981", floor: [16, 185, 129] },
  S: { name: "Zona S · Svježi program",      short: "S · Svježe",    floorM: 0,  lvlText: "4–7 / 4–6", temp: 2.0,  tempLabel: "+2°C",  stavki: 415225,  palete: 12470, kapacitet: 4072,  accent: "#06b6d4", floor: [6, 182, 212] },
  Z: { name: "Zona Z · Zaleđeno (-20°C)",    short: "Z · Zaleđeno",  floorM: 0,  lvlText: "4–7 / 4–8", temp: -20,  tempLabel: "-20°C", stavki: 184030,  palete: 4626,  kapacitet: 3375,  accent: "#6366f1", floor: [99, 102, 241] },
  H: { name: "Zona H · Hemija (Plat. 7m)",   short: "H · Plat. 7m",  floorM: 7,  lvlText: "4–7 / 4–6", temp: 19.5, tempLabel: "+20°C", stavki: 504021,  palete: 14777, kapacitet: 5896,  accent: "#f97316", floor: [249, 115, 22] },
  N: { name: "Zona N · Neprehrana (12m)",    short: "N · Plat. 12m", floorM: 12, lvlText: "4–7",       temp: 21.0, tempLabel: "+21°C", stavki: 245000,  palete: 8240,  kapacitet: 3875,  accent: "#a855f7", floor: [168, 85, 247] },
};

export const ROOM_COLORS = {
  off:   [56, 189, 248],
  kit:   [251, 146, 60],
  wc:    [45, 212, 191],
  svc:   [148, 163, 184],
  shaft: [34, 211, 238],
};

function hash2(a, b) {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function classifyRoom(label = "") {
  const u = label.toUpperCase();
  if (u.includes("LIFT") || u.includes("STEPEN")) return "shaft";
  if (u.includes("KUHINJ") || u.includes("TRPEZ") || u.includes("TREPEZ") || u.includes("ČAJNA")) return "kit";
  if (u.includes("WC") || u.includes("GARDEROB") || u.includes("PUŠAČ")) return "wc";
  if (u.includes("KANC") || u.includes("ADMIN") || u.includes("DIREKT") || u.includes("DISPEČ") || u.includes("VETERIN") || u.includes("VODITELJ") || u.includes("PODRŠK") || u.includes("VOZNI") || u.includes("SALA") || u.includes("URED") || u.includes("PLANIR") || u.includes("KONTROL") || u.includes("UVOZ")) {
    return "off";
  }
  return "svc";
}

/**
 * Određuje stvarnu maksimalnu visinu rafa (4 = pod .. 9 = vrh) na osnovu Excela LDC-TZ R279
 * i eksplicitnog `maxLevel` svojstva na elementu (ako je korisnik promijenio u editoru).
 */
function resolveMaxLevel(el) {
  if (typeof el.maxLevel === "number" && el.maxLevel >= 4 && el.maxLevel <= 9) {
    return el.maxLevel;
  }
  const z = el.zone || "P";
  const aisleNum = Number(el.aisleNumber || String(el.aisle || "").replace(/[^0-9]/g, "")) || 1;
  if (z === "P") {
    return aisleNum >= 14 ? 8 : 9; // R279 u Excelu: P1-P13 = 9, P14-P16 = 8
  }
  if (z === "V") {
    if (el.x >= 1970 || aisleNum === 5 && el.x < 1450) return 6;
    return 5; // Niski regali ispod 7m platforme
  }
  if (z === "S") {
    return aisleNum >= 9 ? 6 : 7; // S.1 Komora 1 = 4..7, S.2 Komora 2 = 4..6
  }
  if (z === "Z") {
    if (el.orientation === "horizontal" || aisleNum === 11) return 6;
    if (el.x <= 2030 || el.x >= 2440) return 8; // Zidni visoki regali Z1/Z10
    return 7;
  }
  if (z === "H") return String(el.aisle || "").startsWith("H.2") ? 6 : 7;
  if (z === "N") return 7;
  return 7;
}

function buildRackEntity(params, idx, zoneMeta) {
  const { id, x, y, w, h, z, aisle, bays, maxLvl, slots, orient, floorM } = params;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const n1 = hash2(cx * 0.03 + floorM * 19, cy * 0.03);
  const n2 = hash2(idx + 17 + floorM * 7, bays * 3.1);

  const levelNums = [];
  for (let lvNum = 4; lvNum <= maxLvl; lvNum++) levelNums.push(lvNum);
  const levelsCount = levelNums.length;

  let hotFactor = 0.5;
  if (floorM > 0) {
    const distLift = Math.hypot(cx - 1296, cy - 750);
    hotFactor = clamp(1 - distLift / 1150, 0.22, 1.0);
  } else if (z === "V") {
    hotFactor = clamp(1 - Math.abs(cy - 120) / 560, 0.18, 1);
  } else {
    hotFactor = clamp(1 - Math.abs(cy - 1180) / 1080, 0.14, 1);
  }
  const crossFactor = z === "P" ? clamp(1 - Math.abs(cy - 650) / 480, 0.2, 1) : 0.55;

  // Ponder realne WMS aktivnosti iz wms-matrix.json
  const zm = zoneMeta[z] || zoneMeta.P;
  const zoneActivityRatio = clamp((zm.stavki || 300000) / 1023610, 0.35, 1.18);
  const zoneBoost = z === "V" ? 1.15 : clamp(0.65 + zoneActivityRatio * 0.42, 0.65, 1.15);

  const levelMetrics = levelNums.map((lvNum, lvIdx) => {
    const ln = hash2(idx * 7 + lvNum * 13 + floorM * 31, cx + cy);
    const lvPickDecay = [1.0, 0.84, 0.46, 0.28, 0.16, 0.10][lvIdx] || 0.08;
    const picking = clamp(Math.round((hotFactor * 0.54 + crossFactor * 0.26 + n1 * 0.20) * zoneBoost * lvPickDecay * 105 + (ln - 0.5) * 14), 5, 99);

    const lvOccBase = [76, 82, 88, 91, 89, 84][lvIdx] || 85;
    const zoneOccShift = z === "Z" ? 6 : z === "H" ? 4 : z === "P" ? 3 : z === "N" ? 2 : z === "S" ? 1 : -8;
    const occupancy = clamp(Math.round(lvOccBase + zoneOccShift + (1 - hotFactor) * 9 + (ln - 0.5) * 22), 22, 99);

    const lvDeadWeight = [0.14, 0.26, 0.54, 0.78, 0.92, 1.0][lvIdx] || 0.95;
    const zoneDeadShift = z === "V" ? 0.14 : z === "S" ? 0.34 : z === "N" ? 0.92 : z === "Z" ? 0.86 : z === "H" ? 0.72 : 0.78;
    const deadstock = clamp(Math.round((0.35 + (1 - hotFactor) * 0.55 + n2 * 0.25) * lvDeadWeight * zoneDeadShift * 95 + (ln - 0.5) * 15), 2, 98);

    const baseTemp = zm.temp ?? 18;
    const heightStrat = lvIdx * 0.35 + (floorM === 12 ? 1.4 : floorM === 7 ? 0.7 : 0);
    const doorWarmth = floorM === 0 ? hotFactor * (baseTemp < 10 ? 2.4 : 1.0) : 0;
    const tempC = +(baseTemp + doorWarmth + heightStrat + (ln - 0.5) * 0.5).toFixed(1);
    const tempNorm = clamp(Math.round(((tempC + 22) / 45) * 100), 0, 100);
    const heights = clamp(Math.round(((lvNum - 4) / 5) * 100), 0, 100);

    return { lvNum, picking, occupancy, deadstock, temp: tempNorm, tempC, heights };
  });

  const capacityPal = bays * levelsCount * Math.min(3, slots);
  return {
    kind: "rack",
    id,
    floorM,
    x, y, w, h, cx, cy, z, aisle, bays, maxLvl, levelNums, levelsCount, slots, orient, capacityPal,
    levelMetrics,
    wmsSampleCode: `08${z}-${String(aisle).replace(/[^0-9]/g, "").padStart(2, "0") || "01"}-${String(Math.floor(1 + n1 * 42)).padStart(3, "0")}-04`,
  };
}

/**
 * Gradi kompletan 3D model direktno iz aktivnih 2D/Firestore elemenata + 7m/12m Excel platformi + realnih WMS podataka.
 */
export function build3DModelFromElements(elements = [], wmsZoneRows = null) {
  // Spoji live WMS statistike za 8 - LDC Tuzla ako su dostupne
  const zoneMeta = {};
  Object.keys(BASE_ZONE_META).forEach((k) => {
    zoneMeta[k] = { ...BASE_ZONE_META[k] };
  });

  if (Array.isArray(wmsZoneRows)) {
    for (const row of wmsZoneRows) {
      const wh = String(row.skladiste || "").toUpperCase();
      if (!wh.includes("TUZLA") && !wh.startsWith("8")) continue;
      const zCode = String(row.zona || "").trim().toUpperCase();
      if (zoneMeta[zCode]) {
        if (typeof row.stavki === "number") zoneMeta[zCode].stavki = Math.round(row.stavki);
        if (typeof row.palete === "number") zoneMeta[zCode].palete = Math.round(row.palete);
      }
    }
  }

  const racks = [];
  const buffers = [];
  const ramps = [];
  const rooms0 = [];
  const walls = [];

  let hasCustomMezzH = false;
  let hasCustomMezzN = false;

  elements.forEach((el, idx) => {
    if (!el || typeof el.x !== "number" || typeof el.y !== "number") return;
    const x = Math.round(el.x);
    const y = Math.round(el.y);
    const w = Math.max(4, Math.round(el.width || 16));
    const h = Math.max(4, Math.round(el.height || 16));
    const z = el.zone || "P";
    const floorM = typeof el.floorM === "number" ? el.floorM : z === "H" ? 7 : z === "N" ? 12 : 0;

    if (el.type === "rack") {
      if (floorM === 7) hasCustomMezzH = true;
      if (floorM === 12) hasCustomMezzN = true;
      racks.push(buildRackEntity({
        id: el.id || `rk_${floorM}_${idx}`,
        x, y, w, h, z,
        aisle: el.aisle || el.label || `${z}${idx + 1}`,
        bays: el.baysCount || 6,
        maxLvl: resolveMaxLevel(el),
        slots: el.slotsCount || 3,
        orient: el.orientation === "horizontal" ? "h" : "v",
        floorM,
      }, idx, zoneMeta));
    } else if (el.type === "buffer") {
      const code = el.code || el.label || `BF-${idx}`;
      const isXDock = String(code).startsWith("XD");
      const n = hash2(x * 0.05, y * 0.05);
      const zm = zoneMeta[z] || zoneMeta.P;
      const tempC = +(zm.temp + (zm.temp < 10 ? 3.2 : 1.4)).toFixed(1);
      buffers.push({
        kind: "buffer",
        floorM: 0,
        id: el.id || `bf_${idx}`,
        x, y, w, h, cx: x + w / 2, cy: y + h / 2, z, code, isXDock,
        metrics: {
          picking: clamp(Math.round((isXDock ? 74 : 66) + n * 26), 30, 98),
          occupancy: clamp(Math.round(58 + n * 38), 25, 96),
          deadstock: clamp(Math.round(8 + n * 16), 3, 26),
          temp: clamp(Math.round(((tempC + 22) / 45) * 100), 0, 100),
          tempC,
          heights: 0,
        },
        capacityPal: isXDock ? 32 : 8,
      });
    } else if (el.type === "ramp") {
      const dirRaw = String(el.direction || "IZLAZ").toUpperCase();
      const dir = dirRaw.startsWith("U") ? "U" : dirRaw.startsWith("O") ? "O" : "I";
      const n = hash2(idx * 9.3, x * 0.02);
      const zm = zoneMeta[z] || zoneMeta.P;
      const tempC = +(zm.temp + (zm.temp < 10 ? 4.5 : 1.8)).toFixed(1);
      ramps.push({
        kind: "ramp",
        floorM: 0,
        id: el.id || `rp_${idx}`,
        x, y, w, h, cx: x + w / 2, cy: y + h / 2, z,
        door: el.doorNumber || el.label || `${idx + 1}`,
        dir,
        dirLabel: dir === "U" ? "ULAZ / Prijem" : dir === "O" ? "OTPREMA / Povrat" : "IZLAZ / Utovar",
        metrics: {
          picking: clamp(Math.round(52 + n * 44), 35, 98),
          occupancy: clamp(Math.round(45 + n * 50), 20, 95),
          deadstock: 6,
          temp: clamp(Math.round(((tempC + 22) / 45) * 100), 0, 100),
          tempC,
          heights: 0,
        },
      });
    } else if (el.type === "room") {
      if (String(el.id || "").includes("title_badge")) return;
      const label = el.label || "Prostorija";
      const cat = classifyRoom(label);
      rooms0.push({
        kind: "room",
        floorM,
        id: el.id || `rm0_${idx}`,
        x, y, w, h, cx: x + w / 2, cy: y + h / 2, z, label, cat,
        isShaft: cat === "shaft",
        wing: floorM === 7 ? "M7" : "0M",
      });
    } else if (el.type === "wall") {
      const isOuter = x <= 70 || y <= 20 || y >= 1380 || x >= 2460 || (x >= 2000 && y <= 20);
      const isThermal = !isOuter && (Math.abs(x - 1290) < 12 || Math.abs(y - 710) < 12 || Math.abs(x - 2008) < 12 || Math.abs(y - 1231) < 12);
      walls.push({
        kind: "wall",
        floorM: 0,
        id: el.id || `wl_${idx}`,
        x, y, w, h, cx: x + w / 2, cy: y + h / 2, z, isOuter, isThermal,
      });
    }
  });

  // Dodaj 7m (H.1/H.2) i 12m (N) regale iz Excela ako već nisu ručno dodani u Firestore layout
  MEZZANINE_RACKS_SEED.forEach((r, i) => {
    const floorM = r[10];
    if (floorM === 7 && hasCustomMezzH) return;
    if (floorM === 12 && hasCustomMezzN) return;
    racks.push(buildRackEntity({
      id: `rk_mezz_${floorM}_${i}`,
      x: r[0], y: r[1], w: r[2], h: r[3], z: r[4], aisle: r[5],
      bays: r[6], maxLvl: r[7], slots: r[8], orient: r[9], floorM,
    }, 1000 + i, zoneMeta));
  });

  // Dodaj sve 32 prostorije na Platformi 7m (Kancelarije ulaz, Trpezarija/Kuhinja izlaz, Servisne)
  const rooms7 = ROOMS_7M_SEED.map((r, idx) => ({
    kind: "room",
    floorM: 7,
    id: `rm7_${idx}`,
    x: r[0], y: r[1], w: r[2], h: r[3], cx: r[0] + r[2] / 2, cy: r[1] + r[3] / 2,
    z: r[4] === "M7" ? "H" : "P",
    label: r[5],
    cat: r[6],
    isShaft: false,
    wing: r[4],
  }));

  return {
    racks,
    buffers,
    ramps,
    rooms0,
    rooms7,
    allRooms: [...rooms0, ...rooms7],
    walls,
    zoneMeta,
  };
}
