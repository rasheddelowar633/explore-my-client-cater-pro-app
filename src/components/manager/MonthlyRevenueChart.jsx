"use client";

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { formatBDT } from "@/lib/utils";
import { EmptyState } from "@/components/ui/Feedback";
import { monthLabel, num } from "@/components/manager/manager-utils";

const compactTicks = (value) => {
  const n = num(value);
  if (Math.abs(n) >= 1_000_000) return `${Math.round((n / 1_000_000) * 10) / 10}M`;
  if (Math.abs(n) >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
};

/**
 * Bar chart of monthly revenue from `stats.monthlyRevenue`
 * (`[{ month, total }]`). Terracotta bars, minimal axes, no grid lines.
 */
export default function MonthlyRevenueChart({ monthlyRevenue = [] }) {
  const rows = (Array.isArray(monthlyRevenue) ? monthlyRevenue : [])
    .map((entry) => ({
      label: monthLabel(entry?.month ?? entry?._id),
      total: num(entry?.total ?? entry?.revenue),
    }))
    .filter((r) => r.label !== "");

  if (!rows.length) {
    return (
      <EmptyState
        title="No revenue data yet"
        message="Monthly revenue appears here once completed events start generating payments."
      />
    );
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 12, right: 8, left: 4, bottom: 0 }}>
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#776c61" }}
            interval="preserveStartEnd"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#776c61" }}
            tickFormatter={compactTicks}
            width={44}
          />
          <Tooltip
            cursor={{ fill: "rgba(185, 68, 40, 0.06)" }}
            formatter={(value) => [formatBDT(value), "Revenue"]}
            contentStyle={{
              border: "1px solid #e8e0d5",
              borderRadius: "12px",
              boxShadow: "0 8px 24px rgba(34,28,23,0.08)",
              fontSize: "13px",
              color: "#221c17",
            }}
          />
          <Bar dataKey="total" fill="#b94428" radius={[6, 6, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
