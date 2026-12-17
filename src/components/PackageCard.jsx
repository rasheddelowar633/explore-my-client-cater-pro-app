"use client";

import Link from "next/link";
import { Users, Wallet, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { formatBDT, cn } from "@/lib/utils";

/**
 * Package card used on Home, All Packages and Customer Dashboard grids.
 * Equal height, equal image ratio — grid friendly.
 */
export default function PackageCard({ pkg, className = "", footer }) {
  if (!pkg) return null;
  return (
    <Card hover className={cn("flex flex-col overflow-hidden h-full", className)}>
      <Link href={`/packages/${pkg.id || pkg._id}`} className="relative block overflow-hidden">
        <div className="aspect-[16/10] bg-cream-dark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pkg.image}
            alt={pkg.name}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
        <span className="absolute top-3 left-3">
          <Badge tone="brand" className="bg-white/95 backdrop-blur shadow-sm">{pkg.categoryName}</Badge>
        </span>
        {pkg.featured && (
          <span className="absolute top-3 right-3">
            <Badge tone="gold" className="bg-white/95 backdrop-blur shadow-sm">Featured</Badge>
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <Link href={`/packages/${pkg.id || pkg._id}`}>
          <h3 className="font-display text-lg font-semibold text-ink leading-snug hover:text-brand-700 transition-colors line-clamp-1">
            {pkg.name}
          </h3>
        </Link>
        <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2 flex-none">
          {pkg.description || "A curated catering package for your special event."}
        </p>

        <div className="mt-4 flex items-center gap-4 text-xs text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} className="text-brand-500" />
            Min {pkg.minGuests} guests
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet size={14} className="text-herb-600" />
            {pkg.menuItems?.length || 0} dishes
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-t border-line">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-muted">Per person</p>
            <p className="font-display text-xl font-bold text-ink">{formatBDT(pkg.pricePerPerson)}</p>
          </div>
          <Link href={`/packages/${pkg.id || pkg._id}`}>
            <Button size="sm" variant="secondary">
              View Details <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
        {footer}
      </div>
    </Card>
  );
}
