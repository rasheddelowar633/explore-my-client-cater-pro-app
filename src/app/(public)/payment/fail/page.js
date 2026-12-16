"use client";

// /payment/fail — SSLCommerz fail URL. Friendly, no-charge reassurance
// with routes back to bookings (where payment can be retried) or home.

import Link from "next/link";
import { Home, RefreshCw, Ticket, XCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import PaymentShell from "@/components/payment/PaymentShell";

export default function PaymentFailPage() {
  return (
    <PaymentShell>
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
        <XCircle size={34} aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-red-500">Payment failed</p>
      <h1 className="mt-1.5 font-display text-2xl font-bold text-ink">
        Payment was not completed
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Something went wrong while processing your payment — <strong>you haven&apos;t been
        charged</strong>. You can review the booking and try paying again whenever you&apos;re
        ready.
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <Link href="/dashboard/customer/bookings">
          <Button size="lg" className="w-full">
            <RefreshCw size={16} /> Back to my bookings
          </Button>
        </Link>
        <Link href="/">
          <Button variant="ghost" size="lg" className="w-full">
            <Home size={16} /> Back to home
          </Button>
        </Link>
      </div>

      <p className="mt-5 text-xs text-muted">
        Need help? Head to your bookings page to retry the payment or{" "}
        <Link href="/contact" className="font-medium text-brand-700 hover:underline">
          contact support
        </Link>
        .
      </p>
    </PaymentShell>
  );
}
