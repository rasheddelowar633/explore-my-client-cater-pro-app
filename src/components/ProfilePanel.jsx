"use client";

// Shared profile panel used by the customer / manager / admin profile pages:
// personal details for everyone, business fields for managers, and a
// separate password-change card (CONTRACT §6 "Profile").

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { KeyRound, Save, Store, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { patch } from "@/lib/api";
import { avatarFallback, formatDate } from "@/lib/utils";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Field, Input, Textarea, FormError } from "@/components/ui/Form";
import { Skeleton } from "@/components/ui/Feedback";

const EMPTY = {
  name: "",
  phone: "",
  address: "",
  image: "",
  businessName: "",
  businessDescription: "",
  businessImage: "",
};

export default function ProfilePanel() {
  const { user, loading, updateProfile } = useAuth();
  const isManager = user?.role === "manager";

  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Password card
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwPending, setPwPending] = useState(false);
  const [pwError, setPwError] = useState("");

  // Seed the form from the session user once it restores, then refresh
  // from the API so long-lived sessions pick up server-side changes.
  useEffect(() => {
    if (!user) return;
    setForm((prev) =>
      prev.name === ""
        ? {
            name: user.name || "",
            phone: user.phone || "",
            address: user.address || "",
            image: user.image || "",
            businessName: user.businessName || "",
            businessDescription: user.businessDescription || "",
            businessImage: user.businessImage || "",
          }
        : prev
    );
  }, [user]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    if (!form.name.trim()) {
      setSaveError("Name is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        image: form.image.trim(),
      };
      if (isManager) {
        payload.businessName = form.businessName.trim();
        payload.businessDescription = form.businessDescription.trim();
        payload.businessImage = form.businessImage.trim();
      }
      await updateProfile(payload);
      toast.success("Profile updated");
    } catch (err) {
      setSaveError(err.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    if (pw.newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (pw.newPassword !== pw.confirm) {
      setPwError("New passwords do not match.");
      return;
    }
    setPwPending(true);
    try {
      await patch("/profile/password", {
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      toast.success("Password updated");
    } catch (err) {
      setPwError(err.message || "Could not update your password.");
    } finally {
      setPwPending(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="space-y-6">
        <Card className="p-6 space-y-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </Card>
        <Card className="p-6 space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ---------- Profile details ---------- */}
      <Card>
        <CardHeader
          title="Profile details"
          subtitle="How your name and contact information appear to catering managers."
        />
        <CardBody>
          <form onSubmit={handleSave} className="space-y-5">
            {/* Identity summary */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-cream/60 px-4 py-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.image || avatarFallback(user.name || "U")}
                alt=""
                className="h-14 w-14 rounded-full object-cover bg-brand-100 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-ink truncate">
                  {user.name}
                </p>
                <p className="text-sm text-muted truncate">{user.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand" className="uppercase tracking-wide">
                  {user.role}
                </Badge>
                {user.status && (
                  <Badge tone={user.status === "active" ? "herb" : "red"}>
                    {user.status}
                  </Badge>
                )}
                {user.createdAt && (
                  <span className="text-xs text-muted">
                    Member since {formatDate(user.createdAt)}
                  </span>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="pf-name" required>
                <Input
                  id="pf-name"
                  value={form.name}
                  onChange={set("name")}
                  maxLength={100}
                  autoComplete="name"
                />
              </Field>
              <Field label="Phone" htmlFor="pf-phone" hint="shared with managers">
                <Input
                  id="pf-phone"
                  value={form.phone}
                  onChange={set("phone")}
                  maxLength={30}
                  placeholder="017XXXXXXXX"
                  autoComplete="tel"
                />
              </Field>
            </div>

            <Field label="Address" htmlFor="pf-address">
              <Input
                id="pf-address"
                value={form.address}
                onChange={set("address")}
                maxLength={1000}
                placeholder="Area, city"
              />
            </Field>

            <Field
              label="Profile image URL"
              htmlFor="pf-image"
              hint="https://… or /image.jpg"
            >
              <Input
                id="pf-image"
                value={form.image}
                onChange={set("image")}
                maxLength={1000}
                placeholder="https://example.com/photo.jpg"
              />
            </Field>

            {/* ---------- Manager business fields ---------- */}
            {isManager && (
              <div className="rounded-xl border border-gold-400/40 bg-gold-400/5 p-4 space-y-4">
                <div className="flex items-center gap-2 text-gold-600">
                  <Store size={16} />
                  <p className="text-xs font-semibold uppercase tracking-wide">
                    Catering business
                  </p>
                </div>
                <Field label="Business name" htmlFor="pf-business">
                  <Input
                    id="pf-business"
                    value={form.businessName}
                    onChange={set("businessName")}
                    maxLength={200}
                    placeholder="Spice Route Caterers"
                  />
                </Field>
                <Field label="Business description" htmlFor="pf-business-desc">
                  <Textarea
                    id="pf-business-desc"
                    value={form.businessDescription}
                    onChange={set("businessDescription")}
                    rows={3}
                    maxLength={3000}
                    placeholder="What makes your catering business special…"
                  />
                </Field>
                <Field
                  label="Business image URL"
                  htmlFor="pf-business-image"
                  hint="shown on your public packages"
                >
                  <Input
                    id="pf-business-image"
                    value={form.businessImage}
                    onChange={set("businessImage")}
                    maxLength={200}
                    placeholder="https://…"
                  />
                </Field>
              </div>
            )}

            <FormError message={saveError} />

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                <Save size={15} /> Save changes
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {/* ---------- Password ---------- */}
      <Card>
        <CardHeader
          title="Change password"
          subtitle="Use at least 8 characters you don't use elsewhere."
        />
        <CardBody>
          <form onSubmit={handlePassword} className="space-y-4 max-w-md">
            <Field label="Current password" htmlFor="pw-current" required>
              <Input
                id="pw-current"
                type="password"
                value={pw.currentPassword}
                onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
                autoComplete="current-password"
              />
            </Field>
            <Field label="New password" htmlFor="pw-new" required hint="min 8 characters">
              <Input
                id="pw-new"
                type="password"
                value={pw.newPassword}
                onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
                autoComplete="new-password"
              />
            </Field>
            <Field label="Confirm new password" htmlFor="pw-confirm" required>
              <Input
                id="pw-confirm"
                type="password"
                value={pw.confirm}
                onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
                autoComplete="new-password"
              />
            </Field>

            <FormError message={pwError} />

            <Button type="submit" loading={pwPending}>
              <KeyRound size={15} /> Update password
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* Role hint for admins visiting the shared panel */}
      {user.role === "admin" && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <UserRound size={14} /> Platform administrators manage users from the admin
          dashboard — this panel only edits your own account.
        </p>
      )}
    </div>
  );
}
