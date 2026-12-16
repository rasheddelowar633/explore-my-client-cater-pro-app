"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Store,
  BadgeCheck,
  UtensilsCrossed,
  CalendarCheck,
  Tags,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { staggerChildren, fadeUp } from "@/components/home/SectionHeading";

/** Platform highlights — static showcase numbers for the hero trust strip. */
const HIGHLIGHTS = [
  { icon: BadgeCheck, value: "120+", label: "Verified partners" },
  { icon: UtensilsCrossed, value: "350+", label: "Catering packages" },
  { icon: CalendarCheck, value: "5,000+", label: "Events served" },
  { icon: Tags, value: "15+", label: "Event categories" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink">
      {/* Layered banner: catering photo + warm ink overlay for text contrast */}
      <div className="absolute inset-0" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=2000&q=80"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/50" />
        <div className="absolute inset-0 bg-brand-900/25 mix-blend-multiply" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-14 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20">
        <motion.div
          variants={staggerChildren(0.1)}
          initial="hidden"
          animate="show"
          className="max-w-3xl"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 backdrop-blur px-4 py-1.5 text-xs sm:text-sm font-medium text-cream"
          >
            <BadgeCheck size={15} className="text-gold-400" aria-hidden="true" />
            The catering marketplace for every occasion
          </motion.span>

          <motion.h1
            variants={fadeUp}
            className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-cream leading-[1.08]"
          >
            Every event deserves{" "}
            <span className="text-gold-400">exceptional catering</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-5 text-base sm:text-lg text-cream/75 leading-relaxed max-w-2xl"
          >
            CaterPro connects you with verified catering partners, transparent
            per-person pricing and effortless online booking — from intimate
            family gatherings to grand weddings. Explore packages, submit your
            event requirements and let the professionals handle the rest.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Button as={Link} href="/packages" size="lg">
              Explore Catering Services
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
            <Button
              as={Link}
              href="/register?role=manager"
              variant="secondary"
              size="lg"
            >
              <Store size={17} aria-hidden="true" />
              Become a Catering Partner
            </Button>
          </motion.div>

          <motion.p
            variants={fadeUp}
            className="mt-5 text-sm text-cream/60"
          >
            No upfront payment · Pay only after your event is served
          </motion.p>
        </motion.div>

        {/* Trust stats strip — platform highlights */}
        <motion.div
          variants={staggerChildren(0.08)}
          initial="hidden"
          animate="show"
          className="mt-14 border-t border-white/15 pt-10 lg:mt-16"
        >
          <motion.p
            variants={fadeUp}
            className="text-xs font-semibold uppercase tracking-wider text-cream/55 mb-7"
          >
            Platform highlights
          </motion.p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
            {HIGHLIGHTS.map((stat) => (
              <motion.div key={stat.label} variants={fadeUp}>
                <dt className="flex items-center gap-2 text-sm text-cream/70">
                  <stat.icon size={16} className="text-gold-400" aria-hidden="true" />
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-cream">
                  {stat.value}
                </dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
