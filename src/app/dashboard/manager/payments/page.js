"use client";

// Catering Manager — Payments: strictly read-only. Totals, pending
// transactions and completed events awaiting customer payment come from
// the gateway-verified server aggregate (CONTRACT §5.4) — managers can
// never mark a booking as paid.

import { useCallback, useEffect, useState } from "react";
import { Banknote, Clock, Hourglass, CheckCircle2, Inbox } from "lucide-react";
import { get } from "@/lib/api";
import { formatBDT, formatDate, cn } from "@/lib/utils";
import PageHeader from "@/components/manager/PageHeader";
import { list, num, payload } from "@/components/manager/manager-utils";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, THead, TBody, TR, TD } from "@/components/ui/Table";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";

/** Transaction statuses (local meta — gateway-verified server-side). */
const TXN_META = {
  pending: { label: "Pending", className: "bg-gold-400/15 text-gold-600 ring-gold-500/30" },
  paid: { label: "Paid", className: "bg-herb-100 text-herb-700 ring-herb-500/30" },
  failed: { label: "Failed", className: "bg-red-50 text-red-700 ring-red-500/30" },
  refunded: { label: "Refunded", className: "bg-brand-50 text-brand-700 ring-brand-500/30" },
};

function TxnBadge({ status }) {
  const meta = TXN_META[status] || {
    label: status || "Unknown",
    className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ring-1 ring-inset whitespace-nowrap",
        meta.className
      )}
    >
      {meta.label}
    </span>
  );
}

/** Gateway mode label — server stores `method` ("demo"|"sslcommerz"), some rows carry `mode`. */
function modeLabel(txn) {
  const raw = txn.mode || txn.method || txn.gateway || "";
  if (!raw) return "—";
  const lower = String(raw).toLowerCase();
  if (lower.includes("demo")) return "Demo";
  if (lower.includes("ssl")) return "SSLCommerz";
  return String(raw);
}

function StatsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-line p-5 flex items-start gap-4">
            <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-7 w-24" />
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-line p-5 space-y-3">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-line p-5 space-y-3">
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export default function ManagerPaymentsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState(1);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await get("/manager/payments", { page });
      setData(payload(res));
    } catch (err) {
      setError(err.message || "Could not load payments.");
      setData(null);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load, reload]);

  const refetch = () => setReload((r) => r + 1);

  const transactions = list(data, "transactions");
  const awaiting = list(data, "awaitingPayment");
  const pages = num(data?.pages, 1);
  const totalTxns = num(data?.total, transactions.length);

  const showSkeleton = loading && !loaded;
  const showError = !!error && !loading;

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle="Read-only — payments are verified server-side; managers can never mark a booking as paid."
      />

      {showSkeleton ? (
        <StatsSkeleton />
      ) : showError ? (
        <ErrorState
          title="Could not load payments"
          message={error}
          onRetry={refetch}
          className="bg-white rounded-2xl border border-line"
        />
      ) : data ? (
        <div className="space-y-8">
          {/* ---------- Totals ---------- */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={Banknote}
              label="Total Received"
              value={formatBDT(data.totalReceived)}
              tone="herb"
              sub="Gateway-verified payments"
            />
            <StatCard
              icon={Clock}
              label="Pending Transactions"
              value={num(data.pendingCount)}
              tone="gold"
              sub="Awaiting gateway confirmation"
            />
            <StatCard
              icon={Hourglass}
              label="Awaiting Payment"
              value={num(data.awaitingPaymentCount)}
              tone="brand"
              sub="Completed bookings not yet paid"
            />
          </div>

          {/* ---------- Awaiting customer payment ---------- */}
          <Card>
            <CardHeader
              title="Awaiting customer payment"
              subtitle="Completed events whose customers haven't paid yet"
            />
            <CardBody>
              {awaiting.length ? (
                <ul className="divide-y divide-line">
                  {awaiting.map((b, i) => {
                    const id = b.id || b._id || `awaiting-${i}`;
                    return (
                      <li
                        key={id}
                        className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink truncate">
                            {b.customerName || "Customer"}
                          </p>
                          <p className="text-xs text-muted truncate">
                            {b.packageSnapshot?.name || b.eventType || "Event"} ·{" "}
                            {formatDate(b.eventDate)}
                          </p>
                        </div>
                        <Badge tone="neutral">Unpaid</Badge>
                        <span className="font-display text-base font-semibold text-ink shrink-0">
                          {formatBDT(b.totalAmount)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <EmptyState
                  icon={CheckCircle2}
                  title="Nothing awaiting payment"
                  message="Every completed event has been paid by its customer."
                  className="py-10"
                />
              )}
            </CardBody>
          </Card>

          {/* ---------- Transactions ---------- */}
          <section>
            <div className="mb-3">
              <h2 className="font-display text-lg font-semibold text-ink">Transactions</h2>
              <p className="text-sm text-muted mt-0.5">
                {totalTxns} transaction{totalTxns === 1 ? "" : "s"} recorded
              </p>
            </div>

            {loading && loaded ? (
              <TableSkeleton />
            ) : !transactions.length ? (
              <Card>
                <EmptyState
                  icon={Inbox}
                  title="No transactions yet"
                  message="Gateway-verified transactions will be listed here as customers pay for completed events."
                />
              </Card>
            ) : (
              <>
                <TableContainer>
                  <THead
                    columns={[
                      { label: "Transaction ID" },
                      { label: "Amount" },
                      { label: "Status" },
                      { label: "Mode" },
                      { label: "Date" },
                    ]}
                  />
                  <TBody>
                    {transactions.map((t, i) => {
                      const id = t.txnId || t.id || t._id || `txn-${i}`;
                      return (
                        <TR key={id}>
                          <TD colLabel="Transaction ID">
                            <span className="font-mono text-xs sm:text-sm text-ink">
                              {t.txnId || "—"}
                            </span>
                          </TD>
                          <TD colLabel="Amount">
                            <span className="font-medium text-ink">
                              {formatBDT(t.amount)}
                            </span>
                          </TD>
                          <TD colLabel="Status">
                            <TxnBadge status={t.status} />
                          </TD>
                          <TD colLabel="Mode">{modeLabel(t)}</TD>
                          <TD colLabel="Date">
                            {formatDate(t.paidAt || t.createdAt)}
                          </TD>
                        </TR>
                      );
                    })}
                  </TBody>
                </TableContainer>

                <Pagination page={page} pages={pages} onChange={setPage} className="mt-4" />
              </>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
