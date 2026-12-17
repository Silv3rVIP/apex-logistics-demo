"use client";

import React, { useEffect } from "react";
import { cn } from "@/lib/utils";

/**
 * Standardizovani omotač analitičkih, tabelarnih i simulacijskih stranica.
 * Centralizuje:
 *  - Distraction-free Fullscreen mod (100vw/100vh bez navigacije i hedera)
 *  - Automatsko zatvaranje na tipku ESC
 *  - Pravilo zabrane viewport locka na mobilnim uređajima (< 1024px)
 *  - Konzistentan gap, padding i responsive scroll ponašanje
 *
 * @param {Object} props
 * @param {boolean} [props.isFullscreen=false] - Da li je aktivan puni ekran
 * @param {() => void} [props.onExitFullscreen] - Callback za izlaz iz punog ekrana (npr. na ESC)
 * @param {boolean} [props.scrollable=false] - Da li stranica koristi vertikalni scroll umjesto virtualizovanog 100% heighta
 * @param {string} [props.className] - Dodatne CSS klase za normalni prikaz
 * @param {string} [props.fullscreenClassName] - Dodatne CSS klase za fullscreen prikaz
 * @param {React.ReactNode} props.children
 */
export const PageContainer = React.forwardRef(function PageContainer(
  {
    isFullscreen = false,
    onExitFullscreen,
    scrollable = false,
    className,
    fullscreenClassName,
    children,
    ...props
  },
  ref
) {
  // ESC tipka za izlazak iz fullscreen moda
  useEffect(() => {
    if (!isFullscreen || !onExitFullscreen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onExitFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, onExitFullscreen]);

  if (isFullscreen) {
    return (
      <div
        ref={ref}
        className={cn(
          "fixed inset-0 z-[9999] bg-[var(--surface-canvas)] p-1.5 sm:p-2 flex flex-col w-screen",
          scrollable
            ? "overflow-y-auto min-h-screen"
            : "overflow-hidden h-screen",
          fullscreenClassName
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn(
        "flex flex-col flex-1 w-full gap-1 sm:gap-1.5 transition-all duration-200",
        scrollable
          ? "min-h-0 overflow-y-auto p-2 sm:p-4"
          : "min-h-[500px] lg:h-full lg:max-h-full lg:min-h-0 overflow-visible lg:overflow-hidden",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

PageContainer.displayName = "PageContainer";
