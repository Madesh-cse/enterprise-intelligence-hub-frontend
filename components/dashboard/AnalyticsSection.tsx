"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const activityData = [
  { day: "Mon", requests: 1200 },
  { day: "Tue", requests: 1800 },
  { day: "Wed", requests: 1500 },
  { day: "Thu", requests: 2400 },
  { day: "Fri", requests: 2100 },
  { day: "Sat", requests: 2800 },
  { day: "Sun", requests: 3200 },
];

const usageData = [
  { name: "AI Assistant", value: 45 },
  { name: "Research Agents", value: 30 },
  { name: "Workflows", value: 25 },
];

const COLORS = ["#18181b", "#71717a", "#d4d4d8"];

export default function AnalyticsSection() {
  return (
    <section className="mt-6 grid gap-5 xl:grid-cols-[1.7fr_1fr]">

      {/* AI Activity Chart */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6">

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">
              AI Activity Overview
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Total AI requests during the last 7 days
            </p>
          </div>

          <span className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600">
            Last 7 days
          </span>
        </div>

        <div className="h-65 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#18181b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#18181b" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#f4f4f5" vertical={false} />

              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "#a1a1aa" }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{ fontSize: 11, fill: "#a1a1aa" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="requests"
                stroke="#18181b"
                strokeWidth={2}
                fill="url(#activityGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Usage Distribution */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6">

        <h2 className="text-sm font-semibold text-zinc-900">
          AI Usage Distribution
        </h2>

        <p className="mt-1 text-xs text-zinc-500">
          Usage by platform module
        </p>

        <div className="mt-4 h-52.5">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={usageData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
              >
                {usageData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {usageData.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLORS[index] }}
                />

                <span className="text-zinc-600">
                  {item.name}
                </span>
              </div>

              <span className="font-medium text-zinc-900">
                {item.value}%
              </span>
            </div>
          ))}
        </div>

      </div>

    </section>
  );
}