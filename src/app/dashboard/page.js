"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PageLoader } from "@/components/ui/Feedback";

const ROLE_HOME = {
  admin: "/dashboard/admin",
  manager: "/dashboard/manager",
  customer: "/dashboard/customer",
};

/** /dashboard → route the signed-in user to their role home. */
export default function DashboardIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    router.replace(ROLE_HOME[user.role] || "/dashboard/customer");
  }, [loading, user, router]);

  return <PageLoader label="Opening your dashboard…" />;
}
