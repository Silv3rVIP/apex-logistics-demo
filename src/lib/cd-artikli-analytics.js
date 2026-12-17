/**
 * Napredna logistička analitika, validacija konzistentnosti, ABC-XYZ klasifikacija,
 * volumetrijska efikasnost, WMS slotting i kalkulacije eliminacije rifuza za CD-Artikle
 * Centralna distribucija (CD) Logistika Apex
 */

/**
 * 1. Validacija logičke konzistentnosti matičnih logističkih podataka artikla
 * Fokusirana isključivo na kvalitet i potpunost matičnih podataka:
 * - Postojanje svih obaveznih logističkih parametara (KOL_TP, Težina TP, TP na PAL, Težina PAL)
 * - Neslaganje težine palete u odnosu na broj i težinu paketa (teorijska masa)
 * - Nelogični odnosi pojedinačnih komada u paketu i paleti
 * (Napomena: Težinska upozorenja poput preteškog TP > 35 kg ili teške palete > 1.200 kg su operativna i pripadaju koloni Teretni Profil)
 *
 * @param {Object} row - Red artikla
 * @returns {Object} { hasAnomaly, hasMasterDataAnomaly, isMissingData, isWeightMismatch, isHeavyPackage, isOverweightPallet, hasWeightWarning, issues, masterDataIssues, weightWarnings, severity, missingFields }
 */
export function validateLogisticsConsistency(row) {
  if (!row) {
    return {
      hasAnomaly: true,
      hasMasterDataAnomaly: true,
      isMissingData: true,
      isWeightMismatch: false,
      isRatioAnomaly: false,
      isHeavyPackage: false,
      isOverweightPallet: false,
      hasWeightWarning: false,
      issues: ["Nema podataka"],
      masterDataIssues: ["Nema podataka"],
      weightWarnings: [],
      severity: "high",
      missingFields: ["KOL_TP", "Težina TP", "TP na PAL", "Težina PAL"],
    };
  }

  const kolTp = Number(row.KolTP || 0);
  const tezinaTp = Number(row.TezinaTP || 0);
  const tpNaPal = Number(row.TpNaPal || 0);
  const tezinaPal = Number(row.TezinaPal || 0);

  const missingFields = [];
  if (kolTp <= 0) missingFields.push("KOL_TP (kom u paketu)");
  if (tezinaTp <= 0) missingFields.push("Težina TP (kg)");
  if (tpNaPal <= 0) missingFields.push("TP na PAL (paketa na paleti)");
  if (tezinaPal <= 0) missingFields.push("Težina PAL (kg)");

  const isMissingData = missingFields.length > 0;
  const masterDataIssues = [];
  const issues = [];

  if (isMissingData) {
    const msg = `Nedostaju matični podaci: ${missingFields.join(", ")}`;
    masterDataIssues.push(msg);
    issues.push(msg);
  }

  // 1.1 Težinska upozorenja (pretežak transportni paket > 35 kg i preteška paleta > 1.200 kg)
  // Prema zahtjevu, ova upozorenja se prikazuju u koloni Teretni Profil
  const isHeavyPackage = tezinaTp > 35;
  const isOverweightPallet = tezinaPal > 1200;
  const hasWeightWarning = isHeavyPackage || isOverweightPallet;
  const weightWarnings = [];

  if (isHeavyPackage) {
    const wMsg = `Pretežak transportni paket (${tezinaTp.toFixed(1)} kg > 35 kg limit za ručnu manipulaciju)`;
    weightWarnings.push(wMsg);
  }

  if (isOverweightPallet) {
    const wMsg = `Preteška paleta (${tezinaPal.toFixed(0)} kg > 1.200 kg standardni regalni limit)`;
    weightWarnings.push(wMsg);
  }

  // 1.2 Provjera konzistentnosti mase palete u odnosu na teorijsku masu sadržaja (matični podaci)
  let isWeightMismatch = false;
  if (tezinaTp > 0 && tpNaPal > 0 && tezinaPal > 0) {
    const theoreticalProductWeight = tezinaTp * tpNaPal;
    // Masa palete mora biti bar jednaka masi proizvoda + minimalna tara palete (15 kg),
    // uz dozvoljenu toleranciju od 25% na pakovanje/foliju
    const minExpectedPalletWeight = theoreticalProductWeight * 0.75;
    const maxExpectedPalletWeight = theoreticalProductWeight * 1.35 + 40; // max tara drvene palete i ambalaže

    if (tezinaPal < minExpectedPalletWeight) {
      isWeightMismatch = true;
      const mMsg = `Masa palete (${tezinaPal.toFixed(0)} kg) je nerealno manja od sume paketa (${theoreticalProductWeight.toFixed(0)} kg)`;
      masterDataIssues.push(mMsg);
      issues.push(mMsg);
    } else if (tezinaPal > maxExpectedPalletWeight && theoreticalProductWeight > 50) {
      isWeightMismatch = true;
      const mMsg = `Masa palete (${tezinaPal.toFixed(0)} kg) znatno premašuje sumu paketa (${theoreticalProductWeight.toFixed(0)} kg)`;
      masterDataIssues.push(mMsg);
      issues.push(mMsg);
    }
  }

  // 1.3 Nelogičan odnos broja komada (npr. TP na PAL = 1, a težina palete 500 kg)
  let isRatioAnomaly = false;
  if (tpNaPal === 1 && kolTp > 1 && tezinaPal > 100 && tezinaTp < 10) {
    isRatioAnomaly = true;
    const rMsg = "Sumnjiv unos: unesen samo 1 paket na paleti uz veliku masu palete";
    masterDataIssues.push(rMsg);
    issues.push(rMsg);
  }

  // Kolona Status podataka je namijenjena isključivo za kontrolu matičnih podataka
  const hasMasterDataAnomaly = isMissingData || isWeightMismatch || isRatioAnomaly;
  const hasAnomaly = hasMasterDataAnomaly;

  let severity = "ok";
  if (isMissingData) {
    severity = "high";
  } else if (isWeightMismatch || isRatioAnomaly) {
    severity = "medium";
  }

  return {
    hasAnomaly,
    hasMasterDataAnomaly,
    isMissingData,
    isWeightMismatch,
    isHeavyPackage,
    isOverweightPallet,
    hasWeightWarning,
    weightWarnings,
    isRatioAnomaly,
    issues,
    masterDataIssues,
    severity,
    missingFields,
  };
}

