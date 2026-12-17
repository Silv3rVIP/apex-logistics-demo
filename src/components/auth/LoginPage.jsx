"use client";

import React, { useState } from "react";
import {
  Lock,
  LogIn,
  Mail,
  Key,
  Eye,
  EyeOff,
  Building2,
  BarChart3,
  Database,
  UserPlus,
  User,
  Phone,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

const DEPARTMENTS = [
  "Logistika & LDC",
  "Centralni Magacin Tuzla",
  "LDC Sarajevo",
  "MPJ Maloprodajni Objekti",
  "Transport & Distribucija",
  "IT & Analitika",
  "Finansije & Kontroling",
  "Uprava & Menadžment",
  "Ostalo",
];

export function LoginPage() {
  const { loginWithEmail, registerUser } = useAuth();
  const [activeTab, setActiveTab] = useState("login"); // login | register

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regDept, setRegDept] = useState("Logistika & LDC");
  const [regPosition, setRegPosition] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);

  // Rukovanje prijavom
  const handleLoginSubmit = async (e) => {
    e?.preventDefault();
    if (!loginEmail.trim()) {
      setLoginError("Unesite email adresu.");
      return;
    }
    if (!loginPassword) {
      setLoginError("Unesite lozinku.");
      return;
    }
    try {
      setLoginLoading(true);
      setLoginError("");
      await loginWithEmail(loginEmail, loginPassword);
    } catch (err) {
      setLoginError(err.message || "Pogrešan email ili lozinka.");
    } finally {
      setLoginLoading(false);
    }
  };

  // Rukovanje registracijom
  const handleRegisterSubmit = async (e) => {
    e?.preventDefault();
    setRegError("");

    if (!regName.trim() || regName.trim().length < 2) {
      setRegError("Molimo unesite Vaše puno ime i prezime.");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setRegError("Molimo unesite važeću email adresu.");
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      setRegError("Lozinka mora imati najmanje 6 znakova.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError("Lozinke se ne podudaraju. Molimo ponovo unesite potvrdu lozinke.");
      return;
    }

    try {
      setRegLoading(true);
      await registerUser({
        displayName: regName.trim(),
        email: regEmail.trim(),
        department: regDept,
        position: regPosition.trim() || "Korisnik",
        phone: regPhone.trim(),
        password: regPassword,
      });
      setRegSuccess(true);
    } catch (err) {
      setRegError(err.message || "Nije uspjelo slanje zahtjeva za registraciju.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleResetToLogin = () => {
    setActiveTab("login");
    setRegSuccess(false);
    setRegError("");
    setLoginError("");
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-[#090d16] text-slate-100 relative overflow-hidden px-4 py-8 select-none">
      {/* Background Decorative Lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[300px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

      {/* Main Authentication Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 backdrop-blur-xl shadow-2xl shadow-emerald-950/30 p-6 sm:p-8 transition-all">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="flex items-center justify-center w-13 h-13 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg shadow-emerald-600/30 mb-3 ring-4 ring-emerald-500/10">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
            <span>APEX LOGISTIKA</span>
            <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              KPI
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Logističko-Distributivni Centar &bull; Finansijska & Operativna Analitika
          </p>
        </div>

        {/* Tab Switcher: Prijava vs Registracija */}
        {!regSuccess && (
          <div className="flex rounded-xl bg-slate-800/80 p-1 mb-5 border border-slate-700/60">
            <button
              type="button"
              onClick={() => {
                setActiveTab("login");
                setLoginError("");
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "login"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-900/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Prijava</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("register");
                setRegError("");
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "register"
                  ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-blue-900/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Registracija</span>
            </button>
          </div>
        )}

        {/* REGISTRATION SUCCESS CARD */}
        {regSuccess ? (
          <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-3.5 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto ring-4 ring-emerald-500/10">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-300">
                Zahtjev za registraciju je poslan!
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Vaš nalog je uspješno zabilježen. <b>Super administratori</b> su primili web i push notifikaciju i dodijelit će Vam odgovarajući nivo pristupa.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 text-left space-y-1">
              <div className="flex justify-between">
                <span>Korisnik:</span>
                <span className="font-semibold text-white">{regName}</span>
              </div>
              <div className="flex justify-between">
                <span>Email:</span>
                <span className="font-semibold text-white">{regEmail}</span>
              </div>
              <div className="flex justify-between">
                <span>Sektor:</span>
                <span className="font-semibold text-white">{regDept}</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="font-semibold text-amber-400">Čeka odobrenje (Pending)</span>
              </div>
            </div>

            <Button
              onClick={handleResetToLogin}
              className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Vrati se na prijavu</span>
            </Button>
          </div>
        ) : (
          <>
            {/* 1. LOGIN FORM */}
            {activeTab === "login" && (
              <>
                {loginError && (
                  <div className="mb-4 p-3 rounded-xl text-xs bg-rose-950/60 text-rose-300 border border-rose-800/60 flex items-start gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                    <p className="leading-relaxed opacity-95">{loginError}</p>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-emerald-400" />
                      Email adresa:
                    </label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="korisnik@apex-retail.ba"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 transition-all"
                      autoFocus
                      autoComplete="email"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-emerald-400" />
                      Lozinka:
                    </label>
                    <div className="relative">
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Unesite lozinku..."
                        className="w-full px-3.5 py-2.5 pr-10 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 transition-all"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                        tabIndex={-1}
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-700/25 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{loginLoading ? "Provjera autorizacije..." : "Prijavi se na Sistem"}</span>
                  </Button>

                  {(process.env.NODE_ENV === "development" || (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"))) && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const devSession = {
                          uid: "lM8FlACTb7amzhJaT6lTHJhJ3VS2",
                          email: "silv3rvip95@gmail.com",
                          displayName: "Silvio Suljić (Dev)",
                          role: "superadmin",
                          status: "approved",
                          department: "Sistem Arhitektura & Analitika",
                          position: "Sistem Arhitekt & Lead Developer",
                        };
                        localStorage.setItem("apex_auth_user", JSON.stringify(devSession));
                        document.cookie = `apex_auth_session=${encodeURIComponent(JSON.stringify(devSession))}; path=/; max-age=2592000; SameSite=Lax`;
                        window.location.reload();
                      }}
                      className="w-full h-9 rounded-xl border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-2 mt-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>⚡ Brza Dev Prijava (Silvio / Superadmin)</span>
                    </Button>
                  )}
                </form>

                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setActiveTab("register")}
                    className="text-[11.5px] text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    Nemate nalog? <span className="font-semibold text-emerald-400 underline">Zatražite registraciju</span>
                  </button>
                </div>
              </>
            )}

            {/* 2. REGISTRATION FORM */}
            {activeTab === "register" && (
              <>
                {regError && (
                  <div className="mb-4 p-3 rounded-xl text-xs bg-rose-950/60 text-rose-300 border border-rose-800/60 flex items-start gap-2 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                    <p className="leading-relaxed opacity-95">{regError}</p>
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  {/* Ime i Prezime */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                      <User className="w-3 h-3 text-cyan-400" />
                      Puno ime i prezime:
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="npr. Mustafa Hadžić"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-cyan-400" />
                      Službeni ili privatni email:
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="mustafa.hadzic@apex-retail.ba"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all"
                      required
                    />
                  </div>

                  {/* Sektor & Pozicija */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-cyan-400" />
                        Sektor / Odjel:
                      </label>
                      <select
                        value={regDept}
                        onChange={(e) => setRegDept(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all cursor-pointer"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                        <Briefcase className="w-3 h-3 text-cyan-400" />
                        Pozicija / Posao:
                      </label>
                      <input
                        type="text"
                        value={regPosition}
                        onChange={(e) => setRegPosition(e.target.value)}
                        placeholder="npr. Dispečer"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all"
                      />
                    </div>
                  </div>

                  {/* Telefon */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-cyan-400" />
                      Broj telefona (opciono):
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="061 123 456"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all"
                    />
                  </div>

                  {/* Lozinka i Potvrda */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                        <Key className="w-3 h-3 text-cyan-400" />
                        Lozinka:
                      </label>
                      <input
                        type={showRegPassword ? "text" : "password"}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min. 6 znakova"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5">
                        <Key className="w-3 h-3 text-cyan-400" />
                        Potvrda lozinke:
                      </label>
                      <input
                        type={showRegPassword ? "text" : "password"}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Ponovite lozinku"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-slate-800/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showRegPassword}
                        onChange={(e) => setShowRegPassword(e.target.checked)}
                        className="rounded border-slate-700 bg-slate-800 text-cyan-500 focus:ring-0"
                      />
                      <span>Prikaži lozinke</span>
                    </label>
                  </div>

                  <Button
                    type="submit"
                    disabled={regLoading}
                    className="w-full h-10 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-700/25 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{regLoading ? "Slanje zahtjeva..." : "Pošalji Zahtjev za Registraciju"}</span>
                  </Button>
                </form>

                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setActiveTab("login")}
                    className="text-[11.5px] text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                  >
                    Već imate nalog? <span className="font-semibold text-cyan-400 underline">Prijavite se</span>
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* Footer Security Badge */}
        <div className="mt-5 pt-3.5 border-t border-slate-800/60 flex items-center justify-between text-[10.5px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>Firebase Auth & RBAC</span>
          </div>
          <span>Verifikacija od strane Super Admina</span>
        </div>
      </div>

      {/* System info under card */}
      <div className="relative z-10 text-center mt-5 text-[11px] text-slate-500 flex items-center gap-3">
        <span className="flex items-center gap-1">
          <Database className="w-3 h-3 text-emerald-500" /> SQL Server 2022
        </span>
        &bull;
        <span className="flex items-center gap-1">
          <BarChart3 className="w-3 h-3 text-blue-400" /> Fabric Power BI
        </span>
        &bull;
        <span>Apex Retail d.o.o.</span>
      </div>
    </div>
  );
}
