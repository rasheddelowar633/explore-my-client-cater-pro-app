"use client";

import { cn } from "@/lib/utils";

export function Label({ htmlFor, children, hint, className = "" }) {
  return (
    <label htmlFor={htmlFor} className={cn("block text-sm font-medium text-ink-soft mb-1.5", className)}>
      {children}
      {hint && <span className="text-muted font-normal"> — {hint}</span>}
    </label>
  );
}

const fieldBase =
  "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 " +
  "transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none " +
  "disabled:bg-cream-dark disabled:text-muted";

export function Input({ className = "", invalid = false, ...props }) {
  return <input className={cn(fieldBase, invalid && "border-red-400 focus:border-red-400 focus:ring-red-500/15", className)} {...props} />;
}

export function Textarea({ className = "", invalid = false, rows = 4, ...props }) {
  return <textarea rows={rows} className={cn(fieldBase, "resize-y", invalid && "border-red-400", className)} {...props} />;
}

export function Select({ className = "", children, invalid = false, ...props }) {
  return (
    <select className={cn(fieldBase, "appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:14px] pr-9", invalid && "border-red-400", className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='none' stroke='%23776c61' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...props}
    >
      {children}
    </select>
  );
}

export function Field({ label, htmlFor, hint, error, required, children, className = "" }) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="text-brand-500 ml-0.5">*</span>}
      </Label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 animate-fade-up">
      {message}
    </div>
  );
}

export function FormSuccess({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-xl bg-herb-50 border border-herb-200 px-4 py-3 text-sm text-herb-700 animate-fade-up">
      {message}
    </div>
  );
}
