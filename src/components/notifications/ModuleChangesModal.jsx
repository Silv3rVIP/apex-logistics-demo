"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Sparkles,
  Clock,
  GitCommit,
  ExternalLink,
  X,
  CheckCircle2,
  Search,
  Calendar,
  User,
  Layers,
  ArrowRight,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import Link from "next/link";

export function ModuleChangesModal({
  isOpen,
  onClose,
  moduleData,
  onAcknowledge,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "latest"
  const [dontShowAgain, setDontShowAgain] = useState(false);

  // Reset filtera pri otvaranju
  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setActiveFilter("all");
    }
  }, [isOpen, moduleData?.moduleId]);

  // Filtrirane izmjene prema pretrazi i filteru
  const filteredChanges = useMemo(() => {
    if (!moduleData?.changes) return [];
    let list = moduleData.changes;

    if (activeFilter === "latest") {
      list = list.filter((c) => c.version === moduleData.latestVersion);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (c) =>
          c.description?.toLowerCase().includes(q) ||
          c.rawSubject?.toLowerCase().includes(q) ||
          c.component?.toLowerCase().includes(q) ||
          c.author?.toLowerCase().includes(q) ||
          c.commitHash?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [moduleData, activeFilter, searchTerm]);

  if (!isOpen || !moduleData) return null;

  const handleClose = () => {
    if (dontShowAgain && onAcknowledge) {
      onAcknowledge(moduleData.latestCommitHash);
    }
    onClose();
  };

  const handleAcknowledgeAndClose = () => {
    if (onAcknowledge && moduleData?.latestCommitHash) {
      onAcknowledge(moduleData.latestCommitHash);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-[#111218] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl">
        {/* Top Header Banner */}
        <div className="px-4 sm:px-6 pt-5 pb-4 border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-r from-cyan-50/80 via-blue-50/40 to-white dark:from-cyan-950/20 dark:via-blue-950/10 dark:to-[#111218]">
          <div className="flex items-start justify-between gap-3 pr-8">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white flex items-center justify-center shadow-md shadow-cyan-600/20 shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <DialogTitle className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {moduleData.moduleTitle}
                  </DialogTitle>
                  <Badge className="bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold">
                    {moduleData.latestVersion}
                  </Badge>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    • {moduleData.totalCount} zabilježenih izmjena
                  </span>
                </div>
                <DialogDescription className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                  Sve funkcionalne izmjene, optimizacije i novosti implementirane na ovom modulu.
                </DialogDescription>
              </div>
            </div>
          </div>

          {/* Quick Filter & Search Bar */}
          <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            {/* Filter Buttons */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs shrink-0">
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeFilter === "all"
                    ? "bg-white dark:bg-[#161722] text-cyan-700 dark:text-cyan-300 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                Sve izmjene ({moduleData.totalCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("latest")}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeFilter === "latest"
                    ? "bg-white dark:bg-[#161722] text-cyan-700 dark:text-cyan-300 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                Najnovije ({moduleData.recentCount})
              </button>
            </div>

            {/* Instant Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pretraži izmjene na modulu..."
                className="w-full h-8 pl-8 pr-3 text-xs rounded-xl bg-white dark:bg-[#161722] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Changes List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 divide-y divide-slate-100 dark:divide-slate-800/40">
          {filteredChanges.length === 0 ? (
            <div className="py-12 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center justify-center gap-2">
              <Search className="w-8 h-8 opacity-40" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nije pronađena nijedna izmjena za pojam "{searchTerm}"
              </p>
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-xs text-cyan-600 dark:text-cyan-400 underline font-medium cursor-pointer"
              >
                Poništi pretragu
              </button>
            </div>
          ) : (
            filteredChanges.map((change, idx) => {
              const isFirst = idx === 0;
              return (
                <div
                  key={change.commitHash || idx}
                  className={`pt-3 first:pt-0 transition-colors rounded-xl p-2.5 ${
                    isFirst && !searchTerm && activeFilter === "all"
                      ? "bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200/60 dark:border-cyan-800/40"
                      : "hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  }`}
                >
                  {/* Card Meta Row */}
                  <div className="flex items-center justify-between gap-2 text-[10.5px] mb-1.5 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="font-mono text-[9.5px] px-1.5 py-0.2 border-cyan-500/30 text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 font-bold"
                      >
                        {change.version || moduleData.latestVersion}
                      </Badge>
                      <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{change.date || change.groupDate}</span>
                        {change.time && <span className="text-slate-400 font-mono">u {change.time}h</span>}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {change.author && (
                        <span className="text-slate-500 dark:text-slate-400 text-[10px] flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{change.author}</span>
                        </span>
                      )}
                      {change.commitHash && (
                        <a
                          href={change.gitUrl || `https://github.com/Silv3rVIP/sql-logistika/commit/${change.commitFullHash || change.commitHash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[10px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 bg-blue-50 dark:bg-blue-950/40 px-1.5 py-0.2 rounded border border-blue-200 dark:border-blue-900/50"
                          title="Pogledaj commit na GitHub-u"
                        >
                          <GitCommit className="w-2.5 h-2.5" />
                          <span>{change.commitHash.substring(0, 7)}</span>
                          <ExternalLink className="w-2 h-2 ml-0.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Change Description */}
                  <p className="text-xs sm:text-[13px] font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    {change.description}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0e0f14] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Don't show again checkbox */}
          <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer"
            />
            <span>Ne prikazuj automatski za ovu verziju ({moduleData.latestVersion})</span>
          </label>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Link
              href="/postavke"
              onClick={handleClose}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
            >
              <span>Dnevnik Izmjena</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Button
              size="sm"
              onClick={handleAcknowledgeAndClose}
              className="h-8 px-4 text-xs font-semibold rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              U redu, shvatam
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
