/**
 * Pomoćne funkcije i formater za mapu logističke flote i objekata (MapaPage)
 */

export const AVAILABLE_COLUMNS = [
  { key: "id", label: "Šifra", required: true, width: "w-16" },
  { key: "name", label: "Naziv", required: true, width: "w-44" },
  { key: "city", label: "Grad", defaultOn: true, width: "w-28" },
  { key: "address", label: "Adresa", defaultOn: false, width: "w-44" },
  { key: "region", label: "Regija LDC", defaultOn: true, width: "w-28" },
  { key: "type", label: "Tip PJ", defaultOn: false, width: "w-16" },
  { key: "tipRobeVP", label: "Tip Robe (VP)", defaultOn: true, width: "w-28" },
  { key: "surfaceM2", label: "Površina (m²)", defaultOn: true, width: "w-24" },
  { key: "checkouts", label: "Kase", defaultOn: true, width: "w-16" },
  { key: "phone", label: "Telefon", defaultOn: false, width: "w-28" },
  { key: "openingDate", label: "Datum Otv.", defaultOn: false, width: "w-24" },
  { key: "codeLong", label: "Duga Šifra", defaultOn: false, width: "w-24" },
  { key: "isActive", label: "Status", defaultOn: true, width: "w-20" },
  { key: "coords", label: "Koordinate", defaultOn: false, width: "w-32" },
];

/**
 * Računa zračnu udaljenost između dvije GPS koordinate u kilometrima (Haversine formula)
 */
export function getDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 9999;
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatCompactDateTime(dtStr) {
  if (!dtStr) return "";
  try {
    const parts = dtStr.trim().split(" ");
    const dateParts = parts[0].split("-");
    const timeParts = parts[1] ? parts[1].split(":") : [];
    const timeFormatted = timeParts.length >= 2 ? `${timeParts[0]}:${timeParts[1]}` : "";

    const today = new Date();
    const isToday =
      today.getFullYear() === Number(dateParts[0]) &&
      today.getMonth() + 1 === Number(dateParts[1]) &&
      today.getDate() === Number(dateParts[2]);

    if (isToday) {
      return timeFormatted || parts[0];
    }
    return `${dateParts[2]}.${dateParts[1]}. ${timeFormatted}`.trim();
  } catch (e) {
    return dtStr;
  }
}

export function formatTimeOnly(dtStr) {
  if (!dtStr) return "";
  try {
    const parts = dtStr.trim().split(" ");
    if (parts[1]) {
      const timeParts = parts[1].split(":");
      return `${timeParts[0]}:${timeParts[1]}`;
    }
    return dtStr;
  } catch (e) {
    return dtStr;
  }
}

export function getSingleRezim(activeTour) {
  if (!activeTour) return "Ambijent";
  const zones = activeTour.wmsZone || [];
  if (zones.includes("Z")) return "Minus";
  if (zones.some((z) => ["S", "V", "J", "M"].includes(z))) return "Plus";
  if (activeTour.rezimIsporuke) {
    if (activeTour.rezimIsporuke.includes("Minus") || activeTour.rezimIsporuke.includes("-"))
      return "Minus";
    if (activeTour.rezimIsporuke.includes("Plus") || activeTour.rezimIsporuke.includes("+"))
      return "Plus";
  }
  return "Ambijent";
}

export function getStopDeliveryStatus(v, dest, idx, allDests) {
  if (!v || !v.lat || !v.lng || !dest.lat || !dest.lng) {
    if (idx === 0) {
      return {
        label: "Isporuka u toku",
        badgeClass: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200",
        isFinished: false,
        isCurrent: true,
      };
    }
    return {
      label: "Čeka istovar",
      badgeClass: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200",
      isFinished: false,
      isCurrent: false,
    };
  }

  const distToThis = getDistanceKm(v.lat, v.lng, dest.lat, dest.lng);

  if (distToThis <= 0.4) {
    return {
      label: "Istovar u toku",
      badgeClass:
        "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950 dark:text-amber-200 font-bold animate-pulse",
      isFinished: false,
      isCurrent: true,
    };
  }

  let closestIdx = 0;
  let minDist = Infinity;
  allDests.forEach((d, i) => {
    if (d.lat && d.lng) {
      const dist = getDistanceKm(v.lat, v.lng, d.lat, d.lng);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
  });

  if (idx < closestIdx) {
    return {
      label: "Završeno (Istovareno)",
      badgeClass:
        "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 font-semibold",
      isFinished: true,
      isCurrent: false,
    };
  } else if (idx === closestIdx) {
    return {
      label: `Na putu (${distToThis.toFixed(1)} km)`,
      badgeClass:
        "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 font-semibold",
      isFinished: false,
      isCurrent: true,
    };
  } else {
    return {
      label: "Čeka istovar",
      badgeClass: "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800/80 dark:text-slate-400",
      isFinished: false,
      isCurrent: false,
    };
  }
}

export function computeVpjHierarchy(activeTour) {
  if (!activeTour) return [];

  let rawItems = [];
  if (Array.isArray(activeTour.stavkePl) && activeTour.stavkePl.length > 0) {
    rawItems = activeTour.stavkePl;
  } else if (Array.isArray(activeTour.destinations)) {
    activeTour.destinations.forEach((d) => {
      if (Array.isArray(d.stavkePl) && d.stavkePl.length > 0) {
        rawItems.push(...d.stavkePl);
      } else {
        rawItems.push({
          vpj: d.vpj || activeTour.vpj,
          vpjNaziv: d.vpjNaziv || activeTour.vpjNaziv || "Glavno skladište",
          mpj: d.mpj,
          mpjShort: d.mpjShort,
          naziv: d.naziv,
          palete: d.palete || 0,
          brojPl: d.brojPl || "-",
        });
      }
    });
  }

  const vpjMap = new Map();
  rawItems.forEach((item) => {
    const vpjCode = item.vpj || activeTour.vpj || 1000;
    const vpjName = item.vpjNaziv || activeTour.vpjNaziv || "Skladište";
    const vpjKey = `${vpjCode} - ${vpjName}`;

    if (!vpjMap.has(vpjKey)) {
      vpjMap.set(vpjKey, {
        vpjCode,
        vpjName,
        vpjKey,
        totalPallets: 0,
        mpjMap: new Map(),
      });
    }

    const vpjEntry = vpjMap.get(vpjKey);
    const pal = Number(item.palete) || 0;
    vpjEntry.totalPallets += pal;

    const mpjId = item.mpj || item.mpjShort || "Ostalo";
    if (!vpjEntry.mpjMap.has(mpjId)) {
      vpjEntry.mpjMap.set(mpjId, {
        mpjId,
        mpjShort: item.mpjShort || mpjId,
        naziv: item.naziv || `PJ ${mpjId}`,
        palete: 0,
        plNumbers: new Set(),
      });
    }

    const mpjEntry = vpjEntry.mpjMap.get(mpjId);
    mpjEntry.palete += pal;
    if (item.brojPl) {
      mpjEntry.plNumbers.add(item.brojPl);
    }
  });

  return Array.from(vpjMap.values()).map((g) => ({
    ...g,
    mpjs: Array.from(g.mpjMap.values()).map((m) => ({
      ...m,
      plList: Array.from(m.plNumbers),
    })),
  }));
}
