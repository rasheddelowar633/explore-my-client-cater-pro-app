"use client";

// Booking details — full booking view for the customer: progress stepper
// (or a terminal banner for rejected/cancelled), package + event details,
// included menu, status history timeline, and the actions card
// (cancel while pending / pay now after completion).

import { Fragment, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Ban, Calendar, Check, CheckCircle2, Info, MapPin, Phone, Users,
  UtensilsCrossed, Wallet, X, XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { patch, post } from "@/lib/api";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/customer/PageHeader";
import { DetailSkeleton } from "@/components/customer/Skeletons";
import useApiData, { unwrapOne } from "@/components/customer/useApiData";
import Button from "@/components/ui/Button";
import Badge, { StatusBadge, PaymentBadge } from "@/components/ui/Badge";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ErrorState } from "@/components/ui/Feedback";

/** The happy-path booking journey shown as a 5-step horizontal stepper. */
const STEPS = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-cream/50 px-4 py-3">
      <span className="h-8 w-8 shrink-0 rounded-lg bg-white border border-line flex items-center justify-center text-brand-600">
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-medium text-ink mt-0.5 break-words">{value}</p>
      </div>
    </div>
  );
}

/** Horizontal 5-step progress indicator: done = filled, current = highlighted. */
function ProgressStepper({ currentIndex }) {
  return (
    <div className="overflow-x-auto pb-1">
      <ol className="flex items-start min-w-[420px]">
        {STEPS.map((step, i) => (
          <Fragment key={step.key}>
            {i > 0 && (
              <div
                className={cn("h-0.5 flex-1 mt-[15px] rounded-full", i <= currentIndex ? "bg-herb-500" : "bg-line")}
                aria-hidden
              />
            )}
            <li className="flex flex-col items-center shrink-0 w-[72px]">
              <span
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors",
                  i < currentIndex
                    ? "bg-herb-600 text-white"
                    : i === currentIndex
                      ? "bg-brand-600 text-white ring-4 ring-brand-100"
                      : "bg-white text-muted border border-line"
                )}
              >
                {i < currentIndex ? <Check size={15} strokeWidth={3} /> : i + 1}
              </span>
              <span
                className={cn(
                  "mt-2 text-[11px] sm:text-xs text-center leading-tight",
                  i === currentIndex
                    ? "font-semibold text-ink"
                    : i < currentIndex
                      ? "text-herb-700"
                      : "text-muted"
                )}
              >
                {step.label}
              </span>
            </li>
          </Fragment>
        ))}
      </ol>
    </div>
  );
}

