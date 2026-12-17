"use client";

// My Bookings — list of the customer's bookings with a status filter,
// pagination and inline cancel (pending bookings only).

import { useState } from "react";
import Link from "next/link";
import { Eye, Inbox, X } from "lucide-react";
import { toast } from "sonner";
import { patch } from "@/lib/api";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/customer/PageHeader";
import { TableSkeleton } from "@/components/customer/Skeletons";
import useApiData, { unwrapList } from "@/components/customer/useApiData";
import Button from "@/components/ui/Button";
import { StatusBadge, PaymentBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Modal";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TableContainer, THead, TBody, TR, TD } from "@/components/ui/Table";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const COLUMNS = [
  { label: "Package / Event" },
  { label: "Date" },
  { label: "Guests" },
  { label: "Amount" },
  { label: "Status" },
  { label: "Payment" },
  { label: "Actions" },
];

export default function CustomerBookingsPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [canceling, setCanceling] = useState(null);
  const [cancelPending, setCancelPending] = useState(false);

  const { data, loading, error, reload } = useApiData("/bookings/me", { status, page });

  const bookings = unwrapList(data, "bookings");
  const total = Number(data?.total) || 0;
  const pageNo = Number(data?.page) || 1;
  const pages = Number(data?.pages) || 1;
  const activeLabel =
    STATUS_FILTERS.find((f) => f.value === status)?.label || "All";

  const handleCancel = async () => {
    if (!canceling) return;
    setCancelPending(true);
    try {
      await patch(`/bookings/${canceling.id}/cancel`, {});
      toast.success("Booking cancelled");
      setCanceling(null);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not cancel this booking.");
    } finally {
      setCancelPending(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Customer dashboard"
        title="My Bookings"
        subtitle="Every catering booking you have made — follow its status, open the details or cancel a pending request."
        action={
          <Button as={Link} href="/dashboard/customer/packages" size="sm">
            Book a package
          </Button>
        }
      />

      {/* ---------- Status filter ---------- */}
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter bookings by status">
        {STATUS_FILTERS.map((f) => {
          const active = f.value === status;
          return (
            <button
              key={f.value || "all"}
              type="button"
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              aria-pressed={active}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
                active
                  ? "bg-brand-600 border-brand-600 text-white shadow-sm shadow-brand-600/20"
                  : "bg-white border-line text-ink-soft hover:border-brand-300 hover:text-brand-700"
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* ---------- States ---------- */}
      {loading && !data ? (
        <TableSkeleton />
      ) : error ? (
        <ErrorState
          title="Could not load your bookings"
          message={error.message || "Something went wrong while loading your bookings."}
          onRetry={reload}
          className="bg-white rounded-2xl border border-line"
        />
      ) : !bookings.length ? (
        <Card>
          <EmptyState
            icon={Inbox}
            title={status ? `No ${activeLabel.toLowerCase()} bookings` : "No bookings yet"}
            message={
              status
                ? "No bookings match this status right now — try another filter."
                : "Explore catering packages and place your first booking — it will appear here."
            }
            action={
              status ? (
                <Button variant="secondary" size="sm" onClick={() => setStatus("")}>
                  Show all bookings
                </Button>
              ) : (
                <Button as={Link} href="/dashboard/customer/packages" size="sm">
                  Explore Packages
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <>
          <div className="mb-4 text-sm text-muted" aria-live="polite">
            {total} booking{total === 1 ? "" : "s"}
            {status ? ` · ${activeLabel}` : ""}
          </div>

          <TableContainer>
            <THead columns={COLUMNS} />
            <TBody>
              {bookings.map((b) => (
                <TR key={b.id}>
                  <TD colLabel="Package / Event">
                    <p className="font-medium text-ink">
                      {b.packageSnapshot?.name || "Package"}
                    </p>
                    <p className="text-xs text-muted mt-0.5">{b.eventType || "Event"}</p>
                  </TD>
                  <TD colLabel="Date" className="whitespace-nowrap">
                    {formatDate(b.eventDate)}
                  </TD>
                  <TD colLabel="Guests">{Number(b.guests) || 0}</TD>
                  <TD colLabel="Amount" className="font-medium text-ink whitespace-nowrap">
                    {formatBDT(b.totalAmount)}
                  </TD>
                  <TD colLabel="Status">
                    <StatusBadge status={b.status} />
                  </TD>
                  <TD colLabel="Payment">
                    <PaymentBadge status={b.paymentStatus} />
                  </TD>
                  <TD colLabel="Actions">
                    <div className="flex items-center gap-1.5">
                      <Button
                        as={Link}
                        href={`/dashboard/customer/bookings/${b.id}`}
                        size="xs"
                        variant="secondary"
                      >
                        <Eye size={13} /> View
                      </Button>
                      {b.status === "pending" && (
                        <Button size="xs" variant="danger" onClick={() => setCanceling(b)}>
                          <X size={13} /> Cancel
                        </Button>
                      )}
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </TableContainer>

          <Pagination page={pageNo} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* ---------- Cancel confirmation ---------- */}
      <ConfirmDialog
        open={!!canceling}
        onClose={() => setCanceling(null)}
        onConfirm={handleCancel}
        loading={cancelPending}
        title="Cancel this booking?"
        message={
          canceling
            ? `“${canceling.packageSnapshot?.name || "This booking"}” on ${formatDate(
                canceling.eventDate
              )} will be cancelled. This cannot be undone — you would need to book again.`
            : ""
        }
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
      />
    </div>
  );
}
