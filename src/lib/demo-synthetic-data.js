/**
 * 100% Sintetički Enterprise Dataset za Portfolio Demo — Apex Retail d.o.o.
 * Deterministički generator (seeded PRNG) bez ikakvih stvarnih podataka trećih lica.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20260417);
const rand = (min, max) => min + rng() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const round2 = (n) => Math.round(n * 100) / 100;
const round1 = (n) => Math.round(n * 10) / 10;

export const DEMO_SUPPLIERS = [
  { code: "510001", name: "Danube Agro Foods d.o.o.", cluster: "Prehrana Core", regime: "Ambijent", share: 0.16 },
  { code: "510002", name: "AlpenFresh Dairy Group", cluster: "Svježe & Mliječno", regime: "Plus", share: 0.13 },
  { code: "510003", name: "NordicCold Logistics d.o.o.", cluster: "Zamrznuti Program", regime: "Minus", share: 0.11 },
  { code: "510004", name: "Adriatic Beverage Co.", cluster: "Pića & Voda", regime: "Ambijent", share: 0.12 },
  { code: "510005", name: "Mediteran Fresh ViP", cluster: "Voće i Povrće", regime: "ViP", share: 0.10 },
  { code: "510006", name: "Prima Chem Europe d.o.o.", cluster: "Hemija & Kozmetika", regime: "Ambijent", share: 0.09 },
  { code: "510007", name: "Balkan Home & Tech", cluster: "Neprehrana & Tehnika", regime: "Ambijent", share: 0.08 },
  { code: "510008", name: "Pannonia Mills & Bakery", cluster: "Osnovne Namirnice", regime: "Ambijent", share: 0.08 },
  { code: "510009", name: "Dinaric Meat & Deli", cluster: "Svježe Meso", regime: "Plus", share: 0.07 },
  { code: "510010", name: "Sava Confectionery d.o.o.", cluster: "Konditori & Grickalice", regime: "Ambijent", share: 0.06 },
];

export const DEMO_WMS_ZONES = [
  { code: "PREHRANA", name: "Prehrana Ex", regime: "Ambijent", vpj: 1001, color: "#F59E0B" },
  { code: "SVJEZE", name: "Svježe & Fermenti", regime: "Plus", vpj: 1005, color: "#06B6D4" },
  { code: "VIP", name: "Voće i Povrće (ViP)", regime: "ViP", vpj: 1004, color: "#10B981" },
  { code: "ZALEDJENO", name: "Zamrznuto (-18°C)", regime: "Minus", vpj: 1011, color: "#3B82F6" },
  { code: "HEMIJA", name: "Hemija & Higijena", regime: "Ambijent", vpj: 1032, color: "#8B5CF6" },
  { code: "NEPREHRANA", name: "Neprehrana & Dom", regime: "Ambijent", vpj: 1003, color: "#6366F1" },
  { code: "PICA", name: "Pića & Napitci", regime: "Ambijent", vpj: 1001, color: "#EC4899" },
];

const BIH_CITIES = [
  { city: "Tuzla", lat: 44.5384, lng: 18.6708, region: "LDC Tuzla", skr: "TZ", dist: 12 },
  { city: "Živinice", lat: 44.4493, lng: 18.6498, region: "LDC Tuzla", skr: "TZ", dist: 24 },
  { city: "Lukavac", lat: 44.5425, lng: 18.5262, region: "LDC Tuzla", skr: "TZ", dist: 16 },
  { city: "Gračanica", lat: 44.7031, lng: 18.3101, region: "LDC Tuzla", skr: "TZ", dist: 44 },
  { city: "Gradačac", lat: 44.8785, lng: 18.4276, region: "LDC Tuzla", skr: "TZ", dist: 62 },
  { city: "Srebrenik", lat: 44.7082, lng: 18.4883, region: "LDC Tuzla", skr: "TZ", dist: 38 },
  { city: "Brčko", lat: 44.8699, lng: 18.8101, region: "LDC Tuzla", skr: "TZ", dist: 68 },
  { city: "Bijeljina", lat: 44.7569, lng: 19.2144, region: "LDC Tuzla", skr: "TZ", dist: 79 },
  { city: "Doboj", lat: 44.7318, lng: 18.0870, region: "LDC Tuzla", skr: "TZ", dist: 66 },
  { city: "Zvornik", lat: 44.3861, lng: 19.1025, region: "LDC Tuzla", skr: "TZ", dist: 58 },
  { city: "Sarajevo", lat: 43.8563, lng: 18.4131, region: "LDC Sarajevo", skr: "SA", dist: 15 },
  { city: "Ilidža", lat: 43.8312, lng: 18.3081, region: "LDC Sarajevo", skr: "SA", dist: 11 },
  { city: "Visoko", lat: 43.9889, lng: 18.1781, region: "LDC Sarajevo", skr: "SA", dist: 31 },
  { city: "Zenica", lat: 44.2017, lng: 17.9040, region: "LDC Sarajevo", skr: "SA", dist: 72 },
  { city: "Travnik", lat: 44.2264, lng: 17.6658, region: "LDC Sarajevo", skr: "SA", dist: 94 },
  { city: "Kakanj", lat: 44.1331, lng: 18.1229, region: "LDC Sarajevo", skr: "SA", dist: 54 },
  { city: "Goražde", lat: 43.6679, lng: 18.9756, region: "LDC Sarajevo", skr: "SA", dist: 96 },
  { city: "Konjic", lat: 43.6513, lng: 17.9608, region: "LDC Sarajevo", skr: "SA", dist: 61 },
  { city: "Mostar", lat: 43.3438, lng: 17.8078, region: "DC Mostar", skr: "MO", dist: 14 },
  { city: "Široki Brijeg", lat: 43.3829, lng: 17.5942, region: "DC Mostar", skr: "MO", dist: 28 },
  { city: "Čapljina", lat: 43.1128, lng: 17.6844, region: "DC Mostar", skr: "MO", dist: 39 },
  { city: "Trebinje", lat: 42.7119, lng: 18.3436, region: "DC Mostar", skr: "MO", dist: 112 },
  { city: "Livno", lat: 43.8269, lng: 17.0075, region: "DC Mostar", skr: "MO", dist: 124 },
  { city: "Bihać", lat: 44.8169, lng: 15.8708, region: "DC Krajina", skr: "KR", dist: 18 },
  { city: "Cazin", lat: 44.9669, lng: 15.9431, region: "DC Krajina", skr: "KR", dist: 32 },
  { city: "Velika Kladuša", lat: 45.1844, lng: 15.8058, region: "DC Krajina", skr: "KR", dist: 58 },
  { city: "Prijedor", lat: 44.9799, lng: 16.7140, region: "DC Krajina", skr: "KR", dist: 88 },
  { city: "Banja Luka", lat: 44.7722, lng: 17.1910, region: "DC Krajina", skr: "KR", dist: 118 },
  { city: "Sanski Most", lat: 44.7667, lng: 16.6670, region: "DC Krajina", skr: "KR", dist: 74 },
  { city: "Jajce", lat: 44.3420, lng: 17.2706, region: "LDC Sarajevo", skr: "SA", dist: 138 },
];

const STORE_FORMATS = ["Apex Hipermarket", "Apex Super", "Apex City Market", "Apex Mega Centar"];

export const DEMO_STORES = (() => {
  const list = [];
  let idCounter = 101;
  // 42 maloprodajnih poslovnica širom BiH
  for (let i = 0; i < 42; i++) {
    const base = BIH_CITIES[i % BIH_CITIES.length];
    const fmt = STORE_FORMATS[i % STORE_FORMATS.length];
    const jitterLat = (rng() - 0.5) * 0.04;
    const jitterLng = (rng() - 0.5) * 0.05;
    const surface = fmt.includes("Mega") ? randInt(3800, 6200) : fmt.includes("Hiper") ? randInt(1900, 3400) : randInt(480, 1450);
    const checkouts = Math.max(3, Math.round(surface / 260));
    const totalSales = Math.round(surface * rand(210, 340));
    const cdShare = rand(0.56, 0.78);
    const totalCD = Math.round(totalSales * cdShare);
    const totalAmb = totalSales - totalCD;
    const id = idCounter++;
    const name = `${fmt} ${base.city} ${i >= BIH_CITIES.length ? "II" : "I"}`;
    list.push({
      id,
      codeShort: String(id),
      codeLong: `00${id}`,
      name,
      shortName: `PJ ${id} ${base.city}`,
      fullName: `${id} - ${name}`,
      city: base.city,
      address: `Poslovna zona ${base.city} bb`,
      phone: `+387 35 ${randInt(200, 899)}-${randInt(100, 999)}`,
      openingDate: `${randInt(2014, 2025)}-${String(randInt(1, 12)).padStart(2, "0")}-${String(randInt(1, 28)).padStart(2, "0")}`,
      surfaceM2: surface,
      checkouts,
      isActive: true,
      type: "MP",
      region: base.region,
      skrLdc: base.skr,
      cdVip: "CD",
      tipRobeVP: "Maloprodaja",
      lat: round2((base.lat + jitterLat) * 100) / 100,
      lng: round2((base.lng + jitterLng) * 100) / 100,
      distKm: base.dist + randInt(2, 18),
      totalSales,
      totalCD,
      totalAmb,
    });
  }
  // Dodaj 4 LDC/DC čvorišta
  const hubs = [
    { id: 1050, name: "LDC Tuzla Centrala", city: "Tuzla", type: "LDC", region: "LDC Tuzla", skr: "TZ", lat: 44.5116, lng: 18.5813, surface: 65000 },
    { id: 1024, name: "LDC Sarajevo Zapad", city: "Sarajevo", type: "LDC", region: "LDC Sarajevo", skr: "SA", lat: 43.8807, lng: 18.3085, surface: 48000 },
    { id: 1023, name: "DC Mostar Jug", city: "Mostar", type: "DC", region: "DC Mostar", skr: "MO", lat: 43.3742, lng: 17.8540, surface: 18000 },
    { id: 1010, name: "DC Krajina Sjeverozapad", city: "Bihać", type: "DC", region: "DC Krajina", skr: "KR", lat: 44.8169, lng: 15.8708, surface: 15000 },
  ];
  for (const h of hubs) {
    list.push({
      id: h.id,
      codeShort: String(h.id),
      codeLong: String(h.id),
      name: h.name,
      shortName: h.name,
      fullName: `${h.id} - ${h.name}`,
      city: h.city,
      address: `Industrijska zona ${h.city} bb`,
      phone: "+387 35 100-500",
      openingDate: "2018-04-01",
      surfaceM2: h.surface,
      checkouts: 0,
      isActive: true,
      type: h.type,
      region: h.region,
      skrLdc: h.skr,
      cdVip: "CD",
      tipRobeVP: "Centralno Skladište",
      lat: h.lat,
      lng: h.lng,
      distKm: 0,
      totalSales: 0,
      totalCD: 0,
      totalAmb: 0,
    });
  }
  return list;
})();

const PRODUCT_CATALOG = [
  ["Apex Mlijeko UHT 2.8% 1L", "SVJEZE", "Plus", "KOM", 1.85],
  ["Danube Ulje Suncokretovo 1L", "PREHRANA", "Ambijent", "KOM", 2.95],
  ["Pannonia Brašno Tip 500 5kg", "PREHRANA", "Ambijent", "KOM", 5.40],
  ["Adriatic Izvorska Voda 6x1.5L", "PICA", "Ambijent", "PAK", 4.80],
  ["AlpenFresh Jogurt Prirodni 1kg", "SVJEZE", "Plus", "KOM", 2.65],
  ["Mediteran Banana Premium", "VIP", "ViP", "KG", 2.45],
  ["Mediteran Jabuka Idared I Klasa", "VIP", "ViP", "KG", 1.75],
  ["NordicCold Grašak Smrznuti 450g", "ZALEDJENO", "Minus", "KOM", 2.90],
  ["NordicCold Sladoled Porodični 1L", "ZALEDJENO", "Minus", "KOM", 6.20],
  ["Prima Deterdžent za Veš 3kg", "HEMIJA", "Ambijent", "KOM", 11.90],
  ["Prima Omekšivač Ocean 1.8L", "HEMIJA", "Ambijent", "KOM", 6.50],
  ["Sava Čokolada Mliječna 200g", "PREHRANA", "Ambijent", "KOM", 3.45],
  ["Sava Keks Integralni 400g", "PREHRANA", "Ambijent", "KOM", 3.10],
  ["Dinaric Pileći File Svježi", "SVJEZE", "Plus", "KG", 11.40],
  ["Dinaric Sudžuk Domaći 350g", "SVJEZE", "Plus", "KOM", 8.90],
  ["Adriatic Sok Narandža 100% 1L", "PICA", "Ambijent", "KOM", 2.75],
  ["Danube Tjestenina Penne 500g", "PREHRANA", "Ambijent", "KOM", 1.95],
  ["Danube Kafa Mljevena Gold 500g", "PREHRANA", "Ambijent", "KOM", 9.80],
  ["Balkan LED TV 55\" 4K Smart", "NEPREHRANA", "Ambijent", "KOM", 689.00],
  ["Balkan Ugaona Garnitura Modena", "NEPREHRANA", "Ambijent", "KOM", 1290.00],
  ["Balkan Mašina za Veš 8kg Inverter", "NEPREHRANA", "Ambijent", "KOM", 595.00],
  ["Balkan Frižider NoFrost 320L", "NEPREHRANA", "Ambijent", "KOM", 780.00],
  ["Mediteran Paradajz Grappolo", "VIP", "ViP", "KG", 3.20],
  ["Mediteran Krompir Domaći 5kg", "VIP", "ViP", "KOM", 5.80],
  ["Prima Papirni Ubrusi 4/1", "HEMIJA", "Ambijent", "PAK", 3.85],
  ["AlpenFresh Maslac 250g", "SVJEZE", "Plus", "KOM", 6.10],
  ["NordicCold Pomfrit Hrskavi 1kg", "ZALEDJENO", "Minus", "KOM", 4.30],
  ["Pannonia Šećer Kristal 1kg", "PREHRANA", "Ambijent", "KOM", 1.90],
  ["Adriatic Ledeni Čaj Breskva 1.5L", "PICA", "Ambijent", "KOM", 2.15],
  ["Balkan Komoda TV Hrast 180cm", "NEPREHRANA", "Ambijent", "KOM", 349.00],
];

export const DEMO_ARTICLES = PRODUCT_CATALOG.map((item, idx) => {
  const [name, zoneCode, regime, jmj, price] = item;
  const code = String(210001 + idx * 17);
  const sup = DEMO_SUPPLIERS[idx % DEMO_SUPPLIERS.length];
  const zoneObj = DEMO_WMS_ZONES.find((z) => z.code === zoneCode) || DEMO_WMS_ZONES[0];
  const abc = idx < 10 ? "A" : idx < 22 ? "B" : "C";
  const xyz = idx % 3 === 0 ? "X" : idx % 3 === 1 ? "Y" : "Z";
  return {
    code,
    name,
    fullName: `${code} - ${name}`,
    zone: zoneCode,
    zoneName: zoneObj.name,
    vpj: zoneObj.vpj,
    regime,
    jmj,
    price,
    supplierCode: sup.code,
    supplierName: sup.name,
    abc,
    xyz,
    abcXyz: `${abc}${xyz}`,
    barcode: `3871000${String(100000 + idx * 37).slice(0, 6)}`,
    kolTp: pick([6, 12, 24]),
    tpNaPal: pick([48, 60, 72, 96]),
    tezinaTp: round1(rand(3.2, 14.5)),
  };
});

export const DEMO_DRIVERS = [
  { name: "Emir Kovač", carrier: "APEX TRANSPORT", truck: "E42-K-811" },
  { name: "Nermin Hadžić", carrier: "APEX TRANSPORT", truck: "A91-M-304" },
  { name: "Adnan Salihović", carrier: "APEX TRANSPORT", truck: "T18-J-552" },
  { name: "Mirza Begić", carrier: "APEX TRANSPORT", truck: "K74-E-209" },
  { name: "Haris Delić", carrier: "APEX TRANSPORT", truck: "M33-A-918" },
  { name: "Dario Marić", carrier: "EURO-CARGO BIH", truck: "O55-T-417" },
  { name: "Jasmin Terzić", carrier: "APEX TRANSPORT", truck: "J82-K-601" },
  { name: "Kenan Velić", carrier: "ADRIA FREIGHT", truck: "E19-M-774" },
  { name: "Almir Hodžić", carrier: "APEX TRANSPORT", truck: "A64-T-128" },
  { name: "Denis Šabić", carrier: "BALKAN LOGISTIKA", truck: "T90-E-445" },
  { name: "Tarik Mujić", carrier: "APEX TRANSPORT", truck: "K11-J-832" },
  { name: "Goran Petrović", carrier: "EURO-CARGO BIH", truck: "M27-K-519" },
];

export const DEMO_PICKERS = [
  "Samir H.", "Eldar M.", "Nedim B.", "Faruk S.", "Amel K.", "Bojan N.",
  "Alen D.", "Senad P.", "Igor T.", "Mirsad Č.", "Edin O.", "Vedran L."
];

// 1. Executive Summary KPI
export function getDemoExecutiveSummary() {
  const prodaja = 468420850.4;
  const ulaz = 372862996.9;
  const marginKM = round2(prodaja - ulaz);
  const marginPct = round1((marginKM / prodaja) * 100);
  const pallets = 418920;
  const paketa = 14820650;
  const totalBrutoMasaKg = 196450000;
  const otpisKM = 1894210.5;
  const povratKM = 2418900.0;

  return {
    success: true,
    dataFreshness: "DEMO Synthetic Engine (APEX-FABRIC-DEMO VertiPaq)",
    sourceDataset: "APEX-FABRIC-DEMO",
    maxDate: "2026-10-15T00:00:00",
    finance: {
      totalRevenueKM: prodaja,
      revenueTargetKM: Math.round(prodaja * 1.02),
      revenueGrowthPct: 6.4,
      cogsKM: ulaz,
      grossMarginKM: marginKM,
      grossMarginPct: marginPct,
      marginVariancePct: 1.4,
      calculationBreakdown: {
        ulazKM: ulaz,
        otpisKM,
        otpisPct: round1((otpisKM / prodaja) * 100),
        povratKM,
        povratPct: round1((povratKM / prodaja) * 100),
        TotalOtpisNV: otpisKM,
        TotalPovratNV: povratKM,
      },
      monthlyTrends: [
        { month: "Jan", actualRevenue: 39400000, forecastRevenue: 38200000 },
        { month: "Feb", actualRevenue: 38100000, forecastRevenue: 37500000 },
        { month: "Mar", actualRevenue: 43800000, forecastRevenue: 42100000 },
        { month: "Apr", actualRevenue: 46200000, forecastRevenue: 45000000 },
        { month: "Maj", actualRevenue: 48900000, forecastRevenue: 47200000 },
        { month: "Jun", actualRevenue: 51400000, forecastRevenue: 49800000 },
        { month: "Jul", actualRevenue: 54800000, forecastRevenue: 52600000 },
        { month: "Aug", actualRevenue: 56100000, forecastRevenue: 54000000 },
        { month: "Sep", actualRevenue: 47900000, forecastRevenue: 46500000 },
        { month: "Okt", actualRevenue: 41820850, forecastRevenue: 40900000 },
      ],
    },
    operations: {
      totalPalletsShipped: pallets,
      totalPalletsProcessed: pallets,
      totalPackagesShipped: paketa,
      totalWeightTons: round1(totalBrutoMasaKg / 1000),
      TotalBrutoMasa: totalBrutoMasaKg,
      palletsTarget: Math.round(pallets * 1.035),
      averagePrepTimeMinutes: 34,
      targetPrepTimeMinutes: 40,
      rampUtilizationPct: 94.2,
      rampDwellMinutes: 26,
      deliveryDurationMinutes: 465,
      fleetLoadFactorPct: 96.4,
      otifDeliveryRate: 98.4,
      activeTrucks: 174,
      zoneBreakdown: [
        { zone: "P", code: "P", efficiencyScore: 96.4, pallets: 132400, packages: 4820000, weightTons: 62400 },
        { zone: "S", code: "S", efficiencyScore: 94.8, pallets: 74200, packages: 2680000, weightTons: 31200 },
        { zone: "V", code: "V", efficiencyScore: 92.1, pallets: 68400, packages: 2180400, weightTons: 34110 },
        { zone: "Z", code: "Z", efficiencyScore: 95.2, pallets: 38900, packages: 1340200, weightTons: 17850 },
        { zone: "H", code: "H", efficiencyScore: 93.7, pallets: 54120, packages: 1980050, weightTons: 26420 },
        { zone: "N", code: "N", efficiencyScore: 91.5, pallets: 50900, packages: 1820000, weightTons: 24470 },
      ],
      rampStatus: [
        { rampId: "Rampa 01", status: "Utovar", currentTruckRoute: "LDC TZ → Sarajevo Centar", durationMinutes: 28 },
        { rampId: "Rampa 02", status: "Utovar", currentTruckRoute: "LDC TZ → Mostar Jug", durationMinutes: 34 },
        { rampId: "Rampa 03", status: "Slobodna", currentTruckRoute: "Spremna za dolazak", durationMinutes: 0 },
        { rampId: "Rampa 04", status: "Kašnjenje", currentTruckRoute: "LDC TZ → Bihać / Cazin", durationMinutes: 52 },
        { rampId: "Rampa 05", status: "Utovar", currentTruckRoute: "LDC TZ → Bijeljina / Brčko", durationMinutes: 19 },
        { rampId: "Rampa 06", status: "Utovar", currentTruckRoute: "LDC TZ → Zenica / Travnik", durationMinutes: 24 },
      ],
    },
    workforce: {
      activePickersCount: 62,
      activeWorkers: 84,
      totalPackagesPicked: paketa,
      packagesPerHourPerHead: 142,
      productivityPcsPerHour: 142,
      targetPackagesPerHour: 130,
      shiftEfficiencyPct: 96.1,
      attendanceVariancePct: 1.6,
      shiftBreakdown: [
        { shiftName: "Prva smjena (06:00 - 14:00)", accuracyPct: 99.7, pickers: 26, packagesPicked: 6420800, outputPerHour: 148 },
        { shiftName: "Druga smjena (14:00 - 22:00)", accuracyPct: 99.5, pickers: 22, packagesPicked: 5184250, outputPerHour: 141 },
        { shiftName: "Treća smjena (22:00 - 06:00)", accuracyPct: 99.3, pickers: 14, packagesPicked: 3215600, outputPerHour: 134 },
      ],
      discrepancyMetrics: {
        discrepancyTotalKM: 18420,
        resolvedDiscrepanciesPct: 97.4,
        visakKg: 412,
        manjakKg: 295,
      },
    },
  };
}

// 2. Anomalies Detector
export function getDemoAnomalies() {
  const now = new Date().toISOString();
  const anomalies = [
    {
      id: "anom_otpis_124",
      type: "otpis",
      title: "Povišen otpis na Apex Super Bihać I (124)",
      entity: "Apex Super Bihać I",
      region: "DC Krajina",
      severity: "danger",
      zScore: 3.12,
      valueFormatted: "14.820 KM (2.4%)",
      reason: "Odstupanje otpisa svježeg programa iznad +2.8σ u odnosu na prosjek regije",
      targetUrl: "/vip-kontrola-402?q=124",
      timestamp: now,
    },
    {
      id: "anom_ko_mediteran",
      type: "ko",
      title: "Komercijalno odstupanje dobavljača: Mediteran Fresh ViP",
      entity: "Mediteran Fresh ViP",
      region: "Centrala",
      severity: "danger",
      zScore: 2.74,
      valueFormatted: "21.450 KM",
      reason: "Detektovan ponavljajući težinski manjak na ulaznim kalkulacijama (Konto 402)",
      targetUrl: "/vip-kontrola-402?q=Mediteran",
      timestamp: now,
    },
    {
      id: "anom_pl_tranzit",
      type: "tranzit",
      title: "Usporen tranzit prenosnica (PL > 48h)",
      entity: "VP > MP Tranzit",
      region: "LDC Mreža",
      severity: "warning",
      zScore: 2.25,
      valueFormatted: "24 prenosnice (86.400 KM)",
      reason: "Povišen broj otpremnica u međuskladišnom tranzitu prema DC Mostar",
      targetUrl: "/vp-mp",
      timestamp: now,
    },
    {
      id: "anom_oos_svjeze",
      type: "otpis",
      title: "Out-of-Stock rizik na 18 brzih SKU u zoni Svježe",
      entity: "LDC Tuzla — Zona Plus",
      region: "LDC Tuzla",
      severity: "warning",
      zScore: 1.98,
      valueFormatted: "19.200 KM/dan",
      reason: "2+ uzastopna dana nulte prodaje u 7 hipermarketa uz raspoloživu zalihu u LDC",
      targetUrl: "/prodaja-pulse",
      timestamp: now,
    },
  ];
  return {
    success: true,
    totalCount: anomalies.length,
    dangerCount: anomalies.filter((a) => a.severity === "danger").length,
    warningCount: anomalies.filter((a) => a.severity === "warning").length,
    anomalies,
    freshness: now,
    source: "APEX-Demo-AnomalyDetector",
  };
}

// 3. Cost-to-Serve
export const DEMO_COST_TO_SERVE = DEMO_STORES.filter((s) => s.type === "MP").map((s) => {
  const brojTura = randInt(16, 48);
  const ukupnoPaleta = round1(brojTura * rand(11, 24));
  const predjeniKm = round1(brojTura * s.distKm * 1.35);
  const trosakGorivaKM = round2(predjeniKm * 0.72);
  const trosakVozacaKM = round2(brojTura * rand(42, 78));
  const ukupniTrosakDostaveKM = round2(trosakGorivaKM + trosakVozacaKM);
  const prihodMPJKM = round2(s.totalSales * 0.92);
  const prodanaKolicina = Math.round(prihodMPJKM / 3.8);
  return {
    datum: "2026-09-01",
    sifraPJ: s.id,
    nazivPJ: s.name,
    grad: s.city,
    regija: s.region,
    brojTura,
    ukupnoPaleta,
    predjeniKm,
    trosakGorivaKM,
    trosakVozacaKM,
    ukupniTrosakDostaveKM,
    prihodMPJKM,
    prodanaKolicina,
    costToServePct: round2((ukupniTrosakDostaveKM / prihodMPJKM) * 100),
    trosakPoPaletiKM: round2(ukupniTrosakDostaveKM / ukupnoPaleta),
    trosakPoKmKM: round2(ukupniTrosakDostaveKM / Math.max(1, predjeniKm)),
    trosakPoProdatojJediniciKM: Number((ukupniTrosakDostaveKM / Math.max(1, prodanaKolicina)).toFixed(3)),
    kvadraturaM2: s.surfaceM2,
    brojKasa: s.checkouts,
    latitude: s.lat,
    longitude: s.lng,
  };
});

// 4. Dead Stock
export const DEMO_DEAD_STOCK = DEMO_ARTICLES.map((art, i) => {
  const bucket = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2; // 0=dead, 1=slow, 2=active
  const danaBezIzlaza = bucket === 0 ? randInt(95, 245) : bucket === 1 ? randInt(62, 88) : randInt(4, 42);
  const agingKategorija =
    bucket === 0
      ? "Mrtve zalihe (90+ dana)"
      : bucket === 1
      ? "Usporene zalihe (60-90 dana)"
      : "Aktivne zalihe";
  const trenutnoStanje = randInt(140, 2800);
  const nabavnaVrijednostKM = round2(trenutnoStanje * art.price * 0.76);
  const paletnaMjestaProcijenjeno = round1(Math.max(1, trenutnoStanje / (art.kolTp * art.tpNaPal * 0.25)));
  const lastDate = new Date(Date.now() - danaBezIzlaza * 86400000).toISOString().slice(0, 10);
  return {
    artikal: art.code,
    naziv: art.name,
    klasifikacija: art.zoneName,
    trenutnoStanje,
    nabavnaVrijednostKM,
    zadnjiDatumIzlaza: lastDate,
    danaBezIzlaza,
    agingKategorija,
    paletnaMjestaProcijenjeno,
    vpj: art.vpj,
    regionLDC: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
    sifraDobavljaca: art.supplierCode,
    principal: art.supplierName,
    izlazZadnjih30Dana: bucket === 2 ? randInt(180, 950) : bucket === 1 ? randInt(5, 35) : 0,
    izlazZadnjih60Dana: bucket === 2 ? randInt(420, 1800) : bucket === 1 ? randInt(25, 90) : 0,
    izlazZadnjih90Dana: bucket === 2 ? randInt(700, 2600) : randInt(10, 140),
    daniPokrivenostiZalihama: bucket === 0 ? 999 : bucket === 1 ? randInt(140, 290) : randInt(12, 48),
  };
});

// 5. Tracking Vehicles (Live GPS Fleet across BiH)
export function getDemoTrackingVehicles() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const vehicles = DEMO_DRIVERS.map((drv, idx) => {
    const dest = mpStores[(idx * 3) % mpStores.length];
    const hubLat = idx % 2 === 0 ? 44.5116 : 43.8807;
    const hubLng = idx % 2 === 0 ? 18.5813 : 18.3085;
    const progress = 0.2 + ((idx * 0.13 + (Date.now() % 60000) / 600000) % 0.75);
    const lat = round2((hubLat + (dest.lat - hubLat) * progress) * 1000) / 1000;
    const lng = round2((hubLng + (dest.lng - hubLng) * progress) * 1000) / 1000;
    const isMoving = idx % 4 !== 3;
    const speed = isMoving ? randInt(48, 82) : 0;
    return {
      id: `veh-${idx + 1}`,
      plate: drv.truck,
      registration: drv.truck,
      name: `${drv.truck} (${drv.carrier})`,
      driver: drv.name,
      carrier: drv.carrier,
      type: idx % 3 === 0 ? "Šleper 33 PAL" : idx % 3 === 1 ? "Hladnjača 22 PAL" : "Solo 18 PAL",
      status: isMoving ? "driving" : "stopped",
      ignition: isMoving,
      speed,
      heading: randInt(0, 359),
      lat,
      lng,
      temperature: idx % 3 === 1 ? round1(rand(-18.4, 3.8)) : null,
      fuelLevel: randInt(46, 94),
      hub: idx % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
      activeTour: {
        turaID: `TR-2026-${4100 + idx}`,
        destination: dest.name,
        city: dest.city,
        pallets: randInt(16, 33),
        eta: `${String(randInt(10, 17)).padStart(2, "0")}:${pick(["00", "15", "30", "45"])}`,
      },
      lastUpdate: new Date().toISOString(),
    };
  });

  return {
    success: true,
    vehicles,
    kpis: {
      total: vehicles.length,
      driving: vehicles.filter((v) => v.status === "driving").length,
      stopped: vehicles.filter((v) => v.status !== "driving").length,
      withActiveTour: vehicles.length,
      avgSpeed: Math.round(vehicles.reduce((s, v) => s + v.speed, 0) / vehicles.length),
    },
    source: "apex-telemetry-demo",
    isLive: true,
    autoLoginEnabled: true,
    lastSync: new Date().toISOString(),
  };
}

// 6. VP > MP Matrix
export function getDemoVpMpData() {
  const vpjRows = [
    { id: "1001", rawKey: 1001, label: "1001 - LDC Tuzla Prehrana Ex", Paleta: 124500, Stavki: 842100, Paketa: 4610200, Komada: 34210000, BrMasa: 58420000, NV: 142850000 },
    { id: "1004", rawKey: 1004, label: "1004 - LDC Tuzla Voće i Povrće", Paleta: 68400, Stavki: 412500, Paketa: 2180400, Komada: 14890000, BrMasa: 34110000, NV: 68920000 },
    { id: "1005", rawKey: 1005, label: "1005 - LDC Tuzla Svježe & Fermenti", Paleta: 54200, Stavki: 398200, Paketa: 1940100, Komada: 16240000, BrMasa: 24980000, NV: 74150000 },
    { id: "1011", rawKey: 1011, label: "1011 - LDC Tuzla Zamrznuto", Paleta: 32800, Stavki: 215400, Paketa: 1120500, Komada: 8910000, BrMasa: 14820000, NV: 41280000 },
    { id: "1032", rawKey: 1032, label: "1032 - LDC Tuzla Hemija", Paleta: 46100, Stavki: 294800, Paketa: 1650800, Komada: 11420000, BrMasa: 22650000, NV: 54620000 },
    { id: "1024", rawKey: 1024, label: "1024 - LDC Sarajevo Centrala", Paleta: 92920, Stavki: 618400, Paketa: 3318650, Komada: 24180000, BrMasa: 41470000, NV: 86600850 },
  ];

  const regionsMap = new Map();
  DEMO_STORES.filter((s) => s.type === "MP").forEach((s) => {
    if (!regionsMap.has(s.region)) {
      regionsMap.set(s.region, {
        id: `reg_${s.region}`,
        rawKey: s.region,
        label: s.region,
        isParent: true,
        Paleta: 0, Stavki: 0, Paketa: 0, Komada: 0, BrMasa: 0, NV: 0,
        children: [],
      });
    }
    const reg = regionsMap.get(s.region);
    const nv = s.totalCD;
    const pal = Math.round(nv / 1120);
    const pak = pal * 36;
    const stv = pal * 7;
    const kom = pak * 8;
    const brm = pal * 468;
    reg.Paleta += pal; reg.Stavki += stv; reg.Paketa += pak; reg.Komada += kom; reg.BrMasa += brm; reg.NV += nv;
    reg.children.push({
      id: String(s.id),
      rawKey: s.id,
      label: s.fullName,
      isChild: true,
      Paleta: pal, Stavki: stv, Paketa: pak, Komada: kom, BrMasa: brm, NV: nv,
    });
  });

  const months = ["Januar", "Februar", "Mart", "April", "Maj", "Juni", "Juli", "August", "Septembar", "Oktobar"];
  const yearTree = [2025, 2026].map((yr) => {
    const mult = yr === 2026 ? 1.07 : 1.0;
    const children = months.map((mName, idx) => {
      const season = 0.88 + Math.sin((idx / 10) * Math.PI) * 0.24;
      const nv = Math.round(38500000 * mult * season);
      const pal = Math.round(nv / 1120);
      return {
        id: `${yr}_${idx + 1}`,
        rawKey: idx + 1,
        yearNum: yr,
        monthNum: idx + 1,
        label: mName,
        isChild: true,
        Paleta: pal,
        Stavki: pal * 7,
        Paketa: pal * 35,
        Komada: pal * 270,
        BrMasa: pal * 470,
        NV: nv,
      };
    });
    return {
      id: `yr_${yr}`,
      rawKey: yr,
      label: String(yr),
      isParent: true,
      Paleta: children.reduce((a, c) => a + c.Paleta, 0),
      Stavki: children.reduce((a, c) => a + c.Stavki, 0),
      Paketa: children.reduce((a, c) => a + c.Paketa, 0),
      Komada: children.reduce((a, c) => a + c.Komada, 0),
      BrMasa: children.reduce((a, c) => a + c.BrMasa, 0),
      NV: children.reduce((a, c) => a + c.NV, 0),
      children,
    };
  });

  const artMap = new Map();
  DEMO_ARTICLES.forEach((a) => {
    if (!artMap.has(a.zoneName)) {
      artMap.set(a.zoneName, {
        id: `g7_${a.zoneName}`,
        rawKey: a.zoneName,
        label: a.zoneName,
        isParent: true,
        Paleta: 0, Stavki: 0, Paketa: 0, Komada: 0, BrMasa: 0, NV: 0,
        children: [],
      });
    }
    const p = artMap.get(a.zoneName);
    const nv = Math.round(rand(1200000, 9800000));
    const pal = Math.round(nv / 1100);
    const child = {
      id: a.fullName,
      rawKey: a.fullName,
      label: a.fullName,
      isChild: true,
      Paleta: pal,
      Stavki: pal * 6,
      Paketa: pal * 34,
      Komada: pal * 260,
      BrMasa: pal * 450,
      NV: nv,
    };
    p.Paleta += child.Paleta; p.Stavki += child.Stavki; p.Paketa += child.Paketa;
    p.Komada += child.Komada; p.BrMasa += child.BrMasa; p.NV += child.NV;
    p.children.push(child);
  });

  const total = {
    id: "total",
    label: "Ukupno",
    Paleta: vpjRows.reduce((s, r) => s + r.Paleta, 0),
    Stavki: vpjRows.reduce((s, r) => s + r.Stavki, 0),
    Paketa: vpjRows.reduce((s, r) => s + r.Paketa, 0),
    Komada: vpjRows.reduce((s, r) => s + r.Komada, 0),
    BrMasa: vpjRows.reduce((s, r) => s + r.BrMasa, 0),
    NV: vpjRows.reduce((s, r) => s + r.NV, 0),
  };

  return {
    success: true,
    data: {
      vpj: vpjRows,
      mpj: Array.from(regionsMap.values()),
      year: yearTree,
      art: Array.from(artMap.values()),
      total,
      maxDate: "2026-10-15T00:00:00",
    },
    source: "APEX-Demo-SemanticModel",
  };
}

// 7. CD'is Matrix
export function getDemoCdisData() {
  const suppliers = DEMO_SUPPLIERS.map((s) => {
    const totalNv = Math.round(468000000 * s.share);
    const cdPct = rand(0.55, 0.82);
    const nvCd = Math.round(totalNv * cdPct);
    const nvAmb = totalNv - nvCd;
    const mpiCd = Math.round(nvCd * 1.24);
    const mpiAmb = Math.round(nvAmb * 1.22);
    const cdArt = randInt(45, 220);
    const ambArt = randInt(15, 95);
    return {
      id: `sup_${s.code}`,
      code: s.code,
      label: `${s.code} - ${s.name}`,
      DobavljacSifra: s.code,
      DobavljacNaziv: s.name,
      CD_Art: cdArt,
      NV_CD: nvCd,
      MpI_CD: mpiCd,
      CD_Pct: cdPct,
      Amb_Art: ambArt,
      NV_Amb: nvAmb,
      MpI_Amb: mpiAmb,
      AMB_Pct: 1 - cdPct,
      Total_Art: cdArt + ambArt,
      Total_NV: totalNv,
      Total_MpI: mpiCd + mpiAmb,
      Total_Pct: s.share,
    };
  });

  const articles = DEMO_ARTICLES.map((a) => {
    const totalNv = Math.round(rand(850000, 7400000));
    const cdPct = rand(0.5, 0.92);
    const nvCd = Math.round(totalNv * cdPct);
    const nvAmb = totalNv - nvCd;
    return {
      id: `art_${a.code}`,
      code: a.code,
      label: a.fullName,
      ArtikalSifra: a.code,
      ArtikalNaziv: a.name,
      WMSZona: a.zone,
      DobavljacNaziv: a.supplierName,
      CD_Art: 1,
      NV_CD: nvCd,
      MpI_CD: Math.round(nvCd * 1.25),
      CD_Pct: cdPct,
      Amb_Art: nvAmb > 0 ? 1 : 0,
      NV_Amb: nvAmb,
      MpI_Amb: Math.round(nvAmb * 1.21),
      AMB_Pct: 1 - cdPct,
      Total_Art: 1,
      Total_NV: totalNv,
      Total_MpI: Math.round(totalNv * 1.24),
      Total_Pct: totalNv / 468000000,
    };
  });

  const zones = DEMO_WMS_ZONES.map((z, idx) => {
    const share = [0.28, 0.19, 0.15, 0.11, 0.10, 0.09, 0.08][idx] || 0.1;
    const totalNv = Math.round(468000000 * share);
    const cdPct = rand(0.6, 0.85);
    const nvCd = Math.round(totalNv * cdPct);
    const nvAmb = totalNv - nvCd;
    return {
      id: `zona_${z.code}`,
      code: z.code,
      WMSZona: z.code,
      label: z.name,
      isZone: true,
      CD_Art: randInt(120, 640),
      NV_CD: nvCd,
      MpI_CD: Math.round(nvCd * 1.24),
      CD_Pct: cdPct,
      Amb_Art: randInt(30, 180),
      NV_Amb: nvAmb,
      MpI_Amb: Math.round(nvAmb * 1.21),
      AMB_Pct: 1 - cdPct,
      Total_Art: randInt(180, 750),
      Total_NV: totalNv,
      Total_MpI: Math.round(totalNv * 1.23),
      Total_Pct: share,
    };
  });

  const srvCdNv = suppliers.reduce((a, b) => a + b.NV_CD, 0);
  const srvAmbNv = suppliers.reduce((a, b) => a + b.NV_Amb, 0);
  const srvTotalNv = srvCdNv + srvAmbNv;
  const total = {
    CD_Art: suppliers.reduce((a, b) => a + b.CD_Art, 0),
    NV_CD: srvCdNv,
    MpI_CD: Math.round(srvCdNv * 1.24),
    CD_Pct: srvCdNv / srvTotalNv,
    Amb_Art: suppliers.reduce((a, b) => a + b.Amb_Art, 0),
    NV_Amb: srvAmbNv,
    MpI_Amb: Math.round(srvAmbNv * 1.22),
    AMB_Pct: srvAmbNv / srvTotalNv,
    Total_Art: suppliers.reduce((a, b) => a + b.Total_Art, 0),
    Total_NV: srvTotalNv,
    Total_MpI: Math.round(srvTotalNv * 1.23),
    Total_Pct: 1.0,
  };

  return {
    success: true,
    suppliers,
    articles,
    zones,
    total,
    supplierCount: suppliers.length,
    articleCount: articles.length,
    zoneCount: zones.length,
    maxDate: "2026-10-15T00:00:00",
    source: "APEX-Demo-SemanticModel",
  };
}

// 8. CD-Artikli (365d)
export function getDemoCdArtikliData() {
  const rows = DEMO_ARTICLES.map((a) => {
    const prKol = randInt(12500, 185000);
    const prNbI = round2(prKol * a.price * 0.78);
    const prMpI = round2(prKol * a.price);
    const prPak = Math.round(prKol / a.kolTp);
    const prPal = Math.round(prPak / a.tpNaPal);
    const marza = round1(((prMpI - prNbI) / prMpI) * 100);
    return {
      ArtikalSifra: a.code,
      ArtikalNaziv: a.name,
      SifraNazivArtikla: a.fullName,
      DobavljacSifra: a.supplierCode,
      DobavljacNaziv: a.supplierName,
      PodkategorijaSifra: `PK-${a.vpj}`,
      PodkategorijaNaziv: a.zoneName,
      WMSZona: a.zone,
      RezimTransporta: a.regime,
      AbcClass: a.abc,
      XyzClass: a.xyz,
      abcXyz: a.abcXyz,
      BarCode: a.barcode,
      ArJmj: a.jmj,
      TipArtikla: "Standard",
      Proizvodjac: a.supplierName,
      Porijeklo: "BiH / EU",
      KolTP: a.kolTp,
      TezinaTP: a.tezinaTp,
      TpNaPal: a.tpNaPal,
      TezinaPal: Math.round(a.tezinaTp * a.tpNaPal),
      StatusLogistike: "Aktivan CD",
      cargoProfile: a.regime === "Minus" ? "Hladni lanac -18°C" : a.regime === "Plus" ? "Hlađeno +4°C" : "Standard Ambijent",
      palletCapacity: a.tpNaPal * a.kolTp,
      PrKol: prKol,
      PrNbI: prNbI,
      PrMpI: prMpI,
      PrPak: prPak,
      PrPal: prPal,
      MarzaPct: marza,
      StanjeVP: randInt(400, 8500),
      ObrtDana: randInt(6, 38),
    };
  });

  return {
    success: true,
    total: rows.length,
    rows,
    summary: {
      totalArticles: rows.length,
      totalPrKol: rows.reduce((s, r) => s + r.PrKol, 0),
      totalPrNbI: round2(rows.reduce((s, r) => s + r.PrNbI, 0)),
      totalPrPak: rows.reduce((s, r) => s + r.PrPak, 0),
      totalPrPal: rows.reduce((s, r) => s + r.PrPal, 0),
      avgMarza: round1(rows.reduce((s, r) => s + r.MarzaPct, 0) / rows.length),
    },
    maxDate: "2026-10-15T00:00:00",
    source: "APEX-Demo-SemanticModel",
  };
}

// 9. WMS Matrix
export function getDemoWmsData() {
  const q1 = DEMO_WMS_ZONES.flatMap((z) =>
    ["LDC Tuzla", "LDC Sarajevo"].map((wh) => {
      const palete = randInt(1200, 6800);
      const paketi = palete * randInt(32, 48);
      return {
        skladiste: wh,
        zona: z.name,
        zonaCode: z.code,
        rezim: z.regime,
        palete,
        paketi,
        stavke: palete * 8,
        masaKg: palete * 465,
        popunjenostPct: round1(rand(74, 96)),
        prosjecnoVrijemeMin: round1(rand(18, 39)),
      };
    })
  );

  const q2 = DEMO_STORES.filter((s) => s.type === "MP").slice(0, 18).map((s, i) => ({
    skladiste: s.region === "LDC Sarajevo" ? "LDC Sarajevo" : "LDC Tuzla",
    ruta: `R-${String(i + 1).padStart(2, "0")}`,
    opisRute: `${s.region} → ${s.city}`,
    mpj: s.fullName,
    palete: randInt(22, 95),
    paketi: randInt(820, 3400),
    stavke: randInt(180, 620),
    otifPct: round1(rand(95.2, 99.8)),
  }));

  const days = ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota"];
  const q3 = days.flatMap((d) =>
    ["Prva smjena (06-14)", "Druga smjena (14-22)", "Treća smjena (22-06)"].map((smjena) => ({
      skladiste: "LDC Tuzla",
      nazivDana: d,
      smjena,
      palete: randInt(420, 1280),
      paketi: randInt(16500, 48200),
      stavke: randInt(3200, 9100),
      komisionara: randInt(14, 28),
    }))
  );

  const q4 = DEMO_PICKERS.map((name, i) => ({
    skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
    komisionar: name,
    nivoTereta: i % 3 === 0 ? "Teški teret (Pića)" : i % 3 === 1 ? "Srednji (Prehrana)" : "Brzi Pick (Svježe)",
    palete: randInt(180, 520),
    paketi: randInt(6400, 18900),
    stavke: randInt(1400, 4200),
    masaTone: round1(rand(42, 138)),
  }));

  const perf = DEMO_PICKERS.map((name, i) => {
    const paketiSat = randInt(118, 174);
    return {
      komisionar: name,
      skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
      smjena: i % 3 === 0 ? "Prva smjena (06-14)" : i % 3 === 1 ? "Druga smjena (14-22)" : "Treća smjena (22-06)",
      satiRada: randInt(148, 176),
      paketiUkupno: paketiSat * 160,
      paketiPoSatu: paketiSat,
      normaPct: round1((paketiSat / 130) * 100),
      greskeKomisioniranja: randInt(0, 4),
      tacnostPct: round2(rand(99.2, 99.98)),
    };
  });

  const ulaz = DEMO_SUPPLIERS.map((s, i) => ({
    skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
    rampa: `Rampa ${String(i + 1).padStart(2, "0")}`,
    faktura: `UL-2026-${8400 + i}`,
    skladistar: DEMO_PICKERS[i % DEMO_PICKERS.length],
    dobavljac: s.name,
    artikal: DEMO_ARTICLES[i].code,
    nazivArtikla: DEMO_ARTICLES[i].name,
    palete: randInt(12, 33),
    paketi: randInt(480, 1920),
    vrijemePrijemaMin: randInt(24, 58),
  }));

  return {
    success: true,
    generatedAt: new Date().toISOString(),
    summary: {
      ukupnoPaleta: q1.reduce((a, b) => a + b.palete, 0),
      ukupnoPaketa: q1.reduce((a, b) => a + b.paketi, 0),
      ukupnoStavki: q1.reduce((a, b) => a + b.stavke, 0),
      aktivnihKomisionara: DEMO_PICKERS.length * 5,
      prosjecnaNormaPct: 108.4,
      prosjecnaTacnostPct: 99.64,
      prosjecnoVrijemeKomisioniranjaMin: 27.4,
    },
    quadrant1_zone: q1,
    quadrant2_rute: q2,
    quadrant3_vrijeme: q3,
    quadrant4_komisionari: q4,
    performance_komisionari: perf,
    ulaz_prijem: ulaz,
  };
}

// 10. TSL Analitika
export function getDemoTslData() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const deliveries = [];
  for (let i = 0; i < 36; i++) {
    const drv = DEMO_DRIVERS[i % DEMO_DRIVERS.length];
    const dest = mpStores[i % mpStores.length];
    const pallets = randInt(18, 33);
    const cap = 33;
    const datum = `2026-10-${String(1 + (i % 15)).padStart(2, "0")}`;
    deliveries.push({
      brojTl: 88200 + i,
      datum,
      skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
      prevoznik: drv.carrier,
      vozac: drv.name,
      regVozila: drv.truck,
      voziloPrikolica: `P-${100 + i}`,
      palete: pallets,
      kapacitetPal: cap,
      iskoristivostPct: round1((pallets / cap) * 100),
      predeniKm: Math.round(dest.distKm * 2.1),
      trajanjeUtovaraMin: randInt(24, 52),
      cekanjeRampaMin: randInt(12, 38),
      trajanjeDostaveMin: randInt(180, 540),
      status: i % 9 === 0 ? "Kasni" : "Isporučeno",
      stavkePL: [
        {
          brojPl: 451000 + i * 3,
          temeljnicaPl: `PL-26-${4510 + i}`,
          mpj: dest.id,
          nazivMpj: dest.name,
          paleta: Math.round(pallets * 0.6),
          vrijednostKM: round2(rand(18500, 44200)),
        },
        {
          brojPl: 451001 + i * 3,
          temeljnicaPl: `PL-26-${4511 + i}`,
          mpj: mpStores[(i + 1) % mpStores.length].id,
          nazivMpj: mpStores[(i + 1) % mpStores.length].name,
          paleta: pallets - Math.round(pallets * 0.6),
          vrijednostKM: round2(rand(11200, 29400)),
        },
      ],
    });
  }

  const drivers = DEMO_DRIVERS.map((d) => ({
    imeVozaca: d.name,
    prevoznik: d.carrier,
    brojTura: randInt(18, 42),
    isporucenoPaleta: randInt(480, 1240),
    predeniKm: randInt(3200, 8900),
    avgUtovarMin: randInt(26, 44),
    avgDostavaMin: randInt(340, 510),
    otifPct: round1(rand(95.4, 99.6)),
  }));

  const vehicles = DEMO_DRIVERS.map((d, i) => ({
    vozilo: d.truck,
    tipVozila: i % 3 === 0 ? "Šleper 33 PAL" : i % 3 === 1 ? "Hladnjača 22 PAL" : "Kamion 18 PAL",
    prevoznik: d.carrier,
    brojTura: randInt(20, 46),
    palete: randInt(520, 1340),
    predeniKm: randInt(3800, 9400),
    loadCapacityPercent: round1(rand(88, 99)),
  }));

  const timeline = Array.from({ length: 14 }, (_, idx) => {
    const day = String(idx + 2).padStart(2, "0");
    return {
      datum: `2026-10-${day}`,
      label: `${day}.10.`,
      tura: randInt(42, 68),
      palete: randInt(1180, 1950),
      loadCapacityPercent: round1(rand(91, 98.5)),
      avgUtovarMin: randInt(28, 42),
    };
  });

  return {
    success: true,
    isSnapshot: true,
    summary: {
      ukupnoTovarnih: 1842,
      ukupnoIsporuka: 4920,
      isporucenoPaleta: 54280,
      predeniKm: 318450,
      loadCapacityPercent: 96.4,
      avgUtovarMin: 34,
      avgCekanjeMin: 26,
      avgDostavaMin: 465,
      aktivnaVozila: vehicles.length,
      aktivniVozaci: drivers.length,
      otifPct: 98.4,
    },
    drivers,
    vehicles,
    deliveries,
    timeline,
  };
}

// 11. Otprema & Rute
export function getDemoOtpremaData() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const routes = DEMO_DRIVERS.flatMap((drv, idx) =>
    [0, 1].map((shift) => {
      const dest1 = mpStores[(idx * 2 + shift) % mpStores.length];
      const dest2 = mpStores[(idx * 2 + shift + 5) % mpStores.length];
      const pal = randInt(20, 33);
      const km = Math.round((dest1.distKm + dest2.distKm) * 1.15);
      const statusList = ["U tranzitu", "Isporučeno", "Utovar u toku", "Planirano"];
      return {
        turaID: `TR-26-${3100 + idx * 10 + shift}`,
        datum: "2026-10-15",
        polaznoSkladisteNaziv: idx % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
        voziloRegistracija: drv.truck,
        vozacImePrezime: drv.name,
        rampaBroj: `R-${String((idx % 12) + 1).padStart(2, "0")}`,
        ukupnoPaleta: pal,
        iskoristivostPaletaPct: round1((pal / 33) * 100),
        statusTure: statusList[(idx + shift) % statusList.length],
        kasnjenjeMinuta: idx % 5 === 0 ? randInt(12, 35) : 0,
        "Pređeni km": km,
        "Utrošeno Goriva": round1(km * 0.31),
        "Troškovi Vozača": round2(rand(45, 95)),
        "Trajanje utovara": randInt(25, 48),
        "Trajanje dostave": randInt(190, 420),
        EuroP: Math.round(pal * 0.75),
        ObicnaP: Math.round(pal * 0.15),
        "ŠirokaP": Math.round(pal * 0.05),
        BoxP: Math.max(0, pal - Math.round(pal * 0.95)),
        "Viljuškarista": DEMO_PICKERS[idx % DEMO_PICKERS.length],
        "Dispečer": idx % 2 === 0 ? "A. Kovačević" : "M. Selimović",
        xDock: idx % 3 === 0 ? "Da" : "Ne",
        "Preh 1001": Math.round(pal * 0.5),
        "Voće 1004": Math.round(pal * 0.25),
        "Meso 1002": pal - Math.round(pal * 0.75),
        stops: [
          { pj: dest1.id, naziv: dest1.name, grad: dest1.city, lat: dest1.lat, lng: dest1.lng, palete: Math.round(pal * 0.55) },
          { pj: dest2.id, naziv: dest2.name, grad: dest2.city, lat: dest2.lat, lng: dest2.lng, palete: pal - Math.round(pal * 0.55) },
        ],
      };
    })
  );

  return {
    success: true,
    routes,
    totalCount: routes.length,
    summary: {
      ukupnoTura: routes.length,
      ukupnoPaleta: routes.reduce((s, r) => s + r.ukupnoPaleta, 0),
      prosjecnaIskoristivostPct: round1(routes.reduce((s, r) => s + r.iskoristivostPaletaPct, 0) / routes.length),
      otifPct: 98.1,
      ukupnoKm: routes.reduce((s, r) => s + r["Pređeni km"], 0),
    },
  };
}

// 12. Zalihe
export function getDemoZaliheData() {
  const items = DEMO_ARTICLES.map((a, idx) => {
    const dnevna = round1(rand(22, 240));
    const dos = idx % 6 === 0 ? randInt(1, 4) : idx % 5 === 0 ? randInt(48, 120) : randInt(10, 32);
    const stanje = Math.round(dnevna * dos);
    const status = dos <= 5 ? "KRITIČNO" : dos >= 45 ? "VIŠAK" : "OPTIMALNO";
    return {
      artikal: a.code,
      nazivArtikla: a.name,
      skladiste: idx % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
      VPJ: a.vpj,
      zona: a.zoneName,
      abc: a.abc,
      stanje,
      stanjeKolicina: stanje,
      raspolozivoKolicina: Math.round(stanje * 0.92),
      dnevnaPotrosnja: dnevna,
      dnevnaPotrosnja30d: dnevna,
      daniPokrivenosti: dos,
      status,
      Cijena: a.price,
      vrijednost: round2(stanje * a.price * 0.78),
      Konto: "1320",
      zadnjiIzlaz: "2026-10-14",
      minimalnaZaliha: Math.round(dnevna * 7),
      rezervacija: Math.round(stanje * 0.08),
      uTranzitu: randInt(0, 600),
      rotacijaZaliha: round1(365 / Math.max(1, dos)),
      lokacijaRegal: `A-${String((idx % 14) + 1).padStart(2, "0")}-${String((idx % 4) + 1)}`,
      leadTimeDana: randInt(2, 7),
      sigurnosnaZaliha: Math.round(dnevna * 5),
      tackaNarucivanja: Math.round(dnevna * 10),
      dobavljacNaziv: a.supplierName,
      barkod: a.barcode,
    };
  });

  return {
    success: true,
    items,
    rows: items,
    totalCount: items.length,
    summary: {
      ukupnoArtikala: items.length,
      ukupnaVrijednostKM: round2(items.reduce((s, r) => s + r.vrijednost, 0)),
      kriticniOosCount: items.filter((r) => r.status === "KRITIČNO").length,
      visakZaliheCount: items.filter((r) => r.status === "VIŠAK").length,
      optimalniCount: items.filter((r) => r.status === "OPTIMALNO").length,
      prosjecanDos: round1(items.reduce((s, r) => s + r.daniPokrivenosti, 0) / items.length),
    },
    limit: 500,
    offset: 0,
    page: 1,
  };
}

// 13. Pametno Naručivanje & FTL
export function getDemoNarucivanjeData(dobavljac = "") {
  const filteredArticles = dobavljac && dobavljac !== "all"
    ? DEMO_ARTICLES.filter((a) => a.supplierCode === dobavljac || a.supplierName.toLowerCase().includes(dobavljac.toLowerCase()))
    : DEMO_ARTICLES;
  const source = filteredArticles.length > 0 ? filteredArticles : DEMO_ARTICLES;
  const items = source.map((a) => {
    const dnevna = round1(rand(35, 190));
    const stanje = Math.round(dnevna * rand(3, 12));
    const prijedlogKom = Math.max(a.kolTp * 6, Math.round(dnevna * 14 - stanje));
    const prijedlogPak = Math.ceil(prijedlogKom / a.kolTp);
    const euroPalete = round2(prijedlogPak / a.tpNaPal);
    const tezinaKg = round1(prijedlogPak * a.tezinaTp);
    const vrijednostKM = round2(prijedlogKom * a.price * 0.78);
    return {
      artikal: a.code,
      naziv: a.name,
      dobavljacSifra: a.supplierCode,
      dobavljacNaziv: a.supplierName,
      wmsZona: a.zone,
      abc: a.abc,
      trenutnoStanje: stanje,
      dnevnaProdaja: dnevna,
      daniZalihe: round1(stanje / dnevna),
      prijedlogNarudzbeKom: prijedlogKom,
      prijedlogNarudzbePak: prijedlogPak,
      kolTp: a.kolTp,
      tpNaPal: a.tpNaPal,
      euroPalete,
      tezinaKg,
      nabavnaCijena: round2(a.price * 0.78),
      vrijednostKM,
    };
  });

  const ukupnoEuroPaleta = round1(items.reduce((s, r) => s + r.euroPalete, 0));
  const ukupnaTezinaTona = round2(items.reduce((s, r) => s + r.tezinaKg, 0) / 1000);
  const ukupnaVrijednostKM = round2(items.reduce((s, r) => s + r.vrijednostKM, 0));
  return {
    success: true,
    dobavljac: dobavljac || "Svi dobavljači",
    items,
    rows: items,
    totalCount: items.length,
    summary: {
      ukupnaVrijednostKM,
      brojArtikalaNarudzbe: items.length,
      ukupnoEuroPaleta,
      ukupnaTezinaTona,
      ftlPopunjenostPct: round1(Math.min(100, (ukupnoEuroPaleta % 33 || 30.4) / 33 * 100)),
      brojSlepera: Math.max(1, Math.ceil(ukupnoEuroPaleta / 33)),
    },
  };
}

// 14. Prodaja Pulse & OOS
export function getDemoProdajaPulseData() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const oosAlarms = DEMO_ARTICLES.slice(0, 18).map((a, idx) => {
    const st = mpStores[idx % mpStores.length];
    const prodajaPrije2 = round2(rand(320, 1950));
    return {
      id: `oos_${idx}`,
      HijerarhijaLabel: `${st.shortName} • ${a.name}`,
      PJ: st.id,
      NazivPJ: st.name,
      RegionLDC: st.region,
      VPJ: a.vpj,
      Artikal: a.code,
      NazivArtikla: a.name,
      WMSZona: a.zone,
      Prodaja_Prije2Dana: prodajaPrije2,
      Prodaja_Jucer: 0,
      StanjeLDC: randInt(240, 2200),
      ProcijenjeniDnevniGubitakKM: prodajaPrije2,
      StatusOOS: idx < 7 ? "KRITIČNI OOS (3d)" : "OOS ALARM (2d)",
      DaniBezProdaje: idx < 7 ? 3 : 2,
    };
  });

  const dailyTrend = Array.from({ length: 14 }, (_, idx) => {
    const d = String(idx + 2).padStart(2, "0");
    const dow = ["Pon", "Uto", "Sri", "Čet", "Pet", "Sub", "Ned"][idx % 7];
    const mult = dow === "Sub" ? 1.32 : dow === "Pet" ? 1.18 : dow === "Ned" ? 0.55 : 1.0;
    return {
      Datum: `2026-10-${d}`,
      label: `${d}.10.`,
      NazivDana: dow,
      PrometKM: Math.round(1480000 * mult * rand(0.95, 1.06)),
      BrojRacuna: Math.round(86400 * mult),
      ProsjecnaKorpaKM: round2(17.1 * rand(0.96, 1.08)),
      OosAlarma: randInt(14, 29),
    };
  });

  const freshHealth = DEMO_ARTICLES.filter((a) => a.regime === "Plus" || a.regime === "ViP").map((a) => {
    const dos = round1(rand(1.4, 8.5));
    return {
      Artikal: a.code,
      NazivArtikla: a.name,
      Rezim: a.regime,
      StanjeLDC: randInt(400, 4200),
      DnevniIzlaz: randInt(280, 950),
      DaniPokrivenostiLDC: dos,
      StatusZaliheSvjezegPrograma: dos < 2.5 ? "HITNA DOPUNA" : dos < 5 ? "OPTIMALNO" : "RIZIK ROKA",
    };
  });

  const dowProfile = ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota", "Nedjelja"].map((d, i) => ({
    NazivDana: d,
    ProsjecniPrometKM: Math.round(1450000 * [0.94, 0.91, 0.96, 1.02, 1.21, 1.38, 0.58][i]),
    WeekendLiftMultiplier: [0.94, 0.91, 0.96, 1.02, 1.21, 1.38, 0.58][i],
  }));

  const totalLoss = round2(oosAlarms.reduce((s, r) => s + r.ProcijenjeniDnevniGubitakKM, 0));

  return {
    success: true,
    generatedAt: new Date().toISOString(),
    filterScope: "CD_ONLY",
    summary: {
      ukupniDnevniPrometKM: dailyTrend[dailyTrend.length - 1].PrometKM,
      prometPromjenaPct: 5.8,
      brojRacunaDnevno: dailyTrend[dailyTrend.length - 1].BrojRacuna,
      prosjecnaKorpaKM: dailyTrend[dailyTrend.length - 1].ProsjecnaKorpaKM,
      brojOosAlarma: oosAlarms.length,
      brojVpjCentaraOos: 4,
      brojArtikalaOos: oosAlarms.length,
      procijenjeniDnevniGubitakKM: totalLoss,
      svjeziProgramZdravljePct: 94.2,
    },
    oosAlarms,
    oos: oosAlarms,
    dailyTrend,
    trend: dailyTrend,
    freshProgram: freshHealth,
    fresh: freshHealth,
    dowProfile,
    weekendLift: dowProfile,
  };
}

// 15. Simulator V2
export function getDemoSimulatorData() {
  const zones = DEMO_WMS_ZONES.map((z, i) => {
    const cdBase = Math.round(42000000 * (1.2 - i * 0.1));
    const ambBase = Math.round(cdBase * rand(0.28, 0.55));
    return {
      id: z.code,
      zona: z.code,
      nazivZone: z.name,
      redoslijed: i + 1,
      cdBase,
      ambBase,
      prodajaBase: Math.round((cdBase + ambBase) * 1.24),
      cdGrowthRate: round1(rand(6.5, 14.2)),
      ambGrowthRate: round1(rand(-2.5, 3.2)),
    };
  });

  const regions = [
    { name: "LDC Tuzla", cdBase: 148500000, ambBase: 64200000, prodajaBase: 262400000 },
    { name: "LDC Sarajevo", cdBase: 104200000, ambBase: 48600000, prodajaBase: 189100000 },
    { name: "DC Mostar", cdBase: 42800000, ambBase: 24100000, prodajaBase: 82900000 },
    { name: "DC Krajina", cdBase: 36400000, ambBase: 21500000, prodajaBase: 71800000 },
  ];

  const mpj = DEMO_STORES.filter((s) => s.type === "MP").map((s) => ({
    RegionLDC_VPJ: s.region,
    PJ: String(s.id),
    CD_Base: s.totalCD,
    Amb_Base: s.totalAmb,
    Prodaja_Base: s.totalSales,
  }));

  const timeline = [];
  for (let yr = 2022; yr <= 2029; yr++) {
    for (let m = 1; m <= 12; m += 2) {
      const isForecast = yr > 2026 || (yr === 2026 && m > 10);
      const yrFactor = Math.pow(1.075, yr - 2022);
      const cdBase = Math.round(24500000 * yrFactor * (1 + (isForecast ? 0.08 : 0)));
      const ambBase = Math.round(13800000 * Math.pow(1.015, yr - 2022));
      const prodajaBase = Math.round((cdBase + ambBase) * 1.23);
      timeline.push({
        godina: yr,
        mjesec: m,
        periodLabel: `${String(m).padStart(2, "0")}/${yr}`,
        cdBase,
        ambBase,
        prodajaBase,
        totalDistribucija: cdBase + ambBase,
        cdSharePct: round1((cdBase / (cdBase + ambBase)) * 100),
        isForecast,
        tipPodatka: isForecast ? "Prognoza" : "Stvarno",
      });
    }
  }

  const suppliers = DEMO_SUPPLIERS.map((s, idx) => ({
    id: s.code,
    code: s.code,
    name: s.name,
    cluster: s.cluster,
    regime: s.regime,
    ambBase: Math.round(14000000 * s.share * 3),
    cdBase: Math.round(28000000 * s.share * 3),
    phase: idx < 3 ? "Faza 1 (Q1)" : idx < 7 ? "Faza 2 (Q2-Q3)" : "Faza 3 (Q4)",
    estimatedSavingsPct: round1(rand(2.8, 5.4)),
    palletsPerMonth: randInt(180, 840),
  }));

  const total = {
    CD_Base: regions.reduce((s, r) => s + r.cdBase, 0),
    Amb_Base: regions.reduce((s, r) => s + r.ambBase, 0),
    Prodaja_Base: regions.reduce((s, r) => s + r.prodajaBase, 0),
  };

  const kpis = {
    TotalCD: total.CD_Base,
    TotalAmb: total.Amb_Base,
    TotalProdaja: total.Prodaja_Base,
  };

  return {
    success: true,
    data: {
      zones,
      regions,
      mpj,
      total,
      totalRow: total,
      timeline,
      suppliers,
      supplierClusters: Array.from(new Set(suppliers.map((s) => s.cluster))),
      forecast: timeline.filter((t) => t.isForecast),
    },
    regions,
    mpj,
    kpis,
    total,
    totalRow: total,
    timeline,
    suppliers,
    supplierClusters: Array.from(new Set(suppliers.map((s) => s.cluster))),
    source: "APEX-Demo-Simulator",
  };
}

// 16. OTP (Tehnika & Namještaj)
export function getDemoOtpData(type = "live") {
  const techArts = DEMO_ARTICLES.filter((a) => a.zone === "NEPREHRANA");
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const cities = ["Tuzla", "Sarajevo", "Mostar", "Zenica", "Bihać", "Brčko"];

  const makeRow = (idx, statusCode) => {
    const art = techArts[idx % techArts.length];
    const st = mpStores[idx % mpStores.length];
    const isTech = art.name.includes("TV") || art.name.includes("Mašina") || art.name.includes("Frižider");
    return {
      Godina: 2026,
      MPJ: st.id,
      NazivMPJ: st.name,
      Grad: cities[idx % cities.length],
      Predracun: 720400 + idx,
      Narudzba: 720400 + idx,
      Stavka: 1,
      SifraArtikla: art.code,
      NazivArtikla: art.name,
      Tip: isTech ? "Tehnika" : "Namještaj",
      Kolicina: 1,
      VrijednostKM: art.price,
      Status: statusCode,
      StatusNaziv:
        statusCode === 1 ? "Naručeno" :
        statusCode === 2 ? "U pripremi LDC" :
        statusCode === 3 ? "Na dostavi" :
        statusCode === 4 ? "Isporučeno" : "Stornirano",
      DatumNarudzbe: `2026-10-${String(1 + (idx % 14)).padStart(2, "0")}`,
      DatumDolaskaUCM: `2026-10-${String(2 + (idx % 13)).padStart(2, "0")}`,
      KasnjenjeDana: statusCode < 4 && idx % 6 === 0 ? randInt(2, 6) : 0,
      Vozilo: DEMO_DRIVERS[idx % DEMO_DRIVERS.length].truck,
      Kupac: `Kupac #${4800 + idx}`,
      Kontakt: "+387 61 000-XXX",
    };
  };

  if (type === "archive-summary") {
    return {
      success: true,
      summary: {
        isporucenoKM: 18426500,
        stornoKM: 612400,
        ukupnoKM: 19038900,
        isporucenoNaloga: 21480,
        stornoNaloga: 642,
      },
    };
  }
  if (type === "archive") {
    const rows = Array.from({ length: 24 }, (_, i) => makeRow(i + 100, i % 6 === 0 ? 5 : 4));
    return { success: true, count: rows.length, hasMore: false, rows, source: "APEX-Demo-OTP-Archive" };
  }
  const rows = Array.from({ length: 28 }, (_, i) => makeRow(i, (i % 3) + 1));
  return {
    success: true,
    count: rows.length,
    rows,
    summary: {
      ukupnoNaloga: rows.length,
      ukupnoKM: round2(rows.reduce((s, r) => s + r.VrijednostKM, 0)),
      kasniCount: rows.filter((r) => r.KasnjenjeDana > 0).length,
    },
    source: "APEX-Demo-OTP-Live",
  };
}

// 17. ViP 402, ViP KO, Kontrola KO, Zapisnici, Deklarisanje
export function getDemoVip402Data() {
  const months = ["Januar", "Februar", "Mart", "April", "Maj", "Juni", "Juli", "August", "Septembar", "Oktobar"];
  const monthCd = months.map((m, idx) => ({
    id: `m_${idx + 1}`,
    label: `${m} 2026`,
    UlazKg: randInt(480000, 740000),
    IzlazKg: randInt(465000, 725000),
    OdstupanjeKg: randInt(-4200, 2800),
    UlazKM: randInt(1180000, 1890000),
    IzlazKM: randInt(1150000, 1840000),
    RazlikaKM: randInt(-14000, 9500),
  }));
  const cdVip = [
    { id: "1004", label: "1004 - LDC Tuzla ViP", UlazKg: 3420000, IzlazKg: 3392000, OdstupanjeKg: -28000, UlazKM: 8420000, IzlazKM: 8345000, RazlikaKM: -75000 },
    { id: "1013", label: "1013 - LDC Sarajevo ViP", UlazKg: 2180000, IzlazKg: 2168000, OdstupanjeKg: -12000, UlazKM: 5390000, IzlazKM: 5358000, RazlikaKM: -32000 },
  ];
  const mpj = DEMO_STORES.filter((s) => s.type === "MP").slice(0, 15).map((s) => ({
    id: String(s.id),
    label: s.fullName,
    UlazKg: randInt(42000, 185000),
    IzlazKg: randInt(41000, 182000),
    OdstupanjeKg: randInt(-1800, 950),
    UlazKM: randInt(105000, 440000),
    IzlazKM: randInt(102000, 435000),
    RazlikaKM: randInt(-4500, 2200),
  }));
  const artikli = DEMO_ARTICLES.filter((a) => a.zone === "VIP").map((a) => ({
    id: a.code,
    label: a.fullName,
    UlazKg: randInt(180000, 620000),
    IzlazKg: randInt(176000, 614000),
    OdstupanjeKg: randInt(-3200, 1400),
    UlazKM: randInt(420000, 1480000),
    IzlazKM: randInt(412000, 1465000),
    RazlikaKM: randInt(-9200, 3800),
  }));
  const total = {
    label: "Ukupno",
    UlazKg: 5600000,
    IzlazKg: 5560000,
    OdstupanjeKg: -40000,
    UlazKM: 13810000,
    IzlazKM: 13703000,
    RazlikaKM: -107000,
  };
  return {
    success: true,
    data: { monthCd, cdVip, mpj, artikli, total },
    maxDate: "2026-10-15",
    source: "APEX-Demo-ViP402",
  };
}

export function getDemoVipKoData() {
  const rows = DEMO_SUPPLIERS.slice(0, 8).flatMap((s, si) =>
    [0, 1].map((j) => {
      const art = DEMO_ARTICLES[(si * 2 + j) % DEMO_ARTICLES.length];
      const visakKg = j === 0 ? randInt(12, 180) : 0;
      const manjakKg = j === 1 ? randInt(15, 240) : 0;
      const vmKM = round2((visakKg - manjakKg) * art.price);
      const upl = round2(Math.abs(vmKM) * 0.78);
      return {
        "Broj KALK": `KL-2026-${9100 + si * 10 + j}`,
        "Datum KALK": `2026-10-${String(2 + si).padStart(2, "0")}`,
        "Tip KALK": "402",
        "Konto KALK": "1320",
        VPJ: art.vpj,
        "Šifra - Naziv VPJ": `${art.vpj} - LDC Tuzla`,
        "DobavljačID": s.code,
        "Šifra - Naziv Dobavljača": `${s.code} - ${s.name}`,
        Stavka: j + 1,
        Artikal: art.code,
        "Šifra - Naziv Artikla": art.fullName,
        GrupaID: art.zone,
        "Status KO": j === 0 ? "Riješeno" : "Otvoreno",
        VisakKg: visakKg,
        ManjakKg: manjakKg,
        KoKg: visakKg - manjakKg,
        VisakManjakKM: vmKM,
        KreiranKO: Math.abs(vmKM),
        UplacenoKM: upl,
        RazlikaKM: round2(Math.abs(vmKM) - upl),
      };
    })
  );
  const kpis = {
    VisakKg: rows.reduce((a, b) => a + b.VisakKg, 0),
    ManjakKg: rows.reduce((a, b) => a + b.ManjakKg, 0),
    VisakManjakKM: round2(rows.reduce((a, b) => a + b.VisakManjakKM, 0)),
    UplacenoKM: round2(rows.reduce((a, b) => a + b.UplacenoKM, 0)),
    RazlikaKM: round2(rows.reduce((a, b) => a + b.RazlikaKM, 0)),
  };
  return {
    success: true,
    data: rows,
    kpis,
    total: { ...kpis, label: "Ukupno" },
    totalRow: { ...kpis, label: "Ukupno" },
    maxDate: "2026-10-15",
    source: "APEX-Demo-ViPKO",
  };
}

export function getDemoKontrolaKoData() {
  const ko = getDemoVipKoData();
  const dobavljaci = DEMO_SUPPLIERS.slice(0, 8).map((s) => ({
    dobavljac: s.name,
    sifra: s.code,
    ulaz: randInt(480000, 2900000),
    odstupanjeKM: randInt(1200, 18500),
    brojZapisnika: randInt(3, 19),
    procenat: round2(rand(0.18, 1.45)),
  }));
  const trend = Array.from({ length: 10 }, (_, i) => ({
    mjesec: i + 1,
    label: `${String(i + 1).padStart(2, "0")}/2026`,
    ulaz: randInt(1200000, 1850000),
    odstupanje: randInt(6400, 19200),
    procenat: round2(rand(0.4, 1.15)),
  }));
  return {
    success: true,
    warehouse: "Sva skladišta",
    summary: {
      totalUlaz: 14850000,
      totalOdstupanje: 98420,
      odstupanjePct: 0.66,
      brojReklamacija: 84,
      naplacenoPct: 86.4,
    },
    dobavljaci,
    artikli: DEMO_ARTICLES.slice(0, 10).map((a) => ({
      artikal: a.code,
      naziv: a.name,
      odstupanjeKM: randInt(800, 9400),
      manjakKg: randInt(40, 620),
    })),
    trend,
    records: ko.data,
    totalRecords: ko.data.length,
  };
}

export function getDemoZapisniciData() {
  const razlozi = ["Manjak pri prijemu", "Oštećena ambalaža", "Kratak rok trajanja", "Zamjena artikla", "Pogrešna deklaracija"];
  const rawCross = DEMO_ARTICLES.slice(0, 18).map((a, i) => {
    const st = DEMO_STORES[i % 20];
    const kol = randInt(4, 120);
    return {
      KzFpj: st.id,
      "Dobavljač": a.supplierName,
      "MPJ-Du": st.fullName,
      "VPJ-Du": `${a.vpj} - LDC Tuzla`,
      Kalkulacija: `ZAP-2026-${5100 + i}`,
      Datum: `2026-10-${String(1 + (i % 14)).padStart(2, "0")}`,
      Napomena: "Automatski evidentiran zapisnik na prijemnoj rampi",
      Razlog: razlozi[i % razlozi.length],
      "Amb/Roba": i % 4 === 0 ? "Ambalaža" : "Roba",
      Korisnik: DEMO_PICKERS[i % DEMO_PICKERS.length],
      Artikal: a.fullName,
      "Količina": kol,
      NV: round2(kol * a.price * 0.78),
    };
  });
  return {
    success: true,
    data: {
      rawCross,
      vpjList: [
        { label: "1001 - LDC Tuzla", count: 8, NV: 12450 },
        { label: "1005 - LDC Tuzla Svježe", count: 6, NV: 9820 },
        { label: "1024 - LDC Sarajevo", count: 4, NV: 6410 },
      ],
      ambRobaList: [
        { label: "Roba", count: 14, NV: 24180 },
        { label: "Ambalaža", count: 4, NV: 4500 },
      ],
      razlogList: razlozi.map((r, i) => ({ label: r, count: 3 + (i % 3), NV: randInt(2800, 9600) })),
      pjList: DEMO_STORES.slice(0, 10).map((s) => ({ label: s.fullName, count: randInt(1, 5), NV: randInt(900, 4800) })),
    },
    maxDate: "2026-10-15",
  };
}

export function getDemoDeklarisanjeData() {
  const rows = DEMO_ARTICLES.slice(0, 16).map((a, i) => {
    const kol = randInt(1200, 9800);
    const min = randInt(45, 210);
    const komH = Math.round((kol / min) * 60);
    return {
      Datum: `2026-10-${String(1 + (i % 14)).padStart(2, "0")}`,
      "Lokacija Deklarisanja": i % 2 === 0 ? "LDC Tuzla — Sektor B" : "LDC Sarajevo — Sektor A",
      "Grupovođa": i % 2 === 0 ? "A. Softić" : "D. Kovačević",
      Deklarant: DEMO_PICKERS[i % DEMO_PICKERS.length],
      "Angažman": i % 3 === 0 ? "Eksterni tim" : "Interni tim",
      Artikal: a.code,
      "Šifra - Naziv Artikla": a.fullName,
      Frekvencija: randInt(1, 6),
      Kolicina: kol,
      VrijemeMin: min,
      KomH: komH,
      Kompleksnost: i % 3 === 0 ? "Visoka" : "Standard",
      Ucinak: round1((komH / 1800) * 100),
      VrijednostPlus: round2(kol * 0.04),
      VrijednostMinus: round2(kol * 0.005),
      VrijednostTotal: round2(kol * 0.035),
      "Očekivani kom/h": 1800,
    };
  });
  const totalKol = rows.reduce((s, r) => s + r.Kolicina, 0);
  const totalMin = rows.reduce((s, r) => s + r.VrijemeMin, 0);
  const kpis = {
    totalKolicina: totalKol,
    totalVrijemeMin: totalMin,
    avgKomH: Math.round((totalKol / totalMin) * 60),
    avgUcinak: 106.4,
    totalVrijednost: round2(rows.reduce((s, r) => s + r.VrijednostTotal, 0)),
  };
  return {
    success: true,
    data: rows,
    kpis,
    total: { label: "Ukupno", Kolicina: totalKol, VrijemeMin: totalMin, KomH: kpis.avgKomH, Ucinak: kpis.avgUcinak },
    totalRow: { label: "Ukupno", Kolicina: totalKol, VrijemeMin: totalMin, KomH: kpis.avgKomH, Ucinak: kpis.avgUcinak },
  };
}

// 18. TV Komandni Centar
export function getDemoTvData() {
  const dailyTrend = Array.from({ length: 14 }, (_, idx) => {
    const d = String(idx + 2).padStart(2, "0");
    const palete = randInt(2950, 4420);
    return {
      date: `2026-10-${d}`,
      label: `${d}.10.`,
      palete,
      paketi: palete * 36,
      tone: round1(palete * 0.47),
    };
  });
  return {
    success: true,
    priorityHub: "LDC Tuzla",
    daxConnected: true,
    generatedAt: new Date().toISOString(),
    maxDate: "2026-10-15",
    activeMonthLabel: "10.2026.",
    heroImage: null,
    totals: {
      palete: 418920,
      paketi: 14820650,
      brutoMasaKg: 196450000,
      brutoMasaTone: 196450.0,
    },
    mtd: {
      year: 2026,
      month: 10,
      daysCount: 15,
      palete: 54280,
      paketi: 1954080,
      brutoMasaKg: 25511600,
      brutoMasaTone: 25511.6,
    },
    dailyTrend,
    operations: {
      aktivnaVozila: 174,
      aktivniVozaci: 212,
      ukupnoTovarnih: 1842,
      ukupnoIsporuka: 4920,
      isporucenoPaletaTsl: 54280,
      loadCapacityPercent: 96.4,
      avgUtovarMin: 34,
      avgCekanjeMin: 26,
      avgDostavaMin: 465,
      predeniKm: 318450,
    },
    wms: getDemoWmsData().summary,
    tuzlaLdc: {
      totalCapacity: 35729,
      occupied: 31442,
      occupancyPct: 88.0,
      rampsActive: 38,
      rampsTotal: 42,
    },
    officialTuzla: {
      ldcAreaM2: 35150,
      currentAreaM2: 38300,
      complexAreaM2: 73450,
      palletCapacity: 35729,
      skladisnih: 25741,
      komisionih: 7783,
      pod: 2205,
      fleetVehicles: 54,
      fleetPallets: 1016,
    },
  };
}
