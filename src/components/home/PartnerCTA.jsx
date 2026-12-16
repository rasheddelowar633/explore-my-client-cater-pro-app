"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Store } from "lucide-react";
import Button from "@/components/ui/Button";
import { fadeUp, staggerChildren } from "@/components/home/SectionHeading";

/** Perks listed inside the partner call-to-action band. */
const PERKS = [
  "Reach customers searching for catering services",
  "Manage packages, bookings and payments in one dashboard",
  "Get paid after every successfully served event",
];

/** Dark call-to-action band inviting catering businesses to join. */
export default function PartnerCTA() {
  return (
    <section className="relative overflow-hidden bg-ink">
      {/* Warm decorative glow */}
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-24 h-80 w-80 rounded-full bg-brand-600/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <motion.div
          variants={staggerChildren(0.09)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="max-w-3xl mx-auto text-center"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-cream/85"
          >
            <Store size={14} aria-hidden="true" />
            For catering businesses
          </motion.span>

          <motion.h2
            variants={fadeUp}
            className="mt-5 font-display text-3xl sm:text-4xl font-semibold text-cream leading-tight"
          >
            Grow your catering business with CaterPro
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-4 text-base text-cream/70 leading-relaxed"
          >
            Create your partner profile, publish your packages and receive
            booking requests from customers planning weddings, corporate events
            and parties — while CaterPro handles requests, scheduling and
            payments for you.
          </motion.p>

          <motion.ul
            variants={fadeUp}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-cream/75"
          >
            {PERKS.map((perk) => (
              <li key={perk} className="inline-flex items-center gap-2">
                <Check
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-herb-400"
                />
                {perk}
              </li>
            ))}
          </motion.ul>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
          >
            <Button as={Link} href="/register?role=manager" size="lg">
              Become a Catering Partner
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
            <Button as={Link} href="/packages" variant="secondary" size="lg">
              Explore packages first
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
