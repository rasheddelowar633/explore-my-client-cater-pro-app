"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PageLoader } from "@/components/ui/Feedback";

/**
 * Client-side route guard for private pages.
 * - Waits for session restore (refresh keeps logged-in users on private routes)
 * - Redirects guests to /login?next=<path>
 * - Redirects users without the required role to /unauthorized
 */
export default function RouteGuard({ role, children, fallbackLabel = "Checking your session…" }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = !role || (Array.isArray(role) ? role.includes(user?.role) : user?.role === role);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (!allowed) {
      router.replace("/unauthorized");
    }
  }, [loading, user, allowed, pathname, router]);

  if (loading || !user || !allowed) {
    return <PageLoader label={fallbackLabel} />;
  }
  return children;
}
