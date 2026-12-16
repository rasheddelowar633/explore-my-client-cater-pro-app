import { cn } from "@/lib/utils";

/** Consistent page header for admin dashboard pages: title + subtitle + action area. */
export default function PageHeader({ title, subtitle, action, className = "", children }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 mb-6", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-muted mt-1 max-w-2xl leading-relaxed">{subtitle}</p>}
        {children}
      </div>
      {action && <div className="flex flex-wrap items-center gap-3 shrink-0">{action}</div>}
    </div>
  );
}
