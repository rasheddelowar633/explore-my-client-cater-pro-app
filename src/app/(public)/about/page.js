"use client";

// /about — static marketing page (no API). Follows the home page's section
// rhythm: eyebrow/title/subtitle headings, card grids, dark stats strip, CTA.

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  Handshake,
  LayoutGrid,
  MapPin,
  Search,
  ShieldCheck,
  Store,
  Tags,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import SectionHeading from "@/components/home/SectionHeading";

/** Core value propositions. */
const VALUES = [
  {
    icon: LayoutGrid,
    title: "One centralized platform",
    description:
      "Discover hundreds of catering packages from verified partners in one place — compare menus, prices and minimum guest counts without endless phone calls.",
  },
  {
    icon: ShieldCheck,
    title: "Pay after your event",
    description:
      "No upfront payment and no risk. You confirm the booking, enjoy the event, and pay securely online only once the service is completed.",
  },
  {
    icon: BadgeCheck,
    title: "Verified catering partners",
    description:
      "Every catering partner is reviewed before joining, their packages are moderated, and their public profile shows exactly who is cooking for your event.",
  },
  {
    icon: Tags,
    title: "Transparent per-person pricing",
    description:
      "Clear per-person prices, minimum guest counts and full menus up front — the total is always price × guests, with no hidden charges later.",
  },
];

/** Four-step booking flow — mirrors the README journey. */
const STEPS = [
  {
    icon: Search,
    title: "Browse packages",
    description:
      "Explore verified catering packages by category, budget and guest count, with full menus and clear per-person pricing.",
  },
  {
    icon: ClipboardList,
    title: "Request your event",
    description:
      "Submit one simple booking request with your event type, date, location and guest count.",
  },
  {
    icon: Handshake,
    title: "Confirm & deliver",
    description:
      "The catering manager confirms the quotation, prepares everything and serves your event flawlessly.",
  },
  {
    icon: Wallet,
    title: "Pay after completion",
    description:
      "Once the event is served and completed, you pay securely online — never before.",
  },
];

/** Generic marketing highlights — illustrative platform numbers. */
const STATS = [
  { icon: UtensilsCrossed, value: "350+", label: "Catering packages" },
  { icon: Store, value: "120+", label: "Verified managers" },
  { icon: MapPin, value: "25+", label: "Cities covered" },
  { icon: CalendarCheck, value: "5,000+", label: "Events served" },
];

export default function AboutPage() {
  return (
    <div className="min-h-full">
      {/* ------------------------------------------------------ hero ---- */}
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400 mb-3">
              About CaterPro
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-cream leading-[1.1]">
              The catering marketplace built on{" "}
              <span className="text-gold-400">trust</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-cream/75 leading-relaxed">
              CaterPro exists to make booking great catering simple, transparent
              and safe. We connect event hosts with verified catering partners on
              one centralized platform — with clear per-person pricing, real menus
              and a booking flow where you only pay after your event is served.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button as={Link} href="/packages" size="lg">
                Explore packages
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button as={Link} href="/register" variant="secondary" size="lg">
                Create free account
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------- why caterpro ---- */}
      <section>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <SectionHeading
            eyebrow="Why CaterPro"
            title="Built for hosts, partners and peace of mind"
            subtitle="Every part of the platform is designed around two ideas: make catering easy to book, and make paying for it safe."
          />

          <div className="grid gap-6 sm:grid-cols-2">
            {VALUES.map((value) => (
              <Card key={value.title} hover className="p-6">
                <div className="h-12 w-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <value.icon size={22} aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {value.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------- how it works ---- */}
      <section className="bg-white border-y border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <SectionHeading
            eyebrow="How it works"
            title="From first browse to the final toast"
            subtitle="Four simple steps, no surprises — and money only changes hands at the very end."
          />

          <div className="grid gap-10 lg:gap-8 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center">
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute top-7 left-1/2 w-[calc(100%+2rem)] h-0.5 bg-gradient-to-r from-brand-300 to-brand-200"
                  />
                )}
                <div className="relative inline-flex">
                  <div className="h-14 w-14 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center">
                    <step.icon size={24} aria-hidden="true" />
                  </div>
                  <span className="absolute -top-2.5 -right-2.5 h-6 w-6 rounded-full bg-brand-600 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed max-w-[28ch] mx-auto">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------- stats ---- */}
      <section className="bg-ink">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/55 mb-8">
            CaterPro at a glance
          </p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="flex items-center gap-2 text-sm text-cream/70">
                  <stat.icon size={16} className="text-gold-400" aria-hidden="true" />
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-cream">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-xs text-cream/40">
            Illustrative marketing figures for demonstration purposes.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------- CTA ---- */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <SectionHeading
            eyebrow="Get started"
            title="Ready to plan your next event?"
            subtitle="Browse catering packages with transparent pricing, or join as a catering partner and start reaching new customers."
            action={
              <div className="flex flex-wrap justify-center gap-4">
                <Button as={Link} href="/packages" size="lg">
                  Browse packages <ArrowRight size={17} aria-hidden="true" />
                </Button>
                <Button as={Link} href="/register" variant="secondary" size="lg">
                  Create account
                </Button>
              </div>
            }
          />
        </div>
      </section>
    </div>
  );
}
