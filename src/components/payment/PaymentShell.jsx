"use client";

// Shared centered-card shell for the payment gateway return pages
// (/payment/success, /payment/fail, /payment/cancel, /payment/demo).

import { cn } from "@/lib/utils";

export default function PaymentShell({ children, className = "" }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div
        className={cn(
          "w-full max-w-lg rounded-2xl border border-line bg-white p-6 text-center shadow-card animate-fade-up sm:p-8",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
