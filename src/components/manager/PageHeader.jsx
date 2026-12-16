import { cn } from "@/lib/utils";

/** Consistent page header: title + subtitle + optional action button. */
export default function PageHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-4 mb-6", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink leading-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted mt-1.5 max-w-2xl">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
