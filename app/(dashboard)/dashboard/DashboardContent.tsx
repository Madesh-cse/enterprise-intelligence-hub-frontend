import StatsCards from "@/components/dashboard/StatsCards";
import AnalyticsSection from "@/components/dashboard/AnalyticsSection";
import RecentActivity from "@/components/dashboard/RecentActivity";
import AgentOverview from "@/components/dashboard/AgentOverview";
import TeamOverview from "@/components/dashboard/TeamOverview";

export default function DashboardContent() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Monitor your organization's AI activities and performance.
          </p>
        </div>
        <button className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700">
          + Create New Agent
        </button>
      </div>
      <StatsCards />
      <AnalyticsSection />
      <RecentActivity />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AgentOverview />
        <TeamOverview />
      </div>
    </div>
  );
}