export default function CustomerBookingDetailPage() {
  const params = useParams();
  const id = params?.id;

  const { data, loading, error, reload } = useApiData(id ? `/bookings/${id}` : null);
  const booking = data ? unwrapOne(data, "booking") : null;

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelPending, setCancelPending] = useState(false);
  const [paying, setPaying] = useState(false);

  const pkg = booking?.packageSnapshot;
  const menuItems = Array.isArray(pkg?.menuItems) ? pkg.menuItems : [];
  const history = Array.isArray(booking?.statusHistory) ? booking.statusHistory : [];
  const terminal = booking?.status === "rejected" || booking?.status === "cancelled";
  const currentIndex = STEPS.findIndex((s) => s.key === booking?.status);

  const handleCancel = async () => {
    setCancelPending(true);
    try {
      await patch(`/bookings/${id}/cancel`, {});
      toast.success("Booking cancelled");
      setCancelOpen(false);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not cancel this booking.");
    } finally {
      setCancelPending(false);
    }
  };

  const handlePay = async () => {
    setPaying(true);
    try {
      const res = await post(`/payments/${id}/initiate`, {});
      if (res?.gatewayUrl) {
        window.location.href = res.gatewayUrl;
        return;
      }
      toast.error("Could not start the payment. Please try again.");
    } catch (err) {
      toast.error(err.message || "Could not start the payment.");
    } finally {
      setPaying(false);
    }
  };

  /* ---------- Loading / error ---------- */
  if (loading && !data) return <DetailSkeleton />;

  if (error) {
    return (
      <div>
        <PageHeader eyebrow="Booking details" title="Booking" />
        <ErrorState
          title="Could not load this booking"
          message={
            error.status === 404
              ? "Booking not found — it may have been removed or you do not have access to it."
              : error.message || "Something went wrong while loading this booking."
          }
          onRetry={reload}
          className="bg-white rounded-2xl border border-line"
        />
      </div>
    );
  }

  if (!booking) {
    return (
      <div>
        <PageHeader eyebrow="Booking details" title="Booking" />
        <ErrorState
          title="Booking not found"
          message="This booking does not exist or you do not have access to it."
          onRetry={reload}
          className="bg-white rounded-2xl border border-line"
        />
      </div>
    );
  }

  const rejected = booking.status === "rejected";

  /* ---------- Loaded ---------- */
  return (
    <div>
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand-700 transition-colors mb-3"
      >
        <ArrowLeft size={15} /> All bookings
      </Link>

      <PageHeader
        eyebrow="Booking details"
        title={booking.eventType || "Catering event"}
        subtitle={`${formatDate(booking.eventDate)}${booking.location ? ` · ${booking.location}` : ""}`}
        action={
          <div className="flex items-center gap-2">
            <StatusBadge status={booking.status} />
            <PaymentBadge status={booking.paymentStatus} />
          </div>
        }
      />

      {/* ---------- Progress stepper (or terminal banner) ---------- */}
      <div className="mb-6">
        {terminal ? (
          <div
            className={cn(
              "rounded-2xl border px-5 py-4 flex items-start gap-3",
              rejected
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-line bg-cream-dark/60 text-ink-soft"
            )}
            role="status"
          >
            {rejected ? (
              <XCircle size={20} className="shrink-0 mt-0.5" aria-hidden />
            ) : (
              <Ban size={20} className="shrink-0 mt-0.5" aria-hidden />
            )}
            <div>
              <p className="font-semibold">
                {rejected ? "Booking rejected" : "Booking cancelled"}
              </p>
              <p className="text-sm mt-0.5 leading-relaxed">
                {rejected
                  ? "The catering manager declined this request. You can explore other packages and book again anytime."
                  : "This booking was cancelled and will not proceed. You are welcome to book again anytime."}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-line bg-white shadow-card px-5 py-4 sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-3">
              Booking progress
            </p>
            <ProgressStepper currentIndex={currentIndex} />
          </div>
        )}
      </div>

      {/* ---------- Main layout ---------- */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Package + event details */}
          <Card>
            <CardHeader title="Package & event details" />
            <CardBody className="space-y-5">
              <div className="flex gap-4">
                {pkg?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pkg.image}
                    alt={pkg.name || "Package"}
                    className="h-24 w-32 rounded-xl object-cover shrink-0 bg-cream-dark"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-24 w-32 rounded-xl bg-cream-dark flex items-center justify-center text-muted shrink-0">
                    <UtensilsCrossed size={26} aria-hidden />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {pkg?.name || "Package"}
                  </h3>
                  <p className="text-sm text-muted mt-0.5">
                    {pkg?.categoryName || "Catering package"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                    <span className="inline-flex items-center gap-1.5">
                      <Wallet size={13} className="text-herb-600" aria-hidden />
                      {formatBDT(pkg?.pricePerPerson)} / person
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={13} className="text-brand-500" aria-hidden />
                      Min {Number(pkg?.minGuests) || 0} guests
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoItem icon={Calendar} label="Event date" value={formatDate(booking.eventDate)} />
                <InfoItem
                  icon={Users}
                  label="Guests"
                  value={`${Number(booking.guests) || 0} guests`}
                />
                <InfoItem icon={MapPin} label="Location" value={booking.location || "—"} />
                <InfoItem
                  icon={Phone}
                  label="Contact phone"
                  value={booking.customerPhone || "—"}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3.5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">
                    Total amount
                  </p>
                  <p className="text-sm text-ink-soft mt-0.5">
                    Final total calculated for {Number(booking.guests) || 0} guests
                  </p>
                </div>
                <p className="font-display text-2xl font-bold text-ink">
                  {formatBDT(booking.totalAmount)}
                </p>
              </div>

              {booking.specialInstructions && (
                <div className="rounded-xl border border-line bg-cream/60 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Special instructions
                  </p>
                  <p className="text-sm text-ink-soft mt-1.5 whitespace-pre-line">
                    {booking.specialInstructions}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Included menu */}
          <Card>
            <CardHeader
              title="Included menu"
              subtitle={`Menu items captured with ${pkg?.name || "your package"}`}
            />
            <CardBody>
              {menuItems.length ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {menuItems.map((item, i) => (
                    <li
                      key={item._id || `${item.name}-${i}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/50 px-3.5 py-2.5"
                    >
                      <span className="text-sm text-ink truncate">{item.name}</span>
                      <Badge tone="herb">{item.foodCategory || "Main Course"}</Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">
                  No menu items were recorded with this booking.
                </p>
              )}
            </CardBody>
          </Card>

          {/* Status history */}
          <Card>
            <CardHeader
              title="Status history"
              subtitle="Every recorded change, oldest first"
            />
            <CardBody>
              {history.length ? (
                <ol className="relative space-y-5 border-l border-line ml-2 pl-5">
                  {history.map((h, i) => (
                    <li key={`${h.status}-${i}`} className="relative">
                      <span
                        className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600 ring-4 ring-brand-100"
                        aria-hidden
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={h.status} />
                        <span className="text-xs text-muted">{formatDateTime(h.at)}</span>
                      </div>
                      <p className="text-sm text-ink-soft mt-1">
                        {h.byName || "System"}
                        {h.note ? ` — ${h.note}` : ""}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted">No status updates recorded yet.</p>
              )}
            </CardBody>
          </Card>
        </div>

        {/* ---------- Actions sidebar ---------- */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Actions" subtitle="Manage this booking" />
            <CardBody className="space-y-3">
              {booking.status === "pending" && (
                <Button variant="danger" className="w-full" onClick={() => setCancelOpen(true)}>
                  <X size={15} /> Cancel booking
                </Button>
              )}

              {booking.status === "completed" && booking.paymentStatus !== "paid" && (
                <Button variant="success" className="w-full" loading={paying} onClick={handlePay}>
                  <Wallet size={15} /> Pay {formatBDT(booking.totalAmount)}
                </Button>
              )}

              {booking.paymentStatus === "paid" ? (
                <div className="rounded-xl border border-herb-200 bg-herb-50 px-4 py-3 text-sm text-herb-700 space-y-1.5">
                  <p className="flex items-center gap-2 font-medium">
                    <CheckCircle2 size={15} aria-hidden /> Paid in full
                  </p>
                  <Link
                    href="/dashboard/customer/payments"
                    className="inline-block underline underline-offset-2 hover:text-herb-800"
                  >
                    View payment history
                  </Link>
                </div>
              ) : booking.status !== "completed" ? (
                <div className="rounded-xl border border-line bg-cream/60 px-4 py-3 text-sm text-muted flex gap-2.5">
                  <Info size={15} className="mt-0.5 shrink-0" aria-hidden />
                  <span>Payment unlocks after your event is completed.</span>
                </div>
              ) : null}

              <Button
                as={Link}
                href="/dashboard/customer/bookings"
                variant="secondary"
                className="w-full"
              >
                <ArrowLeft size={15} /> All bookings
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* ---------- Cancel confirmation ---------- */}
      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        loading={cancelPending}
        title="Cancel this booking?"
        message={`“${pkg?.name || "This booking"}” on ${formatDate(
          booking.eventDate
        )} will be cancelled. This cannot be undone — you would need to book again.`}
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
      />
    </div>
  );
}
