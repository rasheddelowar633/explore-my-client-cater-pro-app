"use client";

import { cn } from "@/lib/utils";

/**
 * Consistent dashboard page header: eyebrow / title / subtitle + action slot.
 */
export default function PageHeader({ eyebrow, title, subtitle, action, className = "" }) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink mt-1">{title}</h1>
        {subtitle && (
          <p className="text-sm text-muted mt-1.5 max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}
