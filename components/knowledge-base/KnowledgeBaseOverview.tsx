"use client";
import { KnowledgeBase } from "@/types/knowledge-base";
interface KnowledgeBaseOverviewProps {
  knowledgeBases: KnowledgeBase[];
}
export default function KnowledgeBaseOverview({ knowledgeBases }: KnowledgeBaseOverviewProps) {
  const total = knowledgeBases.length;
  const active = knowledgeBases.filter((item) => item.status === "ACTIVE").length;
  const archived = knowledgeBases.filter((item) => item.status === "ARCHIVED").length;
  const cards = [
    {
      title: "Total Knowledge Bases",
      value: total,
      subtitle: "Across your organization",
      badgeStyle: "bg-zinc-100 text-zinc-600",
    },
    {
      title: "Active",
      value: active,
      subtitle: "Currently available",
      badgeStyle: "bg-green-50 text-green-700",
    },
    {
      title: "Archived",
      value: archived,
      subtitle: "Inactive collections",
      badgeStyle: "bg-orange-50 text-orange-700",
    },
    {
      title: "Total Documents",
      value: "—",
      subtitle: "Document integration pending",
      badgeStyle: "bg-zinc-100 text-zinc-600",
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.title} className="rounded-lg border border-zinc-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-zinc-600">{card.title}</p>
            <p className={`rounded-full px-2 py-0.5 text-[13px] font-medium ${card.badgeStyle}`}>{card.subtitle}</p>
          </div>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums">{card.value}</h3>
        </div>
      ))}
    </div>
  );
}