"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  UtensilsCrossed,
  Tag,
  CalendarCheck,
  Lock,
  HandCoins,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import SectionHeading, {
  fadeUpDelayed,
  inViewViewport,
} from "@/components/home/SectionHeading";

/** Six platform benefits shown on the home page. */
const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Catering Partners",
    description:
      "Every catering business is reviewed before joining the platform, so you always book with confidence.",
  },
  {
    icon: UtensilsCrossed,
    title: "Flexible Catering Packages",
    description:
      "From intimate dinners to grand weddings — pick packages that fit your guest count, menu and budget.",
  },
  {
    icon: Tag,
    title: "Transparent Pricing",
    description:
      "Clear per-person pricing with no hidden charges. What you see on the package is what you pay.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    description:
      "Submit requests, follow confirmations and track every status update from one simple dashboard.",
  },
  {
    icon: Lock,
    title: "Secure Online Payments",
    description:
      "Pay online through a trusted payment gateway with encrypted, server-verified transactions.",
  },
  {
    icon: HandCoins,
    title: "Pay After Service",
    description:
      "Service first, payment later — settle your bill only after your event has been successfully served.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-cream-dark border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <SectionHeading
          eyebrow="Why choose CaterPro"
          title="A better way to book catering"
          subtitle="Everything you need to plan a delicious event — trusted partners, honest prices and a booking flow that respects your time."
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewViewport}
          variants={{ hidden: {}, show: {} }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {BENEFITS.map((benefit, i) => (
            <motion.div
              key={benefit.title}
              variants={fadeUpDelayed((i % 3) * 0.07)}
              className="h-full"
            >
              <Card hover className="h-full p-6 group">
                <div className="h-12 w-12 rounded-xl bg-white border border-line text-brand-600 flex items-center justify-center transition-colors duration-200 group-hover:bg-brand-600 group-hover:border-brand-600 group-hover:text-white group-hover:shadow-md">
                  <benefit.icon size={22} aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {benefit.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
