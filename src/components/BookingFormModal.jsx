"use client";

// Booking request modal — POST /bookings (CONTRACT §6 Customer).
// The server validates again and computes the total itself (price × guests);
// the estimate below is display-only so the customer sees it before submitting.

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, Info, Users, Wallet } from "lucide-react";
import { post } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Input, Textarea, FormError } from "@/components/ui/Form";

/** Tomorrow as YYYY-MM-DD (server requires a future date). */
function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

const EMPTY = {
  eventType: "",
  eventDate: "",
  location: "",
  guests: "",
  customerPhone: "",
  specialInstructions: "",
};

export default function BookingFormModal({ open, pkg, onClose, onCreated }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm({ ...EMPTY, customerPhone: user?.phone || "" });
      setError("");
    }
  }, [open, user?.phone]);

  const minGuests = Number(pkg?.minGuests) || 1;
  const price = Number(pkg?.pricePerPerson) || 0;
  const guests = Number.parseInt(form.guests, 10);
  const estimate = Number.isInteger(guests) && guests > 0 ? price * guests : null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const clientError = useMemo(() => {
    if (!form.eventType.trim()) return "Event type is required.";
    if (!form.eventDate) return "Please choose an event date.";
    if (form.eventDate < tomorrow()) return "The event date must be in the future.";
    if (!form.location.trim()) return "Event location is required.";
    if (!Number.isInteger(guests) || guests < 1) return "Enter the number of guests.";
    if (guests < minGuests) return `This package requires at least ${minGuests} guests.`;
    return "";
  }, [form, guests, minGuests]);

  const submit = async () => {
    if (clientError) {
      setError(clientError);
      return;
    }
    setPending(true);
    setError("");
    try {
      const res = await post("/bookings", {
        packageId: pkg.id || pkg._id,
        eventType: form.eventType.trim(),
        eventDate: form.eventDate,
        location: form.location.trim(),
        guests,
        ...(form.specialInstructions.trim()
          ? { specialInstructions: form.specialInstructions.trim() }
          : {}),
        ...(form.customerPhone.trim() ? { customerPhone: form.customerPhone.trim() } : {}),
      });
      toast.success("Booking request sent — the manager will review it");
      onCreated?.(res?.data || res);
      onClose();
    } catch (err) {
      setError(err.message || "Could not submit your booking request.");
    } finally {
      setPending(false);
    }
  };

  if (!pkg) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Request this package"
      subtitle={`${pkg.name} · ${formatBDT(pkg.pricePerPerson)} per person`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={submit} loading={pending}>
            <CalendarCheck size={15} /> Send request
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Price rules banner */}
        <div className="flex items-start gap-2.5 rounded-xl border border-line bg-cream/60 px-4 py-3 text-sm text-ink-soft">
          <Info size={16} className="text-brand-500 shrink-0 mt-0.5" aria-hidden />
          <p>
            The total is calculated by the server as{" "}
            <span className="font-medium text-ink">
              {formatBDT(pkg.pricePerPerson)} × guests
            </span>
            . You pay only after the manager confirms and completes your event.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Event type" htmlFor="bk-type" required hint="Wedding, birthday…">
            <Input
              id="bk-type"
              value={form.eventType}
              onChange={set("eventType")}
              maxLength={100}
              placeholder="Wedding Reception"
            />
          </Field>
          <Field label="Event date" htmlFor="bk-date" required>
            <Input
              id="bk-date"
              type="date"
              value={form.eventDate}
              onChange={set("eventDate")}
              min={tomorrow()}
            />
          </Field>
        </div>

        <Field label="Location" htmlFor="bk-location" required hint="venue address">
          <Input
            id="bk-location"
            value={form.location}
            onChange={set("location")}
            maxLength={500}
            placeholder="Banquet hall, area, city"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Guests"
            htmlFor="bk-guests"
            required
            hint={minGuests > 1 ? `min ${minGuests}` : undefined}
            error={
              form.guests && guests < minGuests
                ? `Minimum ${minGuests} guests for this package`
                : undefined
            }
          >
            <Input
              id="bk-guests"
              type="number"
              min={minGuests}
              step="1"
              value={form.guests}
              onChange={set("guests")}
              placeholder={String(minGuests)}
            />
          </Field>
          <Field label="Contact phone" htmlFor="bk-phone" hint="optional">
            <Input
              id="bk-phone"
              value={form.customerPhone}
              onChange={set("customerPhone")}
              maxLength={30}
              placeholder="017XXXXXXXX"
            />
          </Field>
        </div>

        <Field label="Special instructions" htmlFor="bk-notes" hint="optional, max 5000 chars">
          <Textarea
            id="bk-notes"
            value={form.specialInstructions}
            onChange={set("specialInstructions")}
            rows={3}
            maxLength={5000}
            placeholder="Dietary requirements, decoration notes, schedule…"
          />
        </Field>

        {/* Live estimate */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-herb-500/30 bg-herb-50 px-4 py-3">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-herb-700">
            <Users size={15} aria-hidden />
            {Number.isInteger(guests) && guests > 0
              ? `${guests} guest${guests === 1 ? "" : "s"}`
              : "Enter guest count"}
          </span>
          <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Wallet size={16} className="text-herb-600" aria-hidden />
            {estimate != null ? formatBDT(estimate) : "—"}
          </span>
        </div>

        <FormError message={error} />
      </div>
    </Modal>
  );
}
