// Fetch wrapper for the CaterPro API.
// - Sends `Authorization: Bearer <jwt>` (BetterAuth JWT) on protected calls
// - Transparently refreshes the JWT once on 401 and retries
// - Normalizes errors to ApiError with a user-friendly message

import { getJwt, refreshJwt, setJwt } from "@/lib/auth-client";

const rawBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const API_BASE = `${rawBase}/api`;

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path, query) {
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.append(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseBody(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * api("/packages", { query: { page: 2 }, body: {...}, method: "POST" })
 * Returns the parsed JSON body (usually `{ success, ... }`).
 * Throws ApiError on non-2xx responses.
 */
export async function api(path, options = {}) {
  const {
    method = "GET",
    body,
    query,
    auth = true,
    headers = {},
    _isRetry = false,
  } = options;

  const doFetch = async (token) => {
    const finalHeaders = { ...headers };
    if (body && !(body instanceof FormData)) {
      finalHeaders["Content-Type"] = "application/json";
    }
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
    return fetch(buildUrl(path, query), {
      method,
      headers: finalHeaders,
      credentials: "include",
      body:
        body && !(body instanceof FormData)
          ? JSON.stringify(body)
          : body instanceof FormData
            ? body
            : undefined,
    });
  };

  let res;
  try {
    res = await doFetch(auth ? getJwt() : null);
  } catch {
    throw new ApiError("Cannot reach the server. Please check your connection.", 0);
  }

  // One silent JWT refresh + retry on 401
  if (res.status === 401 && auth && !_isRetry) {
    const fresh = await refreshJwt();
    if (fresh) {
      setJwt(fresh);
      return api(path, { ...options, _isRetry: true });
    }
  }

  const data = await parseBody(res);
  if (!res.ok) {
    const message =
      data?.message ||
      data?.error?.message ||
      (res.status === 401
        ? "Your session has expired. Please log in again."
        : res.status === 403
          ? "You do not have permission to do that."
          : res.status === 404
            ? "The requested resource was not found."
            : "Something went wrong. Please try again.");
    throw new ApiError(message, res.status, data);
  }
  return data;
}

export const get = (path, query, options = {}) => api(path, { ...options, method: "GET", query });
export const post = (path, body, options = {}) => api(path, { ...options, method: "POST", body });
export const patch = (path, body, options = {}) => api(path, { ...options, method: "PATCH", body });
export const put = (path, body, options = {}) => api(path, { ...options, method: "PUT", body });
export const del = (path, options = {}) => api(path, { ...options, method: "DELETE" });
