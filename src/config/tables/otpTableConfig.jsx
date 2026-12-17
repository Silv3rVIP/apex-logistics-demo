import React from "react";
import { Layers, Warehouse, Check, Store, Clock, Truck, AlertTriangle, FileText, Camera } from "lucide-react";
import { formatKM } from "@/lib/utils";

/**
 * Formatiranje teksta u Proper Case (podrška za bosanska slova č, ć, š, đ, ž)
 */
export function toProperCase(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .replace(/(?:^|\s|[-.,/()])[a-zčćšđž]/gu, (m) => m.toUpperCase());
}

/**
 * Pomoćna funkcija za formatiranje adrese i grada
 * Gornji red: Adresa i Naselje (bez ponavljanja ako je grad i naselje isto)
 * Donji red: Grad i Poštanski broj
 */
export function formatAdresaIGrad(row) {
  if (!row) return { gornji: "-", donji: "" };

  const rawFull = (row.AdresaKupca || "").trim();
  const rawAdresa = (row.Adresa || "").trim();
  const rawNaselje = (row.Naselje || "").trim();
  const rawPostanski = (row.PostanskiBroj || "").trim();

  const parts = rawFull ? rawFull.split(",").map((p) => p.trim()).filter(Boolean) : [];

  let adresa = rawAdresa;
  let naselje = rawNaselje;
  let grad = "";
  let postanski = rawPostanski;

  if (parts.length >= 4) {
    adresa = parts[0];
    naselje = parts[1];
    grad = parts[2];
    postanski = postanski || parts[3];
  } else if (parts.length === 3) {
    const lastPart = parts[2];
    if (/^\d{5}/.test(lastPart)) {
      adresa = parts[0];
      grad = parts[1];
      postanski = postanski || parts[2];
    } else {
      adresa = parts[0];
      naselje = parts[1];
      grad = parts[2];
    }
  } else if (parts.length === 2) {
    adresa = parts[0];
    grad = parts[1];
  } else if (parts.length === 1) {
    adresa = parts[0];
  }

  if (grad) grad = grad.replace(/^\d{5}\s*/, "").replace(/\s*\d{5}$/, "").trim();

  if (grad && adresa.toLowerCase().endsWith(grad.toLowerCase())) {
    adresa = adresa.slice(0, -grad.length).trim().replace(/,\s*$/, "");
  }
  adresa = adresa.replace(/\b\d{5}\b/g, "").trim().replace(/,\s*$/, "");

  adresa = toProperCase(adresa);
  naselje = toProperCase(naselje);
  grad = toProperCase(grad);

  const isIsto =
    Boolean(naselje) &&
    Boolean(grad) &&
    naselje.toLowerCase().trim() === grad.toLowerCase().trim();

  let gornji = adresa;
  if (naselje && !isIsto) {
    if (!adresa.toLowerCase().includes(naselje.toLowerCase())) {
      gornji = adresa ? `${adresa}, ${naselje}` : naselje;
    }
  }

  let donji = "";
  if (grad && postanski) {
    donji = `${grad}, ${postanski}`;
  } else if (grad) {
    donji = grad;
  } else if (postanski) {
    donji = postanski;
  }

  return { gornji: gornji || "-", donji };
}

/**
 * Pomoćni bedž za logičke vrijednosti (Da / Ne)
 */
export const renderBooleanBadge = ({ value, trueLabel = "Da", falseLabel = "Ne" }) => {
  const isTrue = Boolean(value);
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium select-none shadow-sm ${
        isTrue
          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
          : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700"
      }`}
    >
      {isTrue ? trueLabel : falseLabel}
    </span>
  );
};

/**
 * Pomoćni bedž za operativni status narudžbe (jedan bedž)
 */
export const renderStatusBadgeOnly = (statusNum) => {
  let statusStr = "Nepoznato";
  let color = "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300";
  if (statusNum === 1) {
    statusStr = "1-Naručen";
    color = "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800";
  } else if (statusNum === 2) {
    statusStr = "2-Centralni magacin";
    color = "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800";
  } else if (statusNum === 3) {
    statusStr = "3-Spreman za isporuku";
    color = "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800";
  } else if (statusNum === 4) {
    statusStr = "4-Isporučen";
    color = "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800";
  } else if (statusNum === 5) {
    statusStr = "5-Storno";
    color = "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800";
  }

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border shrink-0 select-none shadow-sm ${color}`}
    >
      {statusStr}
    </span>
  );
};

