"use client";

// Read-only view of a package's full menu, grouped by food category.

import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Feedback";
import { FOOD_CATEGORIES } from "@/components/manager/manager-utils";

export default function MenuViewerModal({ open, pkg, onClose }) {
  const items = Array.isArray(pkg?.menuItems) ? pkg.menuItems : [];

  // Group by food category, using the canonical order first, then any others.
  const groups = [];
  const seen = new Set();
  for (const fc of FOOD_CATEGORIES) {
    const inGroup = items.filter((i) => i.foodCategory === fc);
    if (inGroup.length) {
      groups.push({ category: fc, items: inGroup });
      seen.add(fc);
    }
  }
  for (const item of items) {
    if (item.foodCategory && !seen.has(item.foodCategory)) {
      groups.push({ category: item.foodCategory, items: items.filter((i) => i.foodCategory === item.foodCategory) });
      seen.add(item.foodCategory);
    }
  }
  const uncategorized = items.filter((i) => !i.foodCategory);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={pkg ? `Menu — ${pkg.name}` : "Package menu"}
      subtitle={pkg?.categoryName ? `${pkg.categoryName} · ${items.length} item${items.length === 1 ? "" : "s"}` : undefined}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {!items.length ? (
        <EmptyState
          title="No menu items"
          message="This package does not list any menu items yet. Edit the package to add some."
        />
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.category}>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted mb-3">
                {group.category}
              </h4>
              <ul className="space-y-3">
                {group.items.map((item, i) => (
                  <li
                    key={item._id || `${group.category}-${i}`}
                    className="flex items-start gap-3 rounded-xl border border-line bg-cream/60 p-3"
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover bg-cream-dark"
                        loading="lazy"
                      />
                    ) : (
                      <span
                        className="h-12 w-12 shrink-0 rounded-lg bg-cream-dark text-muted text-xs flex items-center justify-center"
                        aria-hidden
                      >
                        🍽️
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-ink">{item.name}</p>
                        <Badge tone="neutral">{item.foodCategory || "Uncategorised"}</Badge>
                      </div>
                      {item.description && (
                        <p className="text-xs text-muted mt-1 leading-relaxed">{item.description}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {uncategorized.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted mb-3">Other</h4>
              <ul className="space-y-2 text-sm text-ink-soft">
                {uncategorized.map((item, i) => (
                  <li key={item._id || `other-${i}`}>{item.name}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}
