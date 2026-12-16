"use client";

// /register — customer sign-up with validation, password strength and Google.
// `?role=manager` (partner CTA) only shows an info banner — roles are never
// self-assigned; manager accounts are authorized by the CaterPro admin.

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Briefcase, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import { Field, Input, FormError } from "@/components/ui/Form";
import AuthLayout from "@/components/auth/AuthLayout";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordStrength, { passwordChecks } from "@/components/auth/PasswordStrength";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s()-]{6,}$/;

function AuthSkeleton() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
      <div className="w-full max-w-md animate-pulse space-y-4" aria-hidden="true">
        <div className="h-8 w-44 rounded-lg bg-cream-dark" />
        <div className="h-4 w-64 rounded bg-cream-dark" />
        <div className="h-72 rounded-2xl bg-cream-dark" />
      </div>
    </div>
  );
}

function PartnerBanner() {
  return (
    <div
      role="note"
      className="mb-5 flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3.5 animate-fade-up"
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
        <Briefcase size={15} aria-hidden="true" />
      </span>
      <p className="text-sm leading-relaxed text-brand-800">
        <span className="font-semibold">Partner account?</span> Partner accounts are created and
        authorized by the CaterPro admin. Register as a customer first, then{" "}
        <Link href="/contact" className="font-medium underline underline-offset-2">
          contact us
        </Link>{" "}
        to get your catering business onboarded.
      </p>
    </div>
  );
}

function RegisterForm() {
  const { signUp, signInWithGoogle, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPartnerLink = searchParams.get("role") === "manager";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Already signed in → straight to the dashboard
  useEffect(() => {
    if (!authLoading && user) router.replace("/dashboard");
  }, [authLoading, user, router]);

  function validate() {
    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) nextErrors.name = "Full name is required.";
    else if (trimmedName.length < 2) nextErrors.name = "Name must be at least 2 characters.";

    if (!trimmedEmail) nextErrors.email = "Email is required.";
    else if (!EMAIL_RE.test(trimmedEmail)) nextErrors.email = "Enter a valid email address.";

    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    else if (!passwordChecks(password)[0].ok)
      nextErrors.password = "Password must be at least 8 characters.";

    if (!confirm) nextErrors.confirm = "Please confirm your password.";
    else if (confirm !== password) nextErrors.confirm = "Passwords do not match.";

    if (phone.trim() && !PHONE_RE.test(phone.trim()))
      nextErrors.phone = "Enter a valid phone number (e.g. 01712345678).";

    if (!agree) nextErrors.agree = "Please accept the Terms of Service to continue.";

    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      // Server assigns the default Customer role — roles can't be self-set.
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });
      toast.success("Account created — welcome to CaterPro!");
      router.push("/dashboard");
    } catch (err) {
      const message = err?.message || "Registration failed. Please try again.";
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
      await signInWithGoogle();
    } catch (err) {
      const message =
        err?.message || "Google sign-up isn't configured yet. Please use the form instead.";
      setFormError(message);
      toast.error(message);
      setGoogleBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join CaterPro to book trusted caterers and manage your events."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {isPartnerLink && <PartnerBanner />}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError message={formError} />

        <Field label="Full name" htmlFor="reg-name" error={errors.name} required>
          <div className="relative">
            <User
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="reg-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              className="pl-10"
              value={name}
              onChange={(e) => setName(e.target.value)}
              invalid={!!errors.name}
              disabled={submitting}
              required
            />
          </div>
        </Field>

        <Field label="Email" htmlFor="reg-email" error={errors.email} required>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="reg-email"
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

        <Field label="Password" htmlFor="reg-password" error={errors.password} required>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="reg-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Min. 8 characters"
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
          <PasswordStrength password={password} />
        </Field>

        <Field label="Confirm password" htmlFor="reg-confirm" error={errors.confirm} required>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="reg-confirm"
              name="confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              className="pl-10"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              invalid={!!errors.confirm}
              disabled={submitting}
              required
            />
          </div>
        </Field>

        <Field
          label="Phone"
          htmlFor="reg-phone"
          hint="optional"
          error={errors.phone}
        >
          <div className="relative">
            <Phone
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="reg-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="01712345678"
              className="pl-10"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              invalid={!!errors.phone}
              disabled={submitting}
            />
          </div>
        </Field>

        <div>
          <label
            htmlFor="reg-terms"
            className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-soft"
          >
            <input
              id="reg-terms"
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              disabled={submitting}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-line accent-brand-600"
              aria-describedby={errors.agree ? "reg-terms-error" : undefined}
            />
            <span>
              I agree to the CaterPro{" "}
              <span className="font-medium text-ink">Terms of Service</span> and{" "}
              <span className="font-medium text-ink">Privacy Policy</span>.
            </span>
          </label>
          {errors.agree && (
            <p id="reg-terms-error" className="mt-1.5 text-xs text-red-600">
              {errors.agree}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account
        </Button>

        <div className="flex items-center gap-3 py-1" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs font-medium uppercase tracking-wide text-muted">or</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <GoogleButton onClick={handleGoogle} loading={googleBusy} label="Sign up with Google" />
      </form>
    </AuthLayout>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <RegisterForm />
    </Suspense>
  );
}
