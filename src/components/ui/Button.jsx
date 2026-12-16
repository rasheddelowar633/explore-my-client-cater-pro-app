"use client";

import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm shadow-brand-600/20",
  secondary:
    "bg-white text-ink border border-line hover:border-brand-300 hover:text-brand-700 hover:bg-brand-50",
  ghost: "text-ink-soft hover:text-brand-700 hover:bg-brand-50",
  danger: "bg-red-600 text-white hover:bg-red-700 active:bg-red-800",
  success: "bg-herb-600 text-white hover:bg-herb-700 active:bg-herb-800",
  gold: "bg-gold-500 text-white hover:bg-gold-600",
  link: "text-brand-700 underline-offset-4 hover:underline p-0 h-auto",
};

const sizes = {
  xs: "text-xs px-2.5 py-1.5 rounded-lg gap-1.5",
  sm: "text-sm px-3.5 py-2 rounded-lg gap-2",
  md: "text-sm px-5 py-2.5 rounded-xl gap-2",
  lg: "text-base px-6 py-3 rounded-xl gap-2.5",
};

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  loading = false,
  disabled = false,
  as: Comp = "button",
  children,
  ...props
}) {
  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-200 select-none",
        "disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </Comp>
  );
}
