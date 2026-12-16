"use client";

// /login — email/password + Google sign-in, with `?next=` redirect support.

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import { Field, Input, FormError } from "@/components/ui/Form";
import AuthLayout from "@/components/auth/AuthLayout";
import GoogleButton from "@/components/auth/GoogleButton";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow same-origin path redirects (never //evil.com or absolute URLs). */
function safeNext(raw) {
  if (!raw) return null;
  const candidates = [raw];
  try {
    candidates.push(decodeURIComponent(raw));
  } catch {
    /* keep the raw value only */
  }
  for (const candidate of candidates) {
    if (candidate.startsWith("/") && !candidate.startsWith("//")) return candidate;
  }
  return null;
}

function AuthSkeleton() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <div className="w-full max-w-md animate-pulse space-y-4" aria-hidden="true">
        <div className="h-8 w-44 rounded-lg bg-cream-dark" />
        <div className="h-4 w-64 rounded bg-cream-dark" />
        <div className="h-52 rounded-2xl bg-cream-dark" />
      </div>
    </div>
  );
}

function LoginForm() {
  const { signIn, signInWithGoogle, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNext(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Already signed in → straight to the dashboard (role home via /dashboard)
  useEffect(() => {
    if (!authLoading && user) router.replace(nextPath || "/dashboard");
  }, [authLoading, user, nextPath, router]);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) nextErrors.email = "Email is required.";
    else if (!EMAIL_RE.test(trimmedEmail)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await signIn({ email: trimmedEmail, password });
      toast.success("Welcome back!");
      router.push(nextPath || "/dashboard");
    } catch (err) {
      const message = err?.message || "Unable to sign in. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setFormError("");
    setGoogleBusy(true);
    try {
      // On success BetterAuth redirects the browser to the OAuth provider.
      await signInWithGoogle();
    } catch (err) {
      const message =
        err?.message || "Google sign-in isn't configured yet. Please use your email and password.";
      setFormError(message);
      toast.error(message);
      setGoogleBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your bookings, payments and upcoming events."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-brand-700 hover:underline">
            Create one free
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError message={formError} />

        <Field label="Email" htmlFor="login-email" error={errors.email} required>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              invalid={!!errors.email}
              disabled={submitting}
              required
            />
          </div>
        </Field>

        <Field label="Password" htmlFor="login-password" error={errors.password} required>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="pl-10 pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              invalid={!!errors.password}
              disabled={submitting}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted transition-colors hover:text-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={submitting}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </Field>

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Sign in
        </Button>

        <div className="flex items-center gap-3 py-1" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs font-medium uppercase tracking-wide text-muted">or</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <GoogleButton onClick={handleGoogle} loading={googleBusy} />
      </form>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
