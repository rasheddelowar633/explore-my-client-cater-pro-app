import { cn } from "@/lib/utils";
import { Inbox, AlertTriangle, RotateCw } from "lucide-react";
import Button from "@/components/ui/Button";

export function Spinner({ size = 20, className = "" }) {
  return (
    <span
      className={cn("inline-block animate-spin rounded-full border-2 border-brand-500 border-t-transparent", className)}
      style={{ width: size, height: size }}
      aria-label="Loading"
    />
  );
}

export function PageLoader({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-muted">
      <Spinner size={32} />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={cn("skeleton rounded-lg", className)} aria-hidden />;
}

/** Grid of card-shaped skeletons for package/booking grids. */
export function CardSkeletonGrid({ count = 6, className = "" }) {
  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-line overflow-hidden">
          <Skeleton className="h-48 w-full rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = "Nothing here yet", message, action, className = "" }) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-14 px-6", className)}>
      <div className="h-14 w-14 rounded-2xl bg-brand-50 text-brand-500 flex items-center justify-center mb-4">
        <Icon size={26} />
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {message && <p className="text-sm text-muted mt-1.5 max-w-sm leading-relaxed">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", message, onRetry, className = "" }) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-14 px-6", className)}>
      <div className="h-14 w-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-4">
        <AlertTriangle size={26} />
      </div>
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {message && <p className="text-sm text-muted mt-1.5 max-w-md leading-relaxed">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          <RotateCw size={15} /> Try again
        </Button>
      )}
    </div>
  );
}
