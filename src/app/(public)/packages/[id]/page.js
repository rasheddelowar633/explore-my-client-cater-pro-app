"use client";

// /packages/[id] — public package detail: image + grouped menu, sticky booking
// card (role-aware CTA wired to the shared BookingFormModal), manager business
// card and a "More packages" strip.

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Leaf,
  Phone,
  Store,
  Ticket,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { get } from "@/lib/api";
import { formatBDT } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Feedback";
import PackageCard from "@/components/PackageCard";
import BookingFormModal from "@/components/BookingFormModal";

/** Group menu items by foodCategory, preserving first-seen order. */
function groupMenuItems(items) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const map = new Map();
  items.forEach((item, idx) => {
    const key = item?.foodCategory || "Other dishes";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ ...item, rowKey: item?._id || item?.id || `row-${idx}` });
  });
  return Array.from(map.entries()).map(([name, rows]) => ({ name, rows }));
}

export default function PackageDetailPage() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // { message, status }
  const [modalOpen, setModalOpen] = useState(false);
  const [created, setCreated] = useState(false);
  const [related, setRelated] = useState([]);

  // Fetch helper — never touches `loading`; callers set it (the effect below
  // only setStates after `await`, so it never setStates synchronously).
  const fetchPkg = useCallback(async () => {
    try {
      const res = await get(`/packages/${id}`);
      return { found: res?.data || null, failure: null };
    } catch (err) {
      return {
        found: null,
        failure: {
          message: err?.message || "We couldn't load this package.",
          status: err?.status,
        },
      };
    }
  }, [id]);

  useEffect(() => {
    let stale = false;
    (async () => {
      const { found, failure } = await fetchPkg();
      if (stale) return;
      setPkg(found);
      setError(failure);
      setLoading(false);
      // Reset booking-flow state when navigating between packages
      setCreated(false);
      setModalOpen(false);
    })();
    return () => {
      stale = true;
    };
  }, [fetchPkg]);

  /** Retry after an error — event handler, so sync state updates are fine. */
  const retry = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { found, failure } = await fetchPkg();
    setPkg(found);
    setError(failure);
    setLoading(false);
  }, [fetchPkg]);

  // "More packages" strip — a couple of alternatives from the public listing.
  useEffect(() => {
    let cancelled = false;
    get("/packages", { limit: 3 })
      .then((res) => {
        if (!cancelled) {
          const rows = Array.isArray(res?.packages) ? res.packages : [];
          setRelated(rows.filter((p) => String(p?.id || p?._id) !== String(id)));
        }
      })
      .catch(() => {
        /* strip is optional — never block the detail page */
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const menuGroups = useMemo(() => groupMenuItems(pkg?.menuItems), [pkg]);
  const notFound = error?.status === 404;
  const pkgId = pkg?.id || pkg?._id || id;

  /* ---------------------------------------------------------- loading ---- */
  if (loading) {
    return (
      <div className="min-h-full bg-cream py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-48 mb-8" />
          <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-5">
              <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-9 w-3/4 rounded-xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
              <div className="space-y-2.5 pt-4">
                <Skeleton className="h-6 w-44 rounded-xl" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-10/12" />
              </div>
            </div>
            <div className="space-y-5">
              <Skeleton className="h-56 w-full rounded-2xl" />
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------- error / 404 ---- */
  if (error || !pkg) {
    return (
      <div className="min-h-full bg-cream py-16">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="rounded-2xl border border-line bg-white px-6 sm:px-10 py-14 text-center shadow-card">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-brand-50 text-brand-500 flex items-center justify-center">
              <UtensilsCrossed size={26} aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold text-ink">
              {notFound ? "Package not found" : "We couldn’t load this package"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {notFound
                ? "This package may have been removed or is no longer available. Plenty of other catering packages are waiting for you."
                : error?.message}
            </p>
            <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
              <Button as={Link} href="/packages" size="lg">
                Browse all packages
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <Button as={Link} href="/" variant="secondary" size="lg">
                Back to home
              </Button>
            </div>
            {!notFound && (
              <button
                type="button"
                onClick={retry}
                className="mt-5 text-sm font-medium text-brand-700 hover:underline"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------- detail ---- */
  const manager = pkg.manager || null;

  return (
    <div className="min-h-full bg-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-brand-700 transition-colors">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link href="/packages" className="hover:text-brand-700 transition-colors">
            All Packages
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="text-ink font-medium truncate">{pkg.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] items-start">
          {/* ---------------------------------------------------- left ---- */}
          <div className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-line bg-cream-dark">
              <div className="aspect-[16/9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pkg.image}
                  alt={pkg.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {pkg.categoryName && <Badge tone="brand">{pkg.categoryName}</Badge>}
              {pkg.featured && <Badge tone="gold">Featured</Badge>}
              {pkg.status && pkg.status !== "active" && (
                <Badge tone="neutral">{pkg.status}</Badge>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
              {pkg.name}
            </h1>

            {pkg.description && (
              <p className="mt-4 text-base text-muted leading-relaxed max-w-3xl">
                {pkg.description}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <Users size={16} className="text-brand-500" aria-hidden="true" />
                Minimum {pkg.minGuests || 1} guests
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UtensilsCrossed size={16} className="text-herb-600" aria-hidden="true" />
                {Array.isArray(pkg.menuItems) ? pkg.menuItems.length : 0} dishes
              </span>
            </div>

            {/* ------------------------------------------ menu by category ---- */}
            <section className="mt-10" aria-labelledby="menu-heading">
              <h2
                id="menu-heading"
                className="font-display text-xl font-semibold text-ink"
              >
                What’s on the menu
              </h2>

              {menuGroups.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  The full menu for this package will be shared once the catering
                  partner confirms your request.
                </p>
              ) : (
                <div className="mt-5 space-y-6">
                  {menuGroups.map((group) => (
                    <div
                      key={group.name}
                      className="rounded-2xl border border-line bg-white p-5"
                    >
                      <div className="flex items-center gap-2 border-b border-line pb-3">
                        <span className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                          <UtensilsCrossed size={15} aria-hidden="true" />
                        </span>
                        <h3 className="font-display text-base font-semibold text-ink">
                          {group.name}
                        </h3>
                        <span className="ml-auto text-xs text-muted">
                          {group.rows.length} item{group.rows.length === 1 ? "" : "s"}
                        </span>
                      </div>
                      <ul className="mt-3 divide-y divide-line">
                        {group.rows.map((item) => (
                          <li key={item.rowKey} className="py-3">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                              <span className="text-sm font-medium text-ink">
                                {item?.name || "Menu item"}
                              </span>
                              <span className="flex items-center gap-2">
                                {item?.veg === true && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-herb-50 px-2 py-0.5 text-[11px] font-medium text-herb-700">
                                    <Leaf size={11} aria-hidden="true" /> Veg
                                  </span>
                                )}
                                {item?.price != null && (
                                  <span className="text-sm font-medium text-ink-soft">
                                    {typeof item.price === "number"
                                      ? formatBDT(item.price)
                                      : item.price}
                                  </span>
                                )}
                              </span>
                            </div>
                            {item?.description && (
                              <p className="mt-1 text-sm text-muted leading-relaxed">
                                {item.description}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ---------------------------------------- manager business ---- */}
            {manager && (
              <section className="mt-10" aria-labelledby="manager-heading">
                <h2
                  id="manager-heading"
                  className="font-display text-xl font-semibold text-ink"
                >
                  Your catering partner
                </h2>
                <Card className="mt-5 p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-5">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-cream-dark flex items-center justify-center">
                      {manager.businessImage ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={manager.businessImage}
                          alt={manager.businessName || "Catering partner"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Store size={30} className="text-brand-400" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {manager.businessName || "Catering partner"}
                        </h3>
                        <Badge tone="herb">Verified partner</Badge>
                      </div>
                      {manager.businessDescription && (
                        <p className="mt-2 text-sm text-muted leading-relaxed">
                          {manager.businessDescription}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft">
                        {manager.name && (
                          <span className="inline-flex items-center gap-1.5">
                            <Store size={14} className="text-brand-500" aria-hidden="true" />
                            {manager.name}
                          </span>
                        )}
                        {manager.phone && (
                          <a
                            href={`tel:${String(manager.phone).replace(/\s/g, "")}`}
                            className="inline-flex items-center gap-1.5 hover:text-brand-700 transition-colors"
                          >
                            <Phone size={14} className="text-herb-600" aria-hidden="true" />
                            {manager.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </section>
            )}
          </div>

          {/* --------------------------------------------------- right ---- */}
          <div className="lg:sticky lg:top-24 space-y-5">
            <Card className="p-5 sm:p-6">
              <p className="text-xs uppercase tracking-wide text-muted">Price per person</p>
              <p className="mt-1 font-display text-3xl font-bold text-ink">
                {formatBDT(pkg.pricePerPerson)}
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-cream/70 px-3.5 py-3">
                  <dt className="text-[11px] uppercase tracking-wide text-muted">
                    Minimum guests
                  </dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-semibold text-ink">
                    <Users size={15} className="text-brand-500" aria-hidden="true" />
                    {pkg.minGuests || 1}
                  </dd>
                </div>
                <div className="rounded-xl bg-cream/70 px-3.5 py-3">
                  <dt className="text-[11px] uppercase tracking-wide text-muted">Dishes</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-display text-lg font-semibold text-ink">
                    <UtensilsCrossed size={15} className="text-herb-600" aria-hidden="true" />
                    {Array.isArray(pkg.menuItems) ? pkg.menuItems.length : 0}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                {created ? (
                  /* Booking created — confirmation state with next-step links */
                  <div className="rounded-xl border border-herb-200 bg-herb-50 px-4 py-4">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 text-herb-600 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-herb-700">
                          Booking request sent!
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-herb-700/80">
                          The catering partner will review your request and confirm the
                          details with you.
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-col gap-2">
                      <Button
                        as={Link}
                        href="/dashboard/customer/bookings"
                        variant="success"
                        size="sm"
                        className="w-full"
                      >
                        <Ticket size={15} aria-hidden="true" /> View my bookings
                      </Button>
                      <Button
                        as={Link}
                        href="/packages"
                        variant="secondary"
                        size="sm"
                        className="w-full"
                      >
                        Continue browsing
                      </Button>
                    </div>
                  </div>
                ) : authLoading ? (
                  <Skeleton className="h-11 w-full rounded-xl" />
                ) : !user ? (
                  <Button
                    as={Link}
                    href={`/login?next=/packages/${pkgId}`}
                    size="lg"
                    className="w-full"
                  >
                    Sign in to book
                  </Button>
                ) : user.role === "customer" ? (
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => setModalOpen(true)}
                  >
                    <CalendarCheck size={16} aria-hidden="true" /> Book this package
                  </Button>
                ) : (
                  <p className="rounded-xl border border-line bg-cream/70 px-4 py-3.5 text-sm leading-relaxed text-ink-soft">
                    Catering partners manage bookings from their dashboard.
                  </p>
                )}
              </div>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-herb-600" aria-hidden="true" />
                Pay only after your event is served — no upfront payment.
              </p>
            </Card>
          </div>
        </div>

        {/* ------------------------------------------------ more packages ---- */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-line pt-10" aria-labelledby="more-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 mb-2">
                  Keep exploring
                </p>
                <h2 id="more-heading" className="font-display text-2xl font-semibold text-ink">
                  More packages
                </h2>
              </div>
              <Button as={Link} href="/packages" variant="secondary" size="sm">
                View all <ArrowRight size={14} aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PackageCard key={p.id || p._id} pkg={p} />
              ))}
            </div>
          </section>
        )}

        {/* Back link */}
        <div className="mt-10">
          <Link
            href="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Back to all packages
          </Link>
        </div>
      </div>

      <BookingFormModal
        open={modalOpen}
        pkg={pkg}
        onClose={() => setModalOpen(false)}
        onCreated={() => setCreated(true)}
      />
    </div>
  );
}
