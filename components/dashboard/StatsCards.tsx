"use client";
const stats = [
  {
    title: "AI Requests",
    value: "24,892",
    badge: "+18.4%",
    positive: true,
    stroke: "stroke-zinc-900",
    points: "0,21 26,17 52,18 78,11 104,13 130,6 156,8 182,1",
  },
  {
    title: "Active AI Agents",
    value: "12",
    badge: "3 running",
    positive: false,
    stroke: "stroke-zinc-600",
    points: "0,15 26,15 52,11 78,11 104,9 130,9 156,5 182,5",
  },
  {
    title: "Knowledge Documents",
    value: "8,420",
    badge: "+240 this month",
    positive: false,
    stroke: "stroke-zinc-900",
    points: "0,21 26,19 52,16 78,14 104,11 130,8 156,5 182,2",
  },
  {
    title: "AI Cost",
    value: "$284.50",
    badge: "-12.5%",
    positive: true,
    stroke: "stroke-zinc-600",
    points: "0,3 26,6 52,8 78,10 104,13 130,15 156,18 182,20",
  },
];
export default function StatsCards() {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="flex flex-col rounded-lg border border-zinc-200 bg-white p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="max-w-28 text-[13px] leading-4 font-medium text-zinc-600">
              {stat.title}
            </p>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[13px] font-medium ${
                stat.positive
                  ? "bg-green-50 text-green-700"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {stat.badge}
            </span>
          </div>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">
            {stat.value}
          </h3>
          <svg
            viewBox="0 0 182 22"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="mx-auto mt-4 h-6 w-3/4 overflow-visible"
          >
            <polyline
              points={stat.points}
              fill="none"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              className={stat.stroke}
            />
          </svg>
        </div>
      ))}
    </section>
  );
}