import React from "react";
import { Clock, Copy, Check, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * Pomoćna funkcija za generisanje kolona glavne tabele Patch Notes verzija
 */
export function createPatchNotesColumns({ typeStyles = {} }) {
  return [
    {
      id: "version",
      header: "Verzija",
      accessor: "version",
      width: 100,
      sortable: true,
      cellRenderer: ({ row }) => (
        <div className="flex items-center gap-1">
          <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
            {row.version}
          </span>
          {row.isLatest && (
            <Badge className="bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30 text-[9px] px-1 py-0 font-normal">
              novo
            </Badge>
          )}
        </div>
      ),
    },
    {
      id: "date",
      header: "Datum & Vrijeme",
      accessor: "date",
      width: 130,
      sortable: true,
      cellRenderer: ({ row }) => (
        <div className="flex flex-col leading-tight">
          <span className="text-slate-800 dark:text-slate-200 font-medium">
            {row.date}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-0.5">
            <Clock className="w-2.5 h-2.5" />
            {row.latestTime}
          </span>
        </div>
      ),
    },
    {
      id: "type",
      header: "TIP",
      accessor: "type",
      width: 100,
      sortable: true,
      cellRenderer: ({ value }) => {
        const typeCfg = typeStyles[value] || typeStyles.WEB;
        const TypeIcon = typeCfg?.icon;
        return (
          <Badge
            variant="outline"
            className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 font-semibold ${typeCfg?.badge || ""}`}
          >
            {TypeIcon && <TypeIcon className="w-3 h-3" />}
            <span>{typeCfg?.label || value}</span>
          </Badge>
        );
      },
    },
    {
      id: "component",
      header: "Komponenta",
      accessor: "component",
      width: 160,
      sortable: true,
      cellRenderer: ({ row }) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 shadow-sm">
            {row.component || (row.changes && row.changes[0]?.component) || "Layout"}
          </span>
          {row.components && row.components.length > 1 && (
            <span
              className="text-[10px] text-slate-400 dark:text-slate-500 font-mono"
              title={row.components.join(", ")}
            >
              +{row.components.length - 1}
            </span>
          )}
        </div>
      ),
    },
    {
      id: "count",
      header: "Izmjena",
      accessor: "count",
      width: 95,
      minWidth: 80,
      align: "center",
      sortable: true,
      cellRenderer: ({ value }) => (
        <Badge
          variant="secondary"
          className="text-[10px] px-2 py-0.5 font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
        >
          {value} {value === 1 ? "izmjena" : value < 5 ? "izmjene" : "izmjena"}
        </Badge>
      ),
    },
    {
      id: "summary",
      header: "Sumarni Opis (Sažetak)",
      accessor: "summary",
      width: "auto",
      minWidth: 280,
      cellRenderer: ({ value }) => (
        <span className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2 block leading-snug whitespace-normal break-words" title={value}>
          {value}
        </span>
      ),
    },
  ];
}

/**
 * Kolone za ugniježđeni prikaz pojedinačnih commit izmjena unutar verzije
 */
export function createPatchNotesCommitColumns({ copiedHash, onCopyHash } = {}) {
  return [
    {
      id: "time",
      header: "Vrijeme",
      accessor: "time",
      width: 75,
      cellRenderer: ({ value }) => <span className="font-mono text-slate-500 text-[11px]">{value}</span>,
    },
    {
      id: "component",
      header: "Komponenta",
      accessor: "component",
      width: 140,
      cellRenderer: ({ value }) => (
        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
          {value}
        </span>
      ),
    },
    {
      id: "description",
      header: "Opis Izmjene",
      accessor: "description",
      width: "auto",
      minWidth: 260,
      cellRenderer: ({ value }) => (
        <span className="text-slate-800 dark:text-slate-200 text-xs whitespace-normal break-words block">
          {value}
        </span>
      ),
    },
    {
      id: "commitHash",
      header: "Commit SHA",
      accessor: "commitHash",
      width: 100,
      cellRenderer: ({ value }) => (
        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] border border-slate-200 dark:border-slate-700 font-mono text-cyan-600 dark:text-cyan-400">
          {value?.slice(0, 7)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Akcije",
      width: 70,
      align: "center",
      cellRenderer: ({ row }) => (
        <div className="flex items-center justify-center gap-1">
          {onCopyHash && (
            <button
              type="button"
              onClick={(e) => onCopyHash(e, row.commitHash)}
              title="Kopiraj commit hash"
              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              {copiedHash === row.commitHash ? (
                <Check className="w-3 h-3 text-emerald-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          )}
          {row.gitUrl && (
            <a
              href={row.gitUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Prikaži commit na GitHubu"
              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      ),
    },
  ];
}

export const PATCH_NOTES_COMMIT_COLUMNS = createPatchNotesCommitColumns();
