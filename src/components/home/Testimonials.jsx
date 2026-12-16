"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageSquareQuote, Star } from "lucide-react";
import { get } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { CardSkeletonGrid, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { avatarFallback } from "@/lib/utils";
import SectionHeading, {
  fadeUpDelayed,
  inViewViewport,
} from "@/components/home/SectionHeading";

/** Star rating row — gold-filled lucide Stars. */
function Stars({ rating }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`Rated ${rating} out of 5 stars`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          aria-hidden="true"
          className={
            n <= rating ? "fill-gold-500 text-gold-500" : "fill-line text-line"
          }
        />
      ))}
    </div>
  );
}

/** Approved customer testimonials — loaded from the public API. */
export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const data = await get("/testimonials", { approved: "true" });
      const list = Array.isArray(data)
        ? data
        : data?.testimonials || [];
      setTestimonials(list);
      setStatus("success");
    } catch (err) {
      setErrorMessage(
        err?.message || "We couldn't load the testimonials right now."
      );
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section
      id="testimonials"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
    >
      <SectionHeading
        eyebrow="Testimonials"
        title="What our customers say"
        subtitle="Real stories from customers who planned weddings, corporate events and celebrations through CaterPro."
      />

      {status === "loading" && <CardSkeletonGrid count={3} />}

      {status === "error" && (
        <ErrorState
          title="Testimonials are unavailable"
          message={errorMessage}
          onRetry={load}
        />
      )}

      {status === "success" && testimonials.length === 0 && (
        <EmptyState
          icon={MessageSquareQuote}
          title="Be the first to share your experience"
          message="Customer reviews will appear here as soon as they're published — book your first event and tell others how it went!"
        />
      )}

      {status === "success" && testimonials.length > 0 && (
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewViewport}
          variants={{ hidden: {}, show: {} }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {testimonials.map((t, i) => {
            const rating = Math.min(5, Math.max(1, Number(t.rating) || 5));
            return (
              <motion.div
                key={t._id || i}
                variants={fadeUpDelayed((i % 3) * 0.07)}
                className="h-full"
              >
                <Card hover className="flex h-full flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Stars rating={rating} />
                    <MessageSquareQuote
                      size={22}
                      aria-hidden="true"
                      className="text-brand-200"
                    />
                  </div>

                  <blockquote className="mt-4 text-sm text-ink-soft leading-relaxed flex-1">
                    “{t.comment}”
                  </blockquote>

                  <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={t.image || avatarFallback(t.name || "Guest")}
                      alt={t.name || "Customer"}
                      loading="lazy"
                      className="h-11 w-11 rounded-full object-cover bg-cream-dark shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-ink truncate">
                        {t.name || "Happy customer"}
                      </p>
                      <p className="text-xs text-muted truncate">
                        {t.role || "CaterPro customer"}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </section>
  );
}
