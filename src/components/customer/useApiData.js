"use client";

// Tiny client-side data hook used by the customer dashboard pages.
// - Fetches `GET path` with `query` whenever either changes (JSON-serialized)
// - `reload()` refetches on demand (e.g. after a mutation)
// - Pass a falsy `path` to pause fetching (lazy tabs / missing route params)

import { useCallback, useEffect, useState } from "react";
import { get } from "@/lib/api";

export default function useApiData(path, query) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  const queryKey = JSON.stringify(query ?? null);
  const skip = !path;

  useEffect(() => {
    if (skip) return undefined;
    let cancelled = false;

    let parsed = null;
    try {
      parsed = queryKey === "null" ? null : JSON.parse(queryKey);
    } catch {
      parsed = null;
    }

    setLoading(true);
    setError(null);
    setData(null);

    get(path, parsed || undefined)
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [path, queryKey, version, skip]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, loading, error, reload, setData };
}

/** Unwrap helpers — the API keeps list/detail fields flat but some routes wrap them. */
export function unwrapList(res, ...keys) {
  if (Array.isArray(res)) return res;
  for (const key of keys) {
    if (Array.isArray(res?.[key])) return res[key];
  }
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export function unwrapOne(res, ...keys) {
  for (const key of keys) {
    if (res?.[key]) return res[key];
  }
  if (res?.data) return res.data;
  return res;
}
