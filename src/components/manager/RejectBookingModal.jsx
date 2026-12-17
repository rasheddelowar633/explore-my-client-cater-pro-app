"use client";

// Reject a pending booking request with an optional reason sent to the customer.

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Form";
import { patch } from "@/lib/api";

export default function RejectBookingModal({ open, booking, onClose, onRejected }) {
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  if (!booking) return null;

  const submit = async () => {
    setPending(true);
    try {
      const body = reason.trim() ? { reason: reason.trim() } : {};
      await patch(`/manager/bookings/${booking.id || booking._id}/reject`, body);
      toast.success("Booking rejected");
      onRejected?.();
      onClose();
    } catch (err) {
      toast.error(err.message || "Could not reject this booking.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Reject booking request"
      subtitle={`Decline the request from ${booking.customerName || "this customer"}.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Keep Request
          </Button>
          <Button variant="danger" onClick={submit} loading={pending}>
            Reject Booking
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-line bg-cream/60 px-4 py-3 text-sm text-ink-soft">
          <span className="font-medium text-ink">{booking.packageSnapshot?.name || "Package"}</span>
          {" · "}
          {booking.eventType || "Event"} · {booking.guests || 0} guests
        </div>

        <Field
          label="Reason (optional)"
          htmlFor="reject-reason"
          hint="shared with the customer"
        >
          <Textarea
            id="reject-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="e.g. Fully booked on that date — consider our Corporate package instead."
          />
        </Field>
        <p className="text-xs text-muted">{reason.length}/500 characters</p>
      </div>
    </Modal>
  );
}
