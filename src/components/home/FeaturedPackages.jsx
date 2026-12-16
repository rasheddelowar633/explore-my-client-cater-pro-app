"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import { get } from "@/lib/api";
import PackageCard from "@/components/PackageCard";
import Button from "@/components/ui/Button";
import { CardSkeletonGrid, EmptyState, ErrorState } from "@/components/ui/Feedback";
import SectionHeading, {
  fadeUpDelayed,
  inViewViewport,
} from "@/components/home/SectionHeading";

/** Featured catering packages — loaded from the public API. */
export default function FeaturedPackages() {
  const [packages, setPackages] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const data = await get("/packages/featured");
      const list = Array.isArray(data)
        ? data
        : data?.packages || [];
      setPackages(list);
      setStatus("success");
    } catch (err) {
      setErrorMessage(
        err?.message || "We couldn't load the featured packages right now."
      );
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section
      id="featured"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
    >
      <SectionHeading
        eyebrow="Featured packages"
        title="Handpicked catering packages"
        subtitle="Browse the most loved packages from verified catering partners — real menus, transparent per-person pricing and clear minimum guest counts."
        action={
          <Button as={Link} href="/packages" variant="secondary">
            View all packages
            <ArrowRight size={15} aria-hidden="true" />
          </Button>
        }
      />

      {status === "loading" && <CardSkeletonGrid count={6} />}

      {status === "error" && (
        <ErrorState
          title="Featured packages are unavailable"
          message={errorMessage}
          onRetry={load}
        />
      )}

      {status === "success" && packages.length === 0 && (
        <EmptyState
          icon={UtensilsCrossed}
          title="No featured packages yet"
          message="Our catering partners are cooking something up. Explore all available packages in the meantime."
          action={
            <Button as={Link} href="/packages">
              Explore Catering Services
              <ArrowRight size={15} aria-hidden="true" />
            </Button>
          }
        />
      )}

      {status === "success" && packages.length > 0 && (
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={inViewViewport}
          variants={{ hidden: {}, show: {} }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {packages.map((pkg, i) => (
            <motion.div
              key={pkg._id || pkg.id || i}
              variants={fadeUpDelayed((i % 3) * 0.07)}
              className="h-full"
            >
              <PackageCard pkg={pkg} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
