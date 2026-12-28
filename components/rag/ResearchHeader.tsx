
"use client";

import {
  Search,
  Command,
  Bell,
  Plus,
  Share2,
  Sparkles,
} from "lucide-react";

export default function ResearchHeader() {
  return (
    <header className="flex h-14.5 items-center justify-between border-b border-zinc-200 bg-white px-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Sparkles size={15} className="text-zinc-500" />

        <span className="text-xs text-zinc-400">
          AI Intelligence
        </span>

        <span className="text-xs text-zinc-300">/</span>

        <span className="text-xs font-semibold text-zinc-800">
          Research Workspace
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">

        <button
          type="button"
          className="flex h-8 items-center gap-2 rounded-lg border border-zinc-200 px-3 text-xs text-zinc-500 hover:bg-zinc-50"
        >
          <Search size={14} />
          Search
          <span className="flex items-center gap-0.5 rounded border border-zinc-200 px-1 py-0.5 text-[9px]">
            <Command size={9} /> K
          </span>
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"
        >
          <Bell size={16} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
        </button>

        <button
          type="button"
          className="flex h-8 items-center gap-2 rounded-lg bg-black px-3 text-xs font-medium text-white transition hover:bg-zinc-800"
        >
          <Plus size={14} />
          New Research
        </button>

        <button
          type="button"
          aria-label="Share workspace"
          className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:bg-zinc-50"
        >
          <Share2 size={14} />
        </button>

      </div>
    </header>
  );
}
