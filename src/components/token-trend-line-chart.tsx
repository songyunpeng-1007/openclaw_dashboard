"use client";

import type { TrendPoint } from "@/data/types";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const numberFmt = new Intl.NumberFormat("en-US");

interface TokenTrendLineChartProps {
  data: TrendPoint[];
}

export function TokenTrendLineChart({ data }: TokenTrendLineChartProps) {
  if (data.length === 0) {
    return <p className="text-sm text-slate-400">No trend data available.</p>;
  }

  return (
    <div className="h-72 w-full rounded-xl border border-border bg-slate-900/40 p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 12, left: 8, bottom: 8 }}>
          <CartesianGrid stroke="rgba(100, 116, 139, 0.2)" strokeDasharray="4 4" />
          <XAxis
            dataKey="hour"
            tick={{ fill: "#cbd5e1", fontSize: 12 }}
            axisLine={{ stroke: "rgba(100, 116, 139, 0.35)" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(value: number) => numberFmt.format(value)}
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            axisLine={{ stroke: "rgba(100, 116, 139, 0.35)" }}
            tickLine={false}
            width={70}
          />
          <Tooltip
            formatter={(value) => [numberFmt.format(typeof value === "number" ? value : Number(value ?? 0)), "Tokens"]}
            labelFormatter={(label) => `Time: ${label}`}
            contentStyle={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              border: "1px solid rgba(51, 65, 85, 0.9)",
              borderRadius: "0.75rem",
              color: "#e2e8f0"
            }}
            cursor={{ stroke: "rgba(20, 184, 166, 0.4)", strokeWidth: 1 }}
          />
          <Line
            type="monotone"
            dataKey="totalTokens"
            stroke="#14b8a6"
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 2, fill: "#0f172a", stroke: "#2dd4bf" }}
            activeDot={{ r: 5, strokeWidth: 2, fill: "#2dd4bf", stroke: "#0f172a" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}


