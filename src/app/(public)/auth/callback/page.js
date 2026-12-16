"use client";

// /auth/callback — lands here after the Google OAuth redirect.
// Completes the session: refresh the JWT, then route to the dashboard.

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { authClient, refreshJwt } from "@/lib/auth-client";
import Button from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Feedback";
import { Logo } from "@/components/Navbar";

const RETRIES = 3;
const RETRY_DELAY_MS = 600;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function CallbackShell({ children }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md animate-fade-up rounded-2xl border border-line bg-white p-8 text-center shadow-card">
        <div className="mb-6 flex justify-center">
          <Link href="/" aria-label="CaterPro home">
            <Logo />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

function CallbackFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");

  const [phase, setPhase] = useState(oauthError ? "error" : "checking");
  const [message, setMessage] = useState(
    oauthError ? "Google could not complete the sign-in. Please try again." : ""
  );
  const [attempt, setAttempt] = useState(0);
  const lastRunRef = useRef(null);

  const completeSignIn = useCallback(async () => {
    // Give the session cookie a moment to settle after the OAuth redirect,
    // then try a few short attempts before showing the error state.
    for (let i = 0; i < RETRIES; i += 1) {
      if (i > 0) await sleep(RETRY_DELAY_MS);
      try {
        const { data } = await authClient.getSession();
        if (data?.user) {
          await refreshJwt();
          toast.success("Signed in successfully");
          router.replace("/dashboard");
          return;
        }
      } catch {
        /* transient — retry */
      }
    }
    setPhase("error");
    setMessage(
      "We couldn't complete your sign-in. Your session may not have been created — please try again."
    );
  }, [router]);

  useEffect(() => {
    if (oauthError) return undefined;
    // Guard against React strict-mode double-invocation of the effect.
    if (lastRunRef.current === attempt) return undefined;
    lastRunRef.current = attempt;

    completeSignIn();

    return undefined;
  }, [attempt, oauthError, completeSignIn]);

  function handleRetry() {
    setPhase("checking");
    setAttempt((a) => a + 1);
  }

  if (phase === "error") {
    return (
      <CallbackShell>
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <AlertTriangle size={26} aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl font-semibold text-ink">Sign-in didn&apos;t finish</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
        <div className="mt-7 flex flex-col gap-3">
          <Button size="lg" onClick={() => setAttempt((a) => a + 1)}>
            Try again
          </Button>
          <Link href="/login">
            <Button variant="secondary" size="lg" className="w-full">
              Back to login
            </Button>
          </Link>
          <Link href="/" className="text-sm font-medium text-brand-700 hover:underline">
            Back to home
          </Link>
        </div>
      </CallbackShell>
    );
  }

  return (
    <CallbackShell>
      <div className="mb-5 flex justify-center">
        <Spinner size={34} />
      </div>
      <h1 className="font-display text-xl font-semibold text-ink">Completing sign-in…</h1>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-muted">
        <CheckCircle2 size={15} className="text-herb-500" aria-hidden="true" />
        Setting up your secure session
      </p>
    </CallbackShell>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
          <Spinner size={30} />
        </div>
      }
    >
      <CallbackFlow />
    </Suspense>
  );
}
