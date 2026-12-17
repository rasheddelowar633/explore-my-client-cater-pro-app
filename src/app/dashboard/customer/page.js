"use client";

// Customer dashboard — Overview: booking/payment stats, recent bookings and
// quick actions.

import Link from "next/link";
import {
  ArrowRight, Banknote, CalendarCheck, CheckCircle2, ClipboardList, Clock, Inbox, Package,
} from "lucide-react";
import PageHeader from "@/components/customer/PageHeader";
import { StatsSkeleton } from "@/components/customer/Skeletons";
import useApiData, { unwrapOne } from "@/components/customer/useApiData";
import StatCard from "@/components/ui/StatCard";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { formatBDT, formatDate } from "@/lib/utils";

const num = (v) => Number(v) || 0;

export default function CustomerOverviewPage() {
  const { data, loading, error, reload } = useApiData("/customer/stats");
  const stats = data ? unwrapOne(data, "stats") : null;
  const recent = Array.isArray(stats?.recentBookings)
    ? stats.recentBookings.slice(0, 5)
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Customer dashboard"
        title="Overview"
        subtitle="Track your catering bookings, event progress and payments in one place."
        action={
          <Button as={Link} href="/dashboard/customer/packages" size="sm">
            <Package size={15} /> Explore Packages
          </Button>
        }
      />

      {loading && !data ? (
        <StatsSkeleton />
      ) : error ? (
        <ErrorState
          title="Could not load your dashboard"
          message={error.message || "Could not load your dashboard statistics."}
          onRetry={reload}
          className="bg-white rounded-2xl border border-line"
        />
      ) : stats ? (
        <div className="space-y-8">
          {/* ---------- Stats ---------- */}
          <section>
            <h2 className="font-display text-lg font-semibold text-ink mb-4">Your activity</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <StatCard
                icon={ClipboardList}
                label="Total Bookings"
                value={num(stats.totalBookings)}
                tone="brand"
              />
              <StatCard icon={Clock} label="Pending" value={num(stats.pending)} tone="gold" />
              <StatCard
                icon={CalendarCheck}
                label="Confirmed"
                value={num(stats.confirmed)}
                tone="brand"
              />
              <StatCard
                icon={CheckCircle2}
                label="Completed"
                value={num(stats.completed)}
                tone="herb"
              />
              <StatCard
                icon={Banknote}
                label="Total Paid"
                value={formatBDT(stats.totalPaid)}
                tone="herb"
                sub="All successful payments"
              />
            </div>
          </section>

          {/* ---------- Recent bookings + quick actions ---------- */}
          <section className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 flex flex-col">
              <CardHeader
                title="Recent bookings"
                subtitle="Your latest catering requests"
                action={
                  <Button as={Link} href="/dashboard/customer/bookings" variant="secondary" size="sm">
                    View all <ArrowRight size={14} />
                  </Button>
                }
              />
              <CardBody className="flex-1">
                {recent.length ? (
                  <ul className="divide-y divide-line">
                    {recent.map((b) => (
                      <li
                        key={b.id}
                        className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">
                            {b.eventType || "Event"}
                            {b.packageSnapshot?.name ? ` · ${b.packageSnapshot.name}` : ""}
                          </p>
                          <p className="text-xs text-muted mt-0.5">
                            {formatDate(b.eventDate)} · {formatBDT(b.totalAmount)}
                          </p>
                        </div>
                        <StatusBadge status={b.status} />
                        <Button
                          as={Link}
                          href={`/dashboard/customer/bookings/${b.id}`}
                          size="xs"
                          variant="secondary"
                        >
                          View
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={CalendarCheck}
                    title="No bookings yet"
                    message="Explore catering packages and place your first booking — it will show up here."
                    className="py-8"
                    action={
                      <Button as={Link} href="/dashboard/customer/packages" size="sm">
                        <Package size={15} /> Explore Packages
                      </Button>
                    }
                  />
                )}
              </CardBody>
            </Card>

            <Card className="flex flex-col">
              <CardHeader
                title="Quick actions"
                subtitle="Jump straight to what you need"
              />
              <CardBody className="flex-1 flex flex-col gap-3">
                <Button as={Link} href="/dashboard/customer/packages">
                  <Package size={15} /> Explore Packages
                </Button>
                <Button as={Link} href="/dashboard/customer/bookings" variant="secondary">
                  <ClipboardList size={15} /> My Bookings
                </Button>
              </CardBody>
            </Card>
          </section>
        </div>
      ) : null}
    </div>
  );
}
