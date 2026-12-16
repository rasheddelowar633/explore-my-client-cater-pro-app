"use client";

// /payment/success — SSLCommerz (and demo) return URL.
// Verifies the transaction server-side via POST /payments/validate (idempotent),
// then shows the confirmed payment with amount + booking reference.

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Home, Ticket, XCircle } from "lucide-react";
import { post } from "@/lib/api";
import Button from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { formatBDT } from "@/lib/utils";
import PaymentShell from "@/components/payment/PaymentShell";

function MetaRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="truncate text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}

function SuccessFlow() {
  const searchParams = useSearchParams();
  const txn = searchParams.get("txn");
  const valId = searchParams.get("val_id");

  const [status, setStatus] = useState(txn ? "loading" : "error");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(
    txn ? "" : "We couldn't find a transaction reference in the URL."
  );
  const lastRunRef = useRef(null);

  const validate = useCallback(async () => {
    try {
      const data = await post("/payments/validate", {
        txn,
        ...(valId ? { val_id: valId } : {}),
      });
      setResult(data);
      setStatus("success");
      toast.success("Payment verified!");
    } catch (err) {
      setError(err?.message || "We couldn't verify this payment. Please try again.");
      setStatus("error");
      toast.error(err?.message || "Payment verification failed");
    }
  }, [txn, valId]);

  // Verify once on mount (strict-mode safe), and again on manual retry.
  const runRef = `${txn || ""}:${valId || ""}`;
  useEffect(() => {
    if (!txn) return undefined;
    if (lastRunRef.current === runRef) return undefined;
    lastRunRef.current = runRef;
    validate();
    return undefined;
  }, [txn, runRef, validate]);

  function handleRetry() {
    setError("");
    setStatus("loading");
    validate();
  }

  if (status === "loading") {
    return (
      <PaymentShell>
        <div className="mb-5 flex justify-center">
          <Spinner size={34} />
        </div>
        <h1 className="font-display text-xl font-semibold text-ink">
          Verifying your payment securely…
        </h1>
        <p className="mt-2 text-sm text-muted">
          Please wait a moment — don&apos;t close or refresh this page.
        </p>
        {txn && (
          <p className="mt-4 break-all font-mono text-xs text-muted">Ref: {txn}</p>
        )}
      </PaymentShell>
    );
  }

  if (status === "success") {
    const booking = result?.booking || result?.data?.booking || null;
    const amount = booking?.totalAmount ?? result?.amount ?? null;
    const bookingId = booking?._id || booking?.id || result?.bookingId || null;

    return (
      <PaymentShell>
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-herb-100 text-herb-600">
          <CheckCircle2 size={34} aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-herb-600">Paid</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ink">Payment successful</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your payment has been verified and your booking is marked as paid. A copy of this
          transaction is available in your dashboard.
        </p>

        {(amount != null || bookingId || txn) && (
          <dl className="mt-6 divide-y divide-line rounded-xl border border-line bg-cream/70 text-left">
            {amount != null && <MetaRow label="Amount" value={formatBDT(amount)} />}
            {bookingId && <MetaRow label="Booking" value={String(bookingId)} />}
            {txn && <MetaRow label="Transaction" value={txn} />}
          </dl>
        )}

        <div className="mt-7 flex flex-col gap-3">
          <Link href="/dashboard/customer/bookings">
            <Button size="lg" className="w-full">
              <Ticket size={16} /> View my bookings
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

  return (
    <PaymentShell>
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
        <XCircle size={34} aria-hidden="true" />
      </div>
      <h1 className="font-display text-xl font-semibold text-ink">We couldn&apos;t verify this payment</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
      {txn && <p className="mt-3 break-all font-mono text-xs text-muted">Ref: {txn}</p>}

      <div className="mt-7 flex flex-col gap-3">
        <Button size="lg" className="w-full" onClick={handleRetry}>
          Try again <ArrowRight size={16} />
        </Button>
        <Link href="/dashboard/customer/bookings">
          <Button variant="secondary" size="lg" className="w-full">
            View my bookings
          </Button>
        </Link>
        <Link href="/" className="text-sm font-medium text-brand-700 hover:underline">
          Back to home
        </Link>
      </div>
    </PaymentShell>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <PaymentShell>
          <div className="flex justify-center py-4">
            <Spinner size={30} />
          </div>
          <p className="mt-3 text-sm text-muted">Loading your payment…</p>
        </PaymentShell>
      }
    >
      <SuccessFlow />
    </Suspense>
  );
}
