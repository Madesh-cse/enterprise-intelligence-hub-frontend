
"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  MessageSquare,
  Compass,
  Database,
  FileText,
  Layers,
  Plug,
  Bot,
  GitBranch,
  Workflow,
  ClipboardCheck,
  ChartNoAxesColumn,
  Activity,
  BookOpen,
  Settings,
  ChevronDown,
  ChevronLeft,
  Building2,
  CircleHelp,
  UserRound,
} from "lucide-react";

interface ResearchSidebarProps {
  organizationName?: string;
  userName?: string;
  userRole?: string;
}

const navigationGroups = [
  {
    title: "GENERAL",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "AI Assistant", href: "/ai-assistant", icon: MessageSquare },
      {
        label: "Research Workspace",
        href: "/research-workspace",
        icon: Compass,
      },
    ],
  },
  {
    title: "KNOWLEDGE",
    items: [
      {
        label: "Knowledge Base",
        href: "/dashboard/knowledge-base",
        icon: Database,
      },
      { label: "Documents", href: "/documents", icon: FileText },
      { label: "Collections", href: "/collections", icon: Layers },
      { label: "Data Sources", href: "/data-sources", icon: Plug },
    ],
  },
  {
    title: "AI PLATFORM",
    items: [
      { label: "AI Agents", href: "/ai-agents", icon: Bot },
      { label: "Agent Workflows", href: "/agent-workflows", icon: GitBranch },
      {
        label: "Workflow Automation",
        href: "/workflow-automation",
        icon: Workflow,
      },
      {
        label: "AI Evaluations",
        href: "/ai-evaluations",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        label: "Usage & Analytics",
        href: "/analytics",
        icon: ChartNoAxesColumn,
      },
      { label: "Activity Logs", href: "/activity-logs", icon: Activity },
    ],
  },
];

export default function ResearchSidebar({
  organizationName = "Your Organization",
  userName = "Account",
  userRole = "Member",
}: ResearchSidebarProps) {
  return (
    <aside className="flex h-screen w-49.5 shrink-0 flex-col border-r border-zinc-200 bg-white">

      {/* Brand */}
      <div className="flex h-10.5 shrink-0 items-center justify-between border-b border-zinc-100 px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded bg-zinc-900 text-white">
            <Building2 size={12} />
          </div>

          <span className="text-sm font-bold tracking-tight text-zinc-900">
            EIH
          </span>
        </Link>

        <button
          type="button"
          aria-label="Collapse sidebar"
          className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
        >
          <ChevronLeft size={15} />
        </button>
      </div>

      {/* Organization selector */}
      <div className="border-b border-zinc-100 p-3">
        <button
          type="button"
          className="flex h-8 w-full items-center gap-2 rounded-md border border-zinc-200 px-2 text-left transition hover:bg-zinc-50"
        >
          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-zinc-900 text-[9px] font-bold text-white">
            NG
          </div>

          <span className="flex-1 truncate text-[11px] font-semibold text-zinc-800">
            {organizationName}
          </span>

          <ChevronDown size={13} className="text-zinc-400" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-4">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-2 text-[10px] font-bold tracking-[0.09em] text-zinc-400">
              {group.title}
            </p>

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/research-workspace";

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group flex h-7.25 items-center gap-2 rounded-md border-l-2 px-2 text-[11px] transition ${
                      isActive
                        ? "border-zinc-900 bg-zinc-100 font-semibold text-zinc-900"
                        : "border-transparent text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                    }`}
                  >
                    <Icon
                      size={13}
                      strokeWidth={1.7}
                      className={
                        isActive
                          ? "text-zinc-900"
                          : "text-zinc-500 group-hover:text-zinc-800"
                      }
                    />

                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom navigation */}
      <div className="shrink-0 border-t border-zinc-200 px-2 pt-2">

        <Link
          href="/help"
          className="flex h-7 items-center gap-2 rounded-md px-2 text-[11px] text-zinc-600 transition hover:bg-zinc-50"
        >
          <BookOpen size={13} />
          Help & Documentation
        </Link>

        <Link
          href="/settings"
          className="flex h-7 items-center gap-2 rounded-md px-2 text-[11px] text-zinc-600 transition hover:bg-zinc-50"
        >
          <Settings size={13} />
          Settings
        </Link>

        <div className="mt-2 flex items-center gap-2 border-t border-zinc-200 px-1 py-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-semibold text-zinc-700">
            <UserRound size={14} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-zinc-800">
              {userName}
            </p>
            <p className="truncate text-[10px] text-zinc-500">
              {userRole} · {organizationName}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
