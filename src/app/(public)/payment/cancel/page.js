"use client";

// /payment/cancel — SSLCommerz cancel URL. Friendly, no-charge reassurance.

import Link from "next/link";
import { Ban, Home, Ticket } from "lucide-react";
import Button from "@/components/ui/Button";
import PaymentShell from "@/components/payment/PaymentShell";

export default function PaymentCancelPage() {
  return (
    <PaymentShell>
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-cream-dark text-muted">
        <Ban size={32} aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">Cancelled</p>
      <h1 className="mt-1.5 font-display text-2xl font-bold text-ink">Payment cancelled</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        You cancelled the payment before completing it, so <strong>no money was taken</strong>.
        Your booking is still waiting for you — you can come back and pay anytime.
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <Link href="/dashboard/customer/bookings">
          <Button size="lg" className="w-full">
            <Ticket size={16} /> Back to my bookings
          </Button>
        </Link>
        <Link href="/">
          <Button variant="ghost" size="lg" className="w-full">
            <Home size={16} /> Back to home
          </Button>
        </Link>
      </div>
    </PaymentShell>
  );
}
