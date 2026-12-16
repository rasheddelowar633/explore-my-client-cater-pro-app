import { cn } from "@/lib/utils";

export function Card({ className = "", children, hover = false, ...props }) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-line shadow-card",
        hover && "card-lift",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = "" }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 px-5 sm:px-6 pt-5 pb-4", className)}>
      <div>
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
        {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className = "", children }) {
  return <div className={cn("px-5 sm:px-6 pb-5", className)}>{children}</div>;
}

export function CardFooter({ className = "", children }) {
  return (
    <div className={cn("px-5 sm:px-6 py-4 border-t border-line flex items-center gap-3", className)}>
      {children}
    </div>
  );
}
