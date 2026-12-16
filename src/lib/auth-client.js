// Auth client for BetterAuth — talks to the Express backend through the
// same-origin /api proxy (or NEXT_PUBLIC_API_URL when set directly).

import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const rawBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export const authClient = createAuthClient({
  // Empty base -> same origin (proxied by Next.js rewrites)
  baseURL: rawBase || undefined,
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "include",
  },
});

export const TOKEN_KEY = "caterpro_token";

export function getJwt() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setJwt(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore storage errors */
  }
}

/** Fetch a fresh JWT for the current session and persist it. */
export async function refreshJwt() {
  try {
    const { data } = await authClient.token();
    if (data?.token) {
      setJwt(data.token);
      return data.token;
    }
  } catch {
    /* no active session */
  }
  return null;
}