export const renderStatusBadge = ({ value, row }) => renderStatusBadgeOnly(Number(value ?? row?.Status));

/**
 * Formatira datum u format "DD.MM.YYYY"
 */
export function formatDateDDMMYYYY(val) {
  if (!val) return "-";
  const s = String(val).trim();
  if (s === "-" || s === "null" || s === "undefined" || !s) return "-";

  // Podudaranje formata ISO YYYY-MM-DD ili YYYY-MM-DDTHH:mm:ss
  const matchIso = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (matchIso) {
    const [, y, m, d] = matchIso;
    return `${d.padStart(2, "0")}.${m.padStart(2, "0")}.${y}`;
  }

  // Ako je već u obliku DD.MM.YYYY
  const matchEu = s.match(/^(\d{1,2})[.](\d{1,2})[.](\d{4})/);
  if (matchEu) {
    const [, d, m, y] = matchEu;
    return `${d.padStart(2, "0")}.${m.padStart(2, "0")}.${y}`;
  }

  // Fallback na Date parsing
  try {
    const dt = new Date(val);
    if (!isNaN(dt.getTime())) {
      const d = String(dt.getDate()).padStart(2, "0");
      const m = String(dt.getMonth() + 1).padStart(2, "0");
      const y = dt.getFullYear();
      return `${d}.${m}.${y}`;
    }
  } catch {
    // ignore
  }

  return s;
}

/**
 * Pomoćni bedž za Stanje (Datum dolaska u CM / Na stanju / IsporukaIzPJ / Naručeno)
 */
export const renderStanjeBadgeOnly = (row) => {
  const statusNum = Number(row?.Status);
  // Isporučen i storno nemaju potrebe za bedžom stanja
  if (statusNum === 4 || statusNum === 5 || Boolean(row?.Storno)) {
    return null;
  }

  const dNarudzbe = row?.Datum ? String(row.Datum).slice(0, 10) : "";
  const dCM = (row?.DatumDolaskaUCM) ? String(row.DatumDolaskaUCM).slice(0, 10) : "";
  const isDostavaIzPJ = Boolean(row?.DostavaIzPJ || row?.DolazakIzPJ);
  const narudzbaNum = Number(row?.Narudzba);

  // 1. Ako postoji datum dolaska u CM
  if (dCM) {
    const formattedDCM = formatDateDDMMYYYY(dCM);
    if (dNarudzbe && dCM === dNarudzbe) {
      return (
        <span
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 select-none shadow-sm shrink-0"
          title={`Roba bila na stanju u skladištu na dan narudžbe (${formattedDCM})`}
        >
          <Check className="w-2.5 h-2.5 shrink-0" />
          <span>Na stanju</span>
        </span>
      );
    }
    return (
      <span
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 select-none shadow-sm shrink-0"
        title={`Datum dolaska u Centralni Magacin: ${formattedDCM}`}
      >
        <Warehouse className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>{formattedDCM}</span>
      </span>
    );
  }

  // 2. Ako je dolazak u CM prazan a status je 3 i DostavaIzPJ je true -> "IsporukaIzPJ"
  if (statusNum === 3 && isDostavaIzPJ) {
    return (
      <span
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800 select-none shadow-sm shrink-0"
        title="Isporuka se vrši direktno iz poslovne jedinice (PJ)"
      >
        <Store className="w-2.5 h-2.5 shrink-0" />
        <span>IsporukaIzPJ</span>
      </span>
    );
  }

  // 3. Ako postoji narudžba prema dobavljaču a dolazak u CM je prazan -> "Naručeno - [broj narudžbe]"
  if (narudzbaNum > 0) {
    return (
      <span
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800 select-none shadow-sm shrink-0"
        title={`Kreirana narudžba prema dobavljaču #${narudzbaNum}`}
      >
        <Clock className="w-2.5 h-2.5 shrink-0" />
        <span>Naručeno - {narudzbaNum}</span>
      </span>
    );
  }

  return null;
};

