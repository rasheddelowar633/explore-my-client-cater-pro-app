"use client";

// /payment/demo/[txn] — ONLY used when the backend runs PAYMENT_MODE=demo
// (initiate returns gatewayUrl pointing here). A clearly-labeled sandbox
// checkout that mimics a gateway: merchant, transaction, amount, method
// picker, then POST /payments/validate to mark it paid.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Home,
  Landmark,
  ShieldAlert,
  Smartphone,
  Ticket,
  Wallet,
  XCircle,
} from "lucide-react";
import { get, post } from "@/lib/api";
import Button from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { cn, formatBDT } from "@/lib/utils";
import PaymentShell from "@/components/payment/PaymentShell";

const METHODS = [
  { id: "bkash", label: "bKash", icon: Smartphone },
  { id: "nagad", label: "Nagad", icon: Wallet },
  { id: "card", label: "Card", icon: CreditCard },
];

/** Normalize the several shapes /payments/txn/:id may return. */
function pickTxn(data) {
  return data?.txn || data?.transaction || data?.data || data || null;
}

export default function DemoPaymentPage() {
  const { txn } = useParams();
  const router = useRouter();

  const [phase, setPhase] = useState("loading"); // loading | error | checkout | processing | success | paid
  const [tx, setTx] = useState(null);
  const [error, setError] = useState("");
  const [method, setMethod] = useState("bkash");
  const lastRunRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await get(`/payments/txn/${txn}`);
      const found = pickTxn(data);
      if (!found) throw new Error("Transaction not found.");
      setTx(found);
      setPhase(found.status === "paid" ? "paid" : "checkout");
    } catch (err) {
      setError(err?.message || "We couldn't load this transaction.");
      setPhase("error");
    }
  }, [txn]);

  // Load once on mount (strict-mode safe).
  useEffect(() => {
    if (lastRunRef.current === txn) return undefined;
    lastRunRef.current = txn;
    load();
    return undefined;
  }, [txn, load]);

  async function handlePay() {
    setPhase("processing");
    try {
      await post("/payments/validate", { txn });
      setPhase("success");
      toast.success("Demo payment completed!");
      // Redirect to the standard success page for the final verified view.
      window.setTimeout(() => {
        router.replace(`/payment/success?txn=${encodeURIComponent(txn)}`);
      }, 1400);
    } catch (err) {
      const message = err?.message || "Demo payment failed. Please try again.";
      setError(message);
      setPhase("error");
      toast.error(message);
    }
  }

  function handleRetry() {
    setError("");
    setPhase("loading");
    load();
  }

  const amount = tx?.amount ?? null;

  if (phase === "loading") {
    return (
      <PaymentShell>
        <div className="mb-5 flex justify-center">
          <Spinner size={32} />
        </div>
        <h1 className="font-display text-xl font-semibold text-ink">Loading transaction…</h1>
        <p className="mt-2 break-all font-mono text-xs text-muted">{txn}</p>
      </PaymentShell>
    );
  }

  if (phase === "error") {
    return (
      <PaymentShell>
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
          <XCircle size={34} aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl font-semibold text-ink">Something went wrong</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
        <div className="mt-7 flex flex-col gap-3">
          <Button size="lg" className="w-full" onClick={handleRetry}>
            Try again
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

  if (phase === "paid") {
    return (
      <PaymentShell>
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-herb-100 text-herb-600">
          <CheckCircle2 size={34} aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-herb-600">Paid</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ink">Already paid</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This transaction has already been completed — there&apos;s nothing more to pay.
        </p>
        <dl className="mt-6 divide-y divide-line rounded-xl border border-line bg-cream/70 text-left">
          {amount != null && (
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Amount</dt>
              <dd className="text-sm font-semibold text-ink">{formatBDT(amount)}</dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">Transaction</dt>
            <dd className="truncate font-mono text-xs text-ink">{txn}</dd>
          </div>
        </dl>
        <div className="mt-7 flex flex-col gap-3">
          <Link href={`/payment/success?txn=${encodeURIComponent(txn)}`}>
            <Button size="lg" className="w-full">
              View payment details
            </Button>
          </Link>
          <Link href="/dashboard/customer/bookings">
            <Button variant="secondary" size="lg" className="w-full">
              <Ticket size={16} /> View my bookings
            </Button>
          </Link>
          <Link href="/" className="text-sm font-medium text-brand-700 hover:underline">
            Back to home
          </Link>
        </div>
      </PaymentShell>
    );
  }

  if (phase === "success") {
    return (
      <PaymentShell>
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-herb-100 text-herb-600">
          <CheckCircle2 size={34} aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-herb-600">Approved</p>
        <h1 className="mt-1.5 font-display text-2xl font-bold text-ink">Payment complete</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Taking you to your payment receipt…
        </p>
        <div className="mt-4 flex justify-center">
          <Spinner size={26} />
        </div>
        <div className="mt-6">
          <Link href={`/payment/success?txn=${encodeURIComponent(txn)}`}>
            <Button variant="secondary" size="lg" className="w-full">
              Continue
            </Button>
          </Link>
        </div>
      </PaymentShell>
    );
  }

  // phase === "checkout" | "processing"
  return (
    <PaymentShell className="max-w-xl">
      <div className="text-left">
      {/* Sandbox banner — always prominent */}
      <div
        role="note"
        className="mb-6 flex items-center gap-2.5 rounded-xl border border-dashed border-gold-500/70 bg-gold-400/10 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gold-600"
      >
        <ShieldAlert size={15} aria-hidden="true" />
        Sandbox demo gateway — no real money is charged
      </div>

      {/* Merchant header */}
      <div className="flex items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
            <Landmark size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Merchant</p>
            <p className="font-display text-lg font-semibold text-ink">CaterPro</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-herb-50 px-3 py-1.5 text-xs font-semibold text-herb-700 ring-1 ring-herb-200">
          <BadgeCheck size={13} aria-hidden="true" /> Demo
        </span>
      </div>

      {/* Amount + txn */}
      <div className="grid gap-4 py-5 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-cream/70 px-4 py-3.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Amount due</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">
            {amount != null ? formatBDT(amount) : "—"}
            <span className="ml-1.5 text-sm font-medium text-muted">BDT</span>
          </p>
        </div>
        <div className="rounded-xl border border-line bg-cream/70 px-4 py-3.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Transaction ID</p>
          <p className="mt-1.5 break-all font-mono text-sm font-medium text-ink">{txn}</p>
        </div>
      </div>

      {/* Method selector (cosmetic) */}
      <fieldset>
        <legend className="text-sm font-medium text-ink-soft">Choose payment method</legend>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {METHODS.map((option) => (
            <label
              key={option.id}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm transition-colors",
                method === option.id
                  ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20"
                  : "border-line bg-white hover:border-brand-300 hover:bg-brand-50/50"
              )}
            >
              <input
                type="radio"
                name="demo-payment-method"
                value={option.id}
                checked={method === option.id}
                onChange={() => setMethod(option.id)}
                disabled={phase === "processing"}
                className="sr-only"
              />
              <option.icon
                size={17}
                aria-hidden="true"
                className={method === option.id ? "text-brand-600" : "text-muted"}
              />
              <span className={method === option.id ? "font-semibold text-ink" : "text-ink-soft"}>
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6">
        <Button size="lg" className="w-full" onClick={handlePay} loading={phase === "processing"}>
          {phase === "processing" ? "Processing payment…" : `Complete Demo Payment`}
        </Button>
      </div>

      <p className="mt-4 text-center text-xs leading-relaxed text-muted">
        This is a sandbox environment for testing. No card, bKash or Nagad account is ever
        charged — completing the payment simply marks your booking as paid.
      </p>
      </div>
    </PaymentShell>
  );
}
