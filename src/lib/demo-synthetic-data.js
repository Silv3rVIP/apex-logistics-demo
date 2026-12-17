/**
 * 100% Sintetički Enterprise Dataset za Portfolio Demo — Apex Retail d.o.o.
 * Deterministički generator (seeded PRNG) usklađen 1:1 sa šemama svih 22 produkcijskih modula.
 * Zero stvarnih podataka trećih lica.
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

const rng = mulberry32(20261217);
const rand = (min, max) => min + rng() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const round2 = (n) => Math.round(n * 100) / 100;
const round1 = (n) => Math.round(n * 10) / 10;

export const DEMO_SUPPLIERS = [
  { code: "510001", name: "Danube Agro Foods d.o.o.", cluster: "Prehrana Core", regime: "Ambijent", share: 0.15, moq: 12000, franko: 22000, leadTime: 3 },
  { code: "510002", name: "AlpenFresh Dairy Group", cluster: "Svježe & Mliječno", regime: "Plus", share: 0.13, moq: 9000, franko: 16000, leadTime: 2 },
  { code: "510003", name: "NordicCold Logistics d.o.o.", cluster: "Zamrznuti Program", regime: "Minus", share: 0.10, moq: 10000, franko: 19000, leadTime: 4 },
  { code: "510004", name: "Adriatic Beverage Co.", cluster: "Pića & Voda", regime: "Ambijent", share: 0.12, moq: 14000, franko: 24000, leadTime: 3 },
  { code: "510005", name: "Mediteran Fresh ViP", cluster: "Voće i Povrće", regime: "ViP", share: 0.10, moq: 8000, franko: 15000, leadTime: 2 },
  { code: "510006", name: "Prima Chem Europe d.o.o.", cluster: "Hemija & Kozmetika", regime: "Ambijent", share: 0.09, moq: 11000, franko: 20000, leadTime: 5 },
  { code: "510007", name: "Balkan Home & Tech", cluster: "Neprehrana & Tehnika", regime: "Ambijent", share: 0.08, moq: 15000, franko: 28000, leadTime: 6 },
  { code: "510008", name: "Pannonia Mills & Bakery", cluster: "Osnovne Namirnice", regime: "Ambijent", share: 0.08, moq: 10000, franko: 18000, leadTime: 3 },
  { code: "510009", name: "Dinaric Meat & Deli", cluster: "Svježe Meso", regime: "Plus", share: 0.08, moq: 9500, franko: 17000, leadTime: 2 },
  { code: "510010", name: "Sava Confectionery d.o.o.", cluster: "Konditori & Grickalice", regime: "Ambijent", share: 0.07, moq: 8500, franko: 15500, leadTime: 4 },
];

export const DEMO_WMS_ZONES = [
  { code: "P", fullCode: "PREHRANA", name: "Prehrana Ex", regime: "Ambijent", vpj: 1001, color: "#F59E0B" },
  { code: "S", fullCode: "SVJEZE", name: "Svježe & Fermenti", regime: "Plus", vpj: 1005, color: "#06B6D4" },
  { code: "V", fullCode: "VIP", name: "Voće i Povrće (ViP)", regime: "ViP", vpj: 1004, color: "#10B981" },
  { code: "Z", fullCode: "ZALEDJENO", name: "Zamrznuto (-18°C)", regime: "Minus", vpj: 1011, color: "#3B82F6" },
  { code: "H", fullCode: "HEMIJA", name: "Hemija & Higijena", regime: "Ambijent", vpj: 1032, color: "#8B5CF6" },
  { code: "N", fullCode: "NEPREHRANA", name: "Neprehrana & Dom", regime: "Ambijent", vpj: 1003, color: "#6366F1" },
  { code: "B", fullCode: "PICA", name: "Pića & Napitci", regime: "Ambijent", vpj: 1001, color: "#EC4899" },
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
  ["Apex Mlijeko UHT 2.8% 1L", "SVJEZE", "Plus", "KOM", 1.85, "Mliječni Program", "Mlijeko"],
  ["Danube Ulje Suncokretovo 1L", "PREHRANA", "Ambijent", "KOM", 2.95, "Osnovne Namirnice", "Ulje"],
  ["Pannonia Brašno Tip 500 5kg", "PREHRANA", "Ambijent", "KOM", 5.40, "Osnovne Namirnice", "Brašno"],
  ["Adriatic Izvorska Voda 6x1.5L", "PICA", "Ambijent", "PAK", 4.80, "Bezalkoholna Pića", "Voda"],
  ["AlpenFresh Jogurt Prirodni 1kg", "SVJEZE", "Plus", "KOM", 2.65, "Mliječni Program", "Fermenti"],
  ["Mediteran Banana Premium", "VIP", "ViP", "KG", 2.45, "Voće i Povrće", "Južno voće"],
  ["Mediteran Jabuka Idared I Klasa", "VIP", "ViP", "KG", 1.75, "Voće i Povrće", "Svježe voće"],
  ["NordicCold Grašak Smrznuti 450g", "ZALEDJENO", "Minus", "KOM", 2.90, "Smrznuti Program", "Povrće"],
  ["NordicCold Sladoled Porodični 1L", "ZALEDJENO", "Minus", "KOM", 6.20, "Smrznuti Program", "Sladoled"],
  ["Prima Deterdžent za Veš 3kg", "HEMIJA", "Ambijent", "KOM", 11.90, "Kućna Hemija", "Deterdženti"],
  ["Prima Omekšivač Ocean 1.8L", "HEMIJA", "Ambijent", "KOM", 6.50, "Kućna Hemija", "Omekšivači"],
  ["Sava Čokolada Mliječna 200g", "PREHRANA", "Ambijent", "KOM", 3.45, "Konditori", "Čokolade"],
  ["Sava Keks Integralni 400g", "PREHRANA", "Ambijent", "KOM", 3.10, "Konditori", "Keksi"],
  ["Dinaric Pileći File Svježi", "SVJEZE", "Plus", "KG", 11.40, "Svježe Meso", "Perad"],
  ["Dinaric Sudžuk Domaći 350g", "SVJEZE", "Plus", "KOM", 8.90, "Delikates", "Suhomesnato"],
  ["Adriatic Sok Narandža 100% 1L", "PICA", "Ambijent", "KOM", 2.75, "Bezalkoholna Pića", "Sokovi"],
  ["Danube Tjestenina Penne 500g", "PREHRANA", "Ambijent", "KOM", 1.95, "Osnovne Namirnice", "Tjestenina"],
  ["Danube Kafa Mljevena Gold 500g", "PREHRANA", "Ambijent", "KOM", 9.80, "Topli Napici", "Kafa"],
  ["Balkan LED TV 55\" 4K Smart", "NEPREHRANA", "Ambijent", "KOM", 689.00, "Tehnika", "Televizori"],
  ["Balkan Ugaona Garnitura Modena", "NEPREHRANA", "Ambijent", "KOM", 1290.00, "Namještaj", "Dnevni boravak"],
  ["Balkan Mašina za Veš 8kg Inverter", "NEPREHRANA", "Ambijent", "KOM", 595.00, "Tehnika", "Bijela tehnika"],
  ["Balkan Frižider NoFrost 320L", "NEPREHRANA", "Ambijent", "KOM", 780.00, "Tehnika", "Bijela tehnika"],
  ["Mediteran Paradajz Grappolo", "VIP", "ViP", "KG", 3.20, "Voće i Povrće", "Svježe povrće"],
  ["Mediteran Krompir Domaći 5kg", "VIP", "ViP", "KOM", 5.80, "Voće i Povrće", "Korjenasto povrće"],
  ["Prima Papirni Ubrusi 4/1", "HEMIJA", "Ambijent", "PAK", 3.85, "Papirna Galanterija", "Ubrusi"],
  ["AlpenFresh Maslac 250g", "SVJEZE", "Plus", "KOM", 6.10, "Mliječni Program", "Namazi"],
  ["NordicCold Pomfrit Hrskavi 1kg", "ZALEDJENO", "Minus", "KOM", 4.30, "Smrznuti Program", "Prilozi"],
  ["Pannonia Šećer Kristal 1kg", "PREHRANA", "Ambijent", "KOM", 1.90, "Osnovne Namirnice", "Šećer"],
  ["Adriatic Ledeni Čaj Breskva 1.5L", "PICA", "Ambijent", "KOM", 2.15, "Bezalkoholna Pića", "Čajevi"],
  ["Balkan Komoda TV Hrast 180cm", "NEPREHRANA", "Ambijent", "KOM", 349.00, "Namještaj", "Dnevni boravak"],
  ["Mediteran Narandža Grčka I kl.", "VIP", "ViP", "KG", 2.35, "Voće i Povrće", "Citrusi"],
  ["Mediteran Paprika Crvena Rog", "VIP", "ViP", "KG", 3.60, "Voće i Povrće", "Svježe povrće"],
  ["AlpenFresh Sir Edamer 400g", "SVJEZE", "Plus", "KOM", 7.40, "Mliječni Program", "Sirevi"],
  ["Dinaric Juneći But Svježi", "SVJEZE", "Plus", "KG", 18.90, "Svježe Meso", "Junetina"],
  ["NordicCold Filet Oslića 800g", "ZALEDJENO", "Minus", "KOM", 9.60, "Smrznuti Program", "Riba"],
  ["Prima Toalet Papir 16/1 3-slojni", "HEMIJA", "Ambijent", "PAK", 7.90, "Papirna Galanterija", "Toalet papir"],
];

export const DEMO_ARTICLES = PRODUCT_CATALOG.map((item, idx) => {
  const [name, zoneCode, regime, jmj, price, gr1, gr3] = item;
  const code = String(210001 + idx * 17);
  const sup = DEMO_SUPPLIERS[idx % DEMO_SUPPLIERS.length];
  const zoneObj = DEMO_WMS_ZONES.find((z) => z.fullCode === zoneCode) || DEMO_WMS_ZONES[0];
  const abc = idx < 12 ? "A" : idx < 26 ? "B" : "C";
  const xyz = idx % 3 === 0 ? "X" : idx % 3 === 1 ? "Y" : "Z";
  return {
    code,
    name,
    fullName: `${code} - ${name}`,
    zone: zoneCode,
    zoneShort: zoneObj.code,
    zoneName: zoneObj.name,
    vpj: zoneObj.vpj,
    regime,
    jmj,
    price,
    gr1,
    gr3,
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
  const bucket = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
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
      imei: 358910090000000 + idx,
      plate: drv.truck,
      registration: drv.truck,
      name: `${drv.truck} (${drv.carrier})`,
      model: idx % 2 === 0 ? "Mercedes Actros 1848" : "Volvo FH 500",
      vehicleType: idx % 3 === 0 ? "Šleper 33 PAL" : idx % 3 === 1 ? "Hladnjača 22 PAL" : "Solo 18 PAL",
      program: idx % 3 === 1 ? "Svježe / Minus" : "Prehrana",
      paletteCapacity: idx % 3 === 0 ? 33 : idx % 3 === 1 ? 22 : 18,
      coolingRegime: idx % 3 === 1 ? "ThermoKing -18/+4°C" : "Ambijent",
      hasRamp: true,
      driver: drv.name,
      carrier: drv.carrier,
      type: idx % 3 === 0 ? "Šleper 33 PAL" : idx % 3 === 1 ? "Hladnjača 22 PAL" : "Solo 18 PAL",
      status: isMoving ? "moving" : "stopped",
      engine: isMoving,
      ignition: isMoving,
      speed,
      angle: randInt(0, 359),
      heading: randInt(0, 359),
      lat,
      lng,
      voltage: 27.6,
      satellites: 11,
      mileage: randInt(142000, 485000),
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

  const movingCount = vehicles.filter((v) => v.status === "moving").length;
  return {
    success: true,
    vehicles,
    kpis: {
      total: vehicles.length,
      moving: movingCount,
      driving: movingCount,
      idling: 1,
      stopped: vehicles.length - movingCount,
      withActiveTour: vehicles.length,
      avgSpeed: Math.round(vehicles.reduce((s, v) => s + v.speed, 0) / vehicles.length),
      avgSpeedMoving: 68,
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
      WMSZona: a.zoneShort,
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
      WMSZona: a.zoneShort,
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

// 9. WMS Matrix (100% usklađeno sa wms-matrix.json šemom)
export function getDemoWmsData() {
  const q1 = DEMO_WMS_ZONES.flatMap((z) =>
    ["LDC Tuzla", "LDC Sarajevo"].map((wh) => {
      const palete = round1(rand(1200, 6800));
      const paketi = Math.round(palete * rand(32, 46));
      const stavki = Math.round(palete * 8.4);
      const tone = round1(palete * 0.46);
      return {
        skladiste: wh,
        zona: `${z.code} - ${z.name}`,
        stavki,
        paketi,
        palete,
        tone,
        minuti: Math.round(stavki * 0.42),
      };
    })
  );

  const q2 = DEMO_STORES.filter((s) => s.type === "MP").slice(0, 24).map((s, i) => {
    const palete = round1(rand(22, 95));
    return {
      skladiste: s.region === "LDC Sarajevo" ? "LDC Sarajevo" : "LDC Tuzla",
      ruta: `R-${String(i + 1).padStart(2, "0")}`,
      opisRute: `${s.region} → ${s.city}`,
      mpj: s.fullName,
      stavki: Math.round(palete * 7.8),
      paketi: Math.round(palete * 36),
      palete,
      tone: round1(palete * 0.45),
    };
  });

  const days = [
    { d: 1, name: "Ponedjeljak" },
    { d: 2, name: "Utorak" },
    { d: 3, name: "Srijeda" },
    { d: 4, name: "Četvrtak" },
    { d: 5, name: "Petak" },
    { d: 6, name: "Subota" },
  ];
  const q3 = days.flatMap(({ d, name }) =>
    ["Prva smjena (06-14)", "Druga smjena (14-22)", "Treća smjena (22-06)"].map((smjena) => {
      const palete = round1(rand(420, 1280));
      return {
        skladiste: "LDC Tuzla",
        smjena,
        weekDay: d,
        nazivDana: name,
        stavki: Math.round(palete * 8.2),
        paketi: Math.round(palete * 37),
        palete,
        tone: round1(palete * 0.47),
      };
    })
  );

  const q4 = DEMO_PICKERS.map((name, i) => {
    const palete = round1(rand(180, 520));
    return {
      skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
      komisionar: name,
      nivoTereta: i % 3 === 0 ? "Teški teret (Pića)" : i % 3 === 1 ? "Srednji (Prehrana)" : "Brzi Pick (Svježe)",
      stavki: Math.round(palete * 9.1),
      paketi: Math.round(palete * 38),
      palete,
      tone: round1(palete * 0.46),
      kompleksnost: round2(rand(1.05, 1.48)),
    };
  });

  const perf = DEMO_PICKERS.map((name, i) => {
    const satiRada = round1(rand(148, 176));
    const paketaPoSatu = round1(rand(122, 174));
    const paketi = Math.round(satiRada * paketaPoSatu);
    const stavki = Math.round(paketi / 3.9);
    return {
      rang: i + 1,
      skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
      komisionar: name,
      smjena: i % 3 === 0 ? "Prva smjena (06-14)" : i % 3 === 1 ? "Druga smjena (14-22)" : "Treća smjena (22-06)",
      stavki,
      naloga: Math.round(stavki / 28),
      paketi,
      palete: round1(paketi / 36),
      tone: round1((paketi / 36) * 0.46),
      satiRada,
      paketaPoSatu,
      sekundiPoStavci: round1((satiRada * 3600) / Math.max(1, stavki)),
      kompleksnost: round2(rand(1.02, 1.45)),
    };
  }).sort((a, b) => b.paketaPoSatu - a.paketaPoSatu).map((r, idx) => ({ ...r, rang: idx + 1 }));

  const ulaz = DEMO_ARTICLES.slice(0, 18).map((art, i) => ({
    skladiste: i % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
    rampa: `Rampa ${String((i % 12) + 1).padStart(2, "0")}`,
    faktura: `UL-2026-${8400 + i}`,
    skladistar: DEMO_PICKERS[i % DEMO_PICKERS.length],
    artikal: art.code,
    nazivArtikla: art.name,
    kolicina: randInt(480, 4800),
    brojStavki: randInt(4, 26),
    zadnjiPrijem: `2026-10-${String(1 + (i % 15)).padStart(2, "0")} 10:${String(10 + i).padStart(2, "0")}`,
  }));

  return {
    success: true,
    generatedAt: new Date().toISOString(),
    summary: {
      ukupnoStavki: q1.reduce((a, b) => a + b.stavki, 0),
      ukupnoNaloga: Math.round(q1.reduce((a, b) => a + b.stavki, 0) / 26),
      brojKomisionara: perf.length * 4,
      brojRuta: q2.length,
      brojObjekata: 42,
      ukupnoPaketa: q1.reduce((a, b) => a + b.paketi, 0),
      ukupnoPaleta: round1(q1.reduce((a, b) => a + b.palete, 0)),
      ukupnoTona: round1(q1.reduce((a, b) => a + b.tone, 0)),
      ukupnoSatiRada: round1(perf.reduce((a, b) => a + b.satiRada, 0)),
    },
    quadrant1_zone: q1,
    quadrant2_rute: q2,
    quadrant3_vrijeme: q3,
    quadrant4_komisionari: q4,
    performance_komisionari: perf,
    ulaz_prijem: ulaz,
  };
}

// 10. TSL Analitika (100% usklađeno sa tsl-snapshot.json šemom)
export function getDemoTslData() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const deliveries = [];
  for (let i = 0; i < 40; i++) {
    const drv = DEMO_DRIVERS[i % DEMO_DRIVERS.length];
    const dest1 = mpStores[i % mpStores.length];
    const dest2 = mpStores[(i + 5) % mpStores.length];
    const totalP = round1(rand(22, 33));
    const kapacitetVP = 33;
    const datumTl = `2026-10-${String(1 + (i % 15)).padStart(2, "0")}`;
    const km = Math.round((dest1.distKm + dest2.distKm) * 1.4);
    const gorivo = round1(km * 0.31);
    const trosakVozaca = round2(rand(48, 92));
    const cekanjeMin = randInt(14, 38);
    const utovarMin = randInt(24, 52);
    const dostavaMin = randInt(210, 520);
    deliveries.push({
      brojTl: 88200 + i,
      datumTl,
      tlFormatted: `TL-26-${88200 + i}`,
      statusIsporuke: i % 10 === 0 ? "U tranzitu" : "Isporučeno",
      dispecer: i % 2 === 0 ? "A. Kovačević" : "M. Selimović",
      vozac: drv.name,
      prevoznik: drv.carrier,
      voziloPrikolica: `${drv.truck} / P-${100 + i}`,
      regVozila: drv.truck,
      istovar: `${dest1.city}, ${dest2.city}`,
      tipIsporuke: i % 3 === 0 ? "Cross-Dock" : "Centralna Distribucija",
      brojPl: 2,
      brojMpj: 2,
      vpj: i % 2 === 0 ? 1050 : 1024,
      totalP,
      kapacitetVP,
      loadCapacityPercent: round1((totalP / kapacitetVP) * 100),
      predeniKm: km,
      utrosenoGoriva: gorivo,
      troskoviVozaca: trosakVozaca,
      cekanjeMin,
      utovarMin,
      dostavaMin,
      stavkePL: [
        {
          brojPl: 451000 + i * 3,
          temeljnicaPl: `PL-26-${4510 + i}`,
          mpj: dest1.id,
          nazivMpj: dest1.name,
          paleta: round1(totalP * 0.58),
          vrijednostKM: round2(rand(18500, 44200)),
        },
        {
          brojPl: 451001 + i * 3,
          temeljnicaPl: `PL-26-${4511 + i}`,
          mpj: dest2.id,
          nazivMpj: dest2.name,
          paleta: round1(totalP * 0.42),
          vrijednostKM: round2(rand(11200, 29400)),
        },
      ],
    });
  }

  const drivers = DEMO_DRIVERS.map((d) => ({
    imeVozaca: d.name,
    prevoznik: d.carrier,
    brojTl: randInt(24, 48),
    ukupnoIsporuka: randInt(62, 134),
    totalP: round1(rand(620, 1380)),
    loadCapacityPercent: round1(rand(91.4, 99.1)),
    predeniKm: randInt(4100, 9800),
  }));

  const vehicles = DEMO_DRIVERS.map((d, i) => ({
    vozilo: d.truck,
    tipVozila: i % 3 === 0 ? "Šleper 33 PAL" : i % 3 === 1 ? "Hladnjača 22 PAL" : "Solo 18 PAL",
    tovarniProstor: i % 3 === 0 ? "33 EUR PAL" : i % 3 === 1 ? "22 EUR PAL" : "18 EUR PAL",
    brojTl: randInt(26, 52),
    predeniKm: randInt(4500, 10200),
    totalP: round1(rand(680, 1460)),
    loadCapacityPercent: round1(rand(89.5, 99.2)),
  }));

  const timeline = Array.from({ length: 15 }, (_, idx) => {
    const day = String(idx + 1).padStart(2, "0");
    return {
      date: `2026-10-${day}`,
      brojTl: randInt(44, 72),
      palete: round1(rand(1280, 2140)),
      km: randInt(16400, 25800),
      loadCapacityPercent: round1(rand(92.4, 98.8)),
    };
  });

  return {
    success: true,
    isSnapshot: true,
    summary: {
      ukupnoTovarnih: 1842,
      ukupnoIsporuka: 4920,
      isporucenoPaleta: 54280.5,
      predeniKm: 318450,
      aktivnaVozila: vehicles.length,
      aktivniVozaci: drivers.length,
      aktivniPrevoznici: 4,
      utrosenoGoriva: 98720.4,
      troskoviPrevoza: 412850.0,
      troskoviVozaca: 128400.0,
      raspoloziviKapacitet: 56300,
      loadCapacityPercent: 96.4,
      avgCekanjeMin: 26.2,
      avgUtovarMin: 34.1,
      avgDostavaMin: 465.0,
    },
    drivers,
    vehicles,
    deliveries,
    timeline,
  };
}

// 11. Otprema & Rute (100% usklađeno sa api/matrix/otprema/route.js)
export function getDemoOtpremaData() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const statusCodes = ["U_TRANZITU", "ISPORUCENO", "UTOVAR", "KASNJENJE"];
  const routes = DEMO_DRIVERS.flatMap((drv, idx) =>
    [0, 1].map((shift) => {
      const dest1 = mpStores[(idx * 2 + shift) % mpStores.length];
      const dest2 = mpStores[(idx * 2 + shift + 5) % mpStores.length];
      const pal = randInt(22, 33);
      const capPal = 33;
      const km = Math.round((dest1.distKm + dest2.distKm) * 1.15);
      const ukupnaTezinaKg = Math.round(pal * rand(440, 560));
      const kapacitetTezineKg = 24000;
      const iskoristivostTezinePct = round1((ukupnaTezinaKg / kapacitetTezineKg) * 100);
      const statusTure = statusCodes[(idx + shift) % statusCodes.length];
      const pal1 = Math.round(pal * 0.55);
      const pal2 = pal - pal1;
      const kasnjenjeMinuta = statusTure === "KASNJENJE" ? randInt(22, 45) : 0;
      return {
        turaID: `TR-26-${3100 + idx * 10 + shift}`,
        datum: "2026-10-18",
        polaznoSkladisteNaziv: idx % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo",
        prevoznik: drv.carrier,
        voziloRegistracija: drv.truck,
        vozacImePrezime: drv.name,
        rampaBroj: `R-${String((idx % 12) + 1).padStart(2, "0")}`,
        ukupnoPaleta: pal,
        kapacitetPaleta: capPal,
        iskoristivostPaletaPct: round1((pal / capPal) * 100),
        ukupnaTezinaKg,
        kapacitetTezineKg,
        iskoristivostTezinePct,
        statusTure,
        kasnjenjeMinuta,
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
        stavke: [
          {
            mpjID: dest1.id,
            mpjNaziv: dest1.name,
            grad: dest1.city,
            prenosnicaBroj: `PL-26-${4100 + idx * 2}`,
            brojPaleta: pal1,
            statusIstovara: statusTure === "ISPORUCENO" ? "ISPORUCENO" : "ISTOVAR_U_TOKU",
            lat: dest1.lat,
            lng: dest1.lng,
          },
          {
            mpjID: dest2.id,
            mpjNaziv: dest2.name,
            grad: dest2.city,
            prenosnicaBroj: `PL-26-${4101 + idx * 2}`,
            brojPaleta: pal2,
            statusIstovara: statusTure === "ISPORUCENO" ? "ISPORUCENO" : "NA_PUTU",
            lat: dest2.lat,
            lng: dest2.lng,
          },
        ],
        stops: [
          { pj: dest1.id, naziv: dest1.name, grad: dest1.city, lat: dest1.lat, lng: dest1.lng, palete: pal1 },
          { pj: dest2.id, naziv: dest2.name, grad: dest2.city, lat: dest2.lat, lng: dest2.lng, palete: pal2 },
        ],
      };
    })
  );

  const avgPal = round1(routes.reduce((s, r) => s + r.iskoristivostPaletaPct, 0) / routes.length);
  const avgWt = round1(routes.reduce((s, r) => s + r.iskoristivostTezinePct, 0) / routes.length);
  return {
    success: true,
    routes,
    totalCount: routes.length,
    summary: {
      ukupnoTura: routes.length,
      aktivnihVozila: routes.filter((r) => r.statusTure === "U_TRANZITU" || r.statusTure === "UTOVAR").length,
      prosjecnaPopunjenostPaletaPct: avgPal,
      prosjecnaPopunjenostTezinePct: avgWt,
      prosjecnaIskoristivostPct: avgPal,
      otifIndeksPct: 97.6,
      otifPct: 97.6,
      brojTuraSaKasnjenjem: routes.filter((r) => r.statusTure === "KASNJENJE").length,
      ukupnoIsporucenoPaleta: routes.reduce((s, r) => s + r.ukupnoPaleta, 0),
      ukupnoPaleta: routes.reduce((s, r) => s + r.ukupnoPaleta, 0),
      ukupnoKm: routes.reduce((s, r) => s + r["Pređeni km"], 0),
      zadnjaSinhronizacija: "16:45",
    },
  };
}

// 12. Zalihe + Detail Drawer (100% usklađeno sa api/matrix/zalihe/route.js)
export function getDemoZaliheData() {
  const items = DEMO_ARTICLES.map((a, idx) => {
    const dnevna = round1(rand(22, 240));
    const dos = idx % 6 === 0 ? randInt(1, 4) : idx % 5 === 0 ? randInt(48, 120) : randInt(10, 32);
    const stanje = Math.round(dnevna * dos);
    const nabavnaVrijednost = round2(stanje * a.price * 0.78);
    const statusZalihe = dos <= 5 ? "DEFICIT" : dos >= 65 ? "MRTVA" : dos >= 45 ? "VISAK" : "OPTIMALNO";
    const status = dos <= 5 ? "KRITIČNO" : dos >= 45 ? "VIŠAK" : "OPTIMALNO";
    const whName = idx % 2 === 0 ? "LDC Tuzla" : "LDC Sarajevo";
    return {
      artikal: a.code,
      nazivArtikla: a.name,
      skladiste: whName,
      skladisteID: a.vpj,
      skladisteNaziv: `${a.vpj} - ${whName}`,
      vpj: a.vpj,
      VPJ: a.vpj,
      zona: a.zoneName,
      wmsZona: a.regime === "Minus" ? "Smrznuto (-18°C)" : a.regime === "Plus" ? "Hlađeno / Svježe" : a.regime === "ViP" ? "ViP Svježe" : "Ambijent",
      klasifikacija: a.gr1,
      abc: a.abc,
      abcKlasa: a.abc,
      stanje,
      stanjeKolicina: stanje,
      raspolozivoKolicina: Math.round(stanje * 0.92),
      dnevnaPotrosnja: dnevna,
      dnevnaPotrosnja30d: dnevna,
      dos,
      daniPokrivenosti: dos,
      daniDoIsteka: a.regime === "Plus" || a.regime === "ViP" ? randInt(8, 28) : randInt(90, 340),
      status,
      statusZalihe,
      Cijena: a.price,
      vrijednost: nabavnaVrijednost,
      nabavnaVrijednost,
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
      dobavljac: a.supplierName,
      dobavljacNaziv: a.supplierName,
      barkod: a.barcode,
    };
  });

  const totalVal = Math.round(items.reduce((s, r) => s + r.nabavnaVrijednost, 0));
  const avgDos = round1(items.reduce((s, r) => s + r.dos, 0) / items.length);
  const deficitCount = items.filter((r) => r.statusZalihe === "DEFICIT").length;
  const deadVal = Math.round(items.filter((r) => r.statusZalihe === "VISAK" || r.statusZalihe === "MRTVA").reduce((s, r) => s + r.nabavnaVrijednost, 0));
  const expiringCount = items.filter((r) => r.daniDoIsteka <= 30 || r.statusZalihe === "MRTVA").length;

  return {
    success: true,
    items,
    rows: items,
    totalCount: items.length,
    summary: {
      ukupnaNabavnaVrijednostKM: totalVal,
      prosjecniDos: avgDos,
      brojDeficitnihArtikala: deficitCount,
      vrijednostMrtvihZalihaKM: deadVal,
      brojArtikalaPredIstekRoka: expiringCount,
      zadnjaSinhronizacija: "16:45",
      ukupnoArtikala: items.length,
      ukupnaVrijednostKM: totalVal,
      kriticniOosCount: deficitCount,
      visakZaliheCount: items.filter((r) => r.statusZalihe === "VISAK").length,
      optimalniCount: items.filter((r) => r.statusZalihe === "OPTIMALNO").length,
      prosjecanDos: avgDos,
    },
    limit: 500,
    offset: 0,
    page: 1,
  };
}

export function getDemoZaliheDetail(artikalId) {
  const all = getDemoZaliheData().items;
  const target = all.find((i) => String(i.artikal) === String(artikalId)) || all[0];
  const trendHistory = Array.from({ length: 14 }, (_, idx) => ({
    datum: `2026-10-${String(idx + 2).padStart(2, "0")}`,
    stanje: Math.max(40, Math.round(target.stanje * rand(0.75, 1.25))),
    izlaz: Math.round(target.dnevnaPotrosnja * rand(0.65, 1.35)),
  }));
  const locationDistribution = [
    { skladiste: "LDC Tuzla", kolicina: Math.round(target.stanje * 0.58), udioPct: 58 },
    { skladiste: "LDC Sarajevo", kolicina: Math.round(target.stanje * 0.28), udioPct: 28 },
    { skladiste: "DC Mostar", kolicina: Math.round(target.stanje * 0.08), udioPct: 8 },
    { skladiste: "DC Krajina", kolicina: Math.round(target.stanje * 0.06), udioPct: 6 },
  ];
  return { success: true, artikal: target, trendHistory, locationDistribution };
}

// 13. Pametno Naručivanje & FTL (100% usklađeno sa api/matrix/narucivanje/route.js)
export function getDemoNarucivanjeData(dobavljacParam = "") {
  const supObj =
    DEMO_SUPPLIERS.find(
      (s) =>
        s.code === dobavljacParam ||
        s.name.toLowerCase().includes(String(dobavljacParam || "").toLowerCase())
    ) || DEMO_SUPPLIERS[0];

  const matching = DEMO_ARTICLES.filter((a) => a.supplierCode === supObj.code);
  const source = matching.length >= 6 ? matching : DEMO_ARTICLES.slice(0, 14);

  const items = source.map((a, idx) => {
    const dnevna = round1(rand(45, 220));
    const dosTrenutni = round1(rand(2.4, 11.5));
    const stanje = Math.round(dnevna * dosTrenutni);
    const komadaUPaketu = a.kolTp;
    const paketaUPaleti = a.tpNaPal;
    const komadaUPaleti = a.kolTp * a.tpNaPal;
    const rawNeed = Math.max(komadaUPaketu * 12, Math.round(dnevna * 16 - stanje));
    const korigovanaKolicinaKom = Math.ceil(rawNeed / komadaUPaketu) * komadaUPaketu;
    const brojPaketa = Math.ceil(korigovanaKolicinaKom / komadaUPaketu);
    const brojPaleta = round2(korigovanaKolicinaKom / komadaUPaleti);
    const brutoTezinaKomadaKg = round2(a.tezinaTp / a.kolTp);
    const brutoMasaKg = Math.round(korigovanaKolicinaKom * brutoTezinaKomadaKg);
    const nabavnaCijenaKM = round2(a.price * 0.78);
    const ukupnaVrijednostKM = round2(korigovanaKolicinaKom * nabavnaCijenaKM);
    const stockoutDate = new Date(Date.now() + Math.max(1, Math.floor(dosTrenutni)) * 86400000).toISOString().slice(0, 10);
    const statusHitnosti = dosTrenutni <= 4 ? "HITNO" : dosTrenutni <= 8 ? "POTREBNO" : "PREVENTIVNO";
    return {
      artikal: a.code,
      naziv: a.name,
      nazivArtikla: a.name,
      barCode: a.barcode,
      dobavljacSifra: supObj.code,
      dobavljac: supObj.name,
      dobavljacNaziv: supObj.name,
      wmsZona: a.zoneShort,
      abc: a.abc,
      abcKlasa: a.abc,
      AbcClass: a.abc,
      trenutnaZalihaLDC: stanje,
      stanjeLdc: stanje,
      trenutnoStanje: stanje,
      uTranzitu: randInt(0, 300),
      prosjecnaDnevnaProdaja: dnevna,
      dnevnaPotrosnja: dnevna,
      dnevnaProdaja: dnevna,
      dosTrenutni,
      daniZalihe: dosTrenutni,
      predikcijaDeficitaDatum: stockoutDate,
      preporucenaKolicinaKom: korigovanaKolicinaKom,
      predlozenaKolicinaKom: korigovanaKolicinaKom,
      korigovanaKolicinaKom,
      komadaUPaketu,
      kolTp: komadaUPaketu,
      KolTP: komadaUPaketu,
      paketaUPaleti,
      komadaUPaleti,
      tezinaTp: a.tezinaTp,
      TezinaTP: a.tezinaTp,
      brojPaketa,
      brojPaleta,
      brutoTezinaKomadaKg,
      brutoMasaKg,
      nabavnaCijenaKM,
      NbC: nabavnaCijenaKM,
      ukupnaVrijednostKM,
      statusHitnosti,
      safetyStock: Math.round(dnevna * 5),
      sqlIzvor: "APEX-Demo-Synthetic",
    };
  });

  const ukupnoEuroPaleta = round1(items.reduce((s, r) => s + r.brojPaleta, 0));
  const ukupnaTezinaTona = round2(items.reduce((s, r) => s + r.brutoMasaKg, 0) / 1000);
  const ukupnaVrijednostKM = Math.round(items.reduce((s, r) => s + r.ukupnaVrijednostKM, 0));
  return {
    success: true,
    dobavljac: {
      id: supObj.code,
      sifra: supObj.code,
      naziv: supObj.name,
      nazivDobavljaca: supObj.name,
      minimalniIznosNarudzbeKM: supObj.moq,
      pragFrankoDostaveKM: supObj.franko,
      leadTimeDana: supObj.leadTime,
    },
    items,
    rows: items,
    totalCount: items.length,
    summary: {
      ukupnaVrijednostKM,
      brojArtikalaNarudzbe: items.length,
      ukupnoEuroPaleta,
      ukupnaTezinaTona,
      ftlPopunjenostPct: round1(Math.min(100, (ukupnoEuroPaleta / 33) * 100)),
      moqZadovoljen: ukupnaVrijednostKM >= supObj.moq,
      frankoZadovoljen: ukupnaVrijednostKM >= supObj.franko,
      razlikaDoPunogSleperaPaleta: round1(Math.max(0, 33 - ukupnoEuroPaleta)),
      minimalniIznosNarudzbeKM: supObj.moq,
      pragFrankoDostaveKM: supObj.franko,
      brojSlepera: Math.max(1, Math.ceil(ukupnoEuroPaleta / 33)),
      zadnjaSinhronizacija: "16:45",
    },
  };
}

// 14. Prodaja Pulse & OOS (100% usklađeno sa prodaja-pulse.json & useDailyPulseState.js)
export function getDemoProdajaPulseData() {
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const daysOfWeek = ["Nedjelja", "Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota"];

  const dailyPulse = Array.from({ length: 24 }, (_, idx) => {
    const dayNum = idx + 1;
    const dStr = `2026-10-${String(dayNum).padStart(2, "0")}`;
    const dow = (idx + 4) % 7;
    const mult = dow === 6 ? 1.34 : dow === 5 ? 1.21 : dow === 0 ? 0.56 : 1.0;
    const promet = round2(1540000 * mult * rand(0.95, 1.06));
    const kol = Math.round(promet / 3.4);
    const pal = round1(1680 * mult * rand(0.94, 1.08));
    return {
      Datum: dStr,
      DanUSedmici: dow === 0 ? 7 : dow,
      NazivDana: daysOfWeek[dow],
      PrometKM: promet,
      KolicinaKom: kol,
      BrojAktivnihObjekata: 42,
      BrojAktivnihArtikala: randInt(14200, 15800),
      ProsjecniPrometPoObjektuKM: round2(promet / 42),
      BrojTuraLDC: randInt(48, 72),
      BrojNalogaLDC: randInt(620, 940),
      OtpremljenoPaletaLDC: pal,
      OtpremljenoKgLDC: Math.round(pal * 465),
    };
  });

  const oosAlerts = [];
  for (let i = 0; i < 48; i++) {
    const art = DEMO_ARTICLES[i % 16];
    const st = mpStores[(i * 3) % mpStores.length];
    const avgQty = round1(rand(14, 95));
    const loss = round2(avgQty * art.price);
    const isCrit = i < 16;
    oosAlerts.push({
      VPJ: art.vpj,
      NazivVPJ: `${art.vpj} - LDC Tuzla ${art.zoneName}`,
      RegionLDC_VPJ: st.region,
      PJ: st.id,
      NazivObjekta: st.name,
      Grad: st.city,
      Regija: st.region,
      Artikal: art.code,
      NazivArtikla: art.name,
      WMSZona: art.zoneShort,
      NazivGrupe: art.gr1,
      Dobavljac: art.supplierName,
      ProsjecnaDnevnaKolicina: avgQty,
      ProsjecnaCijena: art.price,
      ProcijenjeniDnevniGubitakKM: loss,
      Prodaja_Prije2Dana: round1(avgQty * rand(0.8, 1.3)),
      Prodaja_Jucer: 0,
      StatusOOS: isCrit ? "KRITIČNI OOS (3d+)" : "OOS ALARM (2d)",
      DatumDetekcije: "2026-10-24",
    });
  }

  const freshDynamics = DEMO_ARTICLES.filter((a) => a.regime === "Plus" || a.regime === "ViP" || a.regime === "Minus").map((a) => {
    const rr7 = round1(rand(280, 1450));
    const zTz = Math.round(rr7 * rand(1.1, 4.8));
    const zSa = Math.round(rr7 * rand(0.5, 2.4));
    const totZ = zTz + zSa;
    const dos = round1(totZ / Math.max(1, rr7));
    return {
      VPJ: a.vpj,
      NazivVPJ: `${a.vpj} - LDC ${a.zoneName}`,
      RegionLDC_VPJ: "LDC Tuzla",
      Artikal: a.code,
      NazivArtikla: a.name,
      WMSZona: a.zoneShort,
      NazivZone: a.zoneName,
      NazivGrupe: a.gr1,
      Dobavljac: a.supplierName,
      DnevniRunRate7D: rr7,
      DnevniRunRate14D: round1(rr7 * rand(0.92, 1.08)),
      KolicinaJucer: Math.round(rr7 * rand(0.85, 1.15)),
      PrometJucer: round2(rr7 * a.price),
      BrojAktivnihObjekataJucer: randInt(28, 42),
      ZalihaLDC_Tuzla: zTz,
      ZalihaLDC_Sarajevo: zSa,
      UkupnaZalihaLDC: totZ,
      DaniPokrivenostiLDC: dos,
      StatusZaliheSvjezegPrograma: dos < 2.2 ? "KRITIČNO (<2d)" : dos < 4.5 ? "OPTIMALNO" : "RIZIK ROKA",
    };
  });

  const dowProfiles = ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota", "Nedjelja"].map((d, i) => {
    const mult = [0.94, 0.91, 0.96, 1.02, 1.21, 1.38, 0.58][i];
    return {
      DanUSedmici: i + 1,
      NazivDana: d,
      ProsjecniPrometKM: Math.round(1520000 * mult),
      ProsjecnaKolicinaKom: Math.round(448000 * mult),
      ProsjecnoPaletaLDC: Math.round(1690 * mult),
      WeekendLiftMultiplier: mult,
    };
  });

  const weekendLifts = DEMO_STORES.filter((s) => s.type === "MP").slice(0, 20).map((s) => {
    const radni = round2(rand(24000, 68000));
    const lift = round2(rand(1.18, 1.62));
    return {
      PJ: s.id,
      NazivObjekta: s.name,
      Grad: s.city,
      Regija: s.region,
      ProsjecniPrometRadniDanKM: radni,
      ProsjecniPrometVikendKM: round2(radni * lift),
      WeekendLiftMultiplier: lift,
      DodatnePaleteVikend: randInt(6, 22),
    };
  });

  const lastDay = dailyPulse[dailyPulse.length - 1];
  const totalOosLoss = round2(oosAlerts.reduce((s, r) => s + r.ProcijenjeniDnevniGubitakKM, 0));

  return {
    success: true,
    generatedAt: new Date().toISOString(),
    filterScope: "CD_ONLY",
    summary: {
      filterScope: "CD_ONLY",
      datumZadnji: lastDay.Datum,
      danZadnji: lastDay.NazivDana,
      prometJucerKM: lastDay.PrometKM,
      kolicinaJucerKom: lastDay.KolicinaKom,
      aktivnihObjekata: lastDay.BrojAktivnihObjekata,
      otpremljenoPaletaLDC: lastDay.OtpremljenoPaletaLDC,
      brojOosAlarma: oosAlerts.length,
      brojKriticnihOos: oosAlerts.filter((a) => a.StatusOOS.includes("KRITIČNI")).length,
      brojVpjCentaraOos: new Set(oosAlerts.map((a) => a.VPJ)).size,
      brojArtikalaOos: new Set(oosAlerts.map((a) => a.Artikal)).size,
      procijenjeniDnevniGubitakKM: totalOosLoss,
    },
    dailyPulse,
    oosAlerts,
    freshDynamics,
    dowProfiles,
    weekendLifts,
  };
}

// 15. Simulator V2
export function getDemoSimulatorData() {
  const zones = DEMO_WMS_ZONES.map((z, i) => {
    const cdBase = Math.round(42000000 * (1.2 - i * 0.1));
    const ambBase = Math.round(cdBase * rand(0.28, 0.55));
    return {
      id: z.fullCode,
      zona: z.fullCode,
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

// 16. OTP (Tehnika & Namještaj — 100% usklađeno sa otpTableConfig.jsx)
export function getDemoOtpData(type = "live") {
  const techArts = DEMO_ARTICLES.filter((a) => a.zone === "NEPREHRANA");
  const mpStores = DEMO_STORES.filter((s) => s.type === "MP");
  const streets = ["Ul. Bosanska 14", "Bulevar Slobode 28", "Ul. Zmaja od Bosne 42", "Ul. Kralja Tvrtka 9", "Ul. Aleja Ljiljana 5", "Ul. Rudarska 19"];

  const makeRow = (idx, statusCode) => {
    const art = techArts[idx % techArts.length];
    const st = mpStores[idx % mpStores.length];
    const drv = DEMO_DRIVERS[idx % DEMO_DRIVERS.length];
    const isTech = art.name.includes("TV") || art.name.includes("Mašina") || art.name.includes("Frižider");
    const dayStr = String(1 + (idx % 14)).padStart(2, "0");
    const planDayStr = String(3 + (idx % 14)).padStart(2, "0");
    const vpjCode = idx % 2 === 0 ? 1022 : 1025;
    const vpjNaziv = isTech
      ? `${vpjCode} - OTP ${idx % 2 === 0 ? "Tuzla" : "Sarajevo"} Tehnika`
      : `${vpjCode + 5} - OTP ${idx % 2 === 0 ? "Tuzla" : "Sarajevo"} Namještaj`;
    return {
      Godina: 2026,
      MPJ: st.id,
      NazivMPJ: st.name,
      Grad: st.city,
      GradKupca: st.city,
      AdresaKupca: `${streets[idx % streets.length]}, ${st.city}`,
      Kupac: `Kupac #${4800 + idx}`,
      Telefon: `+387 61 ${randInt(200, 899)}-${randInt(100, 999)}`,
      Predracun: 720400 + idx,
      Narudzba: statusCode === 1 ? 810200 + idx : 0,
      Stavka: 1,
      SifraArtikla: art.code,
      NazivArtikla: art.name,
      Tip: isTech ? "Tehnika" : "Namještaj",
      TipRobeVPJ: isTech ? "OTP-Tehnika" : "OTP-Namještaj",
      VPJ: vpjCode,
      "Šifra - Naziv VPJ": vpjNaziv,
      mjestoUtovara: vpjNaziv,
      Kolicina: 1,
      Iznos: art.price,
      VrijednostKM: art.price,
      NbI: round2(art.price * 0.78),
      UkupnoNbI: round2(art.price * 0.78),
      Status: statusCode,
      Datum: `2026-10-${dayStr}`,
      DatumNarudzbe: `2026-10-${dayStr}`,
      DatumDolaskaUCM: statusCode >= 2 ? `2026-10-${dayStr}` : null,
      PlaniraniDatumIsporukeKupcu: `2026-10-${planDayStr}`,
      DatumIsporukeKupcu: statusCode === 4 ? `2026-10-${planDayStr}` : null,
      KasnjenjeDana: statusCode < 4 && idx % 6 === 0 ? randInt(2, 6) : 0,
      Vozilo: drv.truck,
      Vozac1: drv.name,
      Dostavljeno: statusCode === 4,
      Naplaceno: statusCode === 4 || idx % 2 === 0,
      Storno: statusCode === 5,
      Napomena: idx % 4 === 0 ? "Najaviti 30 min prije dostave" : "Standardna kućna dostava",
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
    const rows = Array.from({ length: 30 }, (_, i) => makeRow(i + 100, i % 6 === 0 ? 5 : 4));
    return { success: true, count: rows.length, hasMore: false, rows, source: "APEX-Demo-OTP-Archive" };
  }
  const rows = Array.from({ length: 32 }, (_, i) => makeRow(i, (i % 3) + 1));
  return {
    success: true,
    count: rows.length,
    rows,
    summary: {
      ukupnoNaloga: rows.length,
      ukupnoKM: round2(rows.reduce((s, r) => s + r.Iznos, 0)),
      kasniCount: rows.filter((r) => r.KasnjenjeDana > 0).length,
    },
    source: "APEX-Demo-OTP-Live",
  };
}

// 17. ViP 402 (100% usklađeno sa Vip402MatrixVisual: yBase / yTarget / y2025 / y2026)
function makeVip402Bucket(ulaz) {
  const otpis = Math.round(ulaz * rand(0.011, 0.024));
  const povrat = Math.round(ulaz * rand(0.008, 0.018));
  const poSum = otpis + povrat;
  const ko = Math.round(poSum * rand(0.48, 0.78));
  const poKo = poSum - ko;
  return {
    Ulaz: ulaz,
    Otpis: otpis,
    OU_Pct: round2((otpis / Math.max(1, ulaz)) * 100),
    Povrat: povrat,
    PU_Pct: round2((povrat / Math.max(1, ulaz)) * 100),
    POSum: poSum,
    POU_Pct: round2((poSum / Math.max(1, ulaz)) * 100),
    KO: ko,
    PO_KO: poKo,
    PO_KO_U_Pct: round2((poKo / Math.max(1, ulaz)) * 100),
  };
}

function makeVip402Row(id, label, ulazTarget, extra = {}) {
  const yTarget = makeVip402Bucket(ulazTarget);
  const yBase = makeVip402Bucket(Math.round(ulazTarget * rand(0.88, 0.97)));
  return {
    id,
    label,
    yBase,
    yTarget,
    y2025: yBase,
    y2026: yTarget,
    ...yTarget,
    ...extra,
  };
}

function sumVip402Buckets(rows, key) {
  const ulaz = rows.reduce((s, r) => s + Number(r[key]?.Ulaz || 0), 0);
  const otpis = rows.reduce((s, r) => s + Number(r[key]?.Otpis || 0), 0);
  const povrat = rows.reduce((s, r) => s + Number(r[key]?.Povrat || 0), 0);
  const poSum = otpis + povrat;
  const ko = rows.reduce((s, r) => s + Number(r[key]?.KO || 0), 0);
  const poKo = poSum - ko;
  return {
    Ulaz: ulaz,
    Otpis: otpis,
    OU_Pct: round2((otpis / Math.max(1, ulaz)) * 100),
    Povrat: povrat,
    PU_Pct: round2((povrat / Math.max(1, ulaz)) * 100),
    POSum: poSum,
    POU_Pct: round2((poSum / Math.max(1, ulaz)) * 100),
    KO: ko,
    PO_KO: poKo,
    PO_KO_U_Pct: round2((poKo / Math.max(1, ulaz)) * 100),
  };
}

export function getDemoVip402Data() {
  const months = ["Januar", "Februar", "Mart", "April", "Maj", "Juni", "Juli", "August", "Septembar", "Oktobar"];
  const monthCd = months.map((m, idx) => {
    const c1 = makeVip402Row(`m_${idx + 1}_1004`, "1004 - LDC Tuzla ViP", randInt(320000, 490000), { isChild: true });
    const c2 = makeVip402Row(`m_${idx + 1}_1013`, "1013 - LDC Sarajevo ViP", randInt(210000, 340000), { isChild: true });
    const children = [c1, c2];
    const yBase = sumVip402Buckets(children, "yBase");
    const yTarget = sumVip402Buckets(children, "yTarget");
    return {
      id: `m_${idx + 1}`,
      rawKey: idx + 1,
      label: `${m} 2026`,
      isParent: true,
      yBase,
      yTarget,
      y2025: yBase,
      y2026: yTarget,
      ...yTarget,
      children,
    };
  });

  const cdVip = [
    makeVip402Row("1004", "1004 - LDC Tuzla ViP", 3820000),
    makeVip402Row("1013", "1013 - LDC Sarajevo ViP", 2410000),
    makeVip402Row("1009", "1009 - DC Krajina ViP", 740000),
  ];

  const mpj = DEMO_STORES.filter((s) => s.type === "MP").slice(0, 20).map((s) =>
    makeVip402Row(String(s.id), s.fullName, randInt(85000, 340000))
  );

  const artikli = DEMO_ARTICLES.filter((a) => a.zone === "VIP").map((a) =>
    makeVip402Row(a.code, a.fullName, randInt(240000, 1120000))
  );

  const totalBase = sumVip402Buckets(cdVip, "yBase");
  const totalTarget = sumVip402Buckets(cdVip, "yTarget");
  const total = {
    id: "total",
    label: "Ukupno",
    yBase: totalBase,
    yTarget: totalTarget,
    y2025: totalBase,
    y2026: totalTarget,
    ...totalTarget,
  };

  return {
    success: true,
    data: { monthCd, cdVip, mpj, artikli, total, maxDate: "2026-10-15" },
    maxDate: "2026-10-15",
    source: "APEX-Demo-ViP402",
  };
}

// 18. ViP-KO (100% usklađeno sa VipKoPage.jsx: DobavljacNaziv, StatusKO, VPJKr, BrojKALK)
export function getDemoVipKoData() {
  const rows = DEMO_SUPPLIERS.slice(0, 8).flatMap((s, si) =>
    [0, 1, 2].map((j) => {
      const art = DEMO_ARTICLES[(si * 2 + j) % DEMO_ARTICLES.length];
      const visakKg = j === 0 ? randInt(18, 220) : 0;
      const manjakKg = j !== 0 ? randInt(25, 310) : 0;
      const vmKM = round2((visakKg - manjakKg) * art.price);
      const kreiranKo = round2(Math.abs(vmKM));
      const upl = j === 0 ? kreiranKo : round2(kreiranKo * 0.72);
      const statusKo = j === 0 ? "Zatvoreno / Naplaćeno" : j === 1 ? "U obradi KO" : "Otvoreno";
      const brojKalk = `KL-2026-${9100 + si * 10 + j}`;
      return {
        DobavljacNaziv: `${s.code} - ${s.name}`,
        StatusKO: statusKo,
        VPJKr: `${art.vpj} - LDC ${si % 2 === 0 ? "Tuzla" : "Sarajevo"}`,
        BrojKALK: brojKalk,
        "Broj KALK": brojKalk,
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
        GrupaID: art.zoneShort,
        "Status KO": statusKo,
        VisakKg: visakKg,
        ManjakKg: manjakKg,
        KoKg: visakKg - manjakKg,
        VisakManjakKM: vmKM,
        KreiranKO: kreiranKo,
        UplacenoKM: upl,
        RazlikaKM: round2(kreiranKo - upl),
      };
    })
  );
  const totalVM = round2(rows.reduce((a, b) => a + b.VisakManjakKM, 0));
  const totalKO = round2(rows.reduce((a, b) => a + b.KreiranKO, 0));
  const totalUpl = round2(rows.reduce((a, b) => a + b.UplacenoKM, 0));
  const totalRaz = round2(rows.reduce((a, b) => a + b.RazlikaKM, 0));
  const totalRow = {
    label: "Ukupno",
    VisakKg: rows.reduce((a, b) => a + b.VisakKg, 0),
    ManjakKg: rows.reduce((a, b) => a + b.ManjakKg, 0),
    KoKg: rows.reduce((a, b) => a + b.KoKg, 0),
    VisakManjakKM: totalVM,
    KreiranKO: totalKO,
    UplacenoKM: totalUpl,
    RazlikaKM: totalRaz,
  };
  return {
    success: true,
    data: rows,
    kpis: {
      TotalVisakManjak: totalVM,
      TotalKreiranKO: totalKO,
      TotalRazlika: totalRaz,
      ...totalRow,
    },
    total: totalRow,
    totalRow,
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

// 19. Zapisnici (100% usklađeno sa ZapisniciPage.jsx: vpjList, rawCross { ambRoba, razlog, vpj, stavki, kolicina, nv }, pjList, artikalList)
export function getDemoZapisniciData() {
  const vpjList = ["1001 TZ-Preh", "1004 TZ-ViP", "1005 TZ-Svj", "1011 TZ-Min", "1024 SA-LDC"];
  const razlozi = [
    "Manjak pri prijemu",
    "Oštećena ambalaža",
    "Kratak rok trajanja",
    "Zamjena artikla",
    "Višak na isporuci",
    "Pogrešna deklaracija",
  ];
  const rawCross = [];
  for (const ambRoba of ["Roba", "Amb"]) {
    for (const razlog of razlozi) {
      for (const vpj of vpjList) {
        if (ambRoba === "Amb" && (razlog === "Kratak rok trajanja" || razlog === "Pogrešna deklaracija")) continue;
        const stavki = randInt(2, 18);
        const kolicina = stavki * randInt(4, 24);
        const nv = round2(kolicina * (ambRoba === "Amb" ? 6.5 : rand(4.2, 18.5)));
        rawCross.push({ ambRoba, razlog, vpj, stavki, kolicina, nv });
      }
    }
  }
  const pjList = DEMO_STORES.filter((s) => s.type === "MP").slice(0, 20).map((s) => {
    const stavki = randInt(4, 28);
    const kolicina = stavki * randInt(6, 18);
    return {
      name: s.fullName,
      stavki,
      kolicina,
      nv: round2(kolicina * rand(5.5, 14.2)),
    };
  }).sort((a, b) => b.nv - a.nv);

  const artikalList = DEMO_ARTICLES.slice(0, 20).map((a) => {
    const stavki = randInt(3, 19);
    const kolicina = stavki * randInt(5, 22);
    return {
      name: a.fullName,
      stavki,
      kolicina,
      nv: round2(kolicina * a.price * 0.78),
    };
  }).sort((a, b) => b.nv - a.nv);

  return {
    success: true,
    data: {
      rawCross,
      vpjList,
      ambRobaList: ["Roba", "Amb"],
      razlogList: razlozi,
      pjList,
      artikalList,
      maxDate: "2026-10-15",
    },
    maxDate: "2026-10-15",
  };
}

// 20. Deklarisanje (100% usklađeno sa DeklarisanjePage.jsx)
export function getDemoDeklarisanjeData() {
  const lokacije = ["LDC Tuzla — Linija 1", "LDC Tuzla — Linija 2", "LDC Sarajevo — Sektor A"];
  const grupovodje = ["A. Softić", "D. Kovačević", "M. Hasanović"];
  const rows = DEMO_ARTICLES.slice(0, 24).map((a, i) => {
    const kol = randInt(1400, 9800);
    const min = randInt(55, 240);
    const komH = Math.round((kol / min) * 60);
    const ucinak = round1((komH / 1800) * 100);
    return {
      Datum: `2026-10-${String(1 + (i % 14)).padStart(2, "0")}`,
      "Lokacija Deklarisanja": lokacije[i % lokacije.length],
      "Grupovođa": grupovodje[i % grupovodje.length],
      Deklarant: DEMO_PICKERS[i % DEMO_PICKERS.length],
      "Angažman": i % 3 === 0 ? "Eksterni tim" : "Interni tim",
      Artikal: a.code,
      "Šifra - Naziv Artikla": a.fullName,
      "Gr.1": a.gr1,
      "Gr.3": a.gr3,
      Frekvencija: randInt(1, 6),
      Kolicina: kol,
      VrijemeMin: min,
      KomH: komH,
      Kompleksnost: randInt(1, 4),
      Ucinak: ucinak,
      VrijednostPlus: round2(kol * 0.045),
      VrijednostMinus: round2(kol * 0.006),
      VrijednostTotal: round2(kol * 0.039),
      "Očekivani kom/h": 1800,
    };
  });
  const totalKol = rows.reduce((s, r) => s + r.Kolicina, 0);
  const totalMin = rows.reduce((s, r) => s + r.VrijemeMin, 0);
  const totalVrijednost = round2(rows.reduce((s, r) => s + r.VrijednostTotal, 0));
  const avgKomH = Math.round((totalKol / totalMin) * 60);
  const avgUcinak = round1(rows.reduce((s, r) => s + r.Ucinak, 0) / rows.length);
  const totalRow = {
    label: "Ukupno",
    Frekvencija: rows.reduce((s, r) => s + r.Frekvencija, 0),
    Kolicina: totalKol,
    VrijemeMin: totalMin,
    KomH: avgKomH,
    Kompleksnost: 2,
    Ucinak: avgUcinak,
    VrijednostPlus: round2(rows.reduce((s, r) => s + r.VrijednostPlus, 0)),
    VrijednostMinus: round2(rows.reduce((s, r) => s + r.VrijednostMinus, 0)),
    VrijednostTotal: totalVrijednost,
  };
  return {
    success: true,
    data: rows,
    kpis: {
      TotalKolicina: totalKol,
      AvgUcinak: avgUcinak,
      TotalVrijednost: totalVrijednost,
    },
    total: totalRow,
    totalRow,
    maxDate: "2026-10-15",
  };
}

// 21. Distribution Plan (100% usklađeno sa distribution-plan.json)
export function getDemoDistributionPlan() {
  const programs = [
    { program: "Prehrana & Pića", regime: "Ambijent", zone: "P", source: "1001" },
    { program: "Svježe & Mliječno", regime: "Plus (+4°C)", zone: "S", source: "1005" },
    { program: "Voće i Povrće", regime: "ViP (+8°C)", zone: "V", source: "1004" },
    { program: "Zamrznuti Program", regime: "Minus (-18°C)", zone: "Z", source: "1011" },
  ];
  const rows = [];
  let idx = 1;
  DEMO_STORES.filter((s) => s.type === "MP").forEach((s) => {
    programs.forEach((p, pi) => {
      const freq = pi === 0 ? 5 : pi === 1 ? 6 : pi === 2 ? 6 : 2;
      rows.push({
        id: `dp-${idx++}`,
        ldc: s.region,
        pjCode: s.id,
        pjName: s.name,
        pjFull: s.fullName,
        city: s.city,
        route: `R-${s.skrLdc}-${String((s.id % 12) + 1).padStart(2, "0")}`,
        source: p.source,
        regime: p.regime,
        zone: p.zone,
        program: p.program,
        pon: freq >= 5 ? "06:00" : "-",
        uto: freq >= 2 ? "06:30" : "-",
        sri: freq >= 5 ? "06:00" : "-",
        cet: freq >= 5 ? "06:30" : "-",
        pet: freq >= 2 ? "06:00" : "-",
        sub: freq >= 6 ? "07:00" : "-",
        weeklyFrequency: freq,
      });
    });
  });
  return rows;
}

// 22. TV Komandni Centar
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
