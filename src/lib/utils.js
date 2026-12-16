// Small shared utilities for CaterPro.

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

/** Format an amount as BDT, e.g. formatBDT(50000) -> ৳50,000 */
export function formatBDT(amount) {
  const n = Number(amount || 0);
  return `৳${n.toLocaleString("en-BD")}`;
}

/** Format an ISO date as e.g. 12 Mar 2026 */
export function formatDate(value, opts = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", opts);
}

/** Relative time, e.g. "3 days ago" */
export function timeAgo(value) {
  if (!value) return "";
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  const months = Math.round(days / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

/** Default avatar data-URI when a user has no profile image */
export function avatarFallback(name = "U") {
  const initials = String(name)
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' fill='%23d05a3c'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Georgia' font-size='36' fill='%23fff'>${initials}</text></svg>`;
  return `data:image/svg+xml,${svg}`;
}

/** Roles allowed into a dashboard path */
export function roleFromPath(pathname = "") {
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/manager")) return "manager";
  if (pathname.startsWith("/dashboard/customer")) return "customer";
  return null;
}

export const BOOKING_STATUS_META = {
  pending: { label: "Pending", className: "bg-gold-400/15 text-gold-600 ring-gold-500/30" },
  confirmed: { label: "Confirmed", className: "bg-brand-100 text-brand-700 ring-brand-500/30" },
  preparation: { label: "Preparation", className: "bg-herb-100 text-herb-700 ring-herb-500/30" },
  in_progress: { label: "In Progress", className: "bg-herb-100 text-herb-700 ring-herb-500/30" },
  completed: { label: "Completed", className: "bg-herb-500/15 text-herb-700 ring-herb-600/30" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-700 ring-red-500/30" },
  cancelled: { label: "Cancelled", className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30" },
};

export const PAYMENT_STATUS_META = {
  unpaid: { label: "Unpaid", className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30" },
  paid: { label: "Paid", className: "bg-herb-500/15 text-herb-700 ring-herb-600/30" },
  failed: { label: "Failed", className: "bg-red-50 text-red-700 ring-red-500/30" },
  refunded: { label: "Refunded", className: "bg-brand-50 text-brand-700 ring-brand-500/30" },
};
