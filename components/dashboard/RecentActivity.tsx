const activities = [
  {
    title: "Indexed Q4 Revenue Reconciliation",
    user: "Priya Nair · Finance",
    module: "Knowledge Base",
    status: "Indexed",
    time: "Dec 17, 10:42 AM",
  },
  {
    title: "MSA Redline Evaluation",
    traceId: "trc_4c19b0",
    user: "Daniel Cho · Legal",
    module: "AI Agents",
    status: "Processing",
    time: "Dec 17, 10:18 AM",
  },
  {
    title: "RFC-412 Vector Sync",
    traceId: "trc_8f31a2",
    user: "Marcus Vance · Engineering",
    module: "Workflow Automation",
    status: "Failed",
    time: "Dec 17, 09:55 AM",
  },
  {
    title: "EMEA Enterprise Pipeline Brief",
    user: "Elena Rostova · Sales",
    module: "Research Workspace",
    status: "Active",
    time: "Dec 17, 09:12 AM",
  },
  {
    title: "2027 Benefits Handbook Draft",
    user: "Hannah Kim · HR",
    module: "Collections",
    status: "Pending",
    time: "Dec 17, 08:30 AM",
  },
] as const;
const statusStyles = {
  Indexed: "bg-green-50 text-green-700",
  Processing: "bg-orange-50 text-orange-700",
  Failed: "bg-red-50 text-red-700",
  Active: "bg-green-50 text-green-700",
  Pending: "bg-zinc-100 text-zinc-600",
};
const columns = ["Activity", "User", "Module", "Status"];
export default function RecentActivity() {
  return (
    <section className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
        <h2 className="text-lg font-semibold text-zinc-900">Recent Activity</h2>
        <button type="button" className="text-[13px] font-medium text-zinc-900 underline hover:text-zinc-600">
          Activity logs
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="bg-zinc-100 text-[13px] text-zinc-600">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="px-4 py-2.5 font-medium">
                  {column}
                </th>
              ))}
              <th scope="col" className="px-4 py-2.5 text-right font-medium">
                Timestamp
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {activities.map((activity) => (
              <tr key={activity.title} className="hover:bg-zinc-50">
                <td className="max-w-52 px-4 py-2 text-zinc-900">
                  {activity.title}
                  {"traceId" in activity && (
                    <span className="whitespace-nowrap">
                      {" "}
                      (<code className="font-mono text-[13px]">{activity.traceId}</code>)
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 text-zinc-600">{activity.user}</td>
                <td className="px-4 py-2 text-zinc-600">{activity.module}</td>
                <td className="px-4 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-[13px] font-medium ${statusStyles[activity.status]}`}>
                    {activity.status}
                  </span>
                </td>
                <td className="w-32 px-4 py-2 text-right text-zinc-500">{activity.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}