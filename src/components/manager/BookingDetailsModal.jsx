"use client";

// Full booking detail view for managers — includes the package snapshot with
// its fixed price (managers can NEVER change the price of an individual booking).

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge, { StatusBadge, PaymentBadge } from "@/components/ui/Badge";
import { formatBDT, formatDate } from "@/lib/utils";
import { num } from "@/components/manager/manager-utils";

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-line last:border-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted shrink-0">{label}</dt>
      <dd className="text-sm text-ink text-right min-w-0 break-words">{value || "—"}</dd>
    </div>
  );
}

export default function BookingDetailsModal({ open, booking, onClose }) {
  if (!booking) return null;

  const pkg = booking.packageSnapshot || {};
  const menuItems = Array.isArray(pkg.menuItems) ? pkg.menuItems : [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Booking Details"
      subtitle={`Request from ${booking.customerName || "customer"}`}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Statuses */}
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={booking.status} />
          <PaymentBadge status={booking.paymentStatus || "unpaid"} />
          {booking.createdAt && (
            <span className="text-xs text-muted">Requested {formatDate(booking.createdAt)}</span>
          )}
        </div>

        {/* Customer */}
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted mb-1">Customer</h4>
          <dl className="rounded-xl border border-line bg-cream/60 px-4 py-1">
            <Row label="Name" value={booking.customerName} />
            <Row label="Email" value={booking.customerEmail} />
            <Row label="Phone" value={booking.customerPhone} />
          </dl>
        </section>

        {/* Event */}
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted mb-1">Event</h4>
          <dl className="rounded-xl border border-line bg-cream/60 px-4 py-1">
            <Row label="Event type" value={booking.eventType} />
            <Row label="Event date" value={formatDate(booking.eventDate, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} />
            <Row label="Location" value={booking.location} />
            <Row label="Guests" value={num(booking.guests) || "—"} />
            <Row label="Special instructions" value={booking.specialInstructions} />
          </dl>
        </section>

        {/* Package snapshot */}
        <section>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Selected package</h4>
            <Badge tone="brand">Snapshot at booking time</Badge>
          </div>

          <div className="rounded-xl border border-line bg-cream/60 p-4 space-y-3">
            <div className="flex items-start gap-3">
              {pkg.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pkg.image}
                  alt={pkg.name || "Package"}
                  className="h-14 w-14 shrink-0 rounded-lg object-cover bg-cream-dark"
                />
              )}
              <div className="min-w-0">
                <p className="font-display text-base font-semibold text-ink">{pkg.name || "—"}</p>
                <p className="text-xs text-muted">{pkg.categoryName || "Catering package"}</p>
              </div>
            </div>

            <div className="rounded-lg bg-gold-400/10 border border-gold-400/40 px-3 py-2 text-xs text-gold-600 font-medium">
              Fixed package price — no negotiation. Total is calculated by the server as price × guests.
            </div>

            <dl>
              <Row label="Price per person" value={formatBDT(pkg.pricePerPerson)} />
              <Row label="Minimum guests" value={pkg.minGuests ?? "—"} />
              <Row label="Total booking amount" value={<span className="font-semibold text-ink">{formatBDT(booking.totalAmount)}</span>} />
            </dl>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted mb-2">
                Included menu items ({menuItems.length})
              </p>
              {menuItems.length ? (
                <ul className="space-y-1.5">
                  {menuItems.map((item, i) => (
                    <li key={item._id || i} className="flex items-center justify-between gap-3 text-sm text-ink-soft">
                      <span className="min-w-0 truncate">{item.name}</span>
                      <Badge tone="neutral" className="shrink-0">
                        {item.foodCategory || "Menu item"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No menu items recorded in the snapshot.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </Modal>
  );
}
