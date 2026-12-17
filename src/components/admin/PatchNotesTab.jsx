"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  GitCommit,
  ExternalLink,
  Copy,
  Check,
  Search,
  Filter,
  Sparkles,
  Calendar,
  Clock,
  Database,
  BarChart3,
  Globe,
  Download,
  Layers,
  ChevronDown,
  ChevronRight,
  Maximize2,
  Minimize2,
  Tag,
  Radio,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  PATCH_NOTE_GROUPS,
  GITHUB_REPO_URL,
  TOTAL_COMMITS_COUNT,
  TOTAL_GROUPS_COUNT,
  TOTAL_VERSIONS_COUNT,
  LATEST_VERSION,
} from "@/data/patchNotesData";
import { DataTable } from "@/components/table";
import {
  createPatchNotesColumns,
  createPatchNotesCommitColumns,
} from "@/config/tables";

function GithubIcon({ className = "w-3.5 h-3.5", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

// Visual badges for TIP (WEB, SQL, BI)
const TYPE_STYLES = {
  WEB: {
    badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    icon: Globe,
    label: "WEB",
  },
  SQL: {
    badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
    icon: Database,
    label: "SQL",
  },
  BI: {
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    icon: BarChart3,
    label: "BI",
  },
};

export function PatchNotesTab() {
  const [groups, setGroups] = useState(PATCH_NOTE_GROUPS);
  const [currentVersion, setCurrentVersion] = useState(LATEST_VERSION);
  const [isFirestoreConnected, setIsFirestoreConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("SVE"); // 'SVE' | 'WEB' | 'SQL' | 'BI'
  const [selectedComponentFilter, setSelectedComponentFilter] = useState("SVE");
  const [copiedHash, setCopiedHash] = useState(null);

  // Load latest patch notes live from Firestore API
  useEffect(() => {
    let isMounted = true;
    async function fetchFromFirestore() {
      try {
        const res = await fetch("/api/patchnotes");
        if (res.ok) {
          const data = await res.json();
          if (data.groups && data.groups.length > 0 && isMounted) {
            setGroups(data.groups);
            if (data.latestVersion || data.groups[0]?.version) {
              setCurrentVersion(data.latestVersion || data.groups[0]?.version);
            }
            setIsFirestoreConnected(true);
          }
        }
      } catch (err) {
        console.warn("Korištenje lokalnog repozitorija patch notes:", err);
      }

      // Rezervni statički JSON ukoliko API ruta nije dostupna
      try {
        const resJson = await fetch("/data/patch-notes.json");
        if (resJson.ok) {
          const jsonGroups = await resJson.json();
          if (Array.isArray(jsonGroups) && jsonGroups.length > 0 && isMounted) {
            setGroups(jsonGroups);
            if (jsonGroups[0]?.version) {
              setCurrentVersion(jsonGroups[0].version);
            }
          }
        }
      } catch (err) {}
    }
    fetchFromFirestore();
    return () => {
      isMounted = false;
    };
  }, []);

  // Compute components and counts dynamically from live groups
  const allUniqueComponents = useMemo(() => {
    const set = new Set();
    groups.forEach((grp) => {
      if (grp.component) set.add(grp.component);
      grp.changes?.forEach((c) => {
        if (c.component) set.add(c.component);
      });
    });
    return ["SVE", ...Array.from(set).sort()];
  }, [groups]);

  const countsByType = useMemo(() => {
    const counts = { SVE: groups.length, WEB: 0, SQL: 0, BI: 0 };
    groups.forEach((g) => {
      if (counts[g.type] !== undefined) {
        counts[g.type] += 1;
      }
    });
    return counts;
  }, [groups]);

  // Expanded groups state: default collapsed
  const [expandedGroups, setExpandedGroups] = useState(() => new Set());

  const toggleGroup = (groupId) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  // Filter groups
  const filteredGroups = groups.filter((group) => {
    // 1. Filter by TIP (WEB, SQL, BI)
    if (selectedTypeFilter !== "SVE" && group.type !== selectedTypeFilter) {
      return false;
    }

    // 2. Filter by Komponenta
    if (selectedComponentFilter !== "SVE") {
      const matchesGroup = group.component === selectedComponentFilter;
      const matchesChange = group.changes?.some((c) => c.component === selectedComponentFilter);
      if (!matchesGroup && !matchesChange) return false;
    }

    // 3. Search query
    if (!searchQuery.trim()) return true;

    const q = searchQuery.toLowerCase().trim();
    const matchesMeta =
      (group.version || "").toLowerCase().includes(q) ||
      (group.date || "").toLowerCase().includes(q) ||
      (group.dateKey || "").toLowerCase().includes(q) ||
      (group.type || "").toLowerCase().includes(q) ||
      (group.component || "").toLowerCase().includes(q) ||
      (group.summary || "").toLowerCase().includes(q);

    if (matchesMeta) return true;

    // Check within individual changes
    return group.changes?.some(
      (c) =>
        (c.description || "").toLowerCase().includes(q) ||
        (c.component || "").toLowerCase().includes(q) ||
        (c.commitHash || "").toLowerCase().includes(q) ||
        (c.rawSubject || "").toLowerCase().includes(q)
    );
  });

  const expandAll = () => {
    const allIds = new Set(filteredGroups.map((g) => g.id));
    setExpandedGroups(allIds);
  };

  const collapseAll = () => {
    setExpandedGroups(new Set());
  };

  const totalVisibleChanges = filteredGroups.reduce((acc, g) => acc + g.count, 0);

  // Copy commit hash helper
  const handleCopyHash = (e, hash) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    toast.success(`Kopiran commit hash: ${hash}`);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      "Verzija",
      "Datum",
      "Vrijeme",
      "Tip",
      "Komponenta",
      "Opis Izmjene",
      "Autor",
      "Git SHA",
      "GitHub Link",
    ];

    const rows = [];
    filteredGroups.forEach((g) => {
      g.changes.forEach((c) => {
        rows.push([
          `"${g.version}"`,
          `"${g.date}"`,
          `"${c.time}"`,
          `"${g.type}"`,
          `"${c.component}"`,
          `"${c.description.replace(/"/g, '""')}"`,
          `"${c.author}"`,
          `"${c.commitHash}"`,
          `"${c.gitUrl}"`,
        ]);
      });
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `patch_notes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Dnevnik izmjena uspješno izvezen u CSV format!");
  };

  const isAllExpanded = filteredGroups.length > 0 && filteredGroups.every((g) => expandedGroups.has(g.id));

  const mainColumns = useMemo(() => {
    return createPatchNotesColumns({ typeStyles: TYPE_STYLES });
  }, []);

  const commitColumns = useMemo(() => {
    return createPatchNotesCommitColumns({ copiedHash, onCopyHash: handleCopyHash });
  }, [copiedHash]);

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full w-full gap-1.5 overflow-hidden">
      {/* Unified Top Control Bar */}
      <div className="bg-slate-900/95 dark:bg-slate-900 text-white px-2.5 py-1.5 rounded-xl border border-slate-700/60 shadow-sm flex flex-wrap items-center justify-between gap-1.5 shrink-0 w-full">
        {/* Left: Brand/Title + Version + TIP Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 font-bold text-white tracking-tight text-xs">
            <span className="flex items-center justify-center p-1 bg-amber-500/20 text-amber-400 rounded-md border border-amber-500/30">
              <GitCommit className="w-3.5 h-3.5" />
            </span>
            <span>Dnevnik Izmjena</span>
            <Badge className="bg-amber-500/25 text-amber-300 border-amber-400/40 text-[10px] px-1.5 py-0 font-mono">
              {currentVersion}
            </Badge>
          </div>

          {isFirestoreConnected && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Firestore
            </span>
          )}

          {/* TIP Filter Tabs */}
          <div className="flex items-center gap-1 pl-1 border-l border-slate-700/70">
            {[
              { key: "SVE", label: "Svi", count: countsByType.SVE, icon: null },
              { key: "WEB", label: "WEB", count: countsByType.WEB, icon: Globe, color: "emerald" },
              { key: "SQL", label: "SQL", count: countsByType.SQL, icon: Database, color: "blue" },
              { key: "BI", label: "BI", count: countsByType.BI, icon: BarChart3, color: "amber" },
            ].map((tab) => {
              const isActive = selectedTypeFilter === tab.key;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setSelectedTypeFilter(tab.key)}
                  className={`text-[11px] px-2 py-0.5 rounded-md font-medium transition-all flex items-center gap-1 border ${
                    isActive
                      ? "bg-amber-500/25 text-amber-300 border-amber-400/50 shadow-sm"
                      : "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800"
                  }`}
                >
                  {Icon && <Icon className="w-3 h-3" />}
                  <span>{tab.label}</span>
                  <span
                    className={`text-[9px] px-1 py-0.1 rounded-full font-mono ${
                      isActive
                        ? "bg-amber-400/30 text-amber-200"
                        : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: sve komponente, search, expand, prije github i csv */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* 1. Sve komponente Dropdown */}
          <div className="flex items-center gap-1">
            <Tag className="w-3 h-3 text-slate-400" />
            <select
              value={selectedComponentFilter}
              onChange={(e) => setSelectedComponentFilter(e.target.value)}
              className="h-7 text-xs rounded-md border border-slate-700 bg-slate-800 px-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
            >
              <option value="SVE">Sve Komponente ({allUniqueComponents.length - 1})</option>
              {allUniqueComponents
                .filter((c) => c !== "SVE")
                .map((comp) => (
                  <option key={comp} value={comp} className="bg-slate-900 text-slate-200">
                    {comp}
                  </option>
                ))}
            </select>
          </div>

          {/* 2. Search Box */}
          <div className="relative w-36 sm:w-44 focus-within:w-56 transition-all">
            <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pretraži..."
              className="h-7 pl-7 pr-6 text-xs bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400 rounded-md w-full"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* 3. Expand / Collapse All Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={isAllExpanded ? collapseAll : expandAll}
            className="h-7 text-xs px-2 gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
            title={isAllExpanded ? "Skupi sve grupe" : "Raširi sve grupe"}
          >
            {isAllExpanded ? (
              <>
                <Minimize2 className="w-3 h-3 text-slate-400" />
                <span className="hidden sm:inline text-[11px]">Skupi sve</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3 h-3 text-slate-400" />
                <span className="hidden sm:inline text-[11px]">Raširi sve</span>
              </>
            )}
          </Button>

          {/* 4. GitHub link */}
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="h-7 inline-flex items-center gap-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2 py-0.5 rounded-md transition-colors font-medium shadow-sm"
          >
            <GithubIcon className="w-3 h-3 text-slate-300" />
            <span className="hidden sm:inline">GitHub</span>
            <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
          </a>

          {/* 5. CSV button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="h-7 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 px-2 py-0.5 gap-1"
          >
            <Download className="w-3 h-3 text-slate-300" />
            <span>CSV</span>
          </Button>
        </div>
      </div>

      {/* High-density Compact Table */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden w-full">
        <DataTable
          columns={mainColumns}
          data={filteredGroups}
          expandable={true}
          expandedKeys={expandedGroups}
          onExpandedChange={setExpandedGroups}
          getRowKey={(group) => group.id}
          renderExpandedRow={(param) => {
            const group = param?.row || param;
            if (!group) return null;
            return (
              <div className="bg-white dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 shadow-inner my-1 w-full">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800/80 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Pojedinačne stavke za {group.date} ({group.type}) — ukupno {group.count} stavki
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Autor: <strong className="text-slate-700 dark:text-slate-200">Silvio Suljić</strong>
                  </span>
                </div>
                <DataTable
                  columns={commitColumns}
                  data={group.changes || []}
                  showControls={false}
                  pagination={false}
                  compact={true}
                  flexible={true}
                  tableId={`patch-notes-sub-${group.id}`}
                  emptyMessage="Nema pojedinačnih izmjena za ovu verziju."
                />
              </div>
            );
          }}
          showControls={false}
          compact={true}
          flexible={true}
          tableId="patch-notes-main-table"
          emptyMessage="Nema pronađenih izmjena za odabrane kriterije pretrage."
        />
      </div>
    </div>
  );
}
