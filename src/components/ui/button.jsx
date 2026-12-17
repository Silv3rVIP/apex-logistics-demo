import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/50 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-cyan-600 text-white shadow-sm hover:bg-cyan-500 active:scale-[0.98] dark:bg-cyan-600 dark:hover:bg-cyan-500",
        destructive:
          "bg-rose-600 text-white shadow-sm hover:bg-rose-700 dark:bg-rose-900/80 dark:hover:bg-rose-900",
        outline:
          "border border-slate-200 bg-white shadow-sm hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-800 dark:text-slate-200",
        secondary:
          "bg-slate-100 text-slate-900 shadow-sm hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
        ghost:
          "hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        link: "text-cyan-600 underline-offset-4 hover:underline dark:text-cyan-400",
        flat: "bg-cyan-500/10 text-cyan-600 hover:bg-cyan-500/20 border border-cyan-500/20 dark:text-cyan-400",
        solid: "bg-cyan-600 text-white hover:bg-cyan-500 shadow-sm",
        light: "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300",
      },
      size: {
        default: "h-8 px-3 py-1.5",
        sm: "h-7 rounded-lg px-2.5 text-xs",
        lg: "h-9 rounded-xl px-4 text-sm",
        icon: "h-8 w-8 p-0 min-w-8 shrink-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      isIconOnly = false,
      isLoading = false,
      startContent,
      endContent,
      onPress,
      onClick,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    const effectiveSize = isIconOnly ? "icon" : size;

    const handleClick = (e) => {
      if (disabled || isLoading) {
        e.preventDefault();
        return;
      }
      if (props.onClick) {
        props.onClick(e);
      }
      if (onClick) {
        onClick(e);
      } else if (onPress) {
        onPress(e);
      }
    };

    if (props.dangerouslySetInnerHTML) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size: effectiveSize, className }))}
          ref={ref}
          disabled={disabled || isLoading}
          {...props}
          onClick={handleClick}
        />
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size: effectiveSize, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
        onClick={handleClick}
      >
        {isLoading ? (
          <Loader2 className={cn("h-3.5 w-3.5 animate-spin", !isIconOnly && children && "mr-1.5")} />
        ) : (
          startContent && <span className="mr-1.5 flex items-center">{startContent}</span>
        )}
        {children}
        {!isLoading && endContent && (
          <span className="ml-1.5 flex items-center">{endContent}</span>
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
