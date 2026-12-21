"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Mail, Ban, ChevronDown } from "lucide-react";
import { InvitationListItem } from "@/types/employee";
import { getInvitations, resendInvitation, revokeInvitation } from "@/services/employee.service";
import Toast from "@/components/ui/Toast";
type ToastType = "success" | "error" | "info";
type InvitationRow = InvitationListItem & { team?: string; invited_by_name?: string };
const COLUMNS = ["Invitee", "Role", "Team", "Invited by", "Sent / Expires", "Status"];
const STATUSES = ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"];
const HOUR = 3_600_000;
const toLabel = (value: string) => value.charAt(0) + value.slice(1).toLowerCase().replaceAll("_", " ");
const formatGap = (ms: number) => {
  const hours = Math.round(ms / HOUR);
  return hours < 48 ? `${hours}h` : `${Math.round(hours / 24)}d`;
};
const formatTiming = ({ created_at, expires_at }: InvitationListItem) => {
  const now = Date.now();
  const sent = `${formatGap(Math.max(0, now - new Date(created_at).getTime()))} ago`;
  const left = new Date(expires_at).getTime() - now;
  return `${sent} · ${left > 0 ? `in ${formatGap(left)}` : "expired"}`;
};
const getBadge = ({ status, expires_at }: InvitationListItem) => {
  const left = new Date(expires_at).getTime() - Date.now();
  if (status === "PENDING" && left > 0 && left <= 48 * HOUR) return { label: "Expiring soon", style: "bg-orange-50 text-orange-700" };
  if (status === "ACCEPTED") return { label: "Accepted", style: "bg-green-50 text-green-700" };
  if (status === "REVOKED") return { label: "Revoked", style: "bg-red-50 text-red-700" };
  return { label: toLabel(status), style: "bg-zinc-100 text-zinc-600" };
};
type FilterProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};
function Filter({ label, value, options, onChange }: FilterProps) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 appearance-none rounded-md border border-zinc-300 bg-white pr-8 pl-3 text-[13px] font-medium text-zinc-700 outline-none scheme-light focus:border-zinc-900"
      >
        <option value="ALL">{label}: All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {toLabel(option)}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-500" />
    </div>
  );
}
export default function PendingInvitationsTable() {
  const [invitations, setInvitations] = useState<InvitationRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isResending, setIsResending] = useState<string | null>(null);
  const [selectedInvitation, setSelectedInvitation] = useState<InvitationListItem | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const showToast = useCallback((message: string, type: ToastType) => setToast({ message, type }), []);
  const fetchInvitations = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getInvitations();
      setInvitations(response.invitations);
      setSelectedIds([]);
    } catch (error) {
      console.error("Failed to fetch invitations:", error);
      showToast("Unable to load invitations. Please try again.", "error");
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);
  useEffect(() => {
    void fetchInvitations();
  }, [fetchInvitations]);
  const roles = useMemo(() => [...new Set(invitations.map((item) => String(item.role)))], [invitations]);
  const teams = useMemo(() => [...new Set(invitations.flatMap((item) => (item.team ? [item.team] : [])))], [invitations]);
  const filteredInvitations = useMemo(() => {
    const query = search.toLowerCase();
    return invitations.filter(
      (item) =>
        (item.email.toLowerCase().includes(query) || (item.invited_by_name ?? "").toLowerCase().includes(query)) &&
        (roleFilter === "ALL" || item.role === roleFilter) &&
        (teamFilter === "ALL" || item.team === teamFilter) &&
        (statusFilter === "ALL" || item.status === statusFilter),
    );
  }, [invitations, search, roleFilter, teamFilter, statusFilter]);
  const allSelected = filteredInvitations.length > 0 && filteredInvitations.every((item) => selectedIds.includes(item.id));
  const toggleAll = () => setSelectedIds(allSelected ? [] : filteredInvitations.map((item) => item.id));
  const toggleOne = (id: string) =>
    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  const handleResend = async (invitation: InvitationListItem) => {
    try {
      setIsResending(invitation.id);
      await resendInvitation(invitation.id);
      await fetchInvitations();
      showToast(`Invitation resent to ${invitation.email}.`, "success");
    } catch (error) {
      console.error("Invitation resend failed:", error);
      showToast("Unable to resend invitation. Please try again.", "error");
    } finally {
      setIsResending(null);
    }
  };
  const handleConfirmRevoke = async () => {
    if (!selectedInvitation) return;
    try {
      setIsRevoking(true);
      await revokeInvitation(selectedInvitation.id);
      setSelectedInvitation(null);
      await fetchInvitations();
      showToast("Invitation revoked successfully.", "success");
    } catch (error) {
      console.error("Invitation revocation failed:", error);
      showToast("Unable to revoke invitation. Please check your permissions.", "error");
    } finally {
      setIsRevoking(false);
    }
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Invitations</h2>
          <p className="mt-1 text-sm text-slate-500">Manage employee invitations sent to your organization.</p>
        </div>
        <button
          onClick={fetchInvitations}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by email or inviter..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-8 w-full rounded-md border border-zinc-300 bg-white pr-3 pl-9 text-[13px] text-zinc-900 outline-none scheme-light placeholder:text-zinc-500 focus:border-zinc-900"
          />
        </div>
        <Filter label="Role" value={roleFilter} options={roles} onChange={setRoleFilter} />
        <Filter label="Team" value={teamFilter} options={teams} onChange={setTeamFilter} />
        <Filter label="Status" value={statusFilter} options={STATUSES} onChange={setStatusFilter} />
        <p className="ml-auto text-[13px] text-zinc-500">
          {selectedIds.length > 0 && `${selectedIds.length} selected · `}
          Showing {filteredInvitations.length} of {invitations.length}
        </p>
      </div>
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
            <RefreshCw className="animate-spin" size={18} />
            Loading invitations...
          </div>
        ) : filteredInvitations.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Mail className="mb-3 text-zinc-400" size={24} />
            <h3 className="font-semibold text-zinc-800">No invitations found</h3>
            <p className="mt-1 text-sm text-zinc-500">No invitations match your current search or filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-215 text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-100 text-[13px] text-zinc-600">
                <tr>
                  <th className="w-12 px-4 py-2.5">
                    <input type="checkbox" aria-label="Select all invitations" checked={allSelected} onChange={toggleAll} className="h-4 w-4 accent-zinc-900 scheme-light" />
                  </th>
                  {COLUMNS.map((column) => (
                    <th key={column} scope="col" className="px-4 py-2.5 font-medium">
                      {column}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {filteredInvitations.map((invitation) => {
                  const badge = getBadge(invitation);
                  return (
                    <tr key={invitation.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          aria-label={`Select ${invitation.email}`}
                          checked={selectedIds.includes(invitation.id)}
                          onChange={() => toggleOne(invitation.id)}
                          className="h-4 w-4 accent-zinc-900 scheme-light"
                        />
                      </td>
                      <td className="px-4 py-2 text-zinc-900">{invitation.email}</td>
                      <td className="px-4 py-2 text-zinc-600">{toLabel(String(invitation.role))}</td>
                      <td className="px-4 py-2 text-zinc-600">{invitation.team ?? "—"}</td>
                      <td className="px-4 py-2 text-zinc-600">{invitation.invited_by_name ?? "—"}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-zinc-500">{formatTiming(invitation)}</td>
                      <td className="px-4 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${badge.style}`}>{badge.label}</span>
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex justify-end gap-2 text-[13px] font-medium">
                          {invitation.status === "PENDING" ? (
                            <>
                              <button
                                onClick={() => handleResend(invitation)}
                                disabled={isResending === invitation.id}
                                className="rounded-md border border-zinc-300 px-2 py-0.5 text-zinc-900 hover:bg-zinc-100 disabled:opacity-50"
                              >
                                {isResending === invitation.id ? "Sending..." : "Resend"}
                              </button>
                              <button onClick={() => setSelectedInvitation(invitation)} className="rounded-md border border-red-700 px-2 py-0.5 text-red-700 hover:bg-red-50">
                                Revoke
                              </button>
                            </>
                          ) : (
                            <span className="text-xs font-normal text-zinc-400">No actions</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {selectedInvitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-red-50 p-3">
                <Ban className="text-red-600" size={21} />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Revoke Invitation</h3>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              Are you sure you want to revoke the invitation sent to{" "}
              <span className="font-semibold text-slate-900">{selectedInvitation.email}</span>? They will no longer be able to accept this invitation.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedInvitation(null)}
                disabled={isRevoking}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                disabled={isRevoking}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isRevoking ? "Revoking..." : "Revoke Invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast message={toast.message} type={toast.type} isVisible={true} onClose={() => setToast(null)} />}
    </div>
  );
}