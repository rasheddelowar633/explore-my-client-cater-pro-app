"use client";

// Public "All Packages" page — a thin page shell around the shared
// PackageBrowser, which handles search, category/price filters, sorting,
// pagination, loading skeletons, empty states and errors on its own.

import PackageBrowser from "@/components/PackageBrowser";
import SectionHeading from "@/components/home/SectionHeading";

export default function PackagesPage() {
  return (
    <div className="min-h-full bg-cream">
      {/* Page header — same eyebrow/title/subtitle rhythm as home sections */}
      <section className="bg-white border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <SectionHeading
            eyebrow="Catering Services"
            title="All Packages"
            subtitle="Browse verified catering packages with transparent per-person pricing — filter by category and budget, then request your favourite in a couple of clicks."
          />
        </div>
      </section>

      {/* Filterable package grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <PackageBrowser limit={9} />
      </div>
    </div>
  );
}
