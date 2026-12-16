"use client";

// Shared split-screen shell for /login and /register:
// premium brand panel on desktop, focused form column on mobile.

import Link from "next/link";
import { ChefHat, ShieldCheck, CalendarCheck, Wallet } from "lucide-react";
import { Logo } from "@/components/Navbar";

const POINTS = [
  { icon: ShieldCheck, text: "Verified, reviewed catering professionals" },
  { icon: CalendarCheck, text: "Manage every event — request to completion" },
  { icon: Wallet, text: "Secure checkout with SSLCommerz & demo mode" },
];

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
        <ChefHat size={20} className="text-white" />
      </span>
      <span className="font-display text-xl font-bold text-white">
        Cater<span className="text-gold-400">Pro</span>
      </span>
    </span>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand side panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-gold-400/25 blur-2xl"
        />

        <Link href="/" className="relative inline-flex w-fit" aria-label="CaterPro home">
          <BrandMark />
        </Link>

        <div className="relative max-w-md">
          <p className="font-display text-3xl font-semibold leading-snug xl:text-4xl">
            Every celebration deserves a flawless table.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            CaterPro connects you with Bangladesh&apos;s trusted caterers — browse packages,
            book your event and pay securely, all in one place.
          </p>
          <ul className="mt-8 space-y-3.5">
            {POINTS.map((point) => (
              <li key={point.text} className="flex items-start gap-3 text-sm text-white/90">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                  <point.icon size={14} />
                </span>
                {point.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/55">
          © {new Date().getFullYear()} CaterPro — Catering Service Management Platform
        </p>
      </aside>

      {/* Form column */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-12 xl:px-16">
        <div className="w-full max-w-md animate-fade-up">
          <Link href="/" className="mb-8 inline-flex lg:hidden" aria-label="CaterPro home">
            <Logo />
          </Link>

          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>}

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-7 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
