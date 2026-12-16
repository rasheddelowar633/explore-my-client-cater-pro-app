"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { get } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { CardSkeletonGrid, EmptyState, ErrorState } from "@/components/ui/Feedback";
import SectionHeading, {
  fadeUpDelayed,
  inViewViewport,
} from "@/components/home/SectionHeading";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80";

/** Popular catering categories — loaded from the public API. */
export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const data = await get("/categories");
      const list = Array.isArray(data)
        ? data
        : data?.categories || [];
      setCategories(list);
      setStatus("success");
    } catch (err) {
      setErrorMessage(
        err?.message || "We couldn't load the catering categories right now."
      );
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
    >
      <SectionHeading
        eyebrow="Popular categories"
        title="Catering for every kind of event"
        subtitle="Start from the occasion you're planning — every category leads to curated packages from verified catering partners."
      />

      {status === "loading" && <CardSkeletonGrid count={6} />}

      {status === "error" && (
        <ErrorState
          title="Categories are unavailable"
          message={errorMessage}
          onRetry={load}
        />
      )}

      {status === "success" && categories.length === 0 && (
        <EmptyState
          icon={LayoutGrid}
          title="No categories yet"
          message="Catering categories will appear here as soon as they're published."
          action={
            <Button as={Link} href="/packages">
              Explore Catering Services
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          }
        />
      )}

      {status === "success" && categories.length > 0 && (
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewViewport}
          variants={{ hidden: {}, show: {} }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {categories.map((cat, i) => {
            const href = `/packages?category=${encodeURIComponent(
              cat.slug || cat._id || ""
            )}`;
            return (
              <motion.div
                key={cat._id || cat.slug || i}
                variants={fadeUpDelayed((i % 3) * 0.07)}
                className="h-full"
              >
                <Link
                  href={href}
                  className="group block h-full"
                  aria-label={`View ${cat.name} catering packages`}
                >
                  <Card hover className="flex h-full flex-col overflow-hidden">
                    <div className="aspect-[16/10] overflow-hidden bg-cream-dark">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image || FALLBACK_IMAGE}
                        alt={`${cat.name} catering`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold text-ink leading-snug group-hover:text-brand-700 transition-colors">
                          {cat.name}
                        </h3>
                        <ArrowRight
                          size={17}
                          aria-hidden="true"
                          className="mt-1 shrink-0 text-muted transition-all group-hover:text-brand-600 group-hover:translate-x-1"
                        />
                      </div>
                      <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2">
                        {cat.description ||
                          "Discover catering packages crafted for this occasion."}
                      </p>
                      <span className="mt-auto pt-4 text-xs font-semibold uppercase tracking-wide text-brand-600">
                        View packages
                      </span>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </section>
  );
}
