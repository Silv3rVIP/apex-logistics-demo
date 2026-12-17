"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Users,
  Shield,
  ShieldCheck,
  UserPlus,
  RefreshCw,
  Trash2,
  KeyRound,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Flame,
  Clock,
  Calendar,
  Mail,
  UserCheck,
  AlertCircle,
  ShieldAlert,
  Activity,
  Bot,
  FileSpreadsheet,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { DataTable } from "@/components/table";
import { createUserManagementColumns } from "@/config/tables";
import { TableActions, KpiCardGrid, ReportFooter } from "@/components/shared";
import { AVAILABLE_ROLES as USER_ROLES } from "@/config/rolesConfig";
import { exportToExcel } from "@/lib/excel-export";

// Pomoćne funkcije za lokalizovano formatiranje datuma i online prisustva sa bosanskim dijakritičkim znakovima
function formatDate(dateStr) {
  if (!dateStr) return "Nepoznato";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Nepoznato";
    return d.toLocaleDateString("bs-BA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr) {
  if (!dateStr) return "Nikad";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Nepoznato";
    const dateFormatted = d.toLocaleDateString("bs-BA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const timeFormatted = d.toLocaleTimeString("bs-BA", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${dateFormatted} u ${timeFormatted}`;
  } catch {
    return dateStr;
  }
}

function formatLastOnline(dateStr, isCurrent) {
  if (isCurrent) {
    return { isOnline: true, label: "Online sada" };
  }
  if (!dateStr) {
    return { isOnline: false, label: "Nikad" };
  }
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { isOnline: false, label: "Nepoznato" };

    const now = Date.now();
    const diffMs = now - d.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);

    // Ako je korisnik bio aktivan u zadnjih 5 minuta, vodi se kao "Online sada"
    if (diffMinutes >= 0 && diffMinutes < 5) {
      return { isOnline: true, label: "Online sada" };
    }

    if (diffMinutes >= 5 && diffMinutes < 60) {
      return { isOnline: false, label: `Prije ${diffMinutes} min` };
    }

    const today = new Date();
    const isToday =
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();

    const timeFormatted = d.toLocaleTimeString("bs-BA", {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (isToday) {
      return { isOnline: false, label: `Danas u ${timeFormatted}` };
    }

    if (isYesterday) {
      return { isOnline: false, label: `Jučer u ${timeFormatted}` };
    }

    const dateFormatted = d.toLocaleDateString("bs-BA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    return { isOnline: false, label: `${dateFormatted} u ${timeFormatted}` };
  } catch {
    return { isOnline: false, label: "Nepoznato" };
  }
}

export function UserRoleManagement() {
  const { user: currentAuthUser, role: currentAuthRole } = useAuth();

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // TableActions states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all"); // "all" | "online" | "apex" | "api"
  const [includeApiUsers, setIncludeApiUsers] = useState(true); // defaultno uključeni API Users
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("all");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hiddenColumnKeys, setHiddenColumnKeys] = useState(new Set());

  // New user modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("viewer");
  const [newUserDept, setNewUserDept] = useState("Logistika");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch real users from Firebase Auth
  const fetchFirebaseUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch("/api/admin/users");
      if (!res.ok) {
        throw new Error(`Greška servera: ${res.status}`);
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Nije uspjelo učitavanje korisnika iz Firebase baze.");
      }

      let fetchedUsers = Array.isArray(data.users) ? data.users : [];

      // If current active authenticated user exists, make sure they appear in the management list
      if (currentAuthUser?.email) {
        const exists = fetchedUsers.some(
          (u) => u.email === currentAuthUser.email || u.uid === currentAuthUser.uid
        );
        if (!exists) {
          fetchedUsers = [
            {
              uid: currentAuthUser.uid,
              email: currentAuthUser.email,
              displayName: currentAuthUser.displayName || currentAuthUser.email.split("@")[0],
              role: currentAuthUser.role || currentAuthRole || "superadmin",
              department: "Logistika & IT",
              disabled: false,
              lastSeen: new Date().toISOString(),
              metadata: {
                creationTime: new Date().toISOString(),
                lastSignInTime: new Date().toISOString(),
                lastOnlineTime: new Date().toISOString(),
              },
            },
            ...fetchedUsers,
          ];
        }
      }

      setUsers(fetchedUsers);
    } catch (err) {
      console.error("Greška pri dohvatu Firebase korisnika:", err);
      setError(err.message || "Greška pri dohvatu Firebase korisnika");
      toast.error("Nije uspjelo povezivanje sa Firebase Authentication servisom.");
    } finally {
      setIsLoading(false);
    }
  }, [currentAuthUser, currentAuthRole]);

  useEffect(() => {
    fetchFirebaseUsers();
  }, [fetchFirebaseUsers]);

  // Update user role (Custom Claims in Firebase Auth)
  const handleRoleChange = async (uid, newRole) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, role: newRole }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Greška pri promjeni uloge.");
      }

      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, role: newRole } : u))
      );
      toast.success("Uloga korisnika uspješno ažurirana u Firebase Authentication!");
    } catch (err) {
      toast.error(`Neuspješna izmjena uloge: ${err.message}`);
    }
  };

  // Toggle user disabled / active in Firebase Auth
  const handleToggleStatus = async (userRecord) => {
    const nextDisabled = !userRecord.disabled;
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: userRecord.uid, disabled: nextDisabled }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Greška pri promjeni statusa naloga.");
      }

      setUsers((prev) =>
        prev.map((u) => (u.uid === userRecord.uid ? { ...u, disabled: nextDisabled } : u))
      );
      toast.info(nextDisabled ? "Korisnički nalog je suspendovan u Firebase Auth." : "Korisnički nalog je aktiviran.");
    } catch (err) {
      toast.error(`Greška: ${err.message}`);
    }
  };

  // Delete user from Firebase Auth
  const handleDeleteUser = async (userRecord) => {
    if (userRecord.uid === currentAuthUser?.uid) {
      toast.error("Ne možete obrisati vlastiti administratorski nalog.");
      return;
    }

    if (confirm(`Da li ste sigurni da želite trajno obrisati korisnika "${userRecord.email || userRecord.uid}" iz Firebase Authentication?`)) {
      try {
        const res = await fetch(`/api/admin/users?uid=${userRecord.uid}`, {
          method: "DELETE",
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Greška pri brisanju korisnika.");
        }

        setUsers((prev) => prev.filter((u) => u.uid !== userRecord.uid));
        toast.success(`Korisnik ${userRecord.email || userRecord.uid} uspješno obrisan iz Firebase-a.`);
      } catch (err) {
        toast.error(`Neuspješno brisanje: ${err.message}`);
      }
    }
  };

  // Create new user in Firebase Auth
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserEmail.trim()) {
      toast.error("Unesite validnu email adresu.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newUserEmail.trim(),
          password: newUserPassword.trim() || undefined,
          displayName: newUserName.trim(),
          role: newUserRole,
          department: newUserDept.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Greška pri kreiranju korisnika.");
      }

      toast.success(`Korisnik ${data.user.email} uspješno kreiran u Firebase Authentication!`);
      setIsAddModalOpen(false);
      setNewUserEmail("");
      setNewUserName("");
      setNewUserPassword("");
      setNewUserDept("Logistika");
      fetchFirebaseUsers();
    } catch (err) {
      toast.error(`Greška pri kreiranju: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enrich users with online weights and flags
  const enrichedUsers = useMemo(() => {
    return users.map((u) => {
      const isCurrent = u.uid === currentAuthUser?.uid;
      const lastOnlineTime =
        u.metadata?.lastOnlineTime ||
        u.lastSeen ||
        u.lastActive ||
        u.metadata?.lastSignInTime;
      const onlineInfo = formatLastOnline(lastOnlineTime, isCurrent);

      let timeEpoch = 0;
      if (lastOnlineTime) {
        const d = new Date(lastOnlineTime).getTime();
        if (!isNaN(d)) timeEpoch = d;
      }
      // Ako je online: rang 10^13 + epoch (garantuje online korisnike na vrhu)
      const onlineWeight = onlineInfo.isOnline ? 10_000_000_000_000 + timeEpoch : timeEpoch;
      const isCustomAuth = !u.email || u.email === "Nema emaila";

      return {
        ...u,
        _isOnline: onlineInfo.isOnline,
        _onlineLabel: onlineInfo.label,
        _onlineWeight: onlineWeight,
        _lastOnlineTime: lastOnlineTime || "",
        _creationTime: u.metadata?.creationTime || u.createdAt || "",
        _lastSignInTime: u.metadata?.lastSignInTime || u.lastLogin || "",
        _isCustomAuth: isCustomAuth,
      };
    });
  }, [users, currentAuthUser?.uid]);

  // Statistika za KPI kartice i bedževe
  const onlineUsersCount = useMemo(() => {
    return enrichedUsers.filter((u) => u._isOnline).length;
  }, [enrichedUsers]);

  const apexUsersCount = useMemo(() => {
    return enrichedUsers.filter((u) => !u._isCustomAuth).length;
  }, [enrichedUsers]);

  const apiUsersCount = useMemo(() => {
    return enrichedUsers.filter((u) => u._isCustomAuth).length;
  }, [enrichedUsers]);

  const adminUsersCount = useMemo(() => {
    return enrichedUsers.filter((u) => u.role === "superadmin" || u.role === "admin").length;
  }, [enrichedUsers]);

  // Filtrirani korisnici po kategoriji, prekidaču za API users, ulozi i pretrazi
  const filteredUsers = useMemo(() => {
    const list = enrichedUsers.filter((u) => {
      // 1. Ako su API Users isključeni preko prekidača, a korisnik je API token
      if (!includeApiUsers && u._isCustomAuth) {
        return false;
      }

      // 2. Filter po odabranoj kategoriji
      if (filterCategory === "online" && !u._isOnline) return false;
      if (filterCategory === "apex" && u._isCustomAuth) return false;
      if (filterCategory === "api" && !u._isCustomAuth) return false;

      // 3. Pretraga
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = (u.displayName || "").toLowerCase().includes(query);
        const matchesEmail = (u.email || "").toLowerCase().includes(query);
        const matchesDept = (u.department || "").toLowerCase().includes(query);
        const matchesUid = (u.uid || "").toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesDept && !matchesUid) return false;
      }

      // 4. Role filter
      if (selectedRoleFilter !== "all" && u.role !== selectedRoleFilter) {
        return false;
      }

      // 5. Status filter
      if (selectedStatusFilter === "online" && !u._isOnline) return false;
      if (selectedStatusFilter === "active" && u.disabled) return false;
      if (selectedStatusFilter === "disabled" && !u.disabled) return false;

      return true;
    });

    // Defaultno sortiraj: Online korisnici na vrhu, pa onda po zadnjoj aktivnosti (najnoviji prvi)
    return list.sort((a, b) => b._onlineWeight - a._onlineWeight);
  }, [
    enrichedUsers,
    searchQuery,
    filterCategory,
    includeApiUsers,
    selectedRoleFilter,
    selectedStatusFilter,
  ]);

  // Generisanje kolona
  const allUserColumns = useMemo(() => {
    return createUserManagementColumns({
      currentAuthUser,
      userRoles: USER_ROLES,
      onRoleChange: handleRoleChange,
      onToggleStatus: handleToggleStatus,
      onDeleteUser: handleDeleteUser,
      formatLastOnline,
      formatDate,
      formatDateTime,
    });
  }, [currentAuthUser, handleRoleChange, handleToggleStatus, handleDeleteUser]);

  const visibleColumns = useMemo(() => {
    return allUserColumns.filter((col) => !hiddenColumnKeys.has(col.id));
  }, [allUserColumns, hiddenColumnKeys]);

  const handleToggleColumn = (colId) => {
    setHiddenColumnKeys((prev) => {
      const next = new Set(prev);
      if (next.has(colId)) next.delete(colId);
      else next.add(colId);
      return next;
    });
  };

  const handleResetColumns = () => {
    setHiddenColumnKeys(new Set());
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Link trenutnog pregleda korisnika kopiran u međuspremnik!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportExcel = () => {
    if (!filteredUsers.length) {
      toast.error("Nema podataka za izvoz.");
      return;
    }
    const exportRows = filteredUsers.map((u) => ({
      "Korisnik": u.displayName || "Korisnik",
      "Email": u.email || "",
      "UID": u.uid,
      "Odjel": u.department || "",
      "Uloga": u.role || "viewer",
      "Status": u.disabled ? "Suspendovan" : "Aktivan",
      "Registracija": formatDate(u._creationTime),
      "Zadnja Prijava": formatDateTime(u._lastSignInTime),
      "Posljednji put Online": u._onlineLabel || "Nikad",
      "Tip Naloga": u._isCustomAuth ? "API / Servisni Token" : "Apex Korisnik",
    }));

    exportToExcel(exportRows, "Apex_Korisnici_Administracija");
    toast.success(`Uspješno izvezeno ${exportRows.length} korisnika u Excel.`);
  };

  // KPI kartice usklađene sa OTP-Live standardom
  const kpiItems = useMemo(() => {
    return [
      {
        title: "Ukupno Korisnika",
        value: users.length.toString(),
        subtitle: `${apexUsersCount} Apex + ${apiUsersCount} API tokena`,
        icon: Users,
        color: "cyan",
      },
      {
        title: "Online Sada",
        value: onlineUsersCount.toString(),
        subtitle: "Aktivni u zadnjih 5 min",
        icon: Activity,
        color: "emerald",
        badge: "Uživo",
      },
      {
        title: "Apex Nalozi",
        value: apexUsersCount.toString(),
        subtitle: "Sa službenom email adresom",
        icon: Mail,
        color: "blue",
      },
      {
        title: "API / Servisni Tokeni",
        value: apiUsersCount.toString(),
        subtitle: includeApiUsers ? "Uključeni u tabeli" : "Skriveni u tabeli",
        icon: Bot,
        color: "purple",
        badge: "OTP API",
      },
      {
        title: "Administratori",
        value: adminUsersCount.toString(),
        subtitle: "Superadmin & Admin nalozi",
        icon: ShieldCheck,
        color: "amber",
      },
    ];
  }, [users.length, onlineUsersCount, apexUsersCount, apiUsersCount, adminUsersCount, includeApiUsers]);

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[9999] bg-slate-100 dark:bg-slate-950 p-2 sm:p-2.5 overflow-hidden flex flex-col h-screen w-screen"
          : "flex flex-col h-full max-h-full w-full min-h-0 justify-between gap-1.5 animate-fadeIn overflow-hidden"
      }
    >
      {/* 1. Objedinjena Komandna i Filter Traka (TableActions - identično kao na OTP-Live i CD-Artikli) */}
      <TableActions
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Pretraži po imenu, emailu, odjelu ili UID-u..."
        columnPicker={true}
        columns={allUserColumns}
        hiddenColumnKeys={hiddenColumnKeys}
        onToggleColumn={handleToggleColumn}
        onResetColumns={handleResetColumns}
        refresh={true}
        onRefresh={fetchFirebaseUsers}
        isRefreshing={isLoading}
        excel={true}
        onExportExcel={handleExportExcel}
        pdf={true}
        onExportPdf={() => window.print()}
        share={true}
        onShare={handleShare}
        copied={copied}
        fullscreen={true}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        hasActiveFilters={
          filterCategory !== "all" ||
          selectedRoleFilter !== "all" ||
          selectedStatusFilter !== "all" ||
          !includeApiUsers ||
          Boolean(searchQuery)
        }
        onResetFilters={() => {
          setFilterCategory("all");
          setSelectedRoleFilter("all");
          setSelectedStatusFilter("all");
          setIncludeApiUsers(true);
          setSearchQuery("");
        }}
      >
        {/* Lijevi slot: Brza dugmad za kategorije filtera */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setFilterCategory("all")}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer ${
              filterCategory === "all"
                ? "bg-cyan-600 text-white shadow-sm font-bold"
                : "bg-slate-200/80 dark:bg-[#1E2028] text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-[#282B36]"
            }`}
          >
            Svi ({users.length})
          </button>

          <button
            type="button"
            onClick={() => setFilterCategory("online")}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              filterCategory === "online"
                ? "bg-emerald-600 text-white shadow-sm font-bold"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Online ({onlineUsersCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterCategory("apex")}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              filterCategory === "apex"
                ? "bg-blue-600 text-white shadow-sm font-bold"
                : "bg-slate-200/80 dark:bg-[#1E2028] text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-[#282B36]"
            }`}
          >
            <Mail className="w-3 h-3 text-blue-500 shrink-0" />
            <span>Apex Nalozi ({apexUsersCount})</span>
          </button>

          {/* Filter dugme za API Users (po defaultu uključeno) */}
          <button
            type="button"
            onClick={() => {
              if (filterCategory === "api") {
                setFilterCategory("all");
              } else {
                setFilterCategory("api");
              }
            }}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all shrink-0 flex items-center gap-1.5 border cursor-pointer ${
              filterCategory === "api"
                ? "bg-purple-600 text-white border-purple-600 shadow-sm font-bold"
                : includeApiUsers
                ? "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30 hover:bg-purple-500/25"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-300 dark:border-slate-700 opacity-60"
            }`}
            title="Kliknite za filtriranje samo API korisnika, ili koristite prekidač pored"
          >
            <Bot className="w-3.5 h-3.5 text-purple-500 shrink-0" />
            <span>API Users ({apiUsersCount})</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                includeApiUsers ? "bg-purple-500" : "bg-slate-400"
              }`}
            />
          </button>
        </div>

        {/* Odabir uloge */}
        <select
          value={selectedRoleFilter}
          onChange={(e) => setSelectedRoleFilter(e.target.value)}
          className="h-7 text-xs font-semibold px-2 rounded-lg bg-white dark:bg-[#1A1C24] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">Sve Uloge ({users.length})</option>
          {USER_ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        {/* Dugme za kreiranje novog korisnika */}
        <Button
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          className="h-7 px-2.5 text-xs font-semibold gap-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg shadow-sm cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Novi Korisnik</span>
        </Button>
      </TableActions>

      {/* 2. KPI Kartice (Ukupno, Online, Apex, API Users, Administratori) */}
      <KpiCardGrid items={kpiItems} columns={5} isLoading={isLoading} />

      {/* 3. Glavna Tabela Podataka (flex-1 min-h-0 sa internim scrollom bez prelamanja stranice) */}
      <div className="flex-1 min-h-0 w-full overflow-hidden">
        <DataTable
          columns={visibleColumns}
          data={filteredUsers}
          isLoading={isLoading}
          error={error}
          showControls={false}
          compact={true}
          density="dense"
          initialSort={{ key: "lastOnline", direction: "desc" }}
          tableId="user-role-management-table-v4"
          getRowClassName={(u) => (u?.uid === currentAuthUser?.uid ? "bg-amber-50/30 dark:bg-amber-950/15" : "")}
          className="h-full"
          emptyMessage={error || "Nema pronađenih korisnika prema zadanim filterima."}
          exportFilename="Apex_Korisnici_Administracija"
        />
      </div>

      {/* 4. Pinned Podnožje sa statusom i RBAC informacijama */}
      <ReportFooter
        rowCount={filteredUsers.length}
        totalCount={users.length}
        source="Firebase Identity Platform & RBAC"
      />

      {/* Modal za kreiranje novog korisnika */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#12131A] border border-slate-200 dark:border-[#1E2028] rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-amber-500" />
                Kreiraj Firebase Auth Korisnika
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Puno Ime i Prezime:
                </label>
                <Input
                  required
                  placeholder="npr. Admir Mujić"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Adresa:
                </label>
                <Input
                  required
                  type="email"
                  placeholder="npr. admir.mujic@apex-retail.ba"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Lozinka (Opcionalno - generiše se automatski ako je prazno):
                </label>
                <Input
                  type="password"
                  placeholder="Minimalno 6 znakova"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Odjel / Sektor:
                </label>
                <Input
                  placeholder="npr. Prijem Robe LDC"
                  value={newUserDept}
                  onChange={(e) => setNewUserDept(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Uloga (RBAC Custom Claims):
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full h-9 px-3 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-[#1A1C24] border border-slate-200 dark:border-[#262833] text-slate-800 dark:text-slate-200"
                >
                  {USER_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-xs h-9 cursor-pointer"
                >
                  Odustani
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="text-xs h-9 bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                >
                  {isSubmitting ? "Kreiranje..." : "Kreiraj Korisnika"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
