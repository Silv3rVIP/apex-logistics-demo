"use client";

import React from "react";
import {
  Warehouse,
  AlertTriangle,
  Clock,
  Package,
  TrendingDown,
  TrendingUp,
  FilterX,
  Share2,
  Maximize2,
  Minimize2,
  ChevronRight,
  ShieldAlert,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Boxes,
  Truck,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableActions, PageContainer } from "@/components/shared";
import { formatNumberEU, formatKM } from "@/lib/utils";
import { ZaliheDetailDrawer } from "@/components/zalihe/ZaliheDetailDrawer";
import { ALL_ZALIHE_COLUMNS, ZALIHE_COLUMNS } from "@/config/tables";
import { useZaliheState } from "./zalihe/useZaliheState";

export function ZaliheHealthPage() {
  const {
    syncToUrl,
    activeTab,
    setActiveTab,
    skladiste,
    setSkladiste,
    zona,
    setZona,
    abc,
    setAbc,
    dosFilter,
    setDosFilter,
    sortCol,
    sortDir,
    searchQuery,
    setSearchQuery,
    isFullscreen,
    toggleFullscreen,
    setIsFullscreen,
    isCopied,
    handleShare,
    hiddenColumns,
    setHiddenColumns,
    toggleColumn,
    items,
    summary,
    isLoading,
    isExporting,
    drawerArtikal,
    trendHistory,
    locationDistribution,
    isDrawerOpen,
    fetchData,
    handleSort,
    handleResetFilters,
    hasActiveFilters,
    handleOpenArticle,
    handleCloseDrawer,
    handleExportExcel,
    handleExportPdf,
  } = useZaliheState();

  return (
    <PageContainer
      isFullscreen={isFullscreen}
      onExitFullscreen={() => setIsFullscreen(false)}
      scrollable={true}
      className="space-y-4 pb-6"
    >
      {/* 2. Mreža od 5 KPI kartica */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Kartica 1: Ukupna Zaliha (Plava) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Ukupna Zaliha</span>
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                <Boxes className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatKM(summary.ukupnaNabavnaVrijednostKM, 0)}
              </div>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3 h-3" /> Raspoloživo u LDC
              </span>
            </div>
          </div>

          {/* Kartica 2: Prosječni DOS (Cijan) */}
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Prosječni DOS</span>
              <div className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
                {summary.prosjecniDos} <span className="text-xs font-normal text-slate-400">dana</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                Ciljni prozor: 15–21 dan
              </span>
            </div>
          </div>

          {/* Kartica 3: Kritični Deficit (Rose/Crvena) */}
          <div
            onClick={() => {
              setActiveTab("deficit");
              syncToUrl({ tab: "deficit" });
            }}
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-900/60 shadow-sm flex flex-col justify-between cursor-pointer hover:border-rose-400 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-400">Kritični Deficit</span>
              <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-rose-600 dark:text-rose-400">
                {summary.brojDeficitnihArtikala} <span className="text-xs font-normal">SKU</span>
              </div>
              <span className="text-[11px] text-rose-600/80 font-medium block mt-0.5">
                DOS &le; 3 dana (Rizik OOS)
              </span>
            </div>
          </div>

          {/* Kartica 4: Prekomjerna Zaliha (Amber) */}
          <div
            onClick={() => {
              setActiveTab("visak");
              syncToUrl({ tab: "visak" });
            }}
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 shadow-sm flex flex-col justify-between cursor-pointer hover:border-amber-400 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400">Prekomjerno / Mrtvo</span>
              <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-amber-600 dark:text-amber-400">
                {formatKM(summary.vrijednostMrtvihZalihaKM, 0)}
              </div>
              <span className="text-[11px] text-amber-600/80 font-medium block mt-0.5">
                DOS &ge; 60 dana (Zarobljen kapital)
              </span>
            </div>
          </div>

          {/* Kartica 5: FEFO Rokovi (Ljubičasta) */}
          <div
            onClick={() => {
              setActiveTab("rokovi");
              syncToUrl({ tab: "rokovi" });
            }}
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200/80 dark:border-purple-900/60 shadow-sm flex flex-col justify-between cursor-pointer hover:border-purple-400 transition-all col-span-2 lg:col-span-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-purple-700 dark:text-purple-400">Pred Istek Roka</span>
              <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2">
              <div className="text-lg md:text-xl font-bold text-purple-600 dark:text-purple-400">
                {summary.brojArtikalaPredIstekRoka} <span className="text-xs font-normal">SKU</span>
              </div>
              <span className="text-[11px] text-purple-600/80 font-medium block mt-0.5">
                Istek &le; 30 dana (FEFO prioritet)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Komandna traka alata (TableActions) */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži šifru, naziv, barkod, dobavljača..."
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        columnPicker={true}
        columns={ZALIHE_COLUMNS}
        hiddenColumnKeys={hiddenColumns}
        onToggleColumn={toggleColumn}
        onResetColumns={() => setHiddenColumns(new Set())}
        excel={true}
        onExportExcel={handleExportExcel}
        isExportingExcel={isExporting}
        pdf={true}
        onExportPdf={handleExportPdf}
        share={true}
        onShare={handleShare}
        copied={isCopied}
        refresh={true}
        onRefresh={fetchData}
        isRefreshing={isLoading}
        fullscreen={true}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      >
        {/* Segmentirani tabovi načina prikaza */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {[
              { id: "sve", label: "Sve Zalihe" },
              { id: "deficit", label: "Deficit (Kritično)", count: summary?.brojDeficitnihArtikala },
              { id: "visak", label: "Prekomjerno" },
              { id: "rokovi", label: "FEFO Rokovi", count: summary?.brojArtikalaPredIstekRoka },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActiveTab(t.id);
                  syncToUrl({ tab: t.id });
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === t.id
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                {t.label}
                {t.count !== undefined && t.count > 0 && (
                  <span
                    className={`text-[10px] px-1 rounded-full ${
                      activeTab === t.id
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Filter skladišta */}
          <select
            value={skladiste}
            onChange={(e) => {
              setSkladiste(e.target.value);
              syncToUrl({ skladiste: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Sva Skladišta</option>
            <option value="1050">1050 - LDC Tuzla</option>
            <option value="1024">1024 - LDC Sarajevo</option>
          </select>

          {/* Filter WMS zone */}
          <select
            value={zona}
            onChange={(e) => {
              setZona(e.target.value);
              syncToUrl({ zona: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Sve WMS Zone</option>
            <option value="ambijent">Ambijent</option>
            <option value="hlada">Hlađeno 2-4°C</option>
            <option value="smrznuto">Smrznuto -18°C</option>
            <option value="vip">ViP (Voće i povrće)</option>
          </select>

          {/* Filter ABC klasifikacije */}
          <select
            value={abc}
            onChange={(e) => {
              setAbc(e.target.value);
              syncToUrl({ abc: e.target.value });
            }}
            className="text-xs h-7 px-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Sve ABC Klase</option>
            <option value="A">Klasa A (Top 80% prometa)</option>
            <option value="B">Klasa B (15% prometa)</option>
            <option value="C">Klasa C (Sporo-rotirajuće)</option>
          </select>
        </div>
      </TableActions>

      {/* 4. Tabela zaliha */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[620px]">
          <table className="w-full text-xs text-left text-slate-700 dark:text-slate-300 border-collapse">
            <thead className="text-[11px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
              <tr>
                {!hiddenColumns.has("artikal") && (
                  <th onClick={() => handleSort("artikal")} className="p-2.5 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700">
                    <div className="flex items-center gap-1">Šifra {sortCol === "artikal" && (sortDir === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}</div>
                  </th>
                )}
                {!hiddenColumns.has("nazivArtikla") && (
                  <th onClick={() => handleSort("nazivArtikla")} className="p-2.5 cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700">
                    <div className="flex items-center gap-1">Naziv Artikla {sortCol === "nazivArtikla" && (sortDir === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}</div>
                  </th>
                )}
                {!hiddenColumns.has("skladiste") && <th className="p-2.5">Skladište</th>}
                {!hiddenColumns.has("zona") && <th className="p-2.5">Zona</th>}
                {!hiddenColumns.has("abc") && (
                  <th onClick={() => handleSort("abcKlasa")} className="p-2.5 text-center cursor-pointer hover:bg-slate-200/60">
                    ABC
                  </th>
                )}
                {!hiddenColumns.has("raspolozivo") && (
                  <th onClick={() => handleSort("raspolozivoKolicina")} className="p-2.5 text-right cursor-pointer hover:bg-slate-200/60">
                    Raspoloživo
                  </th>
                )}
                {!hiddenColumns.has("dnevna") && (
                  <th onClick={() => handleSort("dnevnaPotrosnja30d")} className="p-2.5 text-right cursor-pointer hover:bg-slate-200/60">
                    Dnevno
                  </th>
                )}
                {!hiddenColumns.has("dos") && (
                  <th onClick={() => handleSort("dos")} className="p-2.5 text-right cursor-pointer hover:bg-slate-200/60">
                    <div className="flex items-center justify-end gap-1">DOS (Dani) {sortCol === "dos" && (sortDir === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />)}</div>
                  </th>
                )}
                {!hiddenColumns.has("ss") && (
                  <th onClick={() => handleSort("safetyStock")} className="p-2.5 text-right cursor-pointer hover:bg-slate-200/60">
                    Sig. Prag (SS)
                  </th>
                )}
                {!hiddenColumns.has("vrijednost") && (
                  <th onClick={() => handleSort("nabavnaVrijednost")} className="p-2.5 text-right cursor-pointer hover:bg-slate-200/60">
                    Vrijednost
                  </th>
                )}
                {!hiddenColumns.has("status") && <th className="p-2.5 text-center">Status Zalihe</th>}
                {!hiddenColumns.has("rok") && <th className="p-2.5 text-center">FEFO Rok</th>}
                <th className="p-2.5 text-center">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={13} className="text-center p-8 text-slate-500">
                    Učitavanje analize zaliha i proračun sigurnosnih pragova...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={13} className="text-center p-8 text-slate-500">
                    Nema artikala koji zadovoljavaju odabrane kriterije filtriranja.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isDeficit = item.statusZalihe === "DEFICIT";
                  const isWarning = item.statusZalihe === "UPOZORENJE";
                  const isExcess = item.statusZalihe === "VISAK";
                  const isDead = item.statusZalihe === "MRTVA";

                  return (
                    <tr
                      key={`${item.artikal}_${item.skladisteID}`}
                      onClick={() => handleOpenArticle(item)}
                      className={`hover:bg-blue-50/40 dark:hover:bg-slate-800/60 cursor-pointer transition-colors ${
                        isDeficit ? "bg-rose-50/20 dark:bg-rose-950/10" : ""
                      }`}
                    >
                      {!hiddenColumns.has("artikal") && (
                        <td className="p-2.5 font-mono font-semibold text-blue-600 dark:text-blue-400">
                          {item.artikal}
                        </td>
                      )}
                      {!hiddenColumns.has("nazivArtikla") && (
                        <td className="p-2.5 font-medium text-slate-800 dark:text-slate-100 max-w-xs truncate">
                          <div>{item.nazivArtikla}</div>
                          <div className="text-[10px] text-slate-400">{item.barkod || "N/A"}</div>
                        </td>
                      )}
                      {!hiddenColumns.has("skladiste") && (
                        <td className="p-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {item.skladisteNaziv?.replace(" - LDC", "") || item.skladisteID}
                        </td>
                      )}
                      {!hiddenColumns.has("zona") && (
                        <td className="p-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            {item.wmsZona}
                          </span>
                        </td>
                      )}
                      {!hiddenColumns.has("abc") && (
                        <td className="p-2.5 text-center font-bold">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              item.abcKlasa === "A"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                : item.abcKlasa === "B"
                                ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                : "bg-slate-50 text-slate-500"
                            }`}
                          >
                            {item.abcKlasa}
                          </span>
                        </td>
                      )}
                      {!hiddenColumns.has("raspolozivo") && (
                        <td className="p-2.5 text-right font-semibold">
                          {formatNumberEU(item.raspolozivoKolicina)}
                        </td>
                      )}
                      {!hiddenColumns.has("dnevna") && (
                        <td className="p-2.5 text-right text-slate-600 dark:text-slate-400">
                          {formatNumberEU(item.dnevnaPotrosnja30d, 1)}
                        </td>
                      )}
                      {!hiddenColumns.has("dos") && (
                        <td className="p-2.5 text-right">
                          <span
                            className={`font-bold px-1.5 py-0.5 rounded text-xs ${
                              item.dos <= 3
                                ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400 font-extrabold"
                                : item.dos <= 7
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                                : item.dos >= 60
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                                : "text-emerald-700 dark:text-emerald-400"
                            }`}
                          >
                            {item.dos === 999 ? ">90d" : `${formatNumberEU(item.dos, 1)}d`}
                          </span>
                        </td>
                      )}
                      {!hiddenColumns.has("ss") && (
                        <td className="p-2.5 text-right text-slate-600 dark:text-slate-400">
                          {formatNumberEU(item.safetyStock)}
                        </td>
                      )}
                      {!hiddenColumns.has("vrijednost") && (
                        <td className="p-2.5 text-right font-semibold text-slate-800 dark:text-slate-200">
                          {formatKM(item.nabavnaVrijednost, 0)}
                        </td>
                      )}
                      {!hiddenColumns.has("status") && (
                        <td className="p-2.5 text-center">
                          <Badge
                            variant="outline"
                            className={`text-[10px] uppercase font-bold ${
                              isDeficit
                                ? "bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-950 dark:text-rose-300"
                                : isWarning
                                ? "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300"
                                : isExcess
                                ? "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-300"
                                : isDead
                                ? "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-400"
                                : "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300"
                            }`}
                          >
                            {item.statusZalihe}
                          </Badge>
                        </td>
                      )}
                      {!hiddenColumns.has("rok") && (
                        <td className="p-2.5 text-center whitespace-nowrap">
                          {item.najranijiRokTrajanja ? (
                            <span
                              className={`text-[11px] ${
                                item.daniDoIsteka <= 30
                                  ? "text-rose-600 dark:text-rose-400 font-bold"
                                  : "text-slate-500"
                              }`}
                            >
                              {item.najranijiRokTrajanja} ({item.daniDoIsteka}d)
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      )}
                      <td className="p-2.5 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenArticle(item);
                          }}
                          className="h-6 w-6 p-0 text-slate-400 hover:text-blue-600"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Bočni panel (Drawer) za detalje artikla sa simulatorom */}
      <ZaliheDetailDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        artikal={drawerArtikal}
        trendHistory={trendHistory}
        locationDistribution={locationDistribution}
        onGenerateReplenishment={(art, deficit) => {
          console.log(`Generisan nalog dopune za artikal ${art.artikal}: ${deficit} kom`);
        }}
      />
    </PageContainer>
  );
}
