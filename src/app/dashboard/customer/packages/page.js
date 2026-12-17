"use client";

// Explore Packages — the shared PackageBrowser (search/filter/sort/paginate
// against the public /packages endpoint). Cards link to the public detail
// page where booking happens.

import PageHeader from "@/components/customer/PageHeader";
import PackageBrowser from "@/components/PackageBrowser";

export default function CustomerPackagesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Customer dashboard"
        title="Explore Packages"
        subtitle="Browse catering packages, compare prices and menus, and book the one that fits your event."
      />
      <PackageBrowser limit={9} />
    </div>
  );
}
