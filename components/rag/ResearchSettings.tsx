"use client";
import { Check, ChevronDown } from "lucide-react";
import type { KnowledgeBase } from "@/types/knowledge-base";
interface ResearchSettingsProps {
  topK: number;
  onTopKChange: (value: number) => void;
  knowledgeBaseName: string;
  knowledgeBases?: KnowledgeBase[];
  selectedKnowledgeBaseId?: string;
  onSelectKnowledgeBase?: (id: string) => void;
}
const depthOptions = [
  { label: "Quick", value: 3 },
  { label: "Standard", value: 5 },
  { label: "Deep", value: 10 },
];
const lockedSelects = [
  { title: "Output format", value: "AI-generated answer" },
  { title: "Citation style", value: "Source references" },
];
export default function ResearchSettings({
  topK,
  onTopKChange,
  knowledgeBaseName,
  knowledgeBases = [],
  selectedKnowledgeBaseId,
  onSelectKnowledgeBase,
}: ResearchSettingsProps) {
  return (
    <aside className="w-full shrink-0 divide-y divide-zinc-200 border-t border-zinc-200 bg-white px-4 xl:w-75 xl:overflow-y-auto xl:border-l xl:border-t-0">
      <section className="py-4">
        <h3 className="mb-3 text-sm font-semibold text-zinc-900">Internal sources</h3>
        <div className="space-y-2">
          {knowledgeBases.length === 0 && (
            <p className="truncate text-[13px] text-zinc-700">{knowledgeBaseName}</p>
          )}
          {knowledgeBases.map((item) => {
            const isSelected = item.id === selectedKnowledgeBaseId;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectKnowledgeBase?.(item.id)}
                className="flex w-full items-center gap-2 text-left text-[13px] text-zinc-700 hover:text-zinc-900"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    isSelected ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white"
                  }`}
                >
                  {isSelected && <Check size={11} strokeWidth={3} />}
                </span>
                <span className="truncate">{item.name}</span>
              </button>
            );
          })}
        </div>
      </section>
      <section className="flex items-center justify-between gap-3 py-4">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">External web research</h3>
          <p className="mt-0.5 text-xs text-zinc-500">Coming soon</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={false}
          aria-label="External web research"
          disabled
          className="flex h-6 w-10 shrink-0 cursor-not-allowed items-center rounded-full bg-zinc-200 p-0.5"
        >
          <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
        </button>
      </section>
      <section className="py-4">
        <h3 className="mb-2.5 text-sm font-semibold text-zinc-900">Research depth</h3>
        <div className="grid grid-cols-3 rounded-lg border border-zinc-200 bg-zinc-100 p-0.5">
          {depthOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={topK === option.value}
              onClick={() => onTopKChange(option.value)}
              className={`rounded-md py-1.5 text-xs font-medium transition ${
                topK === option.value ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>
      {lockedSelects.map((select) => (
        <section key={select.title} className="py-4">
          <h3 className="mb-2 text-sm font-semibold text-zinc-900">{select.title}</h3>
          <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-500">
            {select.value}
            <ChevronDown size={15} />
          </div>
        </section>
      ))}
    </aside>
  );
}