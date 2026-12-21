"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {Search,RefreshCw,RotateCw,Mail,Clock3,CalendarDays,MoreHorizontal,Ban,} from "lucide-react";
import {InvitationListItem,InvitationStatus,} from "@/types/employee";
import {getInvitations,resendInvitation,revokeInvitation,} from "@/services/employee.service";
import Toast from "@/components/ui/Toast";

type ToastType = "success" | "error" | "info";

export default function PendingInvitationsTable() {
  const [invitations, setInvitations] = useState<InvitationListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isResending, setIsResending] = useState<string | null>(null);
  const [selectedInvitation, setSelectedInvitation] =useState<InvitationListItem | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [toast, setToast] = useState<{message: string;type: ToastType;} | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastType) => {
      setToast({ message, type });
    },
    []
  );

  const fetchInvitations = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getInvitations();
      setInvitations(response.invitations);
    } catch (error) {
      console.error("Failed to fetch invitations:", error);
      showToast(
        "Unable to load invitations. Please try again.",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  // Search and filter
  const filteredInvitations = useMemo(() => {
    return invitations.filter((invitation) => {
      const matchesSearch = invitation.email
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =statusFilter === "ALL" ||invitation.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invitations, search, statusFilter]);

  // Resend invitation
  const handleResend = async (invitation: InvitationListItem) => {
    try {
      setIsResending(invitation.id);
      await resendInvitation(invitation.id);
      await fetchInvitations();
      showToast(
        `Invitation resent to ${invitation.email}.`,
        "success"
      );
    } catch (error) {
      console.error("Invitation resend failed:", error);
      showToast(
        "Unable to resend invitation. Please try again.",
        "error"
      );
    } finally {
      setIsResending(null);
    }
  };

  // Revoke invitation
  const handleConfirmRevoke = async () => {
    if (!selectedInvitation) return;
    try {
      setIsRevoking(true);
      await revokeInvitation(selectedInvitation.id);
      setSelectedInvitation(null);
      await fetchInvitations();
      showToast(
        "Invitation revoked successfully.",
        "success"
      );
    } catch (error) {
      console.error("Invitation revocation failed:", error);
      showToast(
        "Unable to revoke invitation. Please check your permissions.",
        "error"
      );
    } finally {
      setIsRevoking(false);
    }
  };

  const getStatusStyles = (status: InvitationStatus) => {
    const styles: Record<InvitationStatus, string> = {
      PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
      ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      EXPIRED: "bg-slate-100 text-slate-600 ring-slate-200",
      REVOKED: "bg-red-50 text-red-700 ring-red-200",
    };

    return styles[status];
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Invitations
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage employee invitations sent to your organization.
          </p>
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

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">

        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400"
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="EXPIRED">Expired</option>
          <option value="REVOKED">Revoked</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="mr-2 animate-spin text-indigo-600" size={20} />
            <span className="text-sm text-slate-500">
              Loading invitations...
            </span>
          </div>
        ) : filteredInvitations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 rounded-xl bg-slate-100 p-3">
              <Mail className="text-slate-500" size={24} />
            </div>

            <h3 className="font-semibold text-slate-800">
              No invitations found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No invitations match your current search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-4 font-semibold text-slate-600">
                    Employee
                  </th>

                  <th className="px-5 py-4 font-semibold text-slate-600">
                    Role
                  </th>

                  <th className="px-5 py-4 font-semibold text-slate-600">
                    Status
                  </th>

                  <th className="px-5 py-4 font-semibold text-slate-600">
                    Invited Date
                  </th>

                  <th className="px-5 py-4 font-semibold text-slate-600">
                    Expires At
                  </th>

                  <th className="px-5 py-4 text-right font-semibold text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredInvitations.map((invitation) => (
                  <tr
                    key={invitation.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 font-semibold text-indigo-600">
                          {invitation.email[0].toUpperCase()}
                        </div>

                        <span className="font-medium text-slate-800">
                          {invitation.email}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {invitation.role}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyles(invitation.status)}`}
                      >
                        {invitation.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {formatDate(invitation.created_at)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      <span className="flex items-center gap-2">
                        <Clock3 size={14} />
                        {formatDate(invitation.expires_at)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">

                        {invitation.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => handleResend(invitation)}
                              disabled={isResending === invitation.id}
                              title="Resend invitation"
                              className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50"
                            >
                              <RotateCw
                                size={17}
                                className={
                                  isResending === invitation.id
                                    ? "animate-spin"
                                    : ""
                                }
                              />
                            </button>

                            <button
                              onClick={() =>
                                setSelectedInvitation(invitation)
                              }
                              title="Revoke invitation"
                              className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <Ban size={17} />
                            </button>
                          </>
                        )}

                        {invitation.status !== "PENDING" && (
                          <span className="text-xs text-slate-400">
                            No actions
                          </span>
                        )}

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* Revoke Confirmation Modal */}
      {selectedInvitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">

            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-red-50 p-3">
                <Ban className="text-red-600" size={21} />
              </div>

              <h3 className="text-lg font-semibold text-slate-900">
                Revoke Invitation
              </h3>
            </div>

            <p className="text-sm leading-6 text-slate-600">
              Are you sure you want to revoke the invitation sent to{" "}
              <span className="font-semibold text-slate-900">
                {selectedInvitation.email}
              </span>
              ? They will no longer be able to accept this invitation.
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

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={true}
          onClose={() => setToast(null)}
        />
      )}

    </div>
  );
}