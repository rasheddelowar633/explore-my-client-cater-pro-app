"use client";

// Manage all packages platform-wide: search/filter, edit content + visibility,
// toggle featured and delete (soft-delete when bookings exist).
// Admins never touch prices — pricing belongs to the package owner (rule 5).

import { useState } from "react";
import { Info, Pencil, Search, Star, Trash2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { del, get, patch } from "@/lib/api";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import PageHeader from "@/components/admin/PageHeader";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Modal, { ConfirmDialog } from "@/components/ui/Modal";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/Form";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";
import { TBody, TD, THead, TableContainer, TR } from "@/components/ui/Table";
import {
  PKG_STATUS_META,
  asList,
  firstOf,
  numOf,
  useAdminData,
  useDebounced,
} from "@/components/admin/helpers";

function PkgStatusBadge({ status }) {
  const meta = PKG_STATUS_META[status] || {
    label: status || "Unknown",
    className: "bg-neutral-100 text-neutral-600 ring-neutral-400/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ring-1 ring-inset whitespace-nowrap",
        meta.className
      )}
    >
      {meta.label}
    </span>
  );
}

export default function AdminPackagesPage() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounced(searchInput, 400);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  // Public categories endpoint also works with an admin token.
  const cats = useAdminData(() => get("/categories"), []);
  const categories = asList(cats.data, ["categories"]);

  const { data, loading, error, reload } = useAdminData(
    () => get("/admin/packages", { search, category, status, page }),
    [search, category, status, page]
  );

  const rows = asList(data, ["packages"]);
  const total = numOf(data, ["total"], 0) || 0;
  const pages = numOf(data, ["pages"], 1) || 1;

  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);

  // Edit modal — only fields PATCH /admin/packages/:id accepts.
  const [editPkg, setEditPkg] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    image: "",
    categoryId: "",
    status: "active",
    featured: false,
  });
  const [editError, setEditError] = useState("");
  const [saving, setSaving] = useState(false);

  const openEdit = (pkg) => {
    setEditPkg(pkg);
    setEditForm({
      name: pkg.name || "",
      description: pkg.description || "",
      image: pkg.image || "",
      categoryId: pkg.categoryId || "",
      status: ["active", "hidden", "archived"].includes(pkg.status)
        ? pkg.status
        : "active",
      featured: Boolean(pkg.featured),
    });
    setEditError("");
  };

  const setEdit = (key) => (e) =>
    setEditForm((f) => ({
      ...f,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const saveEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    if (!editForm.name.trim()) {
      setEditError("Name is required.");
      return;
    }
    const body = {
      name: editForm.name.trim(),
      description: editForm.description.trim(),
      image: editForm.image.trim(),
      status: editForm.status,
      featured: Boolean(editForm.featured),
    };
    if (editForm.categoryId) body.categoryId = editForm.categoryId;
    setSaving(true);
    try {
      await patch(`/admin/packages/${editPkg.id}`, body);
      toast.success("Package updated");
      setEditPkg(null);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not update this package");
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (pkg) => {
    setBusyId(pkg.id);
    try {
      await patch(`/admin/packages/${pkg.id}`, { featured: !pkg.featured });
      toast.success(pkg.featured ? "Removed from featured" : "Package marked as featured");
      reload();
    } catch (err) {
      toast.error(err.message || "Could not update the featured flag");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      const res = await del(`/admin/packages/${deleting.id}`);
      if (res?.softDeleted) {
        toast.warning("Package archived — it has existing bookings");
      } else {
        toast.success("Package deleted");
      }
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(err.message || "Could not delete this package");
    } finally {
      setDeletePending(false);
    }
  };

  const header = (
    <PageHeader
      title="All Packages"
      subtitle="Review every catering package on the platform — edit content, control visibility and manage featured placement."
    />
  );

  const filters = (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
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
            placeholder="Search packages by name…"
            aria-label="Search packages"
            className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
          />
        </div>
        <div className="w-[180px]">
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug || c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-[150px]">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="hidden">Hidden</option>
            <option value="archived">Archived</option>
          </Select>
        </div>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted mt-3">
        <Info size={13} className="shrink-0" aria-hidden />
        Package prices are set by their owner — admins manage content and visibility only.
      </p>
    </div>
  );

  if (loading && !data) {
    return (
      <>
        {header}
        {filters}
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
        {filters}
        <Card>
          <ErrorState
            title="Could not load packages"
            message={error.message}
            onRetry={reload}
          />
        </Card>
      </>
    );
  }

  const hasFilters = Boolean(search || category || status);

  return (
    <>
      {header}
      {filters}

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={UtensilsCrossed}
            title={hasFilters ? "No packages match your filters" : "No packages yet"}
            message={
              hasFilters
                ? "Try a different search term or clear the filters."
                : "Packages created by catering managers will appear here."
            }
            action={
              hasFilters ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchInput("");
                    setCategory("");
                    setStatus("");
                    setPage(1);
                  }}
                >
                  Clear filters
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 mb-4 text-sm text-muted">
            <span>
              {total} package{total === 1 ? "" : "s"}
              {hasFilters ? " matching your filters" : ""}
            </span>
          </div>

          <TableContainer className="min-w-[940px]">
            <THead
              columns={[
                { label: "Package" },
                { label: "Category" },
                { label: "Manager" },
                { label: "Price" },
                { label: "Status" },
                { label: "Featured" },
                { label: "Actions" },
              ]}
            />
            <TBody>
              {rows.map((pkg) => (
                <TR key={pkg.id}>
                  <TD colLabel="Package">
                    <div className="flex items-center gap-3 min-w-0">
                      {pkg.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={pkg.image}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-lg object-cover bg-cream-dark"
                          loading="lazy"
                        />
                      ) : (
                        <span className="h-10 w-10 shrink-0 rounded-lg bg-cream-dark text-muted flex items-center justify-center">
                          <UtensilsCrossed size={16} aria-hidden />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate max-w-[220px]">
                          {pkg.name || "—"}
                        </p>
                        <p className="text-xs text-muted">{formatDate(pkg.createdAt)}</p>
                      </div>
                    </div>
                  </TD>
                  <TD colLabel="Category">{pkg.categoryName || "Uncategorised"}</TD>
                  <TD colLabel="Manager" className="max-w-[160px] truncate">
                    {firstOf(pkg, ["managerName", "businessName"], "—")}
                  </TD>
                  <TD colLabel="Price" className="whitespace-nowrap">
                    <span className="font-medium text-ink">
                      {formatBDT(pkg.pricePerPerson)}
                    </span>
                    <span className="block text-[11px] text-muted">owner-set</span>
                  </TD>
                  <TD colLabel="Status">
                    <PkgStatusBadge status={pkg.status} />
                  </TD>
                  <TD colLabel="Featured">
                    <button
                      onClick={() => toggleFeatured(pkg)}
                      disabled={busyId === pkg.id}
                      aria-label={pkg.featured ? "Remove from featured" : "Mark as featured"}
                      title={pkg.featured ? "Remove from featured" : "Mark as featured"}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50",
                        pkg.featured
                          ? "bg-gold-400/15 text-gold-600 hover:bg-gold-400/25"
                          : "text-muted hover:text-gold-600 hover:bg-gold-400/10"
                      )}
                    >
                      <Star
                        size={14}
                        className={pkg.featured ? "fill-current" : ""}
                        aria-hidden
                      />
                      {pkg.featured ? "Featured" : "Feature"}
                    </button>
                  </TD>
                  <TD colLabel="Actions">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => openEdit(pkg)}
                      >
                        <Pencil size={13} /> Edit
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => setDeleting(pkg)}
                      >
                        <Trash2 size={13} /> Delete
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </TableContainer>

          <Pagination page={page} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* Edit modal */}
      <Modal
        open={!!editPkg}
        onClose={() => setEditPkg(null)}
        title="Edit package"
        subtitle={editPkg?.name || undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditPkg(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={saveEdit} loading={saving}>
              Save changes
            </Button>
          </>
        }
      >
        <form onSubmit={saveEdit} className="space-y-4">
          <Field label="Name" htmlFor="pkg-name" required>
            <Input
              id="pkg-name"
              value={editForm.name}
              onChange={setEdit("name")}
              maxLength={160}
            />
          </Field>
          <Field label="Description" htmlFor="pkg-desc">
            <Textarea
              id="pkg-desc"
              value={editForm.description}
              onChange={setEdit("description")}
              rows={4}
              maxLength={4000}
            />
          </Field>
          <Field label="Image URL" htmlFor="pkg-image">
            <Input
              id="pkg-image"
              value={editForm.image}
              onChange={setEdit("image")}
              maxLength={1000}
              placeholder="https://…"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" htmlFor="pkg-category">
              <Select
                id="pkg-category"
                value={editForm.categoryId}
                onChange={setEdit("categoryId")}
              >
                <option value="">— no change —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Visibility" htmlFor="pkg-status">
              <Select id="pkg-status" value={editForm.status} onChange={setEdit("status")}>
                <option value="active">Active</option>
                <option value="hidden">Hidden</option>
                <option value="archived">Archived</option>
              </Select>
            </Field>
          </div>
          <label className="flex items-center gap-2.5 text-sm text-ink-soft cursor-pointer select-none">
            <input
              type="checkbox"
              checked={editForm.featured}
              onChange={setEdit("featured")}
              className="h-4 w-4 rounded border-line text-brand-600 focus:ring-brand-500/15"
            />
            Featured — highlighted on the public site
          </label>

          <div className="rounded-xl bg-cream/70 border border-line px-4 py-3 text-xs text-muted leading-relaxed">
            Package prices are set by their owner. Admins cannot change pricing here.
          </div>

          <FormError message={editError} />
          <button type="submit" className="hidden" aria-hidden />
        </form>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deletePending}
        title="Delete this package?"
        message={
          deleting
            ? `“${deleting.name}” will be permanently removed. If bookings already reference it, the package will be archived instead so booking history stays intact.`
            : ""
        }
        confirmLabel="Delete package"
      />
    </>
  );
}
