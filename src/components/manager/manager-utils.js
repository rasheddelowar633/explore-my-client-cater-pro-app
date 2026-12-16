// Shared helpers + constants for the Catering Manager dashboard pages.

/** Food categories a manager can assign to a menu item (matches README). */
export const FOOD_CATEGORIES = [
  "Main Course",
  "Appetizer",
  "Dessert",
  "Beverage",
  "Rice & Biryani",
  "Snack",
];

/** Package availability status badges. */
export const PACKAGE_STATUS_META = {
  active: { label: "Active", className: "bg-herb-100 text-herb-700 ring-herb-500/30" },
  archived: { label: "Archived", className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30" },
  hidden: { label: "Hidden", className: "bg-gold-400/15 text-gold-600 ring-gold-500/30" },
};

/**
 * Pull an array out of an API response regardless of wrapping:
 * `[...]`, `{ items: [...] }` or `{ success, data: { items: [...] } }`.
 */
export function list(res, ...keys) {
  if (Array.isArray(res)) return res;
  const containers = [];
  if (res && typeof res === "object") {
    containers.push(res);
    if (res.data && typeof res.data === "object") containers.push(res.data);
  }
  for (const key of keys) {
    for (const c of containers) {
      if (Array.isArray(c[key])) return c[key];
    }
  }
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

/** Merge `{ success, data: {...} }` style wrappers into one flat object. */
export function payload(res) {
  const out = {};
  if (res && typeof res === "object") {
    if (res.data && typeof res.data === "object" && !Array.isArray(res.data)) {
      Object.assign(out, res.data);
    }
    Object.assign(out, res);
  }
  delete out.success;
  delete out.data;
  return out;
}

/** Safe number coercion for stats/amount fields. */
export function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Label a `monthlyRevenue` bucket. Accepts 1-12, "2026-11", Date-ish strings, etc.
 * e.g. monthLabel("2026-11") -> "Nov" (or "Nov ’25" when not the current year).
 */
export function monthLabel(value) {
  if (value === null || value === undefined || value === "") return "";
  const asString = String(value);
  if (/^\d{1,2}$/.test(asString) && Number(asString) >= 1 && Number(asString) <= 12) {
    return new Date(2000, Number(asString) - 1, 1).toLocaleDateString("en-GB", { month: "short" });
  }
  const parsed = new Date(asString);
  if (!Number.isNaN(parsed.getTime())) {
    const label = parsed.toLocaleDateString("en-GB", { month: "short" });
    const year = parsed.getFullYear();
    return year !== new Date().getFullYear() ? `${label} ’${String(year).slice(2)}` : label;
  }
  return asString;
}

/** Loose image URL check for live previews (https, http, data:, or site-relative). */
export function isImageUrl(value) {
  const v = String(value || "").trim();
  return /^https?:\/\//i.test(v) || /^data:image\//i.test(v) || v.startsWith("/");
}
