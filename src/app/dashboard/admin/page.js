"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Package,
  Users,
  Wallet,
} from "lucide-react";
import { get } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import Badge, { StatusBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import StatCard from "@/components/ui/StatCard";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { TableContainer, TBody, TD, THead, TR } from "@/components/ui/Table";
import PageHeader from "@/components/admin/PageHeader";
import { ChartLegend, RevenueBarChart, StatusPieChart } from "@/components/admin/charts";
import {
  asList,
  firstOf,
  monthLabel,
  normalizeStatusDistribution,
  numOf,
  unwrap,
  useAdminData,
} from "@/components/admin/helpers";

export default function AdminOverviewPage() {
  const { data: statsRes, loading, error, reload } = useAdminData(() => get("/admin/stats"), []);
  const stats = unwrap(statsRes);

  // Mini "recent bookings" table (top 5 of the newest page).
  const recent = useAdminData(async () => {
    const res = await get("/admin/bookings", { page: 1 });
    return asList(res, ["bookings"]).slice(0, 5);
  }, []);

  const pendingRequests = numOf(stats, ["pendingManagerRequests"], 0) || 0;
  const awaitingPayment = numOf(stats, ["awaitingPaymentCount"], 0) || 0;
  const totalBookings = numOf(stats, ["totalBookings"], 0) || 0;

  const pieData = normalizeStatusDistribution(stats.statusDistribution);
  const barData = (Array.isArray(stats.monthlyRevenue) ? stats.monthlyRevenue : []).map((m) => ({
    label: monthLabel(m.month ?? m._id ?? m.name),
    total: Number(m.total ?? m.revenue ?? m.amount ?? 0) || 0,
  }));
  const popular = (Array.isArray(stats.popularPackages) ? stats.popularPackages : [])
    .slice(0, 6)
    .map((p) => ({
      name: p.name ?? p.packageName ?? "Package",
      bookings: numOf(p, ["bookings", "bookingCount", "count"], 0) || 0,
    }));

  const header = (
    <PageHeader
      title="Platform Overview"
      subtitle="Live statistics for the whole CaterPro platform — customers, managers, packages, bookings and revenue."
    />
  );

  if (loading) {
    return (
      <>
        {header}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2 mt-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2 mt-6">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Could not load platform stats"
            message={error.message}
            onRetry={reload}
          />
        </Card>
      </>
    );
  }

  const statCards = [
    { icon: Users, label: "Total Registered Customers", value: numOf(stats, ["totalCustomers"], 0), tone: "brand" },
    {
      icon: ChefHat,
      label: "Total Catering Managers",
      value: numOf(stats, ["totalManagers"], 0),
      tone: "herb",
      sub:
        pendingRequests > 0 ? (
          <Badge tone="gold">{pendingRequests} pending request{pendingRequests > 1 ? "s" : ""}</Badge>
        ) : null,
    },
    { icon: Package, label: "Total Catering Packages", value: numOf(stats, ["totalPackages"], 0), tone: "neutral" },
    { icon: CalendarCheck, label: "Total Bookings", value: totalBookings, tone: "brand" },
    { icon: CheckCircle2, label: "Total Completed Events", value: numOf(stats, ["completedEvents"], 0), tone: "herb" },
    {
      icon: Wallet,
      label: "Total Revenue Received",
      value: formatBDT(numOf(stats, ["totalRevenue"], 0)),
      tone: "gold",
      sub:
        awaitingPayment > 0 ? (
          <Badge tone="gold">{awaitingPayment} completed awaiting payment</Badge>
        ) : null,
    },
  ];

  return (
    <>
      {header}

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((c) => (
          <StatCard key={c.label} icon={c.icon} label={c.label} value={c.value} tone={c.tone} sub={c.sub} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        <Card>
          <CardHeader
            title="Booking status distribution"
            subtitle="All bookings grouped by their current status"
          />
          <CardBody>
            <div className="relative">
              <StatusPieChart data={pieData} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-display text-2xl font-semibold text-ink">{totalBookings}</span>
                <span className="text-[11px] text-muted uppercase tracking-wide">Bookings</span>
              </div>
            </div>
            <ChartLegend items={pieData.map((d) => ({ name: d.name, value: d.value, color: d.color }))} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Monthly revenue"
            subtitle="Revenue received per month (BDT)"
          />
          <CardBody>
            <RevenueBarChart data={barData} />
          </CardBody>
        </Card>
      </div>

      {/* Popular packages + recent bookings */}
      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        <Card>
          <CardHeader
            title="Popular catering packages"
            subtitle="Ranked by number of bookings"
          />
          <CardBody>
            {popular.length === 0 ? (
              <EmptyState
                title="No booking data yet"
                message="Popular packages will appear once customers start booking."
              />
            ) : (
              <ol className="divide-y divide-line">
                {popular.map((p, i) => (
                  <li key={`${p.name}-${i}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span
                      className="h-7 w-7 shrink-0 rounded-lg bg-cream-dark text-ink-soft text-xs font-semibold flex items-center justify-center"
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1 min-w-0 text-sm font-medium text-ink truncate">{p.name}</span>
                    <Badge tone="brand">
                      {p.bookings} booking{p.bookings === 1 ? "" : "s"}
                    </Badge>
                  </li>
                ))}
              </ol>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recent bookings"
            subtitle="The newest bookings across the platform"
            action={
              <Button as={Link} href="/dashboard/admin/bookings" variant="ghost" size="sm">
                View all <ArrowRight size={15} />
              </Button>
            }
          />
          <CardBody className="!px-0 !pb-4">
            {recent.loading ? (
              <div className="px-5 sm:px-6 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : recent.error ? (
              <ErrorState
                className="py-8"
                title="Could not load recent bookings"
                message={recent.error.message}
                onRetry={recent.reload}
              />
            ) : recent.data?.length === 0 ? (
              <EmptyState className="py-8" title="No bookings yet" message="New bookings will show up here." />
            ) : (
              <TableContainer className="!rounded-none border-x-0 border-b-0 min-w-[480px]">
                <THead columns={["Customer", "Package", "Amount", "Status"]} />
                <TBody>
                  {recent.data?.map((b) => (
                    <TR key={b.id || b._id}>
                      <TD colLabel="Customer">
                        <span className="font-medium text-ink">{b.customerName || "—"}</span>
                      </TD>
                      <TD colLabel="Package">{b.packageSnapshot?.name || "—"}</TD>
                      <TD colLabel="Amount" className="whitespace-nowrap font-medium text-ink">
                        {formatBDT(b.totalAmount)}
                      </TD>
                      <TD colLabel="Status">
                        <StatusBadge status={b.status} />
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </TableContainer>
            )}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
