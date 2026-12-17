"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Activity, Truck, MapPin, Menu } from "lucide-react";

const MOBILE_TABS = [
  { href: "/", label: "Pregled", icon: LayoutDashboard },
  { href: "/otp?tab=live", match: "/otp", label: "OTP", icon: Truck },
  { href: "/prodaja-pulse", label: "Puls", icon: Activity },
  { href: "/mapa", label: "Mapa", icon: MapPin },
];

/**
 * Mobilna donja navigaciona traka (prikazuje se samo na < 768px / md:hidden)
 * Omogućava 1-tap pristup najčešće korištenim terenskim/operativnim ekranima.
 */
export function MobileBottomNav({ onOpenMenu }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobilna navigacija"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-subtle)] bg-white/95 dark:bg-[#0c0f16]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-14">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const matchPath = tab.match || tab.href;
          const isActive =
            matchPath === "/" ? pathname === "/" : pathname?.startsWith(matchPath);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={false}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? "text-sky-600 dark:text-sky-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "scale-105" : ""}`} />
              <span>{tab.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400 active:text-sky-600"
        >
          <Menu className="w-4 h-4" />
          <span>Moduli</span>
        </button>
      </div>
    </nav>
  );
}
