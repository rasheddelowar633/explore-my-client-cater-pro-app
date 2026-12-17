"use client";

// Shared package browsing experience used by the public /packages page and
// the customer "Explore Packages" dashboard page. All filtering, sorting,
// searching and pagination run on the backend (CONTRACT §6 Public packages).

import { useCallback, useEffect, useState } from "react";
import { Search, SlidersHorizontal, UtensilsCrossed, X } from "lucide-react";
import { get } from "@/lib/api";
import PackageCard from "@/components/PackageCard";
import Button from "@/components/ui/Button";
import { Select, Input } from "@/components/ui/Form";
import Pagination from "@/components/ui/Pagination";
import { CardSkeletonGrid, EmptyState, ErrorState } from "@/components/ui/Feedback";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

/** Debounce a value by `delay` ms. */
function useDebounced(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function PackageBrowser({
  limit = 9,
  className = "",
  cardFooter,
  emptyTitle = "No packages found",
}) {
  // Text + price inputs debounce into the effective query; selects apply immediately.
  const [searchInput, setSearchInput] = useState("");
  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");
  const search = useDebounced(searchInput.trim(), 400);
  const minPrice = useDebounced(minInput.trim(), 600);
  const maxPrice = useDebounced(maxInput.trim(), 600);

  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null); // { packages, total, page, pages }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  // Categories for the filter dropdown (public endpoint, fetched once).
  useEffect(() => {
    let cancelled = false;
    get("/categories", undefined, { auth: false })
      .then((res) => {
        if (!cancelled) {
          const rows = Array.isArray(res?.categories)
            ? res.categories
            : Array.isArray(res?.data)
              ? res.data
              : [];
          setCategories(rows);
        }
      })
      .catch(() => {
        /* filter dropdown just stays empty — browsing still works */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Any filter change restarts pagination.
  useEffect(() => {
    setPage(1);
  }, [search, category, minPrice, maxPrice, sort]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await get("/packages", {
        ...(search ? { search } : {}),
        ...(category ? { category } : {}),
        ...(minPrice ? { minPrice } : {}),
        ...(maxPrice ? { maxPrice } : {}),
        sort,
        page,
        limit,
      });
      setData({
        packages: Array.isArray(res?.packages) ? res.packages : [],
        total: Number(res?.total) || 0,
        page: Number(res?.page) || page,
        pages: Number(res?.pages) || 1,
      });
    } catch (err) {
      setError(err.message || "Could not load packages.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [search, category, minPrice, maxPrice, sort, page, limit]);

  useEffect(() => {
    load();
  }, [load, reload]);

  const hasFilters = !!(search || category || minPrice || maxPrice) || sort !== "newest";
  const clearFilters = () => {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    setCategory("");
    setSort("newest");
  };

  const packages = data?.packages || [];
  const showSkeleton = loading && !data;
  const showEmpty = !loading && !error && data && packages.length === 0;

  return (
    <div className={className}>
      {/* ---------- Filter bar ---------- */}
      <div className="mb-6 rounded-2xl border border-line bg-white p-4 shadow-card">
        <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          {/* Search */}
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
              aria-hidden
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search packages…"
              aria-label="Search packages"
              className="pl-10"
            />
          </div>

          {/* Category */}
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id || c._id || c.slug} value={c.slug || c.id || c._id}>
                {c.name}
              </option>
            ))}
          </Select>

          {/* Price range */}
          <Input
            type="number"
            min="0"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            placeholder="Min price"
            aria-label="Minimum price per person"
          />
          <Input
            type="number"
            min="0"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            placeholder="Max price"
            aria-label="Maximum price per person"
          />

          {/* Sort */}
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort packages"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>

        {/* Active filter summary + clear */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            {loading
              ? "Loading packages…"
              : data
                ? `${data.total} package${data.total === 1 ? "" : "s"}${
                    search ? ` matching “${search}”` : ""
                  }`
                : ""}
          </p>
          {hasFilters && (
            <Button variant="ghost" size="xs" onClick={clearFilters}>
              <X size={13} /> Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      {showSkeleton ? (
        <CardSkeletonGrid count={Math.min(limit, 6)} />
      ) : error ? (
        <ErrorState
          title="Could not load packages"
          message={error}
          onRetry={() => setReload((r) => r + 1)}
          className="bg-white rounded-2xl border border-line"
        />
      ) : showEmpty ? (
        <div className="bg-white rounded-2xl border border-line">
          <EmptyState
            icon={UtensilsCrossed}
            title={emptyTitle}
            message={
              hasFilters
                ? "Try widening your price range or clearing the filters."
                : "Check back soon — new catering packages are published regularly."
            }
            action={
              hasFilters ? (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  <SlidersHorizontal size={14} /> Clear filters
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id || pkg._id}
                pkg={pkg}
                footer={cardFooter ? cardFooter(pkg) : undefined}
              />
            ))}
          </div>
          <Pagination
            page={data?.page || 1}
            pages={data?.pages || 1}
            onChange={setPage}
            className="mt-8"
          />
        </>
      )}
    </div>
  );
}
