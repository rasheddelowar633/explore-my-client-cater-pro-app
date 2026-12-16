"use client";

// Password requirements checklist + strength meter for the register form.

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Requirement list — the first item is enforced, the rest guide strength. */
export function passwordChecks(password = "") {
  return [
    { label: "At least 8 characters", ok: password.length >= 8, required: true },
    { label: "Upper & lowercase letters", ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: "At least one number", ok: /\d/.test(password) },
    { label: "At least one symbol", ok: /[^A-Za-z0-9]/.test(password) },
  ];
}

const STRENGTH_STYLES = [
  { label: "—", bar: "bg-line", text: "text-muted" },
  { label: "Weak", bar: "bg-red-500", text: "text-red-600" },
  { label: "Fair", bar: "bg-gold-500", text: "text-gold-600" },
  { label: "Good", bar: "bg-brand-500", text: "text-brand-600" },
  { label: "Strong", bar: "bg-herb-500", text: "text-herb-600" },
];

export default function PasswordStrength({ password }) {
  if (!password) return null;

  const checks = passwordChecks(password);
  const score = checks.filter((c) => c.ok).length;
  const strength = STRENGTH_STYLES[Math.min(score, 4)];

  return (
    <div className="mt-2.5 rounded-xl border border-line bg-cream/70 px-3.5 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-ink-soft">Password strength</span>
        <span className={cn("text-xs font-semibold", strength.text)}>{strength.label}</span>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              step <= score ? strength.bar : "bg-line"
            )}
          />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {checks.map((check) => (
          <li key={check.label} className="flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                check.ok ? "bg-herb-100 text-herb-600" : "bg-neutral-100 text-muted"
              )}
              aria-hidden="true"
            >
              {check.ok ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
            </span>
            <span className={check.ok ? "text-ink-soft" : "text-muted"}>
              {check.label}
              {check.required ? "" : " (recommended)"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
