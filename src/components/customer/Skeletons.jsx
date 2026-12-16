"use client";

import { Skeleton } from "@/components/ui/Feedback";

/** Row of stat-card skeletons for the dashboard overview. */
export function StatsSkeleton({ count = 5 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-line shadow-card p-5 flex items-start gap-4">
          <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2.5 min-w-0">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Table-shaped skeleton for booking / payment lists. */
export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="rounded-2xl border border-line bg-white overflow-hidden" aria-hidden>
      <div className="px-4 py-3 bg-cream-dark/60 border-b border-line flex items-center gap-6">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-4 flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20 hidden sm:block" />
            <Skeleton className="h-6 w-20 rounded-full ml-auto" />
            <Skeleton className="h-4 w-16 hidden sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton for the booking-detail two-column layout. */
export function DetailSkeleton() {
  return (
    <div aria-hidden>
      <div className="mb-6 space-y-2.5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-line shadow-card p-6 space-y-4">
            <div className="flex gap-4">
              <Skeleton className="h-24 w-32 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
          <div className="bg-white rounded-2xl border border-line shadow-card p-6 space-y-3">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-line shadow-card p-6 space-y-4">
          <Skeleton className="h-5 w-36" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
