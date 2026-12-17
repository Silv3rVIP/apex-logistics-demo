"use client";

import React from "react";
import { getWmsZone } from "@/config/wmsZones";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

/**
 * Reusable WmsZoneBadge Component
 * Prikazuje WMS logističke zone u zvaničnim Brandbook HEX bojama:
 * - N (Neprehrana): #9B9B9B
 * - P (Prehrana): #F4AD48
 * - H (Hemija): #EE8149
 * - S (Svježe): #487DCF
 * - Z (Zamrznuto): #9F5EBC
 * - V (Voće i povrće): #18A194
 * - J (Jaja): #FFF6DD
 *
 * Uvijek koristi tamna slova (#0f172a / text-slate-900) za maksimalnu čitljivost
 * i velika 16px bold slova sa 1px paddingom okolo.
 */
export function WmsZoneBadge({
  zone,
  code,
  size = "md",
  variant = "solid",
  showName = false,
  showType = false,
  showDot = false,
  onClose,
  onClick,
  className,
  style,
  children,
  title,
  ...props
}) {
  const zoneKey = code || (typeof zone === "object" ? zone?.code : zone);
  const meta = getWmsZone(zoneKey);

  // Veličine bedža sa 1px paddingom okolo (py-[1px]) i 16px bold standardom
  const sizeStyles = {
    xs: "text-[16px] px-1.5 py-[1px] gap-1",
    sm: "text-[16px] px-2 py-[1px] gap-1.5",
    md: "text-[16px] px-2 py-[1px] gap-1.5", // Standard: 16px bold sa 1px vertikalnim paddingom
    lg: "text-[18px] px-2.5 py-[1px] gap-2",
  };

  const isClickable = Boolean(onClick);

  // Uvijek forsiraj tamna slova (#0f172a) za maksimalnu čitljivost na svim brandbook pozadinama
  let badgeStyle = {};
  if (variant === "solid") {
    badgeStyle = {
      backgroundColor: meta.color,
      color: "#0f172a",
      borderColor: meta.borderColor || meta.color,
      ...style,
    };
  } else if (variant === "outline") {
    badgeStyle = {
      backgroundColor: "transparent",
      color: "#0f172a",
      borderColor: meta.color,
      ...style,
    };
  } else if (variant === "soft") {
    badgeStyle = {
      backgroundColor: `${meta.color}25`,
      color: "#0f172a",
      borderColor: `${meta.color}60`,
      ...style,
    };
  }

  const tooltip =
    title !== undefined
      ? title
      : `${meta.fullName} • ${meta.opis} • Tip: ${meta.logistickiTip}`;

  const label =
    children !== undefined ? (
      children
    ) : showName ? (
      <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-slate-900">
        <strong className="font-mono text-[16px] font-bold leading-none">{meta.code}</strong>
        <span className="font-bold font-sans text-slate-900 dark:text-slate-900 leading-none">
          {meta.opis || meta.name}
        </span>
        {showType && <span className="opacity-75 text-xs font-semibold leading-none">({meta.logistickiTip})</span>}
      </span>
    ) : (
      <span className="font-mono font-bold text-[16px] tracking-tight text-slate-900 dark:text-slate-900 leading-none">
        {meta.code}
      </span>
    );

  const Component = isClickable ? "button" : "span";

  return (
    <Component
      type={isClickable ? "button" : undefined}
      onClick={onClick}
      title={tooltip}
      style={badgeStyle}
      className={cn(
        "inline-flex items-center justify-center font-bold font-mono tracking-tight text-slate-900 dark:text-slate-900 rounded border border-black/15 select-none shrink-0 transition-transform active:scale-95 shadow-sm",
        sizeStyles[size] || sizeStyles.md,
        isClickable && "cursor-pointer hover:brightness-105 hover:shadow-sm",
        className
      )}
      {...props}
    >
      {showDot && (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0 bg-slate-900"
        />
      )}
      {label}
      {onClose && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="ml-0.5 p-0.5 rounded hover:bg-black/20 shrink-0 transition-colors text-slate-900"
          title="Ukloni filter zone"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </Component>
  );
}

export default WmsZoneBadge;
