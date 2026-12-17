"use client";

import React, { useState } from "react";
import { LogOut, Lock, LogIn, Mail, Key, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";

export function LoginModal({ isOpen, onClose }) {
  const { user, role, isAuthenticated, loginWithEmail, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!email.trim()) {
      setError("Unesite email adresu.");
      return;
    }
    if (!password) {
      setError("Unesite lozinku.");
      return;
    }
    try {
      setLoading(true);
      setError("");
      await loginWithEmail(email, password);
      setPassword("");
      onClose();
    } catch (err) {
      setError(err.message || "Pogrešan email ili lozinka.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-4 sm:p-6 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl">
        {/* Modal Header */}
        <DialogHeader className="flex flex-row items-center gap-3 space-y-0 text-left mb-2">
          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isAuthenticated ? "Korisnički Profil" : "Prijava na Sistem"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              Apex Logistika &bull; Upravljanje Pristupom
            </DialogDescription>
          </div>
        </DialogHeader>

        {error && (
          <div className="mb-4 p-3 rounded-lg text-xs bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 flex flex-col gap-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <span>⚠️ Upozorenje</span>
            </div>
            <p className="leading-relaxed text-[11px] opacity-90">{error}</p>
          </div>
        )}

        {isAuthenticated ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Korisnik:</span>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {user?.displayName || user?.email}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Email:</span>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-mono">
                  {user?.email || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">Nivo pristupa:</span>
                <Badge variant={role === "admin" ? "default" : "secondary"} className="uppercase text-[10px]">
                  {role}
                </Badge>
              </div>
            </div>

            <Button
              variant="destructive"
              className="w-full flex items-center justify-center gap-2 cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              Odjavi se
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Email / Password Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Email adresa:
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="korisnik@apex-retail.ba"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  autoFocus
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-slate-400" />
                  Lozinka:
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Unesite lozinku..."
                    className="w-full px-3 py-2 pr-9 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 h-9 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shadow-sm transition-colors mt-3 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? "Prijava..." : "Prijavi se"}</span>
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