/**
 * 2. Preporuka skladišnog režima i lokacije (Cross-Dock vs. Regalni Picking vs. Polični Picking)
 * Bazirano na logističkom formatu otpreme, volumenu i frekvenciji naloga:
 * - Cross-Dock: Dominantno paletne isporuke prema MP (> 70% ili veliki broj punih paleta)
 * - Regalni Picking: Standardna paketna distribucija iz paletnog regala
 * - Polični Picking: Visok udio rifuznog izdavanja (ispod TP)
 * - Sporoobrtno / Tampon: Mali broj aktivnih mjeseci u godini
 *
 * @param {Object} row - Red artikla
 * @returns {Object} { regime, code, badgeClass, icon, description }
 */
export function computeRecommendedStorageRegime(row) {
  if (!row) {
    return {
      regime: "Nedefinisano",
      code: "UNKNOWN",
      badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      description: "Nema podataka za procjenu režima.",
    };
  }

  const izlazPaletno = Number(row.IzlazPaletno || 0);
  const izlazPaketno = Number(row.IzlazPaketno || 0);
  const izlazRifuzno = Number(row.IzlazRifuzno || 0);
  const brojPaleta = Number(row.BrojPaleta || 0);
  const brojMjeseci = Number(row.BrojMjeseci || 0);

  // Sporoobrtni / sezonski artikli
  if (brojMjeseci > 0 && brojMjeseci <= 2 && brojPaleta < 5) {
    return {
      regime: "Sporoobrtno / Tampon",
      code: "SLOW",
      badgeClass: "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700",
      description: "Artikal sa rijetkim izlazom (1-2 mjeseca godišnje). Skladištiti u viši tampon regal.",
    };
  }

  // Cross-Dock: artikal izlazi u punim paletama
  if (izlazPaletno >= 70 || (brojPaleta >= 40 && izlazPaletno >= 50)) {
    return {
      regime: "Cross-Dock (Direktan tranzit)",
      code: "CROSS_DOCK",
      badgeClass: "bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-900 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700",
      description: "Visok udio punih paleta. Optimalno za direktni cross-docking bez smještanja u regal.",
    };
  }

  // Polični / Mezanin picking: Visoko učešće komadnog/rifuznog izlaza
  if (izlazRifuzno >= 30 || row.DominantniFormat === "Rifuzno") {
    return {
      regime: "Polični Picking (Flow-rack)",
      code: "SHELF_PICK",
      badgeClass: "bg-amber-100/80 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-700",
      description: "Često komadno naručivanje ispod paketa. Zahtijeva polični regal ili mezanin picking zonu.",
    };
  }

  // Standardni paketni picking iz nultog/prvog nivoa regala
  return {
    regime: "Regalni Paketni Picking",
    code: "RACK_PICK",
    badgeClass: "bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700",
    description: "Standardni nivo paletnog komisioniranja iz donjih etaža regala.",
  };
}

/**
 * 3. Optimizacija transporta & iskorištenost paleta (Volumetrijska efikasnost & Težinska upozorenja)
 * Analizira specifičnu teretnu klasu i težinska upozorenja:
 * - Pretežak transportni paket (> 35 kg): Ergonomski limit ručne manipulacije
 * - Preteška paleta (> 1.200 kg): Regalni limit standardnih paletnih regala
 * - Teški teret (Gusti): > 700 kg po paleti (ograničenje je masa kamiona 24t / 33 palete = 727 kg)
 * - Voluminozni teret ("Vožnja zraka"): < 280 kg po paleti (šleper vozi prazan prostor, nizak obrt mase)
 * - Optimalan teret: 280 - 700 kg po paleti
 *
 * @param {Object} row - Red artikla
 * @returns {Object} Teretni profil, procjena volumena, težinska upozorenja i indikator šlepera
 */
