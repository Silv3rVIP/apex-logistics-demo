"use client";

import React, { useMemo } from "react";
import { Warehouse, MapPin, Clock, Users, AlertTriangle, RefreshCw } from "lucide-react";
import { PageContainer, KpiCardGrid, ReportFooter, ActiveFiltersBar } from "@/components/shared";
import { useWmsState } from "./useWmsState";
import { WmsToolbar } from "./WmsToolbar";
import { WmsMatrixVisual } from "./WmsMatrixVisual";
import { WmsPerformanceTable } from "./WmsPerformanceTable";
import { WmsInboundTable } from "./WmsInboundTable";

export function WmsPage() {
  const {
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
    loadData,
  } = useWmsState();

  // Aktivne značke filtera za ActiveFiltersBar
  const activeFilterList = useMemo(() => {
    const list = [];
    if (selectedWarehouse && selectedWarehouse !== "all") {
      list.push({
        label: `Skladište: ${selectedWarehouse}`,
        onRemove: () => setSelectedWarehouse("all"),
      });
    }
    if (selectedZone && selectedZone !== "all") {
      list.push({
        label: `Zona: ${selectedZone}`,
        onRemove: () => setSelectedZone("all"),
      });
    }
    if (selectedSmjena && selectedSmjena !== "all") {
      list.push({
        label: `Smjena: ${selectedSmjena}`,
        onRemove: () => setSelectedSmjena("all"),
      });
    }
    if (selectedKomisionar && selectedKomisionar !== "all") {
      list.push({
        label: `Komisionar: ${selectedKomisionar}`,
        onRemove: () => setSelectedKomisionar("all"),
      });
    }
    if (selectedRuta && selectedRuta !== "all") {
      list.push({
        label: `Ruta: ${selectedRuta}`,
        onRemove: () => setSelectedRuta("all"),
      });
    }
    if (searchQuery) {
      list.push({
        label: `Pretraga: "${searchQuery}"`,
        onRemove: () => setSearchQuery(""),
      });
    }
    return list;
  }, [
    selectedWarehouse,
    selectedZone,
    selectedSmjena,
    selectedKomisionar,
    selectedRuta,
    searchQuery,
    setSelectedWarehouse,
    setSelectedZone,
    setSelectedSmjena,
    setSelectedKomisionar,
    setSelectedRuta,
    setSearchQuery,
  ]);

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="w-7 h-7 text-cyan-600 animate-spin" />
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Učitavanje WMS operativnih matrica i normi...
        </span>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 max-w-2xl mx-auto my-12 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl text-center space-y-2">
        <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
        <h3 className="text-base font-bold text-red-900 dark:text-red-200">Greška pri dohvatu WMS podataka</h3>
        <p className="text-xs text-red-700 dark:text-red-300">{error || "Podaci nisu dostupni."}</p>
      </div>
    );
  }

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      className="space-y-3 pb-8"
    >
      {/* 1. KPI KARTICE: Kanonski KpiCardGrid (2 kolone mobitel, 4 kolone desktop) */}
      <KpiCardGrid items={kpiItems} columns={4} isLoading={loading && !data} />

      {/* 2. TRAKA AKCIJA (TableActions sa switchiranjem toka, tabova i skladišta) */}
      <WmsToolbar
        source={source}
        setSource={setSource}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedWarehouse={selectedWarehouse}
        setSelectedWarehouse={setSelectedWarehouse}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        loading={loading}
        onRefresh={() => loadData()}
        onExportExcel={handleExportExcel}
        onShare={handleShare}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
      />

      {/* 3. AKTIVNI FILTERI (Prikaz selektovanih unakrsnih filtera sa brisanjem na klik) */}
      {activeFilterList.length > 0 && (
        <ActiveFiltersBar
          filters={activeFilterList}
          onClearAll={handleResetFilters}
        />
      )}

      {/* 4. GLAVNI SADRŽAJ: Matrica / Norme / Ulaz */}
      {source === "ulaz" ? (
        <WmsInboundTable items={data?.ulaz_prijem || []} loading={loading} />
      ) : activeTab === "performance" ? (
        <WmsPerformanceTable items={data?.performance_komisionari || []} loading={loading} />
      ) : (
        /* 4-KVADRANTNI INTERAKTIVNI MODEL (VP-MP STIL) */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Kvadrant 1: Skladište & WMS Zone */}
          <WmsMatrixVisual
            title="1. Skladište & WMS Zone"
            subtitle="Distribucija paketa i paleta po skladišnim zonama"
            icon={Warehouse}
            items={data?.quadrant1_zone || []}
            keyField="zona"
            labelField="zona"
            secondaryLabelField="skladiste"
            selectedKey={selectedZone}
            onSelectKey={(k) => setSelectedZone(k)}
          />

          {/* Kvadrant 2: Rute & Odredišne Prodavnice (MPJ) */}
          <WmsMatrixVisual
            title="2. Rute & Odredišne Prodavnice (MPJ)"
            subtitle="Transportne linije i isporuka po maloprodajnim objektima"
            icon={MapPin}
            items={data?.quadrant2_rute || []}
            keyField="ruta"
            labelField="opisRute"
            secondaryLabelField="mpj"
            selectedKey={selectedRuta}
            onSelectKey={(k) => setSelectedRuta(k)}
          />

          {/* Kvadrant 3: Smjene & Vremenski Profil */}
          <WmsMatrixVisual
            title="3. Smjene & Radni Dani"
            subtitle="Opterećenje skladišta po danima i smjenama (1. vs 2. smjena)"
            icon={Clock}
            items={data?.quadrant3_vrijeme || []}
            keyField="smjena"
            labelField="nazivDana"
            secondaryLabelField="smjena"
            selectedKey={selectedSmjena}
            onSelectKey={(k) => setSelectedSmjena(k)}
          />

          {/* Kvadrant 4: Komisionari & Nivo Tereta */}
          <WmsMatrixVisual
            title="4. Komisionari & Nivo Tereta"
            subtitle="Obrađeni paketi i ergonomsko opterećenje radnika"
            icon={Users}
            items={data?.quadrant4_komisionari || []}
            keyField="komisionar"
            labelField="komisionar"
            secondaryLabelField="nivoTereta"
            selectedKey={selectedKomisionar}
            onSelectKey={(k) => setSelectedKomisionar(k)}
          />
        </div>
      )}

      {/* 5. FOOTER */}
      <ReportFooter
        recordCount={
          source === "ulaz"
            ? data?.ulaz_prijem?.length || 0
            : activeTab === "performance"
            ? data?.performance_komisionari?.length || 0
            : (data?.quadrant1_zone?.length || 0) +
              (data?.quadrant2_rute?.length || 0) +
              (data?.quadrant3_vrijeme?.length || 0) +
              (data?.quadrant4_komisionari?.length || 0)
        }
        totalCount={data?.summary?.ukupnoStavki || 0}
        lastUpdated={data?.generatedAt}
        moduleId="wms"
      />
    </PageContainer>
  );
}

export default WmsPage;
