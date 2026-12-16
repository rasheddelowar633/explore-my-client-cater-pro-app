// Shared data helpers + hooks for the CaterPro admin dashboard.
// Server responses are shaped defensively ({ success, ... }) so these helpers
// tolerate flat payloads, `{ data: ... }` wrappers, and alternate field names.

import { useCallback, useEffect, useRef, useState } from "react";

/** First defined, non-empty value among `keys` (checks `obj`, then `obj.data`, `obj.stats`). */
export function firstOf(obj, keys, fallback = null) {
  const sources = [obj, obj?.data, obj?.stats];
  for (const src of sources) {
    if (!src || typeof src !== "object") continue;
    for (const k of keys) {
      const v = src[k];
      if (v !== undefined && v !== null && v !== "") return v;
    }
  }
  return fallback;
}

/** First array found among `keys` (checks `obj`, `obj.data`, and one level deeper). */
export function asList(res, keys = []) {
  if (Array.isArray(res)) return res;
  const sources = [res, res?.data];
  for (const src of sources) {
    if (Array.isArray(src)) return src;
    if (!src || typeof src !== "object") continue;
    for (const k of keys) {
      if (Array.isArray(src[k])) return src[k];
      if (src.data && Array.isArray(src.data[k])) return src.data[k];
    }
  }
  return [];
}

/** Flatten `{ success, data: {...} }` / `{ success, stats: {...} }` into the payload. */
export function unwrap(res) {
  if (!res || typeof res !== "object") return {};
  for (const key of ["data", "stats"]) {
    const d = res[key];
    if (d && typeof d === "object" && !Array.isArray(d)) return { ...res, ...d };
  }
  return res;
}

/** Pick a nested entity object (e.g. `{ success, booking: {...} }`) defensively. */
export function pickEntity(res, keys = []) {
  if (!res || typeof res !== "object") return null;
  const sources = [res, res.data];
  for (const src of sources) {
    if (!src || typeof src !== "object" || Array.isArray(src)) continue;
    for (const k of keys) {
      const v = src[k];
      if (v && typeof v === "object" && !Array.isArray(v)) return v;
    }
  }
  return null;
}

/** First numeric value among `keys` (numbers, numeric strings, or array length). */
export function numOf(obj, keys, fallback = null) {
  const sources = [obj, obj?.data, obj?.stats];
  for (const src of sources) {
    if (!src || typeof src !== "object") continue;
    for (const k of keys) {
      const v = src[k];
      if (typeof v === "number" && Number.isFinite(v)) return v;
      if (Array.isArray(v)) return v.length;
      if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v);
    }
  }
  return fallback;
}

export const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const STATUS_COLORS = {
  pending: "#d99a38",
  confirmed: "#4f6f9c",
  preparation: "#8fae4a",
  in_progress: "#327153",
  completed: "#b94428",
  rejected: "#c0392b",
  cancelled: "#9a938b",
};

/** Normalize `/stats` statusDistribution (array or map) into [{ status, name, value, color }]. */
export function normalizeStatusDistribution(raw) {
  const out = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== "object") continue;
      const status = String(item.status ?? item._id ?? item.name ?? item.label ?? "").toLowerCase();
      const value = Number(item.count ?? item.value ?? item.total ?? 0);
      if (!status) continue;
      out.push({
        status,
        name: STATUS_LABELS[status] || status,
        value: Number.isFinite(value) ? value : 0,
        color: STATUS_COLORS[status] || "#b94428",
      });
    }
  } else if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) {
      const status = String(k).toLowerCase();
      out.push({
        status,
        name: STATUS_LABELS[status] || status,
        value: Number(v) || 0,
        color: STATUS_COLORS[status] || "#b94428",
      });
    }
  }
  return out;
}

/** "2026-01" / "1" / "Jan" → "Jan '26" (best effort, passthrough otherwise). */
export function monthLabel(m) {
  const s = String(m ?? "");
  const iso = s.match(/^(\d{4})-(\d{2})/);
  if (iso) {
    const month = new Date(Number(iso[1]), Number(iso[2]) - 1, 1).toLocaleDateString("en-GB", { month: "short" });
    return `${month} '${iso[1].slice(2)}`;
  }
  const num = Number(s);
  if (s && !Number.isNaN(num) && num >= 1 && num <= 12) {
    return new Date(2000, num - 1, 1).toLocaleDateString("en-GB", { month: "short" });
  }
  return s || "—";
}

export const ROLE_TONE = { admin: "brand", manager: "gold", customer: "neutral" };

export const PKG_STATUS_META = {
  active: { label: "Active", className: "bg-herb-500/15 text-herb-700 ring-herb-600/30" },
  hidden: { label: "Hidden", className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30" },
  archived: { label: "Archived", className: "bg-gold-400/15 text-gold-600 ring-gold-500/30" },
};

export const TXN_STATUS_META = {
  paid: { label: "Paid", className: "bg-herb-500/15 text-herb-700 ring-herb-600/30" },
  pending: { label: "Pending", className: "bg-gold-400/15 text-gold-600 ring-gold-500/30" },
  failed: { label: "Failed", className: "bg-red-50 text-red-700 ring-red-500/30" },
  refunded: { label: "Refunded", className: "bg-brand-100 text-brand-700 ring-brand-500/30" },
};

/**
 * Fetch-on-mount data hook with loading / error / reload.
 * `fetcher` is read from a ref so only `deps` re-trigger the request.
 */
export function useAdminData(fetcher, deps = []) {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const result = await fetcherRef.current();
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  return { data, loading, error, reload };
}

/** Debounce a rapidly changing value (search inputs). */
export function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
