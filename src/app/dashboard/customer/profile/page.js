"use client";

// My Profile — shared ProfilePanel handles the details form (PATCH /profile)
// and the password-change card.

import PageHeader from "@/components/customer/PageHeader";
import ProfilePanel from "@/components/ProfilePanel";

export default function CustomerProfilePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Customer dashboard"
        title="My Profile"
        subtitle="Manage your personal details and how catering managers see your contact information."
      />
      <ProfilePanel />
    </div>
  );
}
