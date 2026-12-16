import { cn } from "@/lib/utils";
import { BOOKING_STATUS_META, PAYMENT_STATUS_META } from "@/lib/utils";

const toneMap = {
  neutral: "bg-neutral-100 text-neutral-700 ring-neutral-400/30",
  brand: "bg-brand-100 text-brand-700 ring-brand-500/30",
  herb: "bg-herb-100 text-herb-700 ring-herb-500/30",
  gold: "bg-gold-400/15 text-gold-600 ring-gold-500/30",
  red: "bg-red-50 text-red-700 ring-red-500/30",
};

export default function Badge({ tone = "neutral", className = "", children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ring-1 ring-inset whitespace-nowrap",
        toneMap[tone] || toneMap.neutral,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const meta = BOOKING_STATUS_META[status] || { label: status, className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30" };
  return <span className={cn("inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ring-1 ring-inset whitespace-nowrap", meta.className)}>{meta.label}</span>;
}

export function PaymentBadge({ status }) {
  const meta = PAYMENT_STATUS_META[status] || { label: status, className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30" };
  return <span className={cn("inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ring-1 ring-inset whitespace-nowrap", meta.className)}>{meta.label}</span>;
}
