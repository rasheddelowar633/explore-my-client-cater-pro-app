"use client";

import PageHeader from "@/components/admin/PageHeader";
import ProfilePanel from "@/components/ProfilePanel";

export default function AdminProfilePage() {
  return (
    <>
      <PageHeader title="My Profile" />
      <ProfilePanel />
    </>
  );
}
