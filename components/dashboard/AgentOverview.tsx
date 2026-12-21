import { Bot, CircleCheck, CirclePause, Activity } from "lucide-react";

const agents = [
  {
    name: "Research Assistant",
    description: "Enterprise research and information discovery",
    status: "Active",
    executions: 1240,
    icon: Bot,
  },
  {
    name: "Knowledge Assistant",
    description: "Internal document question answering",
    status: "Active",
    executions: 856,
    icon: Activity,
  },
  {
    name: "Workflow Agent",
    description: "Automated business workflows",
    status: "Paused",
    executions: 320,
    icon: CirclePause,
  },
];

export default function AgentOverview() {
  return (
    <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            AI Agents Overview
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Monitor your organization's AI agents
          </p>
        </div>

        <span className="text-xs font-medium text-zinc-500">
          3 configured agents
        </span>
      </div>

      <div className="space-y-3">
        {agents.map((agent) => {
          const Icon = agent.icon;
          const isActive = agent.status === "Active";

          return (
            <div
              key={agent.name}
              className="flex items-center gap-4 rounded-lg border border-zinc-100 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100">
                <Icon size={19} className="text-zinc-700" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-zinc-900">
                  {agent.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-500">
                  {agent.description}
                </p>
              </div>

              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-zinc-800">
                  {agent.executions.toLocaleString()}
                </p>
                <p className="text-xs text-zinc-500">Executions</p>
              </div>

              <span
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {isActive ? (
                  <CircleCheck size={12} />
                ) : (
                  <CirclePause size={12} />
                )}
                {agent.status}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}