export const renderDatumDolaskaUCM = ({ value, row }) => {
  const badge = renderStanjeBadgeOnly(row || { DatumDolaskaUCM: value });
  return badge || <span className="text-slate-400 dark:text-slate-600">-</span>;
};

/**
 * Kombinovani renderer za Status + Stanje (Novi Status)
 * Za status 4 (Isporučen) i status 5 (Storno): prikazuje se SAMO 1 status bedž, centriran u koloni.
 * Za ostale statuse (1, 2, 3): prikazuje trenutni status + stanje bedž.
 */
export const renderMergedStatus = ({ row, value }) => {
  const statusNum = Number(value ?? row?.Status);
  const isFinishedOrCancelled = statusNum === 4 || statusNum === 5 || Boolean(row?.Storno);
  const statusBadge = renderStatusBadgeOnly(statusNum);

  // Za isporučene i stornirane narudžbe: samo 1 bedž centriran u koloni
  if (isFinishedOrCancelled) {
    return (
      <div className="flex items-center justify-center w-full">
        {statusBadge}
      </div>
    );
  }

  const stanjeBadge = renderStanjeBadgeOnly(row);

  return (
    <div className="flex items-center gap-1.5 flex-nowrap overflow-visible">
      {statusBadge}
      {stanjeBadge}
    </div>
  );
};

/**
 * Pomoćni bedž za terenski status dostave iz Firestore-a
 */
