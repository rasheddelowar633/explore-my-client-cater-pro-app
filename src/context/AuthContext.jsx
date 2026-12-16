"use client";

// Global auth state: session (BetterAuth) + role + JWT lifecycle.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, getJwt, refreshJwt, setJwt } from "@/lib/auth-client";
import { get as apiGet, patch as apiPatch } from "@/lib/api";

const AuthContext = createContext(null);

function pickUser(sessionUser) {
  if (!sessionUser) return null;
  return {
    id: sessionUser.id,
    name: sessionUser.name || "",
    email: sessionUser.email || "",
    image: sessionUser.image || null,
    role: sessionUser.role || "customer",
    phone: sessionUser.phone || "",
    address: sessionUser.address || "",
    businessName: sessionUser.businessName || "",
    businessDescription: sessionUser.businessDescription || "",
    businessImage: sessionUser.businessImage || "",
    status: sessionUser.status || "active",
    managerRequest: sessionUser.managerRequest || null,
    emailVerified: !!sessionUser.emailVerified,
    createdAt: sessionUser.createdAt,
  };
}

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on load so private routes survive refresh
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await authClient.getSession();
        if (!cancelled) setUser(pickUser(data?.user));
        if (data?.user && !getJwt()) await refreshJwt();
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { data, error } = await authClient.signIn.email({ email, password });
    if (error) throw new Error(error.message || "Invalid email or password.");
    setUser(pickUser(data?.user));
    await refreshJwt();
    return data;
  }, []);

  const signUp = useCallback(async ({ name, email, password, phone }) => {
    const { data, error } = await authClient.signUp.email({
      name,
      email,
      password,
      ...(phone ? { phone } : {}),
    });
    if (error) throw new Error(error.message || "Registration failed. Please try again.");
    setUser(pickUser(data?.user));
    await refreshJwt();
    return data;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth/callback",
    });
    if (error) throw new Error(error.message || "Google sign-in failed.");
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      /* ignore — clear local state regardless */
    }
    setJwt(null);
    setUser(null);
    router.push("/");
    router.refresh();
  }, [router]);

  /** Refresh user profile from the API after a profile update. */
  const reloadProfile = useCallback(async () => {
    try {
      const data = await apiGet("/profile");
      const fresh = data?.user || data?.data || data;
      if (fresh?.id) setUser((prev) => ({ ...prev, ...pickUser(fresh) }));
      return fresh;
    } catch {
      return null;
    }
  }, []);

  const updateProfile = useCallback(
    async (payload) => {
      const data = await apiPatch("/profile", payload);
      const fresh = data?.user || data?.data || data;
      if (fresh?.id) setUser((prev) => ({ ...prev, ...pickUser(fresh) }));
      return fresh;
    },
    []
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      role: user?.role || null,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      reloadProfile,
      updateProfile,
      setUser,
    }),
    [user, loading, signIn, signUp, signInWithGoogle, signOut, reloadProfile, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
