"use client";

import RouteGuard from "@/components/RouteGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function DashboardLayout({ children }) {
  return (
    <RouteGuard role={["customer", "manager", "admin"]} fallbackLabel="Loading your dashboard…">
      <DashboardShell>{children}</DashboardShell>
    </RouteGuard>
  );
}
