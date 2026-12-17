"use client";

// Manage Catering Packages: list/search/paginate own packages, create, edit,
// view the full menu, delete (soft-delete when bookings exist).

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Search, Pencil, Eye, Trash2, Users, Wallet, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { get, del } from "@/lib/api";
import { formatBDT, cn } from "@/lib/utils";
import PageHeader from "@/components/manager/PageHeader";
import PackageFormModal from "@/components/manager/PackageFormModal";
import MenuViewerModal from "@/components/manager/MenuViewerModal";
import { PACKAGE_STATUS_META, list, num } from "@/components/manager/manager-utils";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Modal";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import Pagination from "@/components/ui/Pagination";

function PackageStatusBadge({ status }) {
  const meta = PACKAGE_STATUS_META[status] || {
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

function GridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-line overflow-hidden">
          <Skeleton className="h-44 w-full rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-9 w-full rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // package being edited, or null = create
  const [menuPkg, setMenuPkg] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const firstLoad = useRef(true);

  // Debounce search → backend query (reset to page 1).
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch((prev) => {
        if (prev === searchInput.trim()) return prev;
        setPage(1);
        return searchInput.trim();
      });
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await get("/manager/packages", { search, page });
      const rows = list(res, "packages");
      const body = res && typeof res === "object" ? { ...(res.data && typeof res.data === "object" && !Array.isArray(res.data) ? res.data : {}), ...res } : {};
      setPackages(rows);
      setTotal(num(body.total, rows.length));
      setPages(num(body.pages, 1));
      setPage(num(body.page, page));
    } catch (err) {
      setError(err.message || "Could not load your packages.");
      setPackages([]);
    } finally {
      setLoading(false);
      firstLoad.current = false;
    }
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load, reload]);

  const refetch = () => setReload((r) => r + 1);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      const res = await del(`/manager/packages/${deleting.id || deleting._id}`);
      if (res?.softDeleted) {
        toast.warning("Package archived — it has existing bookings");
      } else {
        toast.success("Package deleted");
      }
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(err.message || "Could not delete this package.");
    } finally {
      setDeletePending(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (pkg) => {
    setEditing(pkg);
    setFormOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Manage Packages"
        subtitle="Create and maintain your catering packages — pricing, details and the menu included in each one."
        action={
          <Button size="sm" onClick={openCreate}>
            <Plus size={15} /> New Package
          </Button>
        }
      />

      {/* Search */}
      <div className="mb-6 max-w-md relative">
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          aria-hidden
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search your packages by name…"
          aria-label="Search packages"
          className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none"
        />
      </div>

      {loading && firstLoad.current ? (
        <GridSkeleton />
      ) : error ? (
        <ErrorState
          title="Could not load your packages"
          message={error}
          onRetry={refetch}
          className="bg-white rounded-2xl border border-line"
        />
      ) : !packages.length ? (
        <Card>
          <EmptyState
            icon={UtensilsCrossed}
            title={search ? "No packages match your search" : "Create your first package"}
            message={
              search
                ? `Nothing found for “${search}”. Try a different name.`
                : "Build a catering package with its price, details and menu items — customers book exactly what you publish."
            }
            action={
              search ? (
                <Button variant="secondary" size="sm" onClick={() => setSearchInput("")}>
                  Clear search
                </Button>
              ) : (
                <Button size="sm" onClick={openCreate}>
                  <Plus size={15} /> Create your first package
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 mb-4 text-sm text-muted">
            <span>
              {total} package{total === 1 ? "" : "s"}
              {search ? ` matching “${search}”` : ""}
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <Card key={pkg.id || pkg._id} hover className="flex flex-col overflow-hidden">
                <div className="relative h-44 bg-cream-dark">
                  {pkg.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted">
                      <UtensilsCrossed size={28} aria-hidden />
                    </div>
                  )}
                  <span className="absolute top-3 left-3">
                    <Badge tone="brand" className="bg-white/95 backdrop-blur shadow-sm">
                      {pkg.categoryName || "Uncategorised"}
                    </Badge>
                  </span>
                  <span className="absolute top-3 right-3">
                    <PackageStatusBadge status={pkg.status} />
                  </span>
                </div>

                <div className="flex flex-col flex-1 p-5">
                  <h3 className="font-display text-lg font-semibold text-ink leading-snug line-clamp-1">
                    {pkg.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted line-clamp-2">
                    {pkg.description || "No description yet."}
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-xs text-ink-soft">
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={14} className="text-brand-500" aria-hidden />
                      Min {num(pkg.minGuests)} guests
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <UtensilsCrossed size={14} className="text-herb-600" aria-hidden />
                      {Array.isArray(pkg.menuItems) ? pkg.menuItems.length : 0} menu items
                    </span>
                  </div>

                  <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-line mt-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-muted">Per person</p>
                      <p className="font-display text-xl font-bold text-ink inline-flex items-center gap-1">
                        <Wallet size={15} className="text-herb-600" aria-hidden />
                        {formatBDT(pkg.pricePerPerson)}
                      </p>
                    </div>
                    {pkg.featured && <Badge tone="gold">Featured</Badge>}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button size="xs" variant="secondary" onClick={() => openEdit(pkg)}>
                      <Pencil size={13} /> Edit
                    </Button>
                    <Button size="xs" variant="secondary" onClick={() => setMenuPkg(pkg)}>
                      <Eye size={13} /> View menu
                    </Button>
                    <Button size="xs" variant="ghost" onClick={() => setDeleting(pkg)}>
                      <Trash2 size={13} /> Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Pagination page={page} pages={pages} onChange={setPage} className="mt-6" />
        </>
      )}

      {/* Create / edit modal */}
      <PackageFormModal
        open={formOpen}
        pkg={editing}
        onClose={() => setFormOpen(false)}
        onSuccess={refetch}
      />

      {/* Menu viewer */}
      <MenuViewerModal open={!!menuPkg} pkg={menuPkg} onClose={() => setMenuPkg(null)} />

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
        confirmLabel="Delete Package"
      />
    </div>
  );
}