export function computeCargoAndTransportEfficiency(row) {
  if (!row) {
    return {
      code: "UNKNOWN",
      label: "Nepoznato",
      shortLabel: "-",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
      palletWeight: 0,
      weightUtilPct: 0,
      annualTruckloads: 0,
      isAirShipper: false,
      isHeavyPackage: false,
      isOverweightPallet: false,
      hasWeightWarning: false,
      weightWarnings: [],
      description: "Nema podataka za analizu.",
    };
  }

  const tezinaPal = Number(row.TezinaPal || 0);
  const tezinaTp = Number(row.TezinaTP || 0);
  const tpNaPal = Number(row.TpNaPal || 0);
  const brojPaleta = Number(row.BrojPaleta || 0);

  const effectiveWeight = tezinaPal > 0 ? tezinaPal : (tezinaTp > 0 && tpNaPal > 0 ? tezinaTp * tpNaPal + 20 : 0);
  const annualTruckloads = brojPaleta > 0 ? brojPaleta / 33 : 0;
  const weightUtilPct = Math.min(100, (effectiveWeight / 1000) * 100);

  // Težinska upozorenja (pretežak TP > 35 kg i preteška paleta > 1.200 kg)
  const isHeavyPackage = tezinaTp > 35;
  const isOverweightPallet = (tezinaPal > 1200) || (effectiveWeight > 1200);
  const hasWeightWarning = isHeavyPackage || isOverweightPallet;

  const weightWarnings = [];
  if (isHeavyPackage) {
    weightWarnings.push(`Pretežak transportni paket (${tezinaTp.toFixed(1)} kg > 35 kg limit za ručnu manipulaciju)`);
  }
  if (isOverweightPallet) {
    weightWarnings.push(`Preteška paleta (${(tezinaPal || effectiveWeight).toFixed(0)} kg > 1.200 kg standardni regalni limit)`);
  }

  if (effectiveWeight <= 0 && tezinaTp <= 0) {
    return {
      code: "NO_DATA",
      label: "Bez podataka",
      shortLabel: "-",
      badgeClass: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700",
      palletWeight: 0,
      weightUtilPct: 0,
      annualTruckloads,
      isAirShipper: false,
      isHeavyPackage: false,
      isOverweightPallet: false,
      hasWeightWarning: false,
      weightWarnings: [],
      description: "Nedostaje težina palete ili paketa u matičnim podacima.",
    };
  }

  // 1. Težinska upozorenja imaju primarni značaj u teretnom profilu
  if (isHeavyPackage && isOverweightPallet) {
    return {
      code: "OVERWEIGHT_BOTH",
      label: "Pretežak TP & Paleta",
      shortLabel: "⚠️ TP+PAL",
      badgeClass: "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30",
      palletWeight: effectiveWeight,
      weightUtilPct,
      annualTruckloads,
      isAirShipper: false,
      isHeavyPackage,
      isOverweightPallet,
      hasWeightWarning: true,
      weightWarnings,
      description: `Pretežak transportni paket (${tezinaTp.toFixed(1)} kg > 35 kg) i preteška paleta (${(tezinaPal || effectiveWeight).toFixed(0)} kg > 1.200 kg). Zahtijeva timsko dizanje i ojačanu regalnu nosivost.`,
    };
  }

  if (isOverweightPallet) {
    return {
      code: "OVERWEIGHT_PALLET",
      label: "Teška paleta (> 1.200 kg)",
      shortLabel: "⚠️ Teška paleta",
      badgeClass: "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30",
      palletWeight: effectiveWeight,
      weightUtilPct,
      annualTruckloads,
      isAirShipper: false,
      isHeavyPackage,
      isOverweightPallet,
      hasWeightWarning: true,
      weightWarnings,
      description: `Preteška paleta (${(tezinaPal || effectiveWeight).toFixed(0)} kg > 1.200 kg standardni regalni limit). Prekoračuje standardnu nosivost paletnih regala. Preporučuje se smještanje na nulti nivo (podno) ili ojačani regal.`,
    };
  }

  if (isHeavyPackage) {
    return {
      code: "HEAVY_PACKAGE",
      label: "Pretežak TP (> 35 kg)",
      shortLabel: "⚠️ Pretežak TP",
      badgeClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
      palletWeight: effectiveWeight,
      weightUtilPct,
      annualTruckloads,
      isAirShipper: false,
      isHeavyPackage,
      isOverweightPallet: false,
      hasWeightWarning: true,
      weightWarnings,
      description: `Pretežak transportni paket (${tezinaTp.toFixed(1)} kg > 35 kg limit za ručnu manipulaciju). Prema standardima zaštite na radu u skladištu zahtijeva timski rad ili mehanizaciju.`,
    };
  }

  // 2. Standardni profili volumetrijske gustoće (bez težinskih prekoračenja)
  // Voluminozni teret (Laki teret - "Vožnja zraka")
  if (effectiveWeight < 280) {
    return {
      code: "BULKY",
      label: "Voluminozni (Zrak)",
      shortLabel: "Zrak",
      badgeClass: "bg-sky-100/80 dark:bg-sky-950/70 text-sky-900 dark:text-sky-300 border-sky-300 dark:border-sky-700",
      palletWeight: effectiveWeight,
      weightUtilPct,
      annualTruckloads,
      isAirShipper: true,
      isHeavyPackage: false,
      isOverweightPallet: false,
      hasWeightWarning: false,
      weightWarnings: [],
      description: `Lagan i voluminozan teret (${effectiveWeight.toFixed(0)} kg/pal). Šleper popunjava kubikažu uz malu tonažu (cca ${(effectiveWeight * 33 / 1000).toFixed(1)} tona od 24t). Preporučiti veće slaganje u visinu ili konsolidaciju.`,
    };
  }

  // Teški teret (Gusti teret)
  if (effectiveWeight > 700) {
    return {
      code: "HEAVY",
      label: "Teški teret",
      shortLabel: "Teški",
      badgeClass: "bg-purple-100/80 dark:bg-purple-950/70 text-purple-900 dark:text-purple-300 border-purple-300 dark:border-purple-700",
      palletWeight: effectiveWeight,
      weightUtilPct,
      annualTruckloads,
      isAirShipper: false,
      isHeavyPackage: false,
      isOverweightPallet: false,
      hasWeightWarning: false,
      weightWarnings: [],
      description: `Gusti teret visoke mase (${effectiveWeight.toFixed(0)} kg/pal). Kamion dostiže osovinski i težinski limit (24t) prije kubikaže. Paziti na raspored tereta.`,
    };
  }

  // Optimalan balans
  return {
    code: "BALANCED",
    label: "Optimalan profil",
    shortLabel: "Optimalan",
    badgeClass: "bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700",
    palletWeight: effectiveWeight,
    weightUtilPct,
    annualTruckloads,
    isAirShipper: false,
    isHeavyPackage: false,
    isOverweightPallet: false,
    hasWeightWarning: false,
    weightWarnings: [],
    description: `Uravnotežena masa i volumen (${effectiveWeight.toFixed(0)} kg/pal). Odlična iskoristivost voznog parka i standardnih regala.`,
  };
}

