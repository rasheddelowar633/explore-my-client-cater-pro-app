"use client";

// Catering Manager — Profile: personal details plus the business fields
// shown on the manager's public packages (shared ProfilePanel).

import PageHeader from "@/components/manager/PageHeader";
import ProfilePanel from "@/components/ProfilePanel";

export default function ManagerProfilePage() {
  return (
    <div>
      <PageHeader
        title="Profile"
        subtitle="Your personal and business details — business name and description are shown to customers on your public packages."
      />
      <ProfilePanel />
    </div>
  );
}
