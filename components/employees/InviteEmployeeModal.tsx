"use client";
import { useState } from "react";
import { X, UserPlus, Mail } from "lucide-react";
import type { EmployeeRole } from "@/types/employee";
import { createInvitation } from "@/services/employee.service";
interface InviteEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}
const fieldClass =
  "h-10 w-full rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 outline-none scheme-light focus:border-zinc-500";
export default function InviteEmployeeModal({isOpen,onClose,onSuccess,}: InviteEmployeeModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<EmployeeRole>("EMPLOYEE");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  if (!isOpen) return null;
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await createInvitation({
        email: email.trim().toLowerCase(),
        role,
      });
      console.log("Invitation created:", response);
      alert(response.message);
      setEmail("");
      setRole("EMPLOYEE");
      onSuccess();
    } catch (error: unknown) {
      console.error("Invitation failed:", error);
      const message =
        typeof error === "object" && error !== null && "response" in error
          ? ((
              error as {
                response?: {
                  data?: { detail?: string; message?: string };
                };
              }
            ).response?.data?.detail ??
            (
              error as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message)
          : undefined;

      setError(message ?? "Unable to send invitation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100">
              <UserPlus size={19} className="text-zinc-700" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Invite Employee
              </h2>
              <p className="text-xs text-zinc-500">
                Add a new member to your organization.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label
              htmlFor="invite-email"
              className="mb-2 block text-sm font-medium text-zinc-700"
            >
              Employee Email
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                id="invite-email"
                type="email"
                required
                placeholder="employee@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={`${fieldClass} pl-10 pr-3 placeholder:text-zinc-400`}
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="invite-role"
              className="mb-2 block text-sm font-medium text-zinc-700"
            >
              Assign Role
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(event) => setRole(event.target.value as EmployeeRole)}
              className={`${fieldClass} px-3 [&>option]:bg-white [&>option]:text-zinc-900`}
            >
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="EMPLOYEE">Employee</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>
          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus size={15} />

              {isSubmitting ? "Sending..." : "Send Invitation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