/**
 * 4. Kalkulator potrebnih paletnih mjesta & WMS Slotting (Nivoi regala 0 - 5)
 * Izračunava dinamički dnevni/sedmični obrt, potreban broj picking i tampon lokacija,
 * te preporučuje optimalnu visinsku etažu u regalnom sistemu.
 *
 * @param {Object} row - Red artikla
 * @param {string} abcClass - ABC Pareto klasa (A, B, C)
 * @param {string} xyzClass - XYZ Pareto klasa (X, Y, Z)
 * @returns {Object} Paletni kapaciteti, picking mjesta, tampon mjesta i preporučeni WMS nivo
 */
export function computePalletSlottingAndCapacity(row, abcClass = "C", xyzClass = "Z") {
  if (!row) {
    return {
      dailyPallets: 0,
      weeklyPallets: 0,
      pickingSpots: 0,
      bufferSpots: 0,
      totalSpots: 0,
      rackLevel: "Nivo 1-2 (Redovni)",
      rackLevelCode: "L1_2",
      badgeClass: "bg-slate-100 text-slate-700",
      description: "Nema podataka.",
    };
  }

  const annualPallets = Number(row.BrojPaleta || 0);
  const activeMonths = Number(row.BrojMjeseci || 12);
  // Dnevni izlaz preračunat na bazi radnih dana (cca 25 radnih dana mjesečno)
  const workingDays = Math.max(30, activeMonths * 25);
  const dailyPallets = annualPallets > 0 ? annualPallets / workingDays : 0;
  const weeklyPallets = dailyPallets * 6;

  // Dani sigurnosne zalihe u skladištu prema ABC klasi
  let safetyDays = 14;
  if (abcClass === "A") safetyDays = 7;
  else if (abcClass === "B") safetyDays = 14;
  else safetyDays = 21;

  // Broj lokacija u picking etaži
  let pickingSpots = 1;
  if (weeklyPallets >= 15) {
    pickingSpots = 3; // Ultra brzi artikli
  } else if (weeklyPallets >= 5) {
    pickingSpots = 2; // Brzi artikli (dupli picking front)
  } else if (annualPallets < 3 && activeMonths <= 2) {
    pickingSpots = 0; // Sezonski/tamponski bez stalnog picking mjesta
  }

  // Broj lokacija u tampon regalima (viši nivoi)
  const bufferSpots = Math.max(0, Math.ceil(dailyPallets * safetyDays) - (pickingSpots > 0 ? 1 : 0));
  const totalSpots = pickingSpots + bufferSpots;

  // WMS Slotting etaža (visinski nivo)
  // Nivo 0 (Picking tunel / Prizemlje): samo najbrži artikli sa frekventnim ručnim zahvatima (X ili visoki A)
  // Nivo 1-2: Standardni brzi picking regal
  // Nivo 3-5: Tampon / rezervna skladišna zaliha i spori C/Z artikli
  let rackLevel = "Nivo 1-2 (Redovni picking)";
  let rackLevelCode = "L1_2";
  let badgeClass = "bg-blue-100/80 dark:bg-blue-950/70 text-blue-900 dark:text-blue-300 border-blue-300 dark:border-blue-700";
  let description = "Standardni donji nivo paletnog regala za redovno komisioniranje.";

  if (xyzClass === "X" || (abcClass === "A" && weeklyPallets >= 4)) {
    rackLevel = "Nivo 0 (Picking tunel)";
    rackLevelCode = "L0";
    badgeClass = "bg-rose-100/80 dark:bg-rose-950/70 text-rose-900 dark:text-rose-300 border-rose-300 dark:border-rose-700";
    description = "Prizemni nivo bez penjanja viljuškara. Minimalan hod komisionara za artikle sa najvišim fizičkim obrtom.";
  } else if (abcClass === "C" || xyzClass === "Z" || (activeMonths <= 3 && annualPallets < 10)) {
    rackLevel = "Nivo 3-5 (Visoki tampon)";
    rackLevelCode = "L3_5";
    badgeClass = "bg-slate-100/80 dark:bg-slate-800/70 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700";
    description = "Gornje etaže regala. Čuvanje zalihe i sporoobrtnih artikala uz povremenu dopunu picking fronta.";
  }

  return {
    dailyPallets,
    weeklyPallets,
    pickingSpots,
    bufferSpots,
    totalSpots: Math.max(1, totalSpots),
    rackLevel,
    rackLevelCode,
    badgeClass,
    description,
    safetyDays,
  };
}

