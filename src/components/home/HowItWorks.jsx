"use client";

import { motion } from "framer-motion";
import { Search, ClipboardList, Handshake, PartyPopper } from "lucide-react";
import SectionHeading, {
  fadeUpDelayed,
  inViewViewport,
} from "@/components/home/SectionHeading";

/** Four-step booking flow explained on the home page. */
const STEPS = [
  {
    icon: Search,
    title: "Explore catering packages",
    description:
      "Browse verified catering packages by category, price and guest count — with full menus and clear per-person pricing.",
  },
  {
    icon: ClipboardList,
    title: "Submit your event requirements",
    description:
      "Tell us your event type, date, location and guest count in one simple booking request.",
  },
  {
    icon: Handshake,
    title: "Confirm your booking",
    description:
      "The catering manager reviews your request and confirms the quotation — you approve before anything is locked in.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy your event",
    description:
      "Our partner prepares and serves your event flawlessly, and you pay securely online only after the service is completed.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="How it works"
          title="Catering your event in four simple steps"
          subtitle="From first browse to the final toast — CaterPro keeps the whole booking journey clear, quick and stress-free."
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewViewport}
          variants={{ hidden: {}, show: {} }}
          className="grid gap-10 lg:gap-8 lg:grid-cols-4"
        >
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              variants={fadeUpDelayed(i * 0.08)}
              className="relative text-center"
            >
              {/* Connecting line between steps (desktop only) */}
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
              <p className="mt-2 text-sm text-muted leading-relaxed max-w-[26ch] mx-auto">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
