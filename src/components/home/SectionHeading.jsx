"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Shared fade/slide-up entrance used across home sections. */
export const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

/** Parent variant that staggers its motion children. */
export const staggerChildren = (delay = 0.08) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay } },
});

/** fadeUp with an inline delay — for cards that animate individually. */
export const fadeUpDelayed = (delay = 0) => ({
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut", delay },
  },
});

/** Consistent whileInView viewport options (animate once, when reasonably visible). */
export const inViewViewport = { once: true, amount: 0.15 };

/**
 * Consistent section heading: eyebrow + h2 + optional subtitle + optional action.
 * Animates in subtly when scrolled into view.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "center",
  className = "",
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={inViewViewport}
      className={cn(
        "max-w-2xl mb-10 sm:mb-12",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 mb-3">
          {eyebrow}
        </p>
      )}
      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base text-muted leading-relaxed">{subtitle}</p>
      )}
      {action && (
        <div
          className={cn(
            "mt-6 flex",
            align === "center" ? "justify-center" : "justify-start"
          )}
        >
          {action}
        </div>
      )}
    </motion.div>
  );
}