/**
 * 5. Komercijala & Eliminacija rifuznog komisioniranja
 * Detektuje artikle sa visokim učešćem komadnog naručivanja ispod transportnog paketa,
 * procjenjuje izgubljene radne sate komisionara i predlaže uvođenje MOQ-a.
 *
 * @param {Object} row - Red artikla
 * @returns {Object} Rifuz analitika, ušteđeni sati i komercijalna preporuka
 */
export function computeRifuzAndMoqAnalytics(row) {
  if (!row) {
    return {
      hasRifuzAlarm: false,
      isCriticalRifuz: false,
      rifuzPct: 0,
      brojRifuzno: 0,
      plRifuzno: 0,
      hoursSavedAnnual: 0,
      costSavedKm: 0,
      recommendation: "Nema podataka.",
      actionLabel: "Nema akcije",
    };
  }

  const kolTp = Number(row.KolTP || 0);
  const brojRifuzno = Number(row.BrojRifuzno || 0);
  const izlazRifuzno = Number(row.IzlazRifuzno || 0);
  const plRifuzno = Number(row.PL_Rifuzno || 0);

  // Rifuzni alarm se aktivira ako artikal ima transportni paket (> 1),
  // ali poslovnice naručuju komadno tako da je RIF >= 15% naloga ili > 100 komada
  const hasRifuzAlarm = kolTp > 1 && (izlazRifuzno >= 15 || brojRifuzno >= 100);
  const isCriticalRifuz = kolTp > 1 && (izlazRifuzno >= 30 || brojRifuzno >= 500);

  // Prosječna ušteda vremena: komisioniranje 1 komada iz otvorenog kartona traje cca 15-20 sekundi
  // više u odnosu na preuzimanje cijelog zatvorenog kartona (traženje, otvaranje kutije, brojanje, pakovanje)
  const secondsPerRifuzLine = 20;
  const hoursSavedAnnual = plRifuzno > 0 ? (plRifuzno * secondsPerRifuzLine) / 3600 : (brojRifuzno * 12) / 3600;
  // Prosječna radna satnica skladišnog radnika sa doprinosima (cca 12.50 KM/h)
  const hourlyRateKm = 12.50;
  const costSavedKm = hoursSavedAnnual * hourlyRateKm;

  let recommendation = "Format otpreme je uredan. Nema izraženog rifuznog komisioniranja.";
  let actionLabel = "Uredno";

  if (isCriticalRifuz) {
    actionLabel = "Kritičan rifuz";
    if (kolTp > 24) {
      recommendation = `Izrazito visok rifuz (${izlazRifuzno.toFixed(0)}%). Karton je prevelik (${kolTp} kom). Preporučiti dobavljaču manje među-pakovanje (Inner pack npr. 6 ili 12 kom) kako male radnje ne bi raspakivale kutije.`;
    } else {
      recommendation = `Kritično komadno naručivanje (${izlazRifuzno.toFixed(0)}% naloga, ${brojRifuzno.toLocaleString("bs-BA")} kom van paketa). Uvesti striktni MOQ = 1 TP (${kolTp} kom) u ERP-u za sve prodavnice.`;
    }
  } else if (hasRifuzAlarm) {
    actionLabel = "Preporučen MOQ";
    recommendation = `Učestalo komadno naručivanje (${izlazRifuzno.toFixed(0)}% naloga). Komercijala treba aktivirati zaokruživanje narudžbe na puni transportni paket (${kolTp} kom).`;
  }

  return {
    hasRifuzAlarm,
    isCriticalRifuz,
    rifuzPct: izlazRifuzno,
    brojRifuzno,
    plRifuzno,
    hoursSavedAnnual,
    costSavedKm,
    recommendation,
    actionLabel,
  };
}

/**
 * 6. What-If Simulator: Proračun scenarija promjene logističkih parametara
 * Simulira promjenu broja paketa na paleti (TpNaPal), promjenu komada u paketu (KolTP)
 * ili stepen eliminacije rifuznog komisioniranja.
 *
 * @param {Object} row - Izvorni artikal
 * @param {Object} params - { simTpNaPal, simKolTp, simRifuzReductionPct }
 * @returns {Object} Rezultati simulacije sa razlikama i uštedama
 */
