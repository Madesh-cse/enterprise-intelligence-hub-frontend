import { Users, ArrowUpRight } from "lucide-react";

const members = [
  {
    name: "Alex Johnson",
    email: "alex@example.com",
    role: "Admin",
    initials: "AJ",
  },
  {
    name: "Sarah Wilson",
    email: "sarah@example.com",
    role: "Manager",
    initials: "SW",
  },
  {
    name: "David Miller",
    email: "david@example.com",
    role: "Employee",
    initials: "DM",
  },
  {
    name: "Emma Brown",
    email: "emma@example.com",
    role: "Viewer",
    initials: "EB",
  },
];

const roleStyles: Record<string, string> = {
  Admin: "bg-purple-50 text-purple-700",
  Manager: "bg-blue-50 text-blue-700",
  Employee: "bg-emerald-50 text-emerald-700",
  Viewer: "bg-zinc-100 text-zinc-600",
};

export default function TeamOverview() {
  return (
    <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            Organization Members
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Team members and their assigned roles
          </p>
        </div>

        <button className="flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900">
          View members
          <ArrowUpRight size={14} />
        </button>
      </div>

      <div className="space-y-4">
        {members.map((member) => (
          <div key={member.email} className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">
              {member.initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-800">
                {member.name}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {member.email}
              </p>
            </div>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                roleStyles[member.role]
              }`}
            >
              {member.role}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}