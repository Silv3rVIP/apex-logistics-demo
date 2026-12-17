"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

const TooltipProvider = TooltipPrimitive.Provider;
const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipPortal = TooltipPrimitive.Portal;

const TooltipContent = React.forwardRef(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-[999999] max-w-[92vw] overflow-hidden rounded-xl bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-slate-800 shadow-xl border border-[var(--border-subtle)] animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 dark:text-slate-100",
        className
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

/**
 * Universal Tooltip component that supports both:
 * 1. Simple wrapper: <Tooltip content="Hello"><Button /></Tooltip>
 * 2. Primitives: <TooltipRoot><TooltipTrigger /><TooltipContent /></TooltipRoot>
 */
function Tooltip({
  children,
  content,
  placement,
  delay = 200,
  closeDelay,
  isDisabled = false,
  className,
  ...props
}) {
  if (content === undefined) {
    return <TooltipRoot {...props}>{children}</TooltipRoot>;
  }

  if (isDisabled || !content) {
    return children;
  }

  let side = "top";
  let align = "center";
  if (placement) {
    if (placement.startsWith("bottom")) side = "bottom";
    else if (placement.startsWith("top")) side = "top";
    else if (placement.startsWith("left")) side = "left";
    else if (placement.startsWith("right")) side = "right";

    if (placement.endsWith("-start")) align = "start";
    else if (placement.endsWith("-end")) align = "end";
  }

  return (
    <TooltipRoot delayDuration={delay}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side} align={align} className={className}>
        {content}
      </TooltipContent>
    </TooltipRoot>
  );
}

export { Tooltip, TooltipRoot, TooltipTrigger, TooltipContent, TooltipProvider, TooltipPortal };
