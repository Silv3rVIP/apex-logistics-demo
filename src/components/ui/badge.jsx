import * as React from "react";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors focus:outline-none select-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-cyan-600 text-white shadow hover:bg-cyan-700 dark:bg-cyan-600",
        secondary:
          "border-transparent bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
        destructive:
          "border-transparent bg-rose-500/15 text-rose-700 border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
        outline:
          "border-slate-200 text-slate-800 dark:border-slate-700 dark:text-slate-300",
        success:
          "border-transparent bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
        warning:
          "border-transparent bg-amber-500/15 text-amber-700 border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
        cyan: "border-transparent bg-cyan-500/15 text-cyan-700 border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20",
        purple:
          "border-transparent bg-purple-500/15 text-purple-700 border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20",
        flat: "border-transparent bg-slate-100 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300",
        dot: "border-transparent bg-slate-100/80 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300 pl-1.5",
      },
      size: {
        default: "px-2 py-0.5 text-[11px]",
        sm: "px-1.5 py-0 text-[10px]",
        lg: "px-2.5 py-1 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function resolveVariant(variant, color) {
  if (color === "primary") return "default";
  if (color === "secondary") return "secondary";
  if (color === "success") return "success";
  if (color === "warning") return "warning";
  if (color === "danger") return "destructive";
  if (variant) return variant;
  return "default";
}

function Badge({
  className,
  variant,
  color,
  size,
  startContent,
  onClose,
  children,
  ...props
}) {
  const effectiveVariant = resolveVariant(variant, color);

  return (
    <div
      className={cn(badgeVariants({ variant: effectiveVariant, size }), className)}
      {...props}
    >
      {effectiveVariant === "dot" && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full mr-1.5 shrink-0",
            color === "danger"
              ? "bg-rose-500"
              : color === "warning"
              ? "bg-amber-500"
              : color === "success"
              ? "bg-emerald-500"
              : "bg-cyan-500"
          )}
        />
      )}
      {startContent && <span className="mr-1 flex items-center shrink-0">{startContent}</span>}
      <span>{children}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="ml-1 p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </div>
  );
}

const Chip = Badge;

export { Badge, Chip, badgeVariants };
