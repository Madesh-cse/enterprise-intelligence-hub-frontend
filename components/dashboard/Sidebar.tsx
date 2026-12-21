"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlignLeft,
  BarChart3,
  BookOpen,
  Bot,
  ChevronsUpDown,
  Compass,
  Database,
  FileText,
  Folder,
  GitBranch,
  LayoutGrid,
  MessageSquare,
  PanelLeftClose,
  Plug,
  ScrollText,
  Settings,
  SquareCheck,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};
const navigation: { title: string; items: NavItem[] }[] = [
  {
    title: "GENERAL",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutGrid },
      { label: "AI Assistant", href: "/dashboard/assistant", icon: MessageSquare },
      { label: "Research Workspace", href: "/dashboard/research", icon: Compass },
    ],
  },
  {
    title: "KNOWLEDGE",
    items: [
      { label: "Knowledge Base", href: "/dashboard/knowledge-base", icon: Database },
      { label: "Documents", href: "/dashboard/documents", icon: FileText },
      { label: "Collections", href: "/dashboard/collections", icon: Folder },
      { label: "Data Sources", href: "/dashboard/sources", icon: Plug },
    ],
  },
  {
    title: "AI PLATFORM",
    items: [
      { label: "AI Agents", href: "/dashboard/agents", icon: Bot },
      { label: "Agent Workflows", href: "/dashboard/workflows", icon: GitBranch },
      { label: "Workflow Automation", href: "/dashboard/automation", icon: Workflow },
      { label: "AI Evaluations", href: "/dashboard/evaluations", icon: SquareCheck },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Team Management", href: "/dashboard/employees", icon: Users },
      { label: "Usage & Analytics", href: "/dashboard/analytics", icon: BarChart3 },
      { label: "Activity Logs", href: "/dashboard/activity", icon: ScrollText },
    ],
  },
];
const footerItems: NavItem[] = [
  { label: "Help & Documentation", href: "/dashboard/help", icon: BookOpen },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];
export default function Sidebar() {
  const pathname = usePathname();
  const renderItem = ({ label, href, icon: Icon }: NavItem) => {
    const isActive =
      pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
    return (
      <Link
        key={href}
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={`flex h-8 items-center gap-2 rounded-md border-l-2 px-2 text-[13px] font-medium transition ${
          isActive
            ? "border-zinc-900 bg-zinc-100 text-zinc-950"
            : "border-transparent text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
        }`}
      >
        <Icon size={16} strokeWidth={1.6} />
        {label}
      </Link>
    );
  };
  return (
    <aside className="fixed top-0 left-0 z-40 flex h-screen w-62 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-13 shrink-0 items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-zinc-900 text-white">
            <AlignLeft size={14} strokeWidth={2.5} />
          </span>
          <span className="text-sm font-semibold text-zinc-900">EIH</span>
        </Link>
        <button type="button" aria-label="Collapse sidebar" className="text-zinc-400 transition hover:text-zinc-900">
          <PanelLeftClose size={16} />
        </button>
      </div>
      <div className="border-b border-zinc-200 px-4 pb-4">
        <button type="button" className="flex h-8 w-full items-center justify-between rounded-md border border-zinc-200 px-2 hover:bg-zinc-50">
          <span className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-zinc-900 text-[11px] font-semibold text-white">
              NG
            </span>
            <span className="text-[13px] font-medium text-zinc-900">Northwind Global</span>
          </span>
          <ChevronsUpDown size={14} className="text-zinc-500" />
        </button>
      </div>
      <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-zinc-500">{group.title}</p>
            <div className="space-y-0.5">{group.items.map(renderItem)}</div>
          </div>
        ))}
      </nav>
      <div className="border-t border-zinc-200 px-2 py-2">
        <div className="space-y-0.5">{footerItems.map(renderItem)}</div>
        <div className="mt-2 flex items-center gap-2 border-t border-zinc-200 px-2 pt-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-900">
            AM
          </span>
          <div className="min-w-0 leading-4">
            <p className="truncate text-[13px] font-semibold text-zinc-900">Alex Morgan</p>
            <p className="truncate text-xs text-zinc-500">Admin · Northwind Global</p>
          </div>
        </div>
      </div>
    </aside>
  );
}