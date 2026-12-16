"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pagination controls. `page` is 1-based, `pages` is the total page count.
 */
export default function Pagination({ page = 1, pages = 1, onChange, className = "" }) {
  if (!pages || pages <= 1) return null;
  const nums = [];
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  for (let i = start; i <= end; i++) nums.push(i);

  return (
    <div className={cn("flex items-center justify-center gap-1.5 pt-2", className)}>
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
      >
        <ChevronLeft size={16} />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          aria-current={n === page ? "page" : undefined}
          className={cn(
            "h-9 min-w-9 px-2 inline-flex items-center justify-center rounded-lg border text-sm font-medium transition-colors",
            n === page
              ? "bg-brand-600 border-brand-600 text-white"
              : "border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700"
          )}
        >
          {n}
        </button>
      ))}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        aria-label="Next page"
        className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
