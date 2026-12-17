"use client";

// Catering Manager — Booking Requests: review incoming customer requests,
// accept them into confirmed events or reject them with an optional reason.
// Package prices are fixed — there is no price negotiation (CONTRACT §5).

import { useCallback, useEffect, useState } from "react";
import { Inbox, Eye, Check, X } from "lucide-react";
import { toast } from "sonner";
import { get, patch } from "@/lib/api";
import { formatBDT, formatDate, cn } from "@/lib/utils";
import PageHeader from "@/components/manager/PageHeader";
import BookingDetailsModal from "@/components/manager/BookingDetailsModal";
import RejectBookingModal from "@/components/manager/RejectBookingModal";
import { list, num } from "@/components/manager/manager-utils";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Modal";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "all", label: "All" },
  { key: "confirmed", label: "Confirmed" },
  { key: "rejected", label: "Rejected" },
];

const EMPTY_COPY = {
  pending: {
    title: "No pending requests",
    message:
      "New customer requests will show up here for review. Accept to confirm the event, or decline with an optional reason.",
  },
  all: {
    title: "No bookings yet",
    message: "Once customers start booking your packages, every request will appear here.",
  },
  confirmed: {
    title: "No confirmed bookings",
    message:
      "Accepted requests become confirmed events — manage their workflow on the Events page.",
  },
  rejected: {
    title: "No rejected requests",
    message:
      "Requests you decline are listed here together with the reason shared with the customer.",
  },
};

/** Rejection reason — stored as a statusHistory note (rendered defensively). */
function rejectionReason(booking) {
  if (booking?.rejectReason) return String(booking.rejectReason);
  const history = Array.isArray(booking?.statusHistory) ? booking.statusHistory : [];
  const entry = [...history]
    .reverse()
    .find((h) => h && h.status === "rejected" && h.note);
  return entry ? String(entry.note) : "";
}

function Info({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="text-sm text-ink-soft mt-0.5 truncate">{value || "—"}</p>
    </div>
  );
}

function FilterChip({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors",
        active
          ? "border-brand-600 bg-brand-600 text-white shadow-sm shadow-brand-600/20"
          : "border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700"
      )}
    >
      {children}
    </button>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-line p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-64 max-w-full" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="flex justify-end gap-2">
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  const [tab, setTab] = useState("pending");

  const [detail, setDetail] = useState(null); // BookingDetailsModal
  const [rejecting, setRejecting] = useState(null); // RejectBookingModal
  const [accepting, setAccepting] = useState(null); // ConfirmDialog target
  const [acceptPending, setAcceptPending] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await get("/manager/bookings", {
        status: tab === "all" ? undefined : tab,
        limit: 50,
      });
      const rows = list(res, "bookings");
      setBookings(rows);
      setTotal(num(res?.total, rows.length));
    } catch (err) {
      setError(err.message || "Could not load booking requests.");
      setBookings([]);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load, reload]);

  const refetch = () => setReload((r) => r + 1);

  const changeTab = (key) => {
    if (key === tab) return;
    setBookings([]);
    setLoaded(false);
    setLoading(true);
    setTab(key);
  };

  const handleAccept = async () => {
    if (!accepting) return;
    setAcceptPending(true);
    try {
      await patch(`/manager/bookings/${accepting.id || accepting._id}/accept`);
      toast.success("Booking accepted — it is now a confirmed event");
      setAccepting(null);
      refetch();
    } catch (err) {
      toast.error(err.message || "Could not accept this booking.");
    } finally {
      setAcceptPending(false);
    }
  };

  const showSkeleton = loading && !loaded;
  const showError = !!error && !loading;
  const empty = EMPTY_COPY[tab] || EMPTY_COPY.all;

  return (
    <div>
      <PageHeader
        title="Booking Requests"
        subtitle="Review incoming customer requests and accept or decline them. Package prices are fixed — the total is calculated server-side as price × guests, with no negotiation."
      />

      {/* Status filter */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <FilterChip key={t.key} active={tab === t.key} onClick={() => changeTab(t.key)}>
            {t.label}
          </FilterChip>
        ))}
      </div>

      {showSkeleton ? (
        <ListSkeleton />
      ) : showError ? (
        <ErrorState
          title="Could not load booking requests"
          message={error}
          onRetry={refetch}
          className="bg-white rounded-2xl border border-line"
        />
      ) : !bookings.length ? (
        <Card>
          <EmptyState icon={Inbox} title={empty.title} message={empty.message} />
        </Card>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            {total} booking{total === 1 ? "" : "s"}
            {tab !== "all" ? ` · ${TABS.find((t) => t.key === tab)?.label || ""}` : ""}
          </p>

          <div className="space-y-4">
            {bookings.map((b) => {
              const id = b.id || b._id;
              const pkg = b.packageSnapshot || {};
              const isPending = b.status === "pending";
              const reason = b.status === "rejected" ? rejectionReason(b) : "";

              return (
                <Card key={id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-ink truncate">
                        {b.customerName || "Customer"}
                      </p>
                      <p className="text-sm text-muted truncate">
                        {b.customerEmail || "—"}
                        {b.customerPhone ? ` · ${b.customerPhone}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={b.status} />
                      <span className="text-xs text-muted">
                        {formatDate(b.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-3">
                    <Info
                      label="Package"
                      value={
                        pkg.name
                          ? `${pkg.name}${pkg.categoryName ? ` · ${pkg.categoryName}` : ""}`
                          : "—"
                      }
                    />
                    <Info label="Event type" value={b.eventType} />
                    <Info
                      label="Event date"
                      value={formatDate(b.eventDate, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    />
                    <Info label="Location" value={b.location} />
                    <Info label="Guests" value={String(num(b.guests))} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                        Total amount
                      </p>
                      <p className="font-display text-base font-semibold text-ink mt-0.5">
                        {formatBDT(b.totalAmount)}
                      </p>
                    </div>
                  </div>

                  {reason && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      <span className="font-medium">Rejection reason:</span> {reason}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                    <Button size="xs" variant="secondary" onClick={() => setDetail(b)}>
                      <Eye size={13} /> Details
                    </Button>
                    {isPending && (
                      <>
                        <Button
                          size="xs"
                          variant="success"
                          onClick={() => setAccepting(b)}
                        >
                          <Check size={13} /> Accept
                        </Button>
                        <Button size="xs" variant="danger" onClick={() => setRejecting(b)}>
                          <X size={13} /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Full booking detail */}
      <BookingDetailsModal
        open={!!detail}
        booking={detail}
        onClose={() => setDetail(null)}
      />

      {/* Reject with optional reason (calls the API itself) */}
      <RejectBookingModal
        open={!!rejecting}
        booking={rejecting}
        onClose={() => setRejecting(null)}
        onRejected={refetch}
      />

      {/* Accept confirmation */}
      <ConfirmDialog
        open={!!accepting}
        onClose={() => setAccepting(null)}
        onConfirm={handleAccept}
        loading={acceptPending}
        tone="primary"
        title="Accept this booking?"
        message={
          accepting
            ? `Confirm the ${accepting.eventType || "event"} for ${accepting.customerName || "this customer"} on ${formatDate(accepting.eventDate)} (${formatBDT(accepting.totalAmount)} — fixed package price × ${num(accepting.guests)} guests). The customer will be notified and the event moves into your workflow.`
            : ""
        }
        confirmLabel="Accept Booking"
      />
    </div>
  );
}
