"use client";

// Catering Manager — Confirmed Events: the forward-only event workflow
// confirmed → preparation → in_progress → completed (CONTRACT §5.3).
// One step at a time; completing an event unlocks customer payment.

import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, ChefHat, Play, Check, Eye } from "lucide-react";
import { toast } from "sonner";
import { get, patch } from "@/lib/api";
import { formatBDT, formatDate, cn } from "@/lib/utils";
import PageHeader from "@/components/manager/PageHeader";
import BookingDetailsModal from "@/components/manager/BookingDetailsModal";
import { list, num } from "@/components/manager/manager-utils";
import Button from "@/components/ui/Button";
import { StatusBadge, PaymentBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Modal";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";

const TABS = [
  { key: "active", label: "Active" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

const ACTIVE_STATUSES = ["confirmed", "preparation", "in_progress"];

/** Forward-only transition map → next status + its action button. */
const WORKFLOW = {
  confirmed: { next: "preparation", label: "Start preparation", icon: ChefHat },
  preparation: { next: "in_progress", label: "Mark in progress", icon: Play },
  in_progress: { next: "completed", label: "Mark completed", icon: Check },
};

const NEXT_LABEL = {
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
};

const EMPTY_COPY = {
  active: {
    title: "No active events",
    message:
      "Confirmed bookings appear here and move forward through preparation, in progress and completed.",
  },
  confirmed: {
    title: "No confirmed events",
    message: "Accept a booking request first — confirmed events show up here ready to prepare.",
  },
  preparation: {
    title: "Nothing in preparation",
    message: "Events you move into preparation will be listed here.",
  },
  in_progress: {
    title: "No events in progress",
    message: "Events happening right now will be listed here.",
  },
  completed: {
    title: "No completed events",
    message: "Finished events stay here as a read-only record with their payment status.",
  },
};

function Info({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="text-sm text-ink-soft mt-0.5 truncate">{value || "—"}</p>
    </div>
  );
}

function FilterChip({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors",
        active
          ? "border-brand-600 bg-brand-600 text-white shadow-sm shadow-brand-600/20"
          : "border-line bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700"
      )}
    >
      {children}
    </button>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-line p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-40" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="flex justify-end gap-2">
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-32 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ManagerEventsPage() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  const [tab, setTab] = useState("active");

  const [detail, setDetail] = useState(null); // BookingDetailsModal
  const [confirming, setConfirming] = useState(null); // "Mark completed" target
  const [advancingId, setAdvancingId] = useState(null); // id being advanced
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await get("/manager/bookings", {
        status: tab === "active" ? undefined : tab,
        limit: 50,
      });
      const rows = list(res, "bookings");
      const filtered =
        tab === "active" ? rows.filter((b) => ACTIVE_STATUSES.includes(b.status)) : rows;
      setEvents(filtered);
      setTotal(tab === "active" ? filtered.length : num(res?.total, filtered.length));
    } catch (err) {
      setError(err.message || "Could not load your events.");
      setEvents([]);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load, reload]);

  const refetch = () => setReload((r) => r + 1);

  const changeTab = (key) => {
    if (key === tab) return;
    setEvents([]);
    setLoaded(false);
    setLoading(true);
    setTab(key);
  };

  const runAdvance = async (booking, next) => {
    const id = booking.id || booking._id;
    setAdvancingId(id);
    try {
      await patch(`/manager/bookings/${id}/status`, { status: next });
      toast.success(`Event moved to ${NEXT_LABEL[next]}`);
      setConfirming(null);
      refetch();
    } catch (err) {
      // 409 carries the descriptive "Invalid status transition…" message
      toast.error(err.message || "Could not update this event.");
    } finally {
      setAdvancingId(null);
    }
  };

  const handleAdvance = (booking) => {
    const step = WORKFLOW[booking.status];
    if (!step || advancingId) return;
    if (step.next === "completed") {
      setConfirming(booking); // unlocking payment deserves a confirmation
    } else {
      runAdvance(booking, step.next);
    }
  };

  const showSkeleton = loading && !loaded;
  const showError = !!error && !loading;
  const empty = EMPTY_COPY[tab] || EMPTY_COPY.active;

  return (
    <div>
      <PageHeader
        title="Confirmed Events"
        subtitle="Move every event forward through the workflow: Confirmed → Preparation → In Progress → Completed. Statuses only advance one step at a time."
      />

      {/* Status filter */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <FilterChip key={t.key} active={tab === t.key} onClick={() => changeTab(t.key)}>
            {t.label}
          </FilterChip>
        ))}
      </div>

      {showSkeleton ? (
        <ListSkeleton />
      ) : showError ? (
        <ErrorState
          title="Could not load your events"
          message={error}
          onRetry={refetch}
          className="bg-white rounded-2xl border border-line"
        />
      ) : !events.length ? (
        <Card>
          <EmptyState icon={CalendarCheck} title={empty.title} message={empty.message} />
        </Card>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            {total} event{total === 1 ? "" : "s"}
            {tab !== "active" ? ` · ${TABS.find((t) => t.key === tab)?.label || ""}` : ""}
          </p>

          <div className="space-y-4">
            {events.map((b) => {
              const id = b.id || b._id;
              const pkg = b.packageSnapshot || {};
              const step = WORKFLOW[b.status];
              const isCompleted = b.status === "completed";
              const isAdvancing = advancingId === id;
              const StepIcon = step?.icon;

              return (
                <Card key={id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-ink">
                          {b.eventType || "Event"}
                        </h3>
                        <StatusBadge status={b.status} />
                        {isCompleted && (
                          <PaymentBadge status={b.paymentStatus || "unpaid"} />
                        )}
                      </div>
                      <p className="text-sm text-muted mt-0.5 truncate">
                        {pkg.name || "Package"}
                        {pkg.categoryName ? ` · ${pkg.categoryName}` : ""}
                        {" · "}
                        {b.customerName || "Customer"}
                      </p>
                    </div>
                    <p className="font-display text-lg font-bold text-ink shrink-0">
                      {formatBDT(b.totalAmount)}
                    </p>
                  </div>

                  <div className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 sm:grid-cols-4">
                    <Info
                      label="Date"
                      value={formatDate(b.eventDate, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    />
                    <Info label="Location" value={b.location} />
                    <Info label="Guests" value={String(num(b.guests))} />
                    <Info label="Booked" value={formatDate(b.createdAt)} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                    {isCompleted && (
                      <span className="mr-auto text-xs text-muted">
                        Event finished — read-only
                      </span>
                    )}
                    <Button size="xs" variant="secondary" onClick={() => setDetail(b)}>
                      <Eye size={13} /> Details
                    </Button>
                    {step && (
                      <Button
                        size="xs"
                        variant="success"
                        loading={isAdvancing}
                        disabled={!!advancingId && !isAdvancing}
                        onClick={() => handleAdvance(b)}
                      >
                        {StepIcon && <StepIcon size={13} />} {step.label}
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Full booking detail */}
      <BookingDetailsModal
        open={!!detail}
        booking={detail}
        onClose={() => setDetail(null)}
      />

      {/* Completing unlocks customer payment — confirm first */}
      <ConfirmDialog
        open={!!confirming}
        onClose={() => setConfirming(null)}
        onConfirm={() => confirming && runAdvance(confirming, "completed")}
        loading={!!confirming && advancingId === (confirming.id || confirming._id)}
        tone="primary"
        title="Mark this event as completed?"
        message={
          confirming
            ? `“${confirming.packageSnapshot?.name || confirming.eventType || "This event"}” will be marked Completed. This unlocks payment — the customer can then pay the ${formatBDT(confirming.totalAmount)} balance online. The status cannot be moved backwards afterwards.`
            : ""
        }
        confirmLabel="Mark Completed"
      />
    </div>
  );
}
