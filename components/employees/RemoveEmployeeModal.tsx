"use client";

import { AlertTriangle, X, UserMinus } from "lucide-react";
import { Employee } from "@/types/employee";

interface RemoveEmployeeModalProps {
  employee: Employee | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function RemoveEmployeeModal({
  employee,
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}: RemoveEmployeeModalProps) {
  if (!isOpen || !employee) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50">
              <UserMinus className="h-5 w-5 text-red-600" />
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              Remove Employee
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="mb-5 flex gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

            <p className="text-sm leading-6 text-red-800">
              This action will permanently remove this employee's
              membership from your organization. They will lose access
              to your organization's resources.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-sm font-medium text-slate-900">
              {employee.full_name}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {employee.email}
            </p>

            <span className="mt-3 inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {employee.role}
            </span>
          </div>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            The employee's global account will not be deleted.
            This action cannot be undone from this screen.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserMinus size={16} />

            {isSubmitting ? "Removing..." : "Remove Employee"}
          </button>
        </div>
      </div>
    </div>
  );
}