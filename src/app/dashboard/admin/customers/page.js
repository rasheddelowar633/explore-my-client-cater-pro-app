"use client";

// Manage customers: search, inspect their profile + activity summary, and
// change roles (customer | manager | admin) with confirmation (CONTRACT §6).

import { useState } from "react";
import { Eye, Search, ShieldCheck, UserCog } from "lucide-react";
import { toast } from "sonner";
import { get, patch } from "@/lib/api";
import { avatarFallback, formatBDT, formatDate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import PageHeader from "@/components/admin/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Modal, { ConfirmDialog } from "@/components/ui/Modal";
import { Field, Select } from "@/components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TBody, TD, THead, TableContainer, TR } from "@/components/ui/Table";
import {
  asList,
  numOf,
  unwrap,
  useAdminData,
  useDebounced,
} from "@/components/admin/helpers";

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

export default function AdminCustomersPage() {
  const { user: me } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebounced(searchInput, 400);
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useAdminData(
    () => get("/admin/customers", { search, page }),
    [search, page]
  );

  const rows = asList(data, ["customers"]);
  const total = numOf(data, ["total"], 0) || 0;
  const pages = numOf(data, ["pages"], 1) || 1;

  // Details modal (GET /admin/users/:id → { user, summary })
  const [detailId, setDetailId] = useState(null);
  const detail = useAdminData(
    () => (detailId ? get(`/admin/users/${detailId}`) : Promise.resolve(null)),
    [detailId]
  );
  const detailPayload = unwrap(detail.data);
  const detailUser = detailId ? detailPayload?.user ?? null : null;
  const detailSummary = detailPayload?.summary ?? {};

  // Role-change flow: modal (select) → ConfirmDialog → PATCH
  const [roleTarget, setRoleTarget] = useState(null);
  const [roleChoice, setRoleChoice] = useState("customer");
  const [roleConfirm, setRoleConfirm] = useState(false);
  const [roleBusy, setRoleBusy] = useState(false);

  const openRole = (u) => {
    setRoleTarget(u);
    setRoleChoice(u.role || "customer");
  };

  const applyRole = async () => {
    if (!roleTarget) return;
    setRoleBusy(true);
    try {
      await patch(`/admin/users/${roleTarget.id}/role`, { role: roleChoice });
      toast.success(`${roleTarget.name || "Customer"} is now ${roleChoice}`);
      setRoleConfirm(false);
      setRoleTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not change this role");
      setRoleConfirm(false);
    } finally {
      setRoleBusy(false);
    }
  };

  const header = (
    <PageHeader
      title="Manage Customers"
      subtitle="Search customers, open their full profile and promote accounts to manager or admin when needed."
    />
  );

  const searchBar = (
    <div className="mb-6 max-w-md relative">
      <Search
        size={16}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
        aria-hidden
      />
      <input
        type="search"
        value={searchInput}
        onChange={(e) => {
          setSearchInput(e.target.value);
          setPage(1);
        }}
        placeholder="Search by name or email…"
        aria-label="Search customers"
        className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
      />
    </div>
  );

  if (loading && !data) {
    return (
      <>
        {header}
        {searchBar}
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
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
        {searchBar}
        <Card>
          <ErrorState
            title="Could not load customers"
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
      {searchBar}

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title={search ? "No customers match your search" : "No customers yet"}
            message={
              search
                ? `Nothing found for “${search}”. Try a different name or email.`
                : "Registered customers will appear here once they sign up."
            }
            action={
              search ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchInput("");
                    setPage(1);
                  }}
                >
                  Clear search
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 mb-4 text-sm text-muted">
            <span>
              {total} customer{total === 1 ? "" : "s"}
              {search ? ` matching “${search}”` : ""}
            </span>
          </div>

          <TableContainer className="min-w-[820px]">
            <THead
              columns={[
                { label: "Customer" },
                { label: "Phone" },
                { label: "Status" },
                { label: "Bookings" },
                { label: "Joined" },
                { label: "Actions" },
              ]}
            />
            <TBody>
              {rows.map((u) => {
                const isSelf = me && String(u.id) === String(me.id);
                const bookingCount = numOf(
                  u,
                  ["bookingCount", "bookings", "totalBookings"],
                  null
                );
                return (
                  <TR key={u.id}>
                    <TD colLabel="Customer">
                      <UserCell user={u} />
                    </TD>
                    <TD colLabel="Phone" className="whitespace-nowrap">
                      {u.phone || "—"}
                    </TD>
                    <TD colLabel="Status">
                      <Badge tone={u.status === "suspended" ? "red" : "herb"}>
                        {u.status === "suspended" ? "Suspended" : "Active"}
                      </Badge>
                    </TD>
                    <TD colLabel="Bookings" className="whitespace-nowrap font-medium text-ink">
                      {bookingCount ?? "—"}
                    </TD>
                    <TD colLabel="Joined" className="whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </TD>
                    <TD colLabel="Actions">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="xs" variant="secondary" onClick={() => setDetailId(u.id)}>
                          <Eye size={13} /> View
                        </Button>
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => openRole(u)}
                          disabled={Boolean(isSelf)}
                          title={
                            isSelf
                              ? "You cannot change your own role"
                              : "Change this customer's role"
                          }
                        >
                          <UserCog size={13} /> Role
                        </Button>
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </TableContainer>

          <Pagination page={page} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* Details modal */}
      <Modal
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title="Customer details"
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
                <Badge tone={detailUser.status === "suspended" ? "red" : "herb"}>
                  {detailUser.status === "suspended" ? "Suspended" : "Active"}
                </Badge>
              </div>
            </div>

            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Phone</dt>
                <dd className="text-ink mt-0.5">{detailUser.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Address</dt>
                <dd className="text-ink mt-0.5">{detailUser.address || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Joined</dt>
                <dd className="text-ink mt-0.5">{formatDate(detailUser.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-muted text-xs uppercase tracking-wide">Email verified</dt>
                <dd className="text-ink mt-0.5">
                  {detailUser.emailVerified ? "Yes" : "No"}
                </dd>
              </div>
            </dl>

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

      {/* Role change modal */}
      <Modal
        open={!!roleTarget}
        onClose={() => setRoleTarget(null)}
        title="Change role"
        subtitle={roleTarget?.email || undefined}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRoleTarget(null)}>
              Cancel
            </Button>
            <Button onClick={() => setRoleConfirm(true)}>
              <UserCog size={15} /> Continue
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-soft leading-relaxed">
            Choose the role for <span className="font-medium text-ink">{roleTarget?.name}</span>.
          </p>
          <Field label="Role" htmlFor="role-select">
            <Select
              id="role-select"
              value={roleChoice}
              onChange={(e) => setRoleChoice(e.target.value)}
            >
              <option value="customer">customer</option>
              <option value="manager">manager</option>
              <option value="admin">admin</option>
            </Select>
          </Field>
        </div>
      </Modal>

      {/* Role confirmation */}
      <ConfirmDialog
        open={roleConfirm}
        onClose={() => setRoleConfirm(false)}
        onConfirm={applyRole}
        loading={roleBusy}
        title={`Change role to ${roleChoice}?`}
        message={
          roleChoice === "manager"
            ? `${roleTarget?.name || "This user"} will be promoted to a catering manager immediately — they will be able to create packages and receive bookings right away.`
            : roleChoice === "admin"
              ? `${roleTarget?.name || "This user"} will become a platform administrator with full access to users, packages, bookings and transactions.`
              : `${roleTarget?.name || "This user"} will become a regular customer and lose any manager or admin access.`
        }
        confirmLabel="Apply role change"
        tone={roleChoice === "customer" ? "danger" : "primary"}
      />
    </>
  );
}
