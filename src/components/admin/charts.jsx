"use client";

// Recharts wrappers styled to the CaterPro design tokens
// (terracotta #b94428, herb #327153, gold #d99a38).

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBDT } from "@/lib/utils";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e7e0d6",
  boxShadow: "0 8px 24px rgba(26, 22, 18, 0.10)",
  fontSize: 12,
  color: "#1a1614",
};

function ChartEmpty({ message }) {
  return (
    <div className="h-[240px] flex items-center justify-center text-sm text-muted px-4 text-center">
      {message}
    </div>
  );
}

/** Donut chart for booking status distribution. Data: [{ status, name, value, color }]. */
export function StatusPieChart({ data = [], height = 240 }) {
  if (!data.length) return <ChartEmpty message="No booking status data yet." />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={95}
          paddingAngle={2}
          stroke="#ffffff"
          strokeWidth={2}
        >
          {data.map((entry, i) => (
            <Cell key={entry.status || i} fill={entry.color || "#b94428"} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value, name) => [value, name]}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

/** Bar chart for monthly revenue. Data: [{ label, total }]. */
export function RevenueBarChart({ data = [], height = 240 }) {
  if (!data.length) return <ChartEmpty message="No revenue data yet." />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="4 4" stroke="#ece5da" vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "#8a7f72" }}
          interval="preserveStartEnd"
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "#8a7f72" }}
          width={52}
          tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "rgba(185, 68, 40, 0.06)" }}
          formatter={(value) => [formatBDT(value), "Revenue"]}
        />
        <Bar dataKey="total" name="Revenue" fill="#b94428" radius={[6, 6, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Simple color-dot legend for charts. Items: [{ name, value, color }]. */
export function ChartLegend({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3">
      {items.map((item) => (
        <span key={item.name} className="inline-flex items-center gap-1.5 text-xs text-muted">
          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: item.color }} aria-hidden />
          {item.name}
          <span className="text-ink-soft font-medium">{item.value}</span>
        </span>
      ))}
    </div>
  );
}
