"use client";

// All bookings platform-wide: rich filters (search, status, payment, date
// range), full detail modal with status-history timeline, and flag/unflag
// with a reason (CONTRACT §6 "Admin").

import { useState } from "react";
import { CalendarDays, Eye, Flag, FlagOff, Search } from "lucide-react";
import { toast } from "sonner";
import { get, patch } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Badge, { PaymentBadge, StatusBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import { Field, FormError, Select, Textarea } from "@/components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TBody, TD, THead, TableContainer, TR } from "@/components/ui/Table";
import {
  STATUS_LABELS,
  asList,
  numOf,
  unwrap,
  useAdminData,
  useDebounced,
} from "@/components/admin/helpers";

const BOOKING_STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
];

const PAYMENT_STATUS_OPTIONS = ["unpaid", "paid", "failed", "refunded"];

function shortId(value) {
  const s = String(value || "");
  return s ? s.slice(0, 8) : "—";
}

export default function AdminBookingsPage() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounced(searchInput, 400);
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useAdminData(
    () => get("/admin/bookings", { search, status, paymentStatus, from, to, page }),
    [search, status, paymentStatus, from, to, page]
  );

  const rows = asList(data, ["bookings"]);
  const total = numOf(data, ["total"], 0) || 0;
  const pages = numOf(data, ["pages"], 1) || 1;

  // Details modal (GET /admin/bookings/:id → { success, data: booking })
  const [detailId, setDetailId] = useState(null);
  const detail = useAdminData(
    () => (detailId ? get(`/admin/bookings/${detailId}`) : Promise.resolve(null)),
    [detailId]
  );
  const booking = detailId ? unwrap(detail.data) : null;

  // Flag modal
  const [flagTarget, setFlagTarget] = useState(null);
  const [flagReason, setFlagReason] = useState("");
  const [flagError, setFlagError] = useState("");
  const [flagBusy, setFlagBusy] = useState(false);

  const openFlag = (b) => {
    setFlagTarget(b);
    setFlagReason(b.flagReason || "");
    setFlagError("");
  };

  const submitFlag = async () => {
    if (!flagTarget) return;
    const isFlagged = Boolean(flagTarget.flagged);
    if (!isFlagged && !flagReason.trim()) {
      setFlagError("A reason is required when flagging a booking.");
      return;
    }
    setFlagBusy(true);
    try {
      const body = { flagged: !isFlagged };
      if (!isFlagged) body.reason = flagReason.trim();
      await patch(`/admin/bookings/${flagTarget.id}/flag`, body);
      toast.success(
        isFlagged ? "Flag removed from booking" : "Booking flagged for review"
      );
      setFlagTarget(null);
      reload();
      if (detailId === flagTarget.id) detail.reload();
    } catch (err) {
      toast.error(err.message || "Could not update this flag");
    } finally {
      setFlagBusy(false);
    }
  };

  const header = (
    <PageHeader
      title="All Bookings"
      subtitle="Track every booking across the platform — filter by customer, status, payment and event date."
    />
  );

  const filters = (
    <div className="mb-6 flex flex-wrap items-end gap-3">
      <div className="relative flex-1 min-w-[220px] max-w-md">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          aria-hidden
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setPage(1);
          }}
          placeholder="Search by customer name…"
          aria-label="Search bookings"
          className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
        />
      </div>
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
          {BOOKING_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s] || s}
            </option>
          ))}
        </Select>
      </div>
      <div className="w-[160px]">
        <Select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by payment status"
        >
          <option value="">All payments</option>
          {PAYMENT_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </Select>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <span className="whitespace-nowrap">Event from</span>
        <input
          type="date"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            setPage(1);
          }}
          aria-label="Event date from"
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-muted">
        <span className="whitespace-nowrap">to</span>
        <input
          type="date"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setPage(1);
          }}
          aria-label="Event date to"
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
        />
      </label>
    </div>
  );

  if (loading && !data) {
    return (
      <>
        {header}
        {filters}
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
        {filters}
        <Card>
          <ErrorState
            title="Could not load bookings"
            message={error.message}
            onRetry={reload}
          />
        </Card>
      </>
    );
  }

  const hasFilters = Boolean(search || status || paymentStatus || from || to);

  return (
    <>
      {header}
      {filters}

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title={hasFilters ? "No bookings match your filters" : "No bookings yet"}
            message={
              hasFilters
                ? "Try widening your search or clearing the filters."
                : "Bookings created by customers will appear here."
            }
            action={
              hasFilters ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchInput("");
                    setStatus("");
                    setPaymentStatus("");
                    setFrom("");
                    setTo("");
                    setPage(1);
                  }}
                >
                  Clear filters
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 mb-4 text-sm text-muted">
            <span>
              {total} booking{total === 1 ? "" : "s"}
              {hasFilters ? " matching your filters" : ""}
            </span>
          </div>

          <TableContainer className="min-w-[1040px]">
            <THead
              columns={[
                { label: "Booking" },
                { label: "Customer" },
                { label: "Manager" },
                { label: "Package" },
                { label: "Event date" },
                { label: "Amount" },
                { label: "Status" },
                { label: "Payment" },
                { label: "Actions" },
              ]}
            />
            <TBody>
              {rows.map((b) => (
                <TR key={b.id}>
                  <TD colLabel="Booking">
                    <span className="font-mono text-xs font-medium text-ink">
                      {shortId(b.id)}
                    </span>
                    {b.flagged && (
                      <Badge tone="red" className="ml-2">
                        <Flag size={11} /> Flagged
                      </Badge>
                    )}
                  </TD>
                  <TD colLabel="Customer" className="max-w-[170px]">
                    <p className="font-medium text-ink truncate">
                      {b.customer?.name || b.customerName || "—"}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {b.customer?.email || b.customerEmail || ""}
                    </p>
                  </TD>
                  <TD colLabel="Manager" className="max-w-[150px] truncate">
                    {b.manager?.name || b.managerName || "—"}
                  </TD>
                  <TD colLabel="Package" className="max-w-[170px] truncate">
                    {b.packageSnapshot?.name || "—"}
                  </TD>
                  <TD colLabel="Event date" className="whitespace-nowrap">
                    {formatDate(b.eventDate)}
                  </TD>
                  <TD colLabel="Amount" className="whitespace-nowrap font-medium text-ink">
                    {formatBDT(b.totalAmount)}
                  </TD>
                  <TD colLabel="Status">
                    <StatusBadge status={b.status} />
                  </TD>
                  <TD colLabel="Payment">
                    <PaymentBadge status={b.paymentStatus} />
                  </TD>
                  <TD colLabel="Actions">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="xs" variant="secondary" onClick={() => setDetailId(b.id)}>
                        <Eye size={13} /> Details
                      </Button>
                      <Button size="xs" variant="ghost" onClick={() => openFlag(b)}>
                        {b.flagged ? (
                          <>
                            <FlagOff size={13} /> Unflag
                          </>
                        ) : (
                          <>
                            <Flag size={13} /> Flag
                          </>
                        )}
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </TableContainer>

          <Pagination page={page} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* Details modal */}
      <Modal
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title="Booking details"
        subtitle={booking ? `#${shortId(booking.id)}` : undefined}
        size="lg"
      >
        {detail.loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : detail.error ? (
          <ErrorState
            className="py-8"
            title="Could not load this booking"
            message={detail.error.message}
            onRetry={detail.reload}
          />
        ) : !booking ? (
          <EmptyState title="Booking not found" />
        ) : (
          <div className="space-y-5">
            {/* Status row */}
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={booking.status} />
              <PaymentBadge status={booking.paymentStatus} />
              {booking.flagged && (
                <Badge tone="red">
                  <Flag size={11} /> Flagged
                </Badge>
              )}
              <span className="text-xs text-muted ml-auto">
                Created {formatDate(booking.createdAt)}
              </span>
            </div>

            {booking.flagged && booking.flagReason && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                <span className="font-medium">Flag reason:</span> {booking.flagReason}
              </div>
            )}

            {/* People */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-cream/60 px-4 py-3.5">
                <p className="text-xs uppercase tracking-wide text-muted">Customer</p>
                <p className="font-medium text-ink mt-1">
                  {booking.customer?.name || booking.customerName || "—"}
                </p>
                <p className="text-sm text-muted truncate">
                  {booking.customer?.email || booking.customerEmail || ""}
                </p>
                <p className="text-sm text-muted truncate">
                  {booking.customer?.phone || booking.customerPhone || ""}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-cream/60 px-4 py-3.5">
                <p className="text-xs uppercase tracking-wide text-muted">Manager</p>
                <p className="font-medium text-ink mt-1">
                  {booking.manager?.name || booking.managerName || "—"}
                </p>
                <p className="text-sm text-muted truncate">
                  {booking.manager?.businessName || booking.businessName || ""}
                </p>
              </div>
            </div>

            {/* Event */}
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Event type</dt>
                <dd className="text-ink mt-0.5">{booking.eventType || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Event date</dt>
                <dd className="text-ink mt-0.5">{formatDate(booking.eventDate)}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Location</dt>
                <dd className="text-ink mt-0.5">{booking.location || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Guests</dt>
                <dd className="text-ink mt-0.5">{numOf(booking, ["guests"], "—")}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted text-xs uppercase tracking-wide">Total amount</dt>
                <dd className="font-display text-lg font-semibold text-ink mt-0.5">
                  {formatBDT(booking.totalAmount)}
                </dd>
              </div>
              {booking.specialInstructions && (
                <div className="sm:col-span-2">
                  <dt className="text-muted text-xs uppercase tracking-wide">
                    Special instructions
                  </dt>
                  <dd className="text-ink mt-0.5 leading-relaxed">
                    {booking.specialInstructions}
                  </dd>
                </div>
              )}
            </dl>

            {/* Package snapshot */}
            {booking.packageSnapshot && (
              <div className="rounded-xl border border-line p-4">
                <p className="text-xs uppercase tracking-wide text-muted mb-2">
                  Package snapshot
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {booking.packageSnapshot.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={booking.packageSnapshot.image}
                      alt=""
                      className="h-12 w-12 rounded-lg object-cover bg-cream-dark"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium text-ink truncate">
                      {booking.packageSnapshot.name || "—"}
                    </p>
                    <p className="text-xs text-muted">
                      {booking.packageSnapshot.categoryName || "Uncategorised"} ·{" "}
                      {formatBDT(booking.packageSnapshot.pricePerPerson)} per person
                    </p>
                  </div>
                </div>
                {Array.isArray(booking.packageSnapshot.menuItems) &&
                  booking.packageSnapshot.menuItems.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5 mt-3">
                      {booking.packageSnapshot.menuItems.map((item, i) => (
                        <li key={item._id || i}>
                          <Badge tone="neutral">{item.name}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            )}

            {/* Status history */}
            <div>
              <p className="text-xs uppercase tracking-wide text-muted mb-3">
                Status history
              </p>
              {Array.isArray(booking.statusHistory) &&
              booking.statusHistory.length > 0 ? (
                <ol className="relative border-l border-line ml-2 space-y-4">
                  {booking.statusHistory.map((h, i) => (
                    <li key={i} className="relative ml-4">
                      <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-brand-100" aria-hidden />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={h.status} />
                        <span className="text-xs text-muted">
                          {formatDate(h.at, {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {h.byName && (
                          <span className="text-xs text-muted">by {h.byName}</span>
                        )}
                      </div>
                      {h.note && (
                        <p className="text-sm text-ink-soft mt-1">{h.note}</p>
                      )}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted">No status changes recorded yet.</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Flag modal */}
      <Modal
        open={!!flagTarget}
        onClose={() => setFlagTarget(null)}
        title={flagTarget?.flagged ? "Remove flag" : "Flag booking for review"}
        subtitle={flagTarget ? `#${shortId(flagTarget.id)}` : undefined}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setFlagTarget(null)} disabled={flagBusy}>
              Cancel
            </Button>
            <Button
              variant={flagTarget?.flagged ? "primary" : "danger"}
              onClick={submitFlag}
              loading={flagBusy}
            >
              {flagTarget?.flagged ? "Remove flag" : "Flag booking"}
            </Button>
          </>
        }
      >
        {flagTarget?.flagged ? (
          <div className="space-y-3">
            <p className="text-sm text-ink-soft leading-relaxed">
              This booking is currently flagged
              {flagTarget.flagReason ? (
                <>
                  {" "}with the reason:{" "}
                  <span className="font-medium text-ink">“{flagTarget.flagReason}”</span>
                </>
              ) : (
                "."
              )}{" "}
              Removing the flag marks it as reviewed.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <Field
              label="Reason"
              htmlFor="flag-reason"
              required
              hint="visible to admins and the booking's manager"
            >
              <Textarea
                id="flag-reason"
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Why does this booking need review?"
              />
            </Field>
            <FormError message={flagError} />
          </div>
        )}
      </Modal>
    </>
  );
}
