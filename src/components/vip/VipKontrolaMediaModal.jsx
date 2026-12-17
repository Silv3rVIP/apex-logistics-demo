"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Camera,
  FileText,
  ExternalLink,
  FolderOpen,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { formatNumberEU } from "@/lib/utils";

const PHOTO_SLOTS = [
  { key: "deklaracija", label: "Deklaracija" },
  { key: "presjek", label: "Presjek" },
  { key: "ambalaza", label: "Ambalaža" },
  { key: "uzorak", label: "Uzorak" },
  { key: "temperatura", label: "Temperatura" },
];

function buildSharePointFileUrl(folderPath, fileName) {
  if (!folderPath || !fileName) return null;
  const trimmedName = String(fileName).trim();
  if (!trimmedName) return null;
  if (trimmedName.startsWith("http://") || trimmedName.startsWith("https://")) {
    return encodeURI(trimmedName);
  }
  const base = String(folderPath).trim();
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return encodeURI(`${normalizedBase}${trimmedName}`);
}

export function VipKontrolaMediaModal({ record, isOpen, onClose }) {
  const [activeSlotKey, setActiveSlotKey] = useState("deklaracija");
  const [zoomed, setZoomed] = useState(false);
  const [imgErrorKey, setImgErrorKey] = useState(null);

  const availablePhotos = useMemo(() => {
    if (!record) return [];
    const photosObj = record.photos || {};
    return PHOTO_SLOTS.map((slot) => {
      const fileName = photosObj[slot.key] || null;
      const url = buildSharePointFileUrl(record.photoFolderPath, fileName);
      return {
        ...slot,
        fileName,
        url,
      };
    }).filter((s) => Boolean(s.url));
  }, [record]);

  useEffect(() => {
    if (!isOpen) return;
    setZoomed(false);
    setImgErrorKey(null);
    if (availablePhotos.length > 0) {
      setActiveSlotKey(availablePhotos[0].key);
    } else {
      setActiveSlotKey("deklaracija");
    }
  }, [isOpen, record?.id, availablePhotos]);

  if (!record) return null;

  const activeIndex = availablePhotos.findIndex((p) => p.key === activeSlotKey);
  const activePhoto = activeIndex >= 0 ? availablePhotos[activeIndex] : availablePhotos[0] || null;

  const qualityUrl = record.qualityUrl ? encodeURI(record.qualityUrl) : null;
  const photoFolderUrl = record.photoFolderPath ? encodeURI(record.photoFolderPath) : null;
  const qualityFiles = Array.isArray(record.qualityFiles) ? record.qualityFiles : [];

  const handlePrev = () => {
    if (availablePhotos.length <= 1) return;
    const nextIdx = (activeIndex - 1 + availablePhotos.length) % availablePhotos.length;
    setImgErrorKey(null);
    setActiveSlotKey(availablePhotos[nextIdx].key);
  };

  const handleNext = () => {
    if (availablePhotos.length <= 1) return;
    const nextIdx = (activeIndex + 1) % availablePhotos.length;
    setImgErrorKey(null);
    setActiveSlotKey(availablePhotos[nextIdx].key);
  };

  const formatDatum = (val) => {
    if (!val) return "-";
    const s = String(val).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const [y, m, d] = s.split("-");
      return `${d}.${m}.${y}`;
    }
    return s;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open && onClose) onClose(); }}>
      <DialogContent className="w-[calc(100vw-16px)] sm:max-w-4xl max-h-[92vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
        {/* Header */}
        <DialogHeader className="px-4 sm:px-5 pt-4 pb-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Camera className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>Prilozi prijema</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                  {record.id}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  record.warehouse === "sarajevo"
                    ? "bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300"
                    : "bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300"
                }`}>
                  {record.warehouse === "sarajevo" ? "LDC Sarajevo" : "LDC Tuzla"}
                </span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {formatDatum(record.datum)} • Kalkulacija:{" "}
                <strong className="font-mono text-slate-800 dark:text-slate-200">{record.kalk || "-"}</strong> •{" "}
                <span className="font-medium text-slate-800 dark:text-slate-200">{record.dob}</span> •{" "}
                <span className="font-mono">{record.sifra}</span> {record.artikal}
              </DialogDescription>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-800">
                Procjena: {formatNumberEU(record.procKg || 0, 1)} kg
              </span>
              <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-800">
                Zapisnik: {formatNumberEU(record.zapKg || 0, 1)} kg
              </span>
            </div>
          </div>
        </DialogHeader>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Sekcija 1: SharePoint Dokumentacija Kalkulacije */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Dokumentacija kalkulacije ({record.kalk || "-"})
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-md sm:max-w-lg">
                    {qualityUrl || "Folder kalkulacije nije povezan u SharePoint indeksu."}
                  </div>
                </div>
              </div>

              {qualityUrl && (
                <a
                  href={qualityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Otvori u SharePointu</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {qualityFiles.length > 0 && qualityUrl && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-1.5">
                {qualityFiles.map((fileName) => {
                  const fileUrl = buildSharePointFileUrl(qualityUrl, fileName);
                  return (
                    <a
                      key={fileName}
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    >
                      <FileText className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span className="truncate max-w-[220px]">{fileName}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sekcija 2: Fotografije kontrole kvaliteta */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/30 overflow-hidden">
            {/* Slot tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-center gap-1.5">
                {PHOTO_SLOTS.map((slot) => {
                  const found = availablePhotos.find((p) => p.key === slot.key);
                  const isActive = activePhoto?.key === slot.key;
                  return (
                    <button
                      key={slot.key}
                      type="button"
                      disabled={!found}
                      onClick={() => {
                        setImgErrorKey(null);
                        setActiveSlotKey(slot.key);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                        !found
                          ? "opacity-45 cursor-not-allowed bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border border-transparent"
                          : isActive
                          ? "bg-sky-600 text-white shadow-sm cursor-pointer"
                          : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-sky-400 cursor-pointer"
                      }`}
                    >
                      <Camera className="w-3 h-3" />
                      <span>{slot.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                {activePhoto && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setZoomed((z) => !z)}
                      className="h-7 px-2 text-xs gap-1"
                    >
                      {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                      <span>{zoomed ? "Uklopi" : "Uvećaj"}</span>
                    </Button>
                    <a
                      href={activePhoto.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                    >
                      <span>Otvori sliku</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </>
                )}
                {photoFolderUrl && (
                  <a
                    href={photoFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Folder slika</span>
                  </a>
                )}
              </div>
            </div>

            {/* Viewport */}
            <div className="relative bg-slate-950/95 min-h-[280px] sm:min-h-[360px] flex items-center justify-center p-3 overflow-auto">
              {!activePhoto ? (
                <div className="text-center text-slate-400 py-8 space-y-2">
                  <Camera className="w-8 h-8 mx-auto opacity-40" />
                  <p className="text-xs font-medium">Nema evidentiranih fotografija za ovaj prijem.</p>
                </div>
              ) : imgErrorKey === activePhoto.key ? (
                <div className="max-w-md text-center bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-3 text-slate-200">
                  <AlertCircle className="w-7 h-7 mx-auto text-amber-400" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold text-white mb-1">
                      Preglednik zahtijeva aktivnu SharePoint sesiju za direktan prikaz slike
                    </p>
                    <p className="text-slate-400">
                      Slike se čitaju direktno sa Apex SharePointa. Kliknite dugme ispod da otvorite originalnu fotografiju{" "}
                      <span className="font-mono text-slate-200">{activePhoto.fileName}</span>.
                    </p>
                  </div>
                  <div className="flex justify-center gap-2">
                    <a
                      href={activePhoto.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                    >
                      <span>Otvori originalnu sliku na SharePointu</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {availablePhotos.length > 1 && (
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Prethodna fotografija"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-slate-900/75 hover:bg-slate-800 text-white border border-slate-700 shadow-lg cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  )}

                  <img
                    src={activePhoto.url}
                    alt={`${activePhoto.label} - ${record.id}`}
                    onError={() => setImgErrorKey(activePhoto.key)}
                    className={`rounded-lg shadow-xl transition-transform duration-200 ${
                      zoomed ? "max-w-none max-h-none w-auto cursor-zoom-out" : "max-h-[420px] max-w-full object-contain cursor-zoom-in"
                    }`}
                    onClick={() => setZoomed((z) => !z)}
                  />

                  {availablePhotos.length > 1 && (
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Sljedeća fotografija"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-slate-900/75 hover:bg-slate-800 text-white border border-slate-700 shadow-lg cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </>
              )}
            </div>

            {activePhoto && (
              <div className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                <span>
                  {activePhoto.label}: {activePhoto.fileName}
                </span>
                <span>
                  {activeIndex + 1} / {availablePhotos.length}
                </span>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