export const renderFieldDeliveryBadge = ({ row }) => {
  const statusDostave = row?.dostavaStatus || row?.dostava?.statusDostave;
  const potpisUrl = row?.dostavaPotpis || row?.dostava?.potpisUrl;
  const slikaUrl = row?.dostavaSlika || row?.dostava?.slikaUrl;
  const napomena = row?.dostavaNapomena || row?.dostava?.napomena;

  if (!statusDostave && !potpisUrl && !slikaUrl) {
    return (
      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono italic">
        Na čekanju
      </span>
    );
  }

  let badgeClass = "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300";
  let label = "Na čekanju";
  let Icon = Clock;

  if (statusDostave === "u_transportu") {
    badgeClass = "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800";
    label = "U transportu";
    Icon = Truck;
  } else if (statusDostave === "isporuceno") {
    badgeClass = "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800";
    label = "Isporučeno";
    Icon = Check;
  } else if (statusDostave === "utovareno") {
    badgeClass = "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800";
    label = "Utovareno";
    Icon = Warehouse;
  } else if (statusDostave === "neuspjelo") {
    badgeClass = "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800";
    label = "Neuspjelo";
    Icon = AlertTriangle;
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span
        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border select-none shadow-sm ${badgeClass}`}
        title={napomena ? `Napomena terena: ${napomena}` : undefined}
      >
        <Icon className="w-2.5 h-2.5 shrink-0" />
        <span>{label}</span>
      </span>
      {potpisUrl && (
        <a
          href={potpisUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[9px] font-mono hover:underline"
          title="Pogledaj digitalni potpis kupca"
        >
          <FileText className="w-2.5 h-2.5" />
          <span>Potpis</span>
        </a>
      )}
      {slikaUrl && (
        <a
          href={slikaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[9px] font-mono hover:underline"
          title="Pogledaj fotografiju sa terena"
        >
          <Camera className="w-2.5 h-2.5" />
          <span>Slika</span>
        </a>
      )}
    </div>
  );
};

/**
 * Kolone glavne tabele OTP dostava
 */
export const COLUMNS_OTP = [
  {
    id: "Predracun",
    label: "Predračun",
    align: "center",
    width: 100,
    cellRenderer: ({ value, row }) => {
      const isNew = Boolean(row?._isNewRow);
      return (
        <div className="flex items-center justify-center gap-1">
          <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
            {value ? `#${value}` : "-"}
          </span>
          {isNew && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-medium bg-emerald-600 text-white animate-pulse shadow-sm select-none">
              NOVO
            </span>
          )}
        </div>
      );
    },
  },
  {
    id: "Datum",
    label: "Datum",
    align: "center",
    width: 90,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs">{formatDateDDMMYYYY(value)}</span>
    ),
  },
  {
    id: "Status",
    label: "Status (ERP)",
    align: "left",
    width: 250,
    cellRenderer: renderMergedStatus,
  },
  {
    id: "StatusDostave",
    label: "Teren / Dostava",
    align: "left",
    width: 140,
    cellRenderer: renderFieldDeliveryBadge,
  },
  {
    id: "Kupac",
    label: "Kupac & Telefon",
    align: "left",
    width: 180,
    cellRenderer: ({ row }) => (
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">{row.Kupac}</span>
        {row.Telefon && <span className="text-[10px] text-slate-500 font-mono">{row.Telefon}</span>}
      </div>
    ),
  },
  {
    id: "AdresaKupca",
    label: "Adresa & Grad",
    align: "left",
    width: 190,
    cellRenderer: ({ row }) => {
      const { gornji, donji } = formatAdresaIGrad(row);
      return (
        <div className="flex flex-col min-w-0" title={`${gornji}${donji ? ` • ${donji}` : ""}`}>
          <span className="truncate text-slate-900 dark:text-slate-100 font-medium">{gornji}</span>
          {donji && <span className="text-[10px] text-slate-500 font-mono truncate">{donji}</span>}
        </div>
      );
    },
  },
  {
    id: "NazivArtikla",
    label: "Sadržaj / Artikli",
    align: "left",
    width: 230,
    cellRenderer: ({ row }) => {
      const itemsCount = row.items?.length || 1;
      const sifra = row.SifraArtikla || row.items?.[0]?.SifraArtikla;

      if (itemsCount > 1) {
        return (
          <div className="flex items-center gap-1.5 truncate">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 font-mono font-medium text-[10px] shrink-0 border border-cyan-300 dark:border-cyan-800 select-none shadow-sm">
              <Layers className="w-3 h-3" />
              <span>{itemsCount} stavke</span>
            </span>
            <span className="truncate text-[11px] text-slate-700 dark:text-slate-300" title={row.NazivArtikla}>
              {row.NazivArtikla}
            </span>
          </div>
        );
      }
      return (
        <div className="flex items-center gap-1.5 truncate">
          {sifra && (
            <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400 font-medium shrink-0 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded border border-slate-200/80 dark:border-slate-700/80 select-none">
              {sifra}
            </span>
          )}
          <span className="truncate text-[11px] text-slate-800 dark:text-slate-200" title={row.NazivArtikla}>
            {toProperCase(row.NazivArtikla) || "-"}
          </span>
        </div>
      );
    },
  },
  {
    id: "Kolicina",
    label: "Količina",
    align: "right",
    width: 70,
    cellRenderer: ({ value }) => (
      <span className="font-mono font-medium">{value} kom</span>
    ),
  },
  {
    id: "Iznos",
    label: "Iznos (KM)",
    align: "right",
    width: 95,
    format: "currency",
    cellRenderer: ({ value }) => (
      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
        {formatKM(value)}
      </span>
    ),
  },
  {
    id: "NbI",
    label: "NbI (KM)",
    align: "right",
    width: 90,
    format: "currency",
    cellRenderer: ({ value, row }) => {
      const val = value ?? row?.UkupnoNbI;
      return (
        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
          {val ? formatKM(val) : "-"}
        </span>
      );
    },
  },
  {
    id: "TipRobeVPJ",
    label: "Tip Robe",
    align: "left",
    width: 105,
    multiFilter: true,
    cellRenderer: ({ value }) => {
      const isNamj =
        String(value || "").toLowerCase().includes("namještaj") ||
        String(value || "").toLowerCase().includes("namjestaj");
      return (
        <span
          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border select-none shadow-sm ${
            isNamj
              ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800"
              : "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800"
          }`}
        >
          {value || "-"}
        </span>
      );
    },
  },
  {
    id: "Šifra - Naziv VPJ",
    label: "Mjesto Utovara",
    align: "left",
    width: 170,
    multiFilter: true,
    cellRenderer: ({ row, value }) => {
      const isIzRadnje = Boolean(row?.dostavaIzPJ || row?.DolazakIzPJ);
      const isIzlog = Boolean(row?.izlog || row?.Izlog);
      const utovarNaziv = row?.mjestoUtovara || value || (row?.VPJ ? `VPJ ${row.VPJ}` : "-");
      return (
        <div className="flex items-center gap-1.5 min-w-0" title={utovarNaziv}>
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono font-medium border shrink-0 select-none ${
              isIzlog
                ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800"
                : isIzRadnje
                ? "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800"
                : "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
          >
            {isIzlog ? "IZLOG" : isIzRadnje ? "PJ Trgovina" : "VP Skladište"}
          </span>
          <span className="truncate text-xs text-slate-700 dark:text-slate-300 font-medium">{utovarNaziv}</span>
        </div>
      );
    },
  },
  {
    id: "PlaniraniDatumIsporukeKupcu",
    label: "Planirana Isporuka",
    align: "center",
    width: 105,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
        {formatDateDDMMYYYY(value)}
      </span>
    ),
  },
  {
    id: "DatumIsporukeKupcu",
    label: "Isporuka Kupcu",
    align: "center",
    width: 100,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
        {formatDateDDMMYYYY(value)}
      </span>
    ),
  },
  { id: "Vozilo", label: "Vozilo", align: "center", width: 90, multiFilter: true },
  { id: "Vozac1", label: "Vozač", align: "left", width: 110, multiFilter: true },
  {
    id: "Dostavljeno",
    label: "Dostavljeno",
    align: "center",
    width: 80,
    cellRenderer: ({ value }) => renderBooleanBadge({ value, trueLabel: "Da", falseLabel: "Ne" }),
  },
  {
    id: "Naplaceno",
    label: "Plaćeno",
    align: "center",
    width: 75,
    cellRenderer: ({ value }) => renderBooleanBadge({ value, trueLabel: "Da", falseLabel: "Ne" }),
  },
  { id: "Napomena", label: "Napomena", align: "left", width: 150 },
  {
    id: "Narudzba",
    label: "Narudžba",
    align: "center",
    width: 90,
    cellRenderer: ({ value }) => {
      const num = Number(value);
      return (
        <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
          {num > 0 ? num : "0"}
        </span>
      );
    },
  },
];

/**
 * Dodatne opcionalne kolone prisutne u podacima narudžbi (po defaultu skrivene,
 * ali dostupne za trenutno uključivanje kroz Izbor Kolona u traci alata).
 */
export const EXTRA_COLUMNS_OTP = [
  {
    id: "Avans",
    label: "Avans (KM)",
    align: "right",
    width: 95,
    format: "currency",
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        {value ? formatKM(value) : "-"}
      </span>
    ),
  },
  {
    id: "RazlikaZaUplatu",
    label: "Za Uplatu (KM)",
    align: "right",
    width: 95,
    format: "currency",
    cellRenderer: ({ value }) => {
      const num = Number(value) || 0;
      return (
        <span
          className={`font-mono text-xs font-semibold ${
            num > 0 ? "text-amber-600 dark:text-amber-400 font-bold" : "text-slate-500"
          }`}
        >
          {num > 0 ? formatKM(num) : "0,00 KM"}
        </span>
      );
    },
  },
  {
    id: "Fiskalni",
    label: "Fiskalni Račun",
    align: "center",
    width: 105,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
        {value ? `#${value}` : "-"}
      </span>
    ),
  },
  {
    id: "NaplacenoDatum",
    label: "Datum Naplate",
    align: "center",
    width: 100,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
        {formatDateDDMMYYYY(value)}
      </span>
    ),
  },
  {
    id: "DatumDolaskaUCM",
    label: "Dolazak u CM",
    align: "center",
    width: 100,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
        {formatDateDDMMYYYY(value)}
      </span>
    ),
  },
  {
    id: "Šifra - Naziv MPJ",
    label: "Prodajno Mjesto (MPJ)",
    align: "left",
    width: 170,
    multiFilter: true,
    cellRenderer: ({ row, value }) => {
      const val = value || (row?.MPJ ? `PJ ${row.MPJ}` : "-");
      return (
        <span className="truncate text-xs text-slate-800 dark:text-slate-200 block" title={val}>
          {val}
        </span>
      );
    },
  },
  {
    id: "MPJ",
    label: "Šifra MPJ",
    align: "center",
    width: 75,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
        {value || "-"}
      </span>
    ),
  },
  {
    id: "VPJ",
    label: "Šifra VPJ",
    align: "center",
    width: 75,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
        {value || "-"}
      </span>
    ),
  },
  {
    id: "Godina",
    label: "Godina",
    align: "center",
    width: 70,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-500">
        {value || "-"}
      </span>
    ),
  },
  {
    id: "Stavka",
    label: "Stavka",
    align: "center",
    width: 65,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-500">
        {value || "-"}
      </span>
    ),
  },
  {
    id: "Vozac2",
    label: "Suvozač / Vozač 2",
    align: "left",
    width: 110,
    cellRenderer: ({ value }) => (
      <span className="truncate text-xs text-slate-700 dark:text-slate-300 block" title={value || ""}>
        {toProperCase(value) || "-"}
      </span>
    ),
  },
  {
    id: "IsporucenoUCM",
    label: "Isporučeno u CM",
    align: "center",
    width: 95,
    cellRenderer: ({ value }) => renderBooleanBadge({ value, trueLabel: "Da", falseLabel: "Ne" }),
  },
  {
    id: "Izlog",
    label: "Izlog",
    align: "center",
    width: 75,
    cellRenderer: ({ value }) => renderBooleanBadge({ value, trueLabel: "Izlog", falseLabel: "Ne" }),
  },
  {
    id: "DostavaIzPJ",
    label: "Dostava iz Radnje",
    align: "center",
    width: 105,
    cellRenderer: ({ value }) => renderBooleanBadge({ value, trueLabel: "Iz PJ", falseLabel: "Iz CM" }),
  },
  {
    id: "Storno",
    label: "Storno",
    align: "center",
    width: 75,
    cellRenderer: ({ value }) => renderBooleanBadge({ value, trueLabel: "Storno", falseLabel: "Ne" }),
  },
  {
    id: "Telefon",
    label: "Telefon Kupca",
    align: "center",
    width: 110,
    cellRenderer: ({ row }) => (
      <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
        {row.Telefon || row["Telefon 1"] || "-"}
      </span>
    ),
  },
  {
    id: "Email",
    label: "Email",
    align: "left",
    width: 130,
    cellRenderer: ({ value }) => (
      <span className="truncate text-xs text-slate-600 dark:text-slate-400 block" title={value || ""}>
        {value || "-"}
      </span>
    ),
  },
  {
    id: "Naselje",
    label: "Naselje Kupca",
    align: "left",
    width: 120,
    cellRenderer: ({ value }) => (
      <span className="truncate text-xs text-slate-700 dark:text-slate-300 block" title={value || ""}>
        {toProperCase(value) || "-"}
      </span>
    ),
  },
  {
    id: "PostanskiBroj",
    label: "Poštanski Broj",
    align: "center",
    width: 90,
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
        {value || "-"}
      </span>
    ),
  },
  {
    id: "DostavaNapomena",
    label: "Napomena Terena",
    align: "left",
    width: 160,
    cellRenderer: ({ row, value }) => {
      const nap = value || row?.dostava?.napomena || row?.napomenaDostave;
      return (
        <span
          className="truncate text-xs text-amber-700 dark:text-amber-300 font-medium block"
          title={nap || ""}
        >
          {nap || "-"}
        </span>
      );
    },
  },
  {
    id: "VrijemeIsporuke",
    label: "Vrijeme Isporuke",
    align: "center",
    width: 110,
    cellRenderer: ({ row, value }) => {
      const v = value || row?.dostava?.vrijemeIsporuke || row?.dostava?.realizovanoAt;
      return (
        <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
          {v ? String(v).slice(0, 16).replace("T", " ") : "-"}
        </span>
      );
    },
  },
  {
    id: "ArMpC",
    label: "MPC / kom (KM)",
    align: "right",
    width: 95,
    format: "currency",
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
        {value ? formatKM(value) : "-"}
      </span>
    ),
  },
  {
    id: "ArNbC",
    label: "NBC / kom (KM)",
    align: "right",
    width: 95,
    format: "currency",
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
        {value ? formatKM(value) : "-"}
      </span>
    ),
  },
];