export function simulateWhatIfScenario(row, params = {}) {
  if (!row) return null;

  const originalKolTp = Number(row.KolTP || 0);
  const originalTezinaTp = Number(row.TezinaTP || 0);
  const originalTpNaPal = Number(row.TpNaPal || 0);
  const originalTezinaPal = Number(row.TezinaPal || 0);
  const originalPaleta = Number(row.BrojPaleta || 0);
  const originalPrKol = Number(row.PrKol || 0);
  const originalPrPak = Number(row.PrPak !== undefined ? row.PrPak : (originalKolTp > 0 ? originalPrKol / originalKolTp : 0));
  const plRifuzno = Number(row.PL_Rifuzno || 0);

  // Simulirani parametri
  const simTpNaPal = Number(params.simTpNaPal ?? originalTpNaPal);
  const simKolTp = Number(params.simKolTp ?? originalKolTp);
  const simRifuzReductionPct = Number(params.simRifuzReductionPct ?? 100); // 100% = potpuna eliminacija

  // Proračun novog broja paketa i paleta
  const simPrPak = simKolTp > 0 ? originalPrKol / simKolTp : originalPrPak;
  const simPaleta = simTpNaPal > 0 ? Math.ceil(simPrPak / simTpNaPal) : originalPaleta;

  const deltaPaleta = originalPaleta - simPaleta;
  const deltaTruckloads = deltaPaleta / 33;

  // Proračun nove mase palete
  const unitWeight = originalKolTp > 0 && originalTezinaTp > 0 ? originalTezinaTp / originalKolTp : 0;
  const simTezinaTp = unitWeight > 0 ? unitWeight * simKolTp : originalTezinaTp;
  const simTezinaPal = simTpNaPal > 0 && simTezinaTp > 0 ? simTpNaPal * simTezinaTp + 20 : originalTezinaPal;

  const isOverweightRisk = simTezinaPal > 1200;

  // Ušteda u satima rada skladištara
  const secondsPerRifuzLine = 20;
  const hoursSavedRifuz = plRifuzno > 0 ? (plRifuzno * (simRifuzReductionPct / 100) * secondsPerRifuzLine) / 3600 : 0;
  const costSavedRifuzKm = hoursSavedRifuz * 12.50;

  // Procjena transportne uštede (prosječna cijena tura šlepera npr. 250 KM)
  const truckloadCostKm = 250;
  const transportCostSavedKm = deltaTruckloads > 0 ? deltaTruckloads * truckloadCostKm : 0;
  const totalCostSavedKm = costSavedRifuzKm + transportCostSavedKm;

  return {
    original: {
      tpNaPal: originalTpNaPal,
      kolTp: originalKolTp,
      paleta: originalPaleta,
      prPak: originalPrPak,
      tezinaPal: originalTezinaPal,
    },
    simulated: {
      tpNaPal: simTpNaPal,
      kolTp: simKolTp,
      paleta: simPaleta,
      prPak: simPrPak,
      tezinaPal: simTezinaPal,
      isOverweightRisk,
    },
    savings: {
      deltaPaleta,
      deltaTruckloads,
      hoursSavedRifuz,
      costSavedRifuzKm,
      transportCostSavedKm,
      totalCostSavedKm,
    },
  };
}

/**
 * 7. ABC / XYZ Pareto analiza artikala po logističkom volumenu i vrijednosti
 * - ABC po finansijskoj vrijednosti izlaza (PrNbI):
 *   A = top 80% kumulativnog prometa
 *   B = sljedećih 15% (80% - 95%)
 *   C = zadnjih 5% (95% - 100%)
 *
 * - XYZ po logističkom manipulativnom volumenu (PrPak - transportni paketi):
 *   X = top 70% fizičkog protoka paketa (najbrži obrt u skladištu)
 *   Y = sljedećih 20% (70% - 90%)
 *   Z = zadnjih 10% (90% - 100%)
 *
 * @param {Array<Object>} rows - Svi redovi
 * @returns {Array<Object>} Obogaćeni redovi sa svim analitičkim modulima
 */
