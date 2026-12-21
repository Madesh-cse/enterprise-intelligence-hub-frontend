"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import EmployeeTable from "@/components/employees/EmployeeTable";
import InviteEmployeeModal from "@/components/employees/InviteEmployeeModal";
import PendingInvitationsTable from "./PendingInvitationsTable";

export default function EmployeeManagement() {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your organization members, roles and permissions.
          </p>
        </div>
        <button
          onClick={() => setIsInviteOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700"
        >
          <UserPlus size={16} />
          Invite Employee
        </button>
      </div>
      <EmployeeTable />
      <div className="border-t border-slate-200 pt-8">
        <PendingInvitationsTable />
      </div>
      <InviteEmployeeModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onSuccess={() => setIsInviteOpen(false)}
      />
    </div>
  );
}