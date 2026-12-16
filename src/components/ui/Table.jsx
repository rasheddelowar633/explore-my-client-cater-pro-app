import { cn } from "@/lib/utils";

/** Responsive table wrapper — cards stack on small screens via data-label. */
export function TableContainer({ className = "", children }) {
  return (
    <div className={cn("w-full overflow-x-auto rounded-2xl border border-line bg-white", className)}>
      <table className="w-full text-sm text-left border-collapse min-w-[640px]">{children}</table>
    </div>
  );
}

export function THead({ columns, className = "" }) {
  return (
    <thead className={cn("bg-cream-dark/60 border-b border-line", className)}>
      <tr>
        {columns.map((col, i) => (
          <th
            key={i}
            className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted whitespace-nowrap"
            style={col.width ? { width: col.width } : undefined}
          >
            {col.label ?? col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TBody({ children, className = "" }) {
  return <tbody className={cn("divide-y divide-line", className)}>{children}</tbody>;
}

export function TR({ children, className = "", onClick }) {
  return (
    <tr
      onClick={onClick}
      className={cn("hover:bg-cream/70 transition-colors", onClick && "cursor-pointer", className)}
    >
      {children}
    </tr>
  );
}

export function TD({ children, className = "", colLabel }) {
  return (
    <td data-label={colLabel} className={cn("px-4 py-3.5 align-middle text-ink-soft", className)}>
      {children}
    </td>
  );
}