export function computeAbcXyzClassification(rows) {
  if (!rows || !rows.length) return [];

  const hasPrecomputed = Boolean(rows[0]?.AbcClass || rows[0]?.abcClass);

  let totalPrNbI = 0;
  let totalPrPak = 0;
  const abcMap = hasPrecomputed ? null : new Map();
  const xyzMap = hasPrecomputed ? null : new Map();

  if (hasPrecomputed) {
    // Brza putanja: ABC i XYZ su već izračunati u SQL Serveru (0ms sortiranja)
    for (let i = 0; i < rows.length; i++) {
      totalPrNbI += Math.max(0, Number(rows[i].PrNbI || 0));
    }
  } else {
    // Klasična fallback putanja: računanje Pareto ABC i XYZ sortiranjem
    rows.forEach((r) => {
      totalPrNbI += Math.max(0, Number(r.PrNbI || 0));
      const prPak = Number(r.PrPak !== undefined ? r.PrPak : (r.KolTP > 0 ? (r.PrKol / r.KolTP) : 0));
      totalPrPak += Math.max(0, prPak);
    });

    // Sortiranje za ABC po vrijednosti (PrNbI)
    const rowsSortedByValue = [...rows].sort((a, b) => Number(b.PrNbI || 0) - Number(a.PrNbI || 0));
    let runningSumNbI = 0;

    rowsSortedByValue.forEach((r) => {
      const val = Math.max(0, Number(r.PrNbI || 0));
      runningSumNbI += val;
      const share = totalPrNbI > 0 ? runningSumNbI / totalPrNbI : 1;

      let abc = "C";
      if (share <= 0.8) {
        abc = "A";
      } else if (share <= 0.95) {
        abc = "B";
      }
      abcMap.set(r.ArtikalSifra, abc);
    });

    // Sortiranje za XYZ po fizičkom volumenu (PrPak)
    const rowsSortedByVolume = [...rows].sort((a, b) => {
      const valA = Number(a.PrPak !== undefined ? a.PrPak : (a.KolTP > 0 ? (a.PrKol / a.KolTP) : 0));
      const valB = Number(b.PrPak !== undefined ? b.PrPak : (b.KolTP > 0 ? (b.PrKol / b.KolTP) : 0));
      return valB - valA;
    });

    let runningSumPak = 0;

    rowsSortedByVolume.forEach((r) => {
      const pak = Math.max(0, Number(r.PrPak !== undefined ? r.PrPak : (r.KolTP > 0 ? (r.PrKol / r.KolTP) : 0)));
      runningSumPak += pak;
      const share = totalPrPak > 0 ? runningSumPak / totalPrPak : 1;

      let xyz = "Z";
      if (share <= 0.7) {
        xyz = "X";
      } else if (share <= 0.9) {
        xyz = "Y";
      }
      xyzMap.set(r.ArtikalSifra, xyz);
    });
  }

  // Obogaćivanje redova sa svim dimenzijama
  return rows.map((r) => {
    const abc = r.AbcClass || r.abcClass || (abcMap ? abcMap.get(r.ArtikalSifra) : "C");
    const xyz = r.XyzClass || r.xyzClass || (xyzMap ? xyzMap.get(r.ArtikalSifra) : "Z");
    const abcXyz = r.AbcXyz || r.abcXyz || `${abc}${xyz}`;

    // 0. Udio PrNbI u ukupnom prometu (PrNbI / TotalPrNbI) * 100
    const rawNbI = Math.max(0, Number(r.PrNbI || 0));
    const udioPrNbI = r.UdioPrNbI !== undefined && r.UdioPrNbI !== null ? Number(r.UdioPrNbI) : (totalPrNbI > 0 ? (rawNbI / totalPrNbI) * 100 : 0);

    // 1. Validacija logike
    const consistency = validateLogisticsConsistency(r);
    // 2. Preporuka skladišta
    const storageRecommendation = computeRecommendedStorageRegime(r);
    // 3. Volumetrijska efikasnost & teretni profil
    const cargoProfile = computeCargoAndTransportEfficiency(r);
    // 4. Kalkulator paletnih mjesta & WMS Slotting
    const palletCapacity = computePalletSlottingAndCapacity(r, abc, xyz);
    // 5. Rifuz & MOQ analitika
    const rifuzAnalytics = computeRifuzAndMoqAnalytics(r);

    return {
      ...r,
      UdioPrNbI: udioPrNbI,
      udioPrNbI,
      abcClass: abc,
      xyzClass: xyz,
      abcXyz: abcXyz,
      AbcClass: r.AbcClass || abc,
      XyzClass: r.XyzClass || xyz,
      AbcXyz: r.AbcXyz || abcXyz,
      PalQty: r.PalQty ?? ((r.TpNaPal > 0 && r.KolTP > 0) ? (r.TpNaPal * r.KolTP) : 0),
      NV: r.NV ?? (r.PrNbI || 0),
      HasMissingData: r.HasMissingData !== undefined ? Boolean(r.HasMissingData) : Boolean(consistency.isMissingData),
      IsHeavyPackage: r.IsHeavyPackage !== undefined ? Boolean(r.IsHeavyPackage) : Boolean(cargoProfile.isHeavyPackage),
      IsOverweightPallet: r.IsOverweightPallet !== undefined ? Boolean(r.IsOverweightPallet) : Boolean(cargoProfile.isOverweightPallet),
      IsWeightMismatch: r.IsWeightMismatch !== undefined ? Boolean(r.IsWeightMismatch) : Boolean(consistency.isWeightMismatch),
      IsRatioAnomaly: r.IsRatioAnomaly !== undefined ? Boolean(r.IsRatioAnomaly) : Boolean(consistency.isRatioAnomaly),
      MissingFieldsText: r.MissingFieldsText || consistency.issues?.join(", ") || "",
      HasRifuzAlarm: r.HasRifuzAlarm !== undefined ? Boolean(r.HasRifuzAlarm) : Boolean(rifuzAnalytics.hasRifuzAlarm),
      IsCriticalRifuz: r.IsCriticalRifuz !== undefined ? Boolean(r.IsCriticalRifuz) : Boolean(rifuzAnalytics.isCriticalRifuz),
      RifuzActionLabel: r.RifuzActionLabel || rifuzAnalytics.actionLabel || "Uredno",
      RifuzPreporuka: r.RifuzPreporuka || rifuzAnalytics.recommendation || "",
      HoursSavedAnnual: r.HoursSavedAnnual !== undefined ? Number(r.HoursSavedAnnual) : (rifuzAnalytics.hoursSavedAnnual || 0),
      CostSavedKM: r.CostSavedKM !== undefined ? Number(r.CostSavedKM) : (rifuzAnalytics.costSavedKm || 0),
      ZadnjeAzuriranje: r.ZadnjeAzuriranje || new Date().toISOString(),
      logisticsConsistency: consistency,
      storageRecommendation,
      cargoProfile,
      palletCapacity,
      rifuzAnalytics,
    };
  });
}

/**
 * 8. Izračun napredne statistike za logističke kolone
 * (KOL_TP, TEŽINA TP, TP NA PAL, TEŽINA PAL)
 *
 * Računa za filtrirani skup podataka:
 * - Klasični prosjek (aritmetička sredina)
 * - Prosjek baziran na UDIO u prometu (ponderisano po PrNbI / UdioPrNbI)
 * - Prosjek baziran na mjesecima prodaje (ponderisano po BrojMjeseci)
 * - MEDIAN (klasična srednja vrijednost)
 * - Median baziran na UDIO u prometu
 * - Median baziran na mjesecima prodaje
 * - MAX i MIN (sa artiklima rekordera)
 *
 * @param {Array<Object>} rows - Filtrirani podaci
 * @param {string} fieldKey - Naziv polja ('KolTP', 'TezinaTP', 'TpNaPal', 'TezinaPal')
 * @returns {Object} Statistički pokazatelji
 */
