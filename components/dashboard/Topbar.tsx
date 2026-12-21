"use client";

import { Search,CalendarDays,Bell,CircleHelp, ChevronDown,} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Topbar() {
  const { user } = useAuth();
  const initials = user?.full_name
    ?.split(" ")
    .map((name) => name[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-zinc-200 bg-white px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-zinc-500">Workspace</span>
        <span className="text-zinc-300">/</span>
        <span className="font-medium text-zinc-900">Overview</span>
      </div>
      {/* Global Search */}
      <div className="absolute left-1/2 hidden w-[320px] -translate-x-1/2 md:block">
        <div className="flex h-8 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3">
          <Search size={15} className="text-zinc-400" />
          <input
            type="text"
            placeholder="Search or jump to..."
            className="w-full bg-transparent text-xs text-zinc-800 outline-none placeholder:text-zinc-400"
          />
          <span className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] text-zinc-500">
            ⌘K
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="hidden h-8 items-center gap-2 rounded-md border border-zinc-200 px-2.5 text-xs text-zinc-600 transition hover:bg-zinc-50 sm:flex"
        >
          <CalendarDays size={14} />
          Dec 21, 2026
        </button>
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100"
        >
          <Bell size={17} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
        </button>
        <button
          type="button"
          aria-label="Help"
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100"
        >
          <CircleHelp size={17} />
        </button>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-zinc-200 p-1 transition hover:bg-zinc-50"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-700">
            {initials || "U"}
          </div>
          <ChevronDown size={13} className="mr-1 text-zinc-500" />
        </button>
      </div>
    </header>
  );
}