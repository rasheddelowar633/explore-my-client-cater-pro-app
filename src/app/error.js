"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";

/** Root error boundary — friendly recovery for unexpected failures. */
export default function GlobalError({ error, reset }) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-6 text-center">
      <div className="h-16 w-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center">
        <AlertTriangle size={30} />
      </div>
      <h1 className="mt-6 font-display text-2xl sm:text-3xl font-semibold text-ink">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm sm:text-base text-muted max-w-md leading-relaxed">
        An unexpected error occurred while loading this page. Our team has been notified — please try
        again in a moment.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" onClick={reset}>
          <RefreshCw size={16} /> Try Again
        </Button>
        <Button size="lg" variant="secondary" onClick={() => router.push("/")}>
          <Home size={16} /> Back to Home
        </Button>
      </div>
    </div>
  );
}
