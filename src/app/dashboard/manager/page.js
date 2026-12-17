"use client";

// Catering Manager — Dashboard Overview: operational stats, payment & revenue
// overview, status/revenue charts, recent requests and popular packages.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Package, Inbox, CheckCircle2, CalendarCheck, Banknote, Clock, ArrowRight,
  TrendingUp, Wallet, Receipt, UtensilsCrossed,
} from "lucide-react";
import { get } from "@/lib/api";
import { formatBDT, formatDate, cn } from "@/lib/utils";
import PageHeader from "@/components/manager/PageHeader";
import StatusDistributionChart from "@/components/manager/StatusDistributionChart";
import MonthlyRevenueChart from "@/components/manager/MonthlyRevenueChart";
import { list, num, payload } from "@/components/manager/manager-utils";
import StatCard from "@/components/ui/StatCard";
import Button from "@/components/ui/Button";
import Badge, { StatusBadge } from "@/components/ui/Badge";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";

function StatsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-line p-5 flex items-start gap-4">
          <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ManagerOverviewPage() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState(null);
  const [reload, setReload] = useState(0);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
      const res = await get("/manager/stats");
      setStats(payload(res));
    } catch (err) {
      setStatsError(err.message || "Could not load dashboard statistics.");
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadRequests = useCallback(async () => {
    setRequestsLoading(true);
    setRequestsError(null);
    try {
      const res = await get("/manager/bookings", { status: "pending" });
      setRequests(list(res, "bookings").slice(0, 5));
    } catch (err) {
      setRequestsError(err.message || "Could not load booking requests.");
      setRequests([]);
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    loadRequests();
  }, [loadStats, loadRequests, reload]);

  const retry = () => setReload((r) => r + 1);

  const awaitingCount = Array.isArray(stats?.awaitingPayment)
    ? stats.awaitingPayment.length
    : num(stats?.awaitingPaymentCount);

  const showRequestsSkeleton = requestsLoading && !requestsError;
  const showRequestsError = !!requestsError && !requestsLoading;

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        subtitle="Your catering business at a glance — packages, requests, events and revenue."
        action={
          <Button as={Link} href="/dashboard/manager/packages" size="sm">
            <Package size={15} /> Manage Packages
          </Button>
        }
      />

      {statsLoading && !stats ? (
        <StatsSkeleton />
      ) : statsError ? (
        <ErrorState
          title="Could not load your dashboard"
          message={statsError}
          onRetry={retry}
          className="bg-white rounded-2xl border border-line"
        />
      ) : stats ? (
        <div className="space-y-8">
          {/* ---------- Operations ---------- */}
          <section>
            <h2 className="font-display text-lg font-semibold text-ink mb-4">Operations</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard icon={Package} label="Total Catering Packages" value={num(stats.totalPackages)} tone="brand" />
              <StatCard icon={Inbox} label="Total Booking Requests" value={num(stats.totalRequests)} tone="gold" />
              <StatCard icon={CheckCircle2} label="Confirmed Bookings" value={num(stats.confirmed)} tone="herb" />
              <StatCard icon={CalendarCheck} label="Completed Events" value={num(stats.completed)} tone="herb" />
              <StatCard icon={Banknote} label="Total Revenue" value={formatBDT(stats.totalRevenue)} tone="brand" sub="Lifetime, all sources" />
              <StatCard
                icon={Clock}
                label="Completed Events Awaiting Payment"
                value={awaitingCount}
                tone="gold"
                sub="Completed but not yet paid"
              />
            </div>
          </section>

          {/* ---------- Payment & Revenue Overview ---------- */}
          <section>
            <h2 className="font-display text-lg font-semibold text-ink mb-4">Payment &amp; Revenue Overview</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard icon={Wallet} label="Total Revenue Received" value={formatBDT(stats.revenueReceived)} tone="herb" sub="Verified payments only" />
              <StatCard icon={Receipt} label="Successful Transactions" value={num(stats.successfulTransactions)} tone="herb" sub="Gateway-verified transactions" />
              <Card className="p-5 flex flex-col justify-between gap-3 bg-gold-400/5 border-gold-400/40">
                <div className="flex items-start gap-3">
                  <div className="h-11 w-11 shrink-0 rounded-xl flex items-center justify-center bg-gold-400/15 text-gold-600">
                    <Clock size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">Awaiting payment</p>
                    <p className="text-sm text-ink-soft mt-1 leading-relaxed">
                      <span className="font-semibold text-ink">{awaitingCount}</span> completed{" "}
                      {awaitingCount === 1 ? "booking is" : "bookings are"} awaiting customer payment.
                    </p>
                  </div>
                </div>
                <Button as={Link} href="/dashboard/manager/payments" variant="secondary" size="sm" className="self-start">
                  View payments <ArrowRight size={14} />
                </Button>
              </Card>
            </div>
          </section>

          {/* ---------- Charts ---------- */}
          <section className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Booking Status Distribution"
                subtitle="How your booking requests are spread across statuses"
              />
              <CardBody>
                <StatusDistributionChart distribution={list(stats.statusDistribution, "statusDistribution")} />
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Monthly Revenue"
                subtitle="Revenue collected per month (BDT)"
                action={
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-herb-700 bg-herb-50 ring-1 ring-inset ring-herb-500/20 px-2.5 py-1 rounded-full">
                    <TrendingUp size={13} /> Received
                  </span>
                }
              />
              <CardBody>
                <MonthlyRevenueChart monthlyRevenue={list(stats.monthlyRevenue, "monthlyRevenue")} />
              </CardBody>
            </Card>
          </section>

          {/* ---------- Recent requests + popular packages ---------- */}
          <section className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2 flex flex-col">
              <CardHeader
                title="Recent booking requests"
                subtitle="The latest requests waiting for your response"
                action={
                  <Button as={Link} href="/dashboard/manager/bookings" variant="secondary" size="sm">
                    View all <ArrowRight size={14} />
                  </Button>
                }
              />
              <CardBody className="flex-1">
                {showRequestsSkeleton ? (
                  <ul className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-3 w-64 max-w-full" />
                        </div>
                        <Skeleton className="h-8 w-28 rounded-lg" />
                      </li>
                    ))}
                  </ul>
                ) : showRequestsError ? (
                  <ErrorState message={requestsError} onRetry={retry} className="py-8" />
                ) : requests.length ? (
                  <ul className="divide-y divide-line">
                    {requests.map((b) => (
                      <li key={b.id || b._id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">{b.customerName || "Customer"}</p>
                          <p className="text-xs text-muted truncate">
                            {b.packageSnapshot?.name || "Package"} · {formatDate(b.eventDate)} ·{" "}
                            {formatBDT(b.totalAmount)}
                          </p>
                        </div>
                        <StatusBadge status={b.status} />
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button
                            as={Link}
                            href="/dashboard/manager/bookings"
                            size="xs"
                            variant="success"
                          >
                            Accept
                          </Button>
                          <Button
                            as={Link}
                            href="/dashboard/manager/bookings"
                            size="xs"
                            variant="secondary"
                          >
                            Reject
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon={Inbox}
                    title="No pending requests"
                    message="New booking requests from customers will show up here for quick review."
                    action={
                      <Button as={Link} href="/dashboard/manager/bookings" variant="secondary" size="sm">
                        Open booking requests
                      </Button>
                    }
                  />
                )}
              </CardBody>
            </Card>

            <Card className="flex flex-col">
              <CardHeader title="Popular packages" subtitle="Most booked packages" />
              <CardBody className="flex-1">
                {(() => {
                  const popular = list(stats.popularPackages, "popularPackages");
                  if (!popular.length) {
                    return (
                      <EmptyState
                        icon={UtensilsCrossed}
                        title="No bookings yet"
                        message="Package popularity appears once customers start booking."
                        className="py-8"
                      />
                    );
                  }
                  return (
                    <ul className="space-y-1">
                      {popular.map((p, i) => (
                        <li
                          key={`${p.name}-${i}`}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 odd:bg-cream/70"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={cn(
                                "h-6 w-6 shrink-0 rounded-full text-[11px] font-semibold flex items-center justify-center",
                                i === 0 ? "bg-gold-400/25 text-gold-600" : "bg-brand-50 text-brand-700"
                              )}
                              aria-hidden
                            >
                              {i + 1}
                            </span>
                            <span className="text-sm text-ink-soft truncate">{p.name}</span>
                          </span>
                          <Badge tone="brand">{num(p.bookings)} booked</Badge>
                        </li>
                      ))}
                    </ul>
                  );
                })()}
              </CardBody>
            </Card>
          </section>
        </div>
      ) : null}
    </div>
  );
}
