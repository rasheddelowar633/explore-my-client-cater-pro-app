"use client";

// Manage catering managers: approve pending manager requests, activate /
// suspend existing managers, inspect their profile + activity summary, and
// create approved manager accounts directly (CONTRACT §6 "Admin").

import { useState } from "react";
import { CheckCircle2, Eye, Plus, ShieldCheck, UserPlus, XCircle } from "lucide-react";
import { toast } from "sonner";
import { get, patch, post } from "@/lib/api";
import { avatarFallback, formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import Modal, { ConfirmDialog } from "@/components/ui/Modal";
import { Field, FormError, Input } from "@/components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TBody, TD, THead, TableContainer, TR } from "@/components/ui/Table";
import { asList, numOf, unwrap, useAdminData } from "@/components/admin/helpers";

function UserCell({ user }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={user.image || avatarFallback(user.name || "U")}
        alt=""
        className="h-9 w-9 shrink-0 rounded-full object-cover bg-brand-100"
      />
      <div className="min-w-0">
        <p className="font-medium text-ink truncate">{user.name || "—"}</p>
        <p className="text-xs text-muted truncate">{user.email}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status !== "suspended";
  return (
    <Badge tone={active ? "herb" : "red"}>{active ? "Active" : "Suspended"}</Badge>
  );
}

export default function AdminManagersPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useAdminData(
    () => get("/admin/managers", { page }),
    [page]
  );

  const rows = asList(data, ["managers"]);
  const total = numOf(data, ["total"], 0) || 0;
  const pages = numOf(data, ["pages"], 1) || 1;

  // The endpoint mixes managers and pending manager requests in one list.
  const pending = rows.filter((u) => u.managerRequest === "pending");
  const managers = rows.filter((u) => u.managerRequest !== "pending");

  const [busyId, setBusyId] = useState(null);
  const [suspendTarget, setSuspendTarget] = useState(null);

  // Details modal (GET /admin/users/:id → { user, summary })
  const [detailId, setDetailId] = useState(null);
  const detail = useAdminData(
    () => (detailId ? get(`/admin/users/${detailId}`) : Promise.resolve(null)),
    [detailId]
  );
  const detailPayload = unwrap(detail.data);
  const detailUser = detailId ? detailPayload?.user ?? null : null;
  const detailSummary = detailPayload?.summary ?? {};

  // Add-manager modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ email: "", name: "", password: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const approve = async (u) => {
    setBusyId(u.id);
    try {
      await patch(`/admin/managers/${u.id}`, { approve: true });
      toast.success(`${u.name || "User"} approved as a manager`);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not approve this request");
    } finally {
      setBusyId(null);
    }
  };

  const changeStatus = async (u, status) => {
    setBusyId(u.id);
    try {
      await patch(`/admin/managers/${u.id}`, { status });
      toast.success(
        status === "suspended"
          ? `${u.name || "Manager"} suspended — their packages are hidden from the public site`
          : `${u.name || "Manager"} reactivated`
      );
      reload();
    } catch (err) {
      toast.error(err.message || "Could not update this manager");
    } finally {
      setBusyId(null);
    }
  };

  const confirmSuspend = async () => {
    if (!suspendTarget) return;
    await changeStatus(suspendTarget, "suspended");
    setSuspendTarget(null);
  };

  const submitManager = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setFormError("Enter a valid email address.");
      return;
    }
    if (!form.name.trim()) {
      setFormError("Name is required.");
      return;
    }
    if (form.password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    setSaving(true);
    try {
      await post("/admin/managers", {
        email: form.email.trim(),
        name: form.name.trim(),
        password: form.password,
      });
      toast.success("Manager account created");
      setAddOpen(false);
      setForm({ email: "", name: "", password: "" });
      reload();
    } catch (err) {
      toast.error(err.message || "Could not create the manager");
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <PageHeader
      title="Manage Managers"
      subtitle="Approve pending requests, control manager access and create catering manager accounts directly."
      action={
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <UserPlus size={15} /> Add manager
        </Button>
      }
    />
  );

  if (loading && !data) {
    return (
      <>
        {header}
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Could not load managers"
            message={error.message}
            onRetry={reload}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {header}

      {/* Pending manager requests */}
      {pending.length > 0 && (
        <Card className="mb-6 border-gold-400/50 bg-gold-400/5">
          <CardHeader
            title="Pending requests"
            subtitle="Users who asked to become catering managers — approving grants manager access immediately."
            action={<Badge tone="gold">{pending.length} pending</Badge>}
          />
          <CardBody className="!px-0 !pb-4">
            <ul className="divide-y divide-line">
              {pending.map((u) => (
                <li
                  key={u.id}
                  className="flex flex-wrap items-center gap-3 px-5 sm:px-6 py-3.5"
                >
                  <div className="flex-1 min-w-[200px]">
                    <UserCell user={u} />
                  </div>
                  {u.businessName && (
                    <span className="text-xs text-muted truncate max-w-[160px]">
                      {u.businessName}
                    </span>
                  )}
                  <span className="text-xs text-muted">{formatDate(u.createdAt)}</span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => setDetailId(u.id)}
                    >
                      <Eye size={13} /> Details
                    </Button>
                    <Button
                      size="xs"
                      variant="success"
                      loading={busyId === u.id}
                      onClick={() => approve(u)}
                    >
                      <CheckCircle2 size={13} /> Approve
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {/* Managers table */}
      {managers.length === 0 && pending.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title="No managers yet"
            message="Approved catering managers appear here — create one directly or approve a pending request."
            action={
              <Button size="sm" onClick={() => setAddOpen(true)}>
                <Plus size={15} /> Add manager
              </Button>
            }
          />
        </Card>
      ) : managers.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title="No managers yet"
            message="Catering managers you approve or create will show up here."
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 mb-4 text-sm text-muted">
            <span>
              {total} {total === 1 ? "user" : "users"} in this list
            </span>
          </div>

          <TableContainer className="min-w-[860px]">
            <THead
              columns={[
                { label: "Manager" },
                { label: "Business" },
                { label: "Status" },
                { label: "Packages" },
                { label: "Bookings" },
                { label: "Joined" },
                { label: "Actions" },
              ]}
            />
            <TBody>
              {managers.map((u) => (
                <TR key={u.id}>
                  <TD colLabel="Manager">
                    <UserCell user={u} />
                  </TD>
                  <TD colLabel="Business" className="max-w-[180px] truncate">
                    {u.businessName || "—"}
                  </TD>
                  <TD colLabel="Status">
                    <StatusBadge status={u.status} />
                  </TD>
                  <TD colLabel="Packages" className="whitespace-nowrap font-medium text-ink">
                    {numOf(u, ["packageCount"], 0) || 0}
                  </TD>
                  <TD colLabel="Bookings" className="whitespace-nowrap font-medium text-ink">
                    {numOf(u, ["bookingCount"], 0) || 0}
                  </TD>
                  <TD colLabel="Joined" className="whitespace-nowrap">
                    {formatDate(u.createdAt)}
                  </TD>
                  <TD colLabel="Actions">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => setDetailId(u.id)}
                      >
                        <Eye size={13} /> Details
                      </Button>
                      {u.status === "suspended" ? (
                        <Button
                          size="xs"
                          variant="ghost"
                          loading={busyId === u.id}
                          onClick={() => changeStatus(u, "active")}
                        >
                          <CheckCircle2 size={13} /> Activate
                        </Button>
                      ) : (
                        <Button
                          size="xs"
                          variant="ghost"
                          loading={busyId === u.id}
                          onClick={() => setSuspendTarget(u)}
                        >
                          <XCircle size={13} /> Suspend
                        </Button>
                      )}
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </TableContainer>

          <Pagination page={page} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* Add manager modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add catering manager"
        subtitle="Creates an approved manager account directly — no signup needed."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={submitManager} loading={saving}>
              <Plus size={15} /> Create manager
            </Button>
          </>
        }
      >
        <form onSubmit={submitManager} className="space-y-4">
          <Field label="Email" htmlFor="mgr-email" required>
            <Input
              id="mgr-email"
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="manager@example.com"
              autoComplete="email"
            />
          </Field>
          <Field label="Full name" htmlFor="mgr-name" required>
            <Input
              id="mgr-name"
              value={form.name}
              onChange={set("name")}
              placeholder="Rahim Uddin"
              maxLength={100}
              autoComplete="name"
            />
          </Field>
          <Field label="Password" htmlFor="mgr-password" required hint="min 8 characters">
            <Input
              id="mgr-password"
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </Field>
          <FormError message={formError} />
          {/* Hidden submit so Enter works in the form */}
          <button type="submit" className="hidden" aria-hidden />
        </form>
      </Modal>

      {/* Details modal */}
      <Modal
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title="Manager details"
        subtitle={detailUser?.email || undefined}
        size="lg"
      >
        {detail.loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : detail.error ? (
          <ErrorState
            className="py-8"
            title="Could not load this user"
            message={detail.error.message}
            onRetry={detail.reload}
          />
        ) : !detailUser ? (
          <EmptyState title="User not found" />
        ) : (
          <div className="space-y-5">
            {/* Identity */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-cream/60 px-4 py-3.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={detailUser.image || avatarFallback(detailUser.name || "U")}
                alt=""
                className="h-14 w-14 rounded-full object-cover bg-brand-100 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold text-ink truncate">
                  {detailUser.name || "—"}
                </p>
                <p className="text-sm text-muted truncate">{detailUser.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="brand" className="uppercase tracking-wide">
                  {detailUser.role || "customer"}
                </Badge>
                <StatusBadge status={detailUser.status} />
              </div>
            </div>

            {/* Profile fields */}
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Phone</dt>
                <dd className="text-ink mt-0.5">{detailUser.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Joined</dt>
                <dd className="text-ink mt-0.5">{formatDate(detailUser.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Business</dt>
                <dd className="text-ink mt-0.5">{detailUser.businessName || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Request status</dt>
                <dd className="text-ink mt-0.5 capitalize">
                  {detailUser.managerRequest || "—"}
                </dd>
              </div>
              {detailUser.businessDescription && (
                <div className="sm:col-span-2">
                  <dt className="text-muted text-xs uppercase tracking-wide">
                    Business description
                  </dt>
                  <dd className="text-ink mt-0.5 leading-relaxed">
                    {detailUser.businessDescription}
                  </dd>
                </div>
              )}
            </dl>

            {/* Activity summary */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Packages</p>
                <p className="font-display text-xl font-semibold text-ink mt-1">
                  {numOf(detailSummary, ["packageCount"], 0) || 0}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Bookings</p>
                <p className="font-display text-xl font-semibold text-ink mt-1">
                  {numOf(detailSummary, ["bookingCount"], 0) || 0}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-white px-4 py-3">
                <p className="text-xs uppercase tracking-wide text-muted">Total paid</p>
                <p className="font-display text-xl font-semibold text-ink mt-1">
                  {formatBDT(numOf(detailSummary, ["totalPaid"], 0) || 0)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Suspend confirmation */}
      <ConfirmDialog
        open={!!suspendTarget}
        onClose={() => setSuspendTarget(null)}
        onConfirm={confirmSuspend}
        loading={busyId === suspendTarget?.id}
        title="Suspend this manager?"
        message={
          suspendTarget
            ? `${suspendTarget.name || "This manager"} will lose access to their dashboard, and their packages will be hidden from the public site until reactivated. Existing bookings are kept.`
            : ""
        }
        confirmLabel="Suspend manager"
      />
    </>
  );
}
