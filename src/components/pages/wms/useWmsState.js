"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Boxes, Truck, Weight, Users } from "lucide-react";
import { useShareableState } from "@/lib/use-shareable-state";
import { formatNumberEU } from "@/lib/utils";
import { toast } from "sonner";

export function useWmsState() {
  const { getParam, syncToUrl, copyShareLink } = useShareableState();

  // 1. Reaktivno stanje URL parametara
  const [source, setSource] = useState(() => getParam("source", "izlaz")); // "izlaz" | "ulaz"
  const [activeTab, setActiveTab] = useState(() => getParam("tab", "matrix")); // "matrix" | "performance"
  const [selectedWarehouse, setSelectedWarehouse] = useState(() => getParam("skladiste", "all"));
  const [searchQuery, setSearchQuery] = useState(() => getParam("q", ""));
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Cross-filtering stanja za 4 matrice
  const [selectedZone, setSelectedZone] = useState(() => getParam("zona", "all"));
  const [selectedSmjena, setSelectedSmjena] = useState(() => getParam("smjena", "all"));
  const [selectedKomisionar, setSelectedKomisionar] = useState(() => getParam("komisionar", "all"));
  const [selectedRuta, setSelectedRuta] = useState(() => getParam("ruta", "all"));

  // 2. Lokalno stanje podataka
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3. Drill-Through Modal stanje
  const [drillModal, setDrillModal] = useState({
    isOpen: false,
    title: "",
    subtitle: "",
    items: [],
  });

  // 4. Debounced URL sinhronizacija (250ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      syncToUrl({
        source: source !== "izlaz" ? source : undefined,
        tab: activeTab !== "matrix" ? activeTab : undefined,
        skladiste: selectedWarehouse !== "all" ? selectedWarehouse : undefined,
        zona: selectedZone !== "all" ? selectedZone : undefined,
        smjena: selectedSmjena !== "all" ? selectedSmjena : undefined,
        komisionar: selectedKomisionar !== "all" ? selectedKomisionar : undefined,
        ruta: selectedRuta !== "all" ? selectedRuta : undefined,
        q: searchQuery || undefined,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [
    source,
    activeTab,
    selectedWarehouse,
    selectedZone,
    selectedSmjena,
    selectedKomisionar,
    selectedRuta,
    searchQuery,
    syncToUrl,
  ]);

  // 5. Učitavanje podataka sa API rute
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (source) params.set("source", source);
      if (activeTab) params.set("tab", activeTab);
      if (selectedWarehouse && selectedWarehouse !== "all") params.set("skladiste", selectedWarehouse);
      if (selectedZone && selectedZone !== "all") params.set("zona", selectedZone);
      if (selectedSmjena && selectedSmjena !== "all") params.set("smjena", selectedSmjena);
      if (searchQuery) params.set("q", searchQuery);

      const res = await fetch(`/api/matrix/wms?${params.toString()}`);
      if (!res.ok) throw new Error("Neuspješno učitavanje WMS podataka.");
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        throw new Error(json.error || "Greška pri dohvatu WMS podataka.");
      }
    } catch (err) {
      console.error("Greška pri učitavanju WMS podataka:", err);
      setError(err.message);
      toast.error("Neuspjelo učitavanje WMS podataka.");
    } finally {
      setLoading(false);
    }
  }, [source, activeTab, selectedWarehouse, selectedZone, selectedSmjena, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 6. Dataset-level KPI kartice za KpiCardGrid
  const kpiItems = useMemo(() => {
    const summary = data?.summary || {};
    return [
      {
        id: "kpi-ukupno-paketa",
        title: "Komisionirano Paketa",
        value: `${formatNumberEU(summary.ukupnoPaketa || 0)} pak`,
        subtitle: `Ukupno realizovano u 2026. godini`,
        color: "cyan",
        icon: Boxes,
      },
      {
        id: "kpi-ukupno-paleta",
        title: "Izdato Paleta",
        value: `${formatNumberEU(summary.ukupnoPaleta || 0)} pal`,
        subtitle: `LDC Sarajevo + LDC Tuzla`,
        color: "blue",
        icon: Truck,
      },
      {
        id: "kpi-ukupno-tona",
        title: "Ukupna Težina",
        value: `${formatNumberEU(summary.ukupnoTona || 0, 1)} t`,
        subtitle: `${formatNumberEU(summary.ukupnoSatiRada || 0)} sati rada`,
        color: "emerald",
        icon: Weight,
      },
      {
        id: "kpi-aktivni-resursi",
        title: "Komisionari & Rute",
        value: `${summary.brojKomisionara || 0} radnika`,
        subtitle: `${summary.brojRuta || 0} transportnih ruta`,
        color: "purple",
        icon: Users,
      },
    ];
  }, [data]);

  // 7. Poništavanje svih filtera
  const handleResetFilters = useCallback(() => {
    setSelectedWarehouse("all");
    setSelectedZone("all");
    setSelectedSmjena("all");
    setSelectedKomisionar("all");
    setSelectedRuta("all");
    setSearchQuery("");
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      selectedWarehouse !== "all" ||
      selectedZone !== "all" ||
      selectedSmjena !== "all" ||
      selectedKomisionar !== "all" ||
      selectedRuta !== "all" ||
      Boolean(searchQuery)
    );
  }, [selectedWarehouse, selectedZone, selectedSmjena, selectedKomisionar, selectedRuta, searchQuery]);

  // 8. Standardizovani Excel izvoz (dinamički uvoz tek pri kliku)
  const handleExportExcel = useCallback(async () => {
    if (!data) {
      toast.warning("Nema podataka za izvoz.");
      return;
    }
    try {
      const [XLSX, { createFlatWorksheet }] = await Promise.all([
        import("xlsx"),
        import("@/lib/excel-export"),
      ]);
      const workbook = XLSX.utils.book_new();
      const today = new Date().toISOString().split("T")[0];

      if (source === "ulaz") {
        const wsUlaz = createFlatWorksheet(data.ulaz_prijem || []);
        XLSX.utils.book_append_sheet(workbook, wsUlaz, "WMS_Prijem_Ulaz");
      } else if (activeTab === "performance") {
        const wsPerf = createFlatWorksheet(data.performance_komisionari || []);
        XLSX.utils.book_append_sheet(workbook, wsPerf, "Norme_Komisionara");
      } else {
        const wsQ1 = createFlatWorksheet(data.quadrant1_zone || []);
        XLSX.utils.book_append_sheet(workbook, wsQ1, "Zone_i_Skladista");
        const wsQ2 = createFlatWorksheet(data.quadrant2_rute || []);
        XLSX.utils.book_append_sheet(workbook, wsQ2, "Rute_i_MPJ");
        const wsQ3 = createFlatWorksheet(data.quadrant3_vrijeme || []);
        XLSX.utils.book_append_sheet(workbook, wsQ3, "Smjene_i_Vrijeme");
        const wsQ4 = createFlatWorksheet(data.quadrant4_komisionari || []);
        XLSX.utils.book_append_sheet(workbook, wsQ4, "Komisionari_i_Teret");
      }

      const filename = `WMS Operacije (${source}, ${activeTab}, ${today}).xlsx`;
      XLSX.writeFile(workbook, filename);
      toast.success(`Uspješno izvezeno: ${filename}`);
    } catch (err) {
      console.error("Greška pri izvozu WMS-a u Excel:", err);
      toast.error("Greška pri generisanju Excel datoteke.");
    }
  }, [data, source, activeTab]);

  // 9. Dijeljenje URL linka
  const handleShare = useCallback(() => {
    copyShareLink();
    toast.success("Link sa aktivnim filterima je kopiran u međuspremnik!");
  }, [copyShareLink]);

  // 10. Otvaranje i zatvaranje Drill-Through modala
  const openDrillModal = useCallback((title, subtitle, items) => {
    setDrillModal({
      isOpen: true,
      title,
      subtitle,
      items: items || [],
    });
  }, []);

  const closeDrillModal = useCallback(() => {
    setDrillModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  return {
    source,
    setSource,
    activeTab,
    setActiveTab,
    selectedWarehouse,
    setSelectedWarehouse,
    selectedZone,
    setSelectedZone,
    selectedSmjena,
    setSelectedSmjena,
    selectedKomisionar,
    setSelectedKomisionar,
    selectedRuta,
    setSelectedRuta,
    searchQuery,
    setSearchQuery,
    isFullscreen,
    setIsFullscreen,
    data,
    loading,
    error,
    kpiItems,
    hasActiveFilters,
    handleResetFilters,
    handleExportExcel,
    handleShare,
    drillModal,
    openDrillModal,
    closeDrillModal,
    loadData,
  };
}