export function computeLogisticsColumnStats(rows, fieldKey) {
  if (!rows || !rows.length) {
    return {
      count: 0,
      totalRows: 0,
      coveragePct: 0,
      avg: 0,
      weightedAvgUdio: 0,
      weightedAvgMjeseci: 0,
      median: 0,
      weightedMedianUdio: 0,
      weightedMedianMjeseci: 0,
      min: 0,
      max: 0,
      minArticle: null,
      maxArticle: null,
    };
  }

  const totalRows = rows.length;
  const validItems = [];

  for (let i = 0; i < totalRows; i++) {
    const r = rows[i];
    const rawVal = r[fieldKey];
    const val = Number(rawVal);
    if (!isNaN(val) && val > 0) {
      const prNbI = Math.max(0, Number(r.PrNbI || 0));
      const mjeseci = Math.max(1, Math.min(12, Number(r.BrojMjeseci || 1)));
      validItems.push({
        val,
        prNbI,
        mjeseci,
        sifra: r.ArtikalSifra || "",
        naziv: r.ArtikalNaziv || "",
      });
    }
  }

  const count = validItems.length;
  if (count === 0) {
    return {
      count: 0,
      totalRows,
      coveragePct: 0,
      avg: 0,
      weightedAvgUdio: 0,
      weightedAvgMjeseci: 0,
      median: 0,
      weightedMedianUdio: 0,
      weightedMedianMjeseci: 0,
      min: 0,
      max: 0,
      minArticle: null,
      maxArticle: null,
    };
  }

  let sumVal = 0;
  let sumPrNbI = 0;
  let sumWeightedPrNbI = 0;
  let sumMjeseci = 0;
  let sumWeightedMjeseci = 0;
  let minVal = Infinity;
  let maxVal = -Infinity;
  let minArticle = null;
  let maxArticle = null;

  for (let i = 0; i < count; i++) {
    const item = validItems[i];
    const v = item.val;
    sumVal += v;

    sumPrNbI += item.prNbI;
    sumWeightedPrNbI += v * item.prNbI;

    sumMjeseci += item.mjeseci;
    sumWeightedMjeseci += v * item.mjeseci;

    if (v < minVal) {
      minVal = v;
      minArticle = { sifra: item.sifra, naziv: item.naziv, val: v };
    }
    if (v > maxVal) {
      maxVal = v;
      maxArticle = { sifra: item.sifra, naziv: item.naziv, val: v };
    }
  }

  const avg = sumVal / count;
  const weightedAvgUdio = sumPrNbI > 0 ? (sumWeightedPrNbI / sumPrNbI) : avg;
  const weightedAvgMjeseci = sumMjeseci > 0 ? (sumWeightedMjeseci / sumMjeseci) : avg;

  // Sortiranje za medijane
  validItems.sort((a, b) => a.val - b.val);

  // 1. Klasični medijan
  let median = 0;
  const mid = Math.floor(count / 2);
  if (count % 2 !== 0) {
    median = validItems[mid].val;
  } else {
    median = (validItems[mid - 1].val + validItems[mid].val) / 2;
  }

  // 2. Ponderisani medijan po UDIO (PrNbI prometu)
  let weightedMedianUdio = median;
  if (sumPrNbI > 0) {
    const halfWeight = sumPrNbI / 2;
    let cumWeight = 0;
    for (let i = 0; i < count; i++) {
      cumWeight += validItems[i].prNbI;
      if (cumWeight >= halfWeight) {
        weightedMedianUdio = validItems[i].val;
        break;
      }
    }
  }

  // 3. Ponderisani medijan po mjesecima prodaje
  let weightedMedianMjeseci = median;
  if (sumMjeseci > 0) {
    const halfMonths = sumMjeseci / 2;
    let cumMonths = 0;
    for (let i = 0; i < count; i++) {
      cumMonths += validItems[i].mjeseci;
      if (cumMonths >= halfMonths) {
        weightedMedianMjeseci = validItems[i].val;
        break;
      }
    }
  }

  return {
    count,
    totalRows,
    coveragePct: totalRows > 0 ? (count / totalRows) * 100 : 0,
    avg,
    weightedAvgUdio,
    weightedAvgMjeseci,
    median,
    weightedMedianUdio,
    weightedMedianMjeseci,
    min: minVal !== Infinity ? minVal : 0,
    max: maxVal !== -Infinity ? maxVal : 0,
    minArticle,
    maxArticle,
  };
}

/**
 * Računa statistiku za sve 4 logističke kolone odjednom za filtrirani set podataka
 */
export function computeAllLogisticsStats(rows) {
  if (!rows || !rows.length) {
    return {
      kolTpStats: null,
      tezinaTpStats: null,
      tpNaPalStats: null,
      tezinaPalStats: null,
    };
  }
  return {
    kolTpStats: computeLogisticsColumnStats(rows, "KolTP"),
    tezinaTpStats: computeLogisticsColumnStats(rows, "TezinaTP"),
    tpNaPalStats: computeLogisticsColumnStats(rows, "TpNaPal"),
    tezinaPalStats: computeLogisticsColumnStats(rows, "TezinaPal"),
  };
}

