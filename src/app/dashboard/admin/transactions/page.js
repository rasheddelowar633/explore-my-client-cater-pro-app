"use client";

// Read-only view of all platform transactions with a status filter and
// pagination (CONTRACT §6 "Admin").

import { useState } from "react";
import { Receipt, SearchX } from "lucide-react";
import { get } from "@/lib/api";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Button from "@/components/ui/Button";
import StatCard from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TBody, TD, THead, TableContainer, TR } from "@/components/ui/Table";
import { Select } from "@/components/ui/Form";
import { TXN_STATUS_META, asList, numOf, useAdminData } from "@/components/admin/helpers";

function TxnStatusBadge({ status }) {
  const meta = TXN_STATUS_META[status] || {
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

function shortId(value) {
  const s = String(value || "");
  return s ? s.slice(0, 8) : "—";
}

function modeLabel(txn) {
  const method = String(txn.method || txn.gateway || "").toLowerCase();
  if (method.includes("demo")) return "Demo";
  if (method.includes("ssl")) return "SSLCommerz";
  return txn.method || txn.gateway || "—";
}

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useAdminData(
    () => get("/admin/transactions", { status, page }),
    [status, page]
  );

  const rows = asList(data, ["transactions"]);
  const total = numOf(data, ["total"], 0) || 0;
  const pages = numOf(data, ["pages"], 1) || 1;

  const header = (
    <PageHeader
      title="All Transactions"
      subtitle="Every payment recorded on the platform — read-only, straight from the payment gateway flows."
    />
  );

  const filters = (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <div className="w-[170px]">
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </Select>
      </div>
    </div>
  );

  if (loading && !data) {
    return (
      <>
        {header}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 mb-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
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
            title="Could not load transactions"
            message={error.message}
            onRetry={reload}
          />
        </Card>
      </>
    );
  }

  const hasFilter = Boolean(status);

  return (
    <>
      {header}
      {filters}

      {/* Summary — the endpoint returns a flat list, so count from `total`. */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 mb-6">
        <StatCard icon={Receipt} label="Transactions" value={total} tone="brand" />
      </div>

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={SearchX}
            title={hasFilter ? "No transactions match this filter" : "No transactions yet"}
            message={
              hasFilter
                ? "Try a different status filter."
                : "Payments initiated by customers will be recorded here."
            }
            action={
              hasFilter ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setStatus("");
                    setPage(1);
                  }}
                >
                  Clear filter
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 mb-4 text-sm text-muted">
            <span>
              {total} transaction{total === 1 ? "" : "s"}
              {hasFilter ? ` with status “${status}”` : ""}
            </span>
          </div>

          <TableContainer className="min-w-[880px]">
            <THead
              columns={[
                { label: "Txn ID" },
                { label: "Booking" },
                { label: "Customer" },
                { label: "Amount" },
                { label: "Mode" },
                { label: "Status" },
                { label: "Date" },
              ]}
            />
            <TBody>
              {rows.map((txn) => (
                <TR key={txn.id}>
                  <TD colLabel="Txn ID">
                    <span className="font-mono text-xs font-medium text-ink">
                      {txn.txnId || shortId(txn.id)}
                    </span>
                  </TD>
                  <TD colLabel="Booking">
                    <span className="font-mono text-xs text-ink-soft">
                      {shortId(txn.bookingId)}
                    </span>
                  </TD>
                  <TD colLabel="Customer" className="max-w-[180px] truncate">
                    {txn.customerName || "—"}
                  </TD>
                  <TD colLabel="Amount" className="whitespace-nowrap font-medium text-ink">
                    {formatBDT(txn.amount)}
                    {txn.currency && txn.currency !== "BDT" && (
                      <span className="text-xs text-muted ml-1">{txn.currency}</span>
                    )}
                  </TD>
                  <TD colLabel="Mode" className="whitespace-nowrap">
                    {modeLabel(txn)}
                  </TD>
                  <TD colLabel="Status">
                    <TxnStatusBadge status={txn.status} />
                  </TD>
                  <TD colLabel="Date" className="whitespace-nowrap">
                    {formatDate(txn.paidAt || txn.createdAt)}
                  </TD>
                </TR>
              ))}
            </TBody>
          </TableContainer>

          <Pagination page={page} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}
    </>
  );
}