/**
 * Ključevi kolona koje su po defaultu skrivene na OTP pregledu (čuvanje originalnog izgleda)
 */
export const DEFAULT_HIDDEN_COLUMN_KEYS_OTP = [
  "Avans",
  "RazlikaZaUplatu",
  "Fiskalni",
  "NaplacenoDatum",
  "DatumDolaskaUCM",
  "Šifra - Naziv MPJ",
  "MPJ",
  "VPJ",
  "Godina",
  "Stavka",
  "Vozac2",
  "IsporucenoUCM",
  "Izlog",
  "DostavaIzPJ",
  "Storno",
  "Telefon",
  "Email",
  "Naselje",
  "PostanskiBroj",
  "DostavaNapomena",
  "VrijemeIsporuke",
  "ArMpC",
  "ArNbC",
];

/**
 * Kompletna lista svih podržanih OTP kolona (defaultno prikazane + skrivene u podacima)
 */
export const ALL_COLUMNS_OTP = [...COLUMNS_OTP, ...EXTRA_COLUMNS_OTP];

/**
 * Kolone podtabele za zbirne artikle unutar narudžbe
 */
export const COLUMNS_OTP_SUBITEMS = [
  {
    id: "SifraArtikla",
    label: "Šifra",
    width: "8%",
    minWidth: 65,
    align: "left",
    cellRenderer: ({ value }) => (
      <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
        {value || "-"}
      </span>
    ),
  },
  {
    id: "NazivArtikla",
    label: "Naziv Artikla",
    width: "22%",
    minWidth: 140,
    align: "left",
    cellRenderer: ({ value }) => (
      <span className="truncate text-[11px] text-slate-800 dark:text-slate-200 block" title={value}>
        {toProperCase(value) || "-"}
      </span>
    ),
  },
  {
    id: "TipRobeVPJ",
    label: "Tip",
    width: "9%",
    minWidth: 70,
    align: "left",
    cellRenderer: ({ value }) => {
      const isNamj =
        String(value || "").toLowerCase().includes("namještaj") ||
        String(value || "").toLowerCase().includes("namjestaj");
      return (
        <span
          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border select-none shadow-sm ${
            isNamj
              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
              : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
          }`}
        >
          {value || "Artikal"}
        </span>
      );
    },
  },
  {
    id: "Šifra - Naziv VPJ",
    label: "Skladište",
    width: "13%",
    minWidth: 95,
    align: "left",
    cellRenderer: ({ value }) => (
      <span className="truncate text-[11px] text-slate-700 dark:text-slate-300 block" title={value || ""}>
        {value || "-"}
      </span>
    ),
  },
  {
    id: "Status",
    label: "Status",
    width: "21%",
    minWidth: 150,
    align: "left",
    cellRenderer: renderMergedStatus,
  },
  {
    id: "Kolicina",
    label: "Kol.",
    width: "6%",
    minWidth: 50,
    align: "right",
    cellRenderer: ({ value }) => <span className="font-mono font-medium">{value} kom</span>,
  },
  {
    id: "Iznos",
    label: "Iznos (KM)",
    width: "7%",
    minWidth: 60,
    align: "right",
    format: "currency",
    cellRenderer: ({ value }) => (
      <span className="font-mono font-bold text-slate-900 dark:text-white">
        {formatKM(value)}
      </span>
    ),
  },
  {
    id: "NbI",
    label: "NbI (KM)",
    width: "7%",
    minWidth: 60,
    align: "right",
    format: "currency",
    cellRenderer: ({ value, row }) => {
      const val = value ?? row?.NbI;
      return (
        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
          {val ? formatKM(val) : "-"}
        </span>
      );
    },
  },
  {
    id: "Napomena",
    label: "Napomena",
    width: "7%",
    minWidth: 60,
    align: "left",
    cellRenderer: ({ value }) => (
      <span className="truncate text-[11px] text-slate-600 dark:text-slate-400 block" title={value || ""}>
        {value || "-"}
      </span>
    ),
  },
];
