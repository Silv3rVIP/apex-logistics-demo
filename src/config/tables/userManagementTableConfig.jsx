import React from "react";
import { Mail, Calendar, Clock, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

/**
 * Pomoćna funkcija za generisanje kolona korisničke administracije
 * Razdvojene kolone: Korisnik, Email, UID, Registracija, Zadnja Prijava, Posljednji put Online
 */
export function createUserManagementColumns({
  currentAuthUser,
  userRoles,
  onRoleChange,
  onToggleStatus,
  onDeleteUser,
  formatLastOnline,
  formatDate,
  formatDateTime,
}) {
  return [
    {
      id: "displayName",
      header: "Korisnik",
      accessor: "displayName",
      width: 185,
      sortable: true,
      cellRenderer: ({ row }) => {
        const isCurrent = row.uid === currentAuthUser?.uid;
        const isCustomAuth = !row.email || row.email === "Nema emaila";
        const name =
          row.displayName && row.displayName !== "Korisnik"
            ? row.displayName
            : isCustomAuth
            ? "Servisni / OTP Token"
            : "Korisnik";

        return (
          <div className="flex items-center gap-1.5 py-0.5 truncate">
            <span
              className={`font-semibold truncate text-[10.5px] ${
                isCustomAuth ? "text-slate-600 dark:text-slate-400 italic" : "text-slate-900 dark:text-white"
              }`}
            >
              {name}
            </span>
            {isCurrent && (
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                Vi
              </span>
            )}
            {isCustomAuth && (
              <span
                className="text-[8.5px] font-mono px-1 py-0 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 shrink-0"
                title="Generisano putem Firebase Custom Token razmjene"
              >
                OTP API
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "email",
      header: "Email",
      accessor: "email",
      width: 210,
      sortable: true,
      cellRenderer: ({ value }) => {
        const hasEmail = value && value !== "Nema emaila";
        return (
          <span
            className={`flex items-center gap-1.5 font-mono text-[10px] truncate ${
              hasEmail ? "text-slate-700 dark:text-slate-300" : "text-slate-400 italic"
            }`}
            title={value}
          >
            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate">{hasEmail ? value : "Bez emaila (Custom Token)"}</span>
          </span>
        );
      },
    },
    {
      id: "uid",
      header: "UID",
      accessor: "uid",
      width: 140,
      sortable: true,
      cellRenderer: ({ value }) => (
        <code
          onClick={() => {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              navigator.clipboard.writeText(value);
              toast.success("UID kopiran u međuspremnik!");
            }
          }}
          className="text-[9.5px] font-mono text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 select-all truncate block cursor-pointer transition-colors"
          title={`Kliknite za kopiranje: ${value}`}
        >
          {value}
        </code>
      ),
    },
    {
      id: "department",
      header: "Odjel / Sektor",
      accessor: "department",
      width: 130,
      sortable: true,
      cellRenderer: ({ row, value }) => {
        const isCustomAuth = !row.email || row.email === "Nema emaila";
        return (
          <span className="text-slate-600 dark:text-slate-300 font-medium text-[10px] truncate block">
            {value || (isCustomAuth ? "OTP Integracija" : "—")}
          </span>
        );
      },
    },
    {
      id: "role",
      header: "Uloga (Custom Claims)",
      accessor: "role",
      width: 165,
      sortable: true,
      cellRenderer: ({ row }) => {
        const roleInfo = userRoles.find((r) => r.id === row.role) || userRoles[4];
        return (
          <select
            value={row.role}
            onChange={(e) => onRoleChange(row.uid, e.target.value)}
            className={`text-[10.5px] font-semibold py-1 px-2 rounded-lg border cursor-pointer font-sans ${roleInfo?.badgeColor || ""}`}
          >
            {userRoles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      id: "disabled",
      header: "Status Naloga",
      accessor: "disabled",
      width: 110,
      align: "center",
      sortable: true,
      cellRenderer: ({ row }) => (
        <button
          type="button"
          onClick={() => onToggleStatus(row)}
          title="Kliknite za aktivaciju / suspenziju"
          className="inline-flex items-center gap-1.5 cursor-pointer"
        >
          {!row.disabled ? (
            <Badge variant="success" className="gap-1 text-[9.5px] py-0 px-1.5">
              <CheckCircle2 className="w-3 h-3" /> Aktivan
            </Badge>
          ) : (
            <Badge variant="danger" className="gap-1 text-[9.5px] py-0 px-1.5">
              <XCircle className="w-3 h-3" /> Suspendovan
            </Badge>
          )}
        </button>
      ),
    },
    {
      id: "registered",
      header: "Registracija",
      accessor: (row) => row._creationTime || row.metadata?.creationTime || row.createdAt || "",
      width: 115,
      align: "center",
      sortable: true,
      cellRenderer: ({ row }) => {
        const dateStr = row._creationTime || row.metadata?.creationTime || row.createdAt;
        return (
          <span
            className="flex items-center justify-center gap-1 font-mono text-[10px] text-slate-600 dark:text-slate-300"
            title="Datum registracije naloga"
          >
            <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
            <span>{formatDate(dateStr)}</span>
          </span>
        );
      },
    },
    {
      id: "lastSignIn",
      header: "Zadnja Prijava",
      accessor: (row) => row._lastSignInTime || row.metadata?.lastSignInTime || row.lastLogin || "",
      width: 145,
      align: "center",
      sortable: true,
      cellRenderer: ({ row }) => {
        const dateStr = row._lastSignInTime || row.metadata?.lastSignInTime || row.lastLogin;
        return (
          <span
            className="flex items-center justify-center gap-1 font-mono text-[10px] text-slate-600 dark:text-slate-300"
            title="Posljednja prijava"
          >
            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
            <span>{formatDateTime(dateStr)}</span>
          </span>
        );
      },
    },
    {
      id: "lastOnline",
      header: "Posljednji put Online",
      accessor: (row) => row._onlineWeight ?? 0,
      width: 155,
      align: "center",
      sortable: true,
      cellRenderer: ({ row }) => {
        const isCurrent = row.uid === currentAuthUser?.uid;
        const lastOnlineTime =
          row._lastOnlineTime ||
          row.metadata?.lastOnlineTime ||
          row.lastSeen ||
          row.lastActive ||
          row.metadata?.lastSignInTime;
        const onlineInfo = formatLastOnline(lastOnlineTime, isCurrent);

        return (
          <div className="flex items-center justify-center gap-1.5 font-mono text-[10px]">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                onlineInfo.isOnline
                  ? "bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50 ring-2 ring-emerald-500/20"
                  : "bg-slate-300 dark:bg-slate-600"
              }`}
            />
            <span
              className={
                onlineInfo.isOnline
                  ? "text-emerald-600 dark:text-emerald-400 font-bold"
                  : "text-slate-600 dark:text-slate-400"
              }
            >
              {onlineInfo.label}
            </span>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "Akcije",
      width: 65,
      align: "center",
      cellRenderer: ({ row }) => {
        const isCurrent = row.uid === currentAuthUser?.uid;
        return (
          <Button
            variant="ghost"
            size="icon"
            disabled={isCurrent}
            onClick={() => onDeleteUser(row)}
            title={isCurrent ? "Ne možete obrisati vlastiti nalog" : "Obriši korisnika"}
            className="h-7 w-7 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-30 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        );
      },
    },
  ];
}
