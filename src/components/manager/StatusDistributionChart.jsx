"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { BOOKING_STATUS_META } from "@/lib/utils";
import { EmptyState } from "@/components/ui/Feedback";
import { num } from "@/components/manager/manager-utils";

// Design-token palette: terracotta, herb green, gold + supporting neutrals.
const STATUS_COLORS = {
  pending: "#d99a38",
  confirmed: "#b94428",
  preparation: "#67a985",
  in_progress: "#327153",
  completed: "#295b44",
  rejected: "#7c2e1c",
  cancelled: "#776c61",
};
const FALLBACK_COLORS = ["#b94428", "#327153", "#d99a38", "#df7a5e", "#67a985", "#e8b563", "#776c61"];

/**
 * Donut chart of booking statuses from `stats.statusDistribution`
 * (`[{ _id, count }]`). Styled to the CaterPro tokens, no grid clutter.
 */
export default function StatusDistributionChart({ distribution = [] }) {
  const data = (Array.isArray(distribution) ? distribution : [])
    .map((entry, i) => {
      const key = String(entry?._id ?? entry?.status ?? "other");
      return {
        key,
        name: BOOKING_STATUS_META[key]?.label || key.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()),
        value: num(entry?.count ?? entry?.value),
        color: STATUS_COLORS[key] || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
      };
    })
    .filter((d) => d.value > 0);

  if (!data.length) {
    return (
      <EmptyState
        title="No booking data yet"
        message="The status breakdown appears as soon as customers start booking your packages."
      />
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div>
      <div className="relative h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={3}
              stroke="none"
            >
              {data.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              cursor={false}
              contentStyle={{
                border: "1px solid #e8e0d5",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(34,28,23,0.08)",
                fontSize: "13px",
                color: "#221c17",
              }}
              formatter={(value, name) => [`${value} booking${Number(value) === 1 ? "" : "s"}`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-display text-3xl font-semibold text-ink">{total}</span>
          <span className="text-[11px] uppercase tracking-wide text-muted">Bookings</span>
        </div>
      </div>

      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
        {data.map((d) => (
          <li key={d.key} className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} aria-hidden />
            {d.name}
            <span className="font-semibold text-ink">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
