"use client";

// Payment history — every transaction the customer has attempted, with the
// booking it belongs to, gateway mode and status.

import { useState } from "react";
import Link from "next/link";
import { Info, Receipt } from "lucide-react";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/customer/PageHeader";
import { TableSkeleton } from "@/components/customer/Skeletons";
import useApiData, { unwrapList } from "@/components/customer/useApiData";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { TXN_STATUS_META } from "@/components/admin/helpers";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TableContainer, THead, TBody, TR, TD } from "@/components/ui/Table";

const COLUMNS = [
  { label: "Transaction" },
  { label: "Booking" },
  { label: "Amount" },
  { label: "Mode" },
  { label: "Status" },
  { label: "Date" },
];

const FALLBACK_STATUS = {
  label: "Unknown",
  className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30",
};

/** demo / sslcommerz (server stores `method`/`gateway`, tolerate `mode`). */
function txnMode(txn) {
  const mode = txn.mode || txn.method || txn.gateway;
  return mode === "sslcommerz" ? "sslcommerz" : "demo";
}

function StatusChip({ status }) {
  const meta = TXN_STATUS_META[status] || FALLBACK_STATUS;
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

export default function CustomerPaymentsPage() {
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useApiData("/payments/me", { page });

  const transactions = unwrapList(data, "transactions");
  const total = Number(data?.total) || 0;
  const pageNo = Number(data?.page) || 1;
  const pages = Number(data?.pages) || 1;
  const paidTotal = transactions
    .filter((t) => t.status === "paid")
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Customer dashboard"
        title="Payment History"
        subtitle="Every payment attempt for your bookings — track what was paid, what failed and what was refunded."
      />

      {/* ---------- Summary ---------- */}
      <p className="mb-5 text-sm text-muted" aria-live="polite">
        <span className="font-semibold text-ink">{total}</span> transaction
        {total === 1 ? "" : "s"} ·{" "}
        <span className="font-semibold text-ink">{formatBDT(paidTotal)}</span> paid
        {pages > 1 ? " (loaded)" : ""}
      </p>

      {/* ---------- States ---------- */}
      {loading && !data ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState
          title="Could not load your payments"
          message={error.message || "Something went wrong while loading your transactions."}
          onRetry={reload}
          className="bg-white rounded-2xl border border-line"
        />
      ) : !transactions.length ? (
        <Card>
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            message="Payments unlock only after a manager marks your event Completed — then a Pay now button appears on the booking."
            action={
              <Button as={Link} href="/dashboard/customer/bookings" size="sm">
                View my bookings
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <TableContainer>
            <THead columns={COLUMNS} />
            <TBody>
              {transactions.map((txn) => {
                const mode = txnMode(txn);
                return (
                  <TR key={txn.id || txn.txnId}>
                    <TD colLabel="Transaction">
                      <span className="font-mono text-xs sm:text-sm text-ink">
                        {txn.txnId || "—"}
                      </span>
                    </TD>
                    <TD colLabel="Booking">
                      {txn.bookingId ? (
                        <Link
                          href={`/dashboard/customer/bookings/${txn.bookingId}`}
                          className="block group"
                        >
                          <span className="text-sm font-medium text-brand-700 group-hover:underline">
                            Booking {String(txn.bookingId).slice(-6).toUpperCase()}
                          </span>
                          <span className="block text-xs text-muted mt-0.5">
                            {formatBDT(txn.amount)} ·{" "}
                            {formatDate(txn.paidAt || txn.createdAt)}
                          </span>
                        </Link>
                      ) : (
                        <span className="text-sm text-muted">—</span>
                      )}
                    </TD>
                    <TD colLabel="Amount" className="font-medium text-ink whitespace-nowrap">
                      {formatBDT(txn.amount)}
                    </TD>
                    <TD colLabel="Mode">
                      <Badge tone={mode === "sslcommerz" ? "brand" : "gold"}>
                        {mode === "sslcommerz" ? "SSLCommerz" : "Demo"}
                      </Badge>
                    </TD>
                    <TD colLabel="Status">
                      <StatusChip status={txn.status} />
                    </TD>
                    <TD colLabel="Date" className="whitespace-nowrap">
                      {formatDate(txn.paidAt || txn.createdAt)}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </TableContainer>

          <Pagination page={pageNo} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* ---------- Note ---------- */}
      <Card className="p-5 mt-6 flex items-start gap-3 bg-brand-50/50 border-brand-100">
        <Info size={17} className="text-brand-600 mt-0.5 shrink-0" aria-hidden />
        <p className="text-sm text-ink-soft leading-relaxed">
          Payments unlock only after a manager marks your event{" "}
          <span className="font-medium text-ink">Completed</span> — a Pay now button then
          appears on the booking page.
        </p>
      </Card>
    </div>
  );
}
