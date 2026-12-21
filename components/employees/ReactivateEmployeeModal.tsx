"use client";

import {AlertCircle,CheckCircle2,LoaderCircle,X,} from "lucide-react";
import type { Employee } from "@/types/employee";

interface ReactivateEmployeeModalProps {
  employee: Employee | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ReactivateEmployeeModal({employee,isOpen,isSubmitting,onClose,onConfirm,}: ReactivateEmployeeModalProps) {
  if (!isOpen || !employee) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
              <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Reactivate Employee
              </h2>

              <p className="text-xs text-zinc-500">
                Restore employee account access
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm font-semibold text-zinc-900">
              {employee.full_name}
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              {employee.email}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                Suspended
              </span>

              <span className="text-xs text-zinc-400">
                →
              </span>

              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                Active
              </span>
            </div>
          </div>

          <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-emerald-600"
            />

            <div>
              <p className="text-sm font-semibold text-emerald-900">
                Restore employee access?
              </p>

              <p className="mt-1 text-xs leading-5 text-emerald-800">
                This will reactivate the employee account and restore
                access to protected resources. Because your current
                backend uses a global account status, this may also
                affect access across other organizations.
              </p>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-zinc-100 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && (
              <LoaderCircle size={15} className="animate-spin" />
            )}

            {isSubmitting ? "Reactivating..." : "Reactivate Employee"}
          </button>
        </div>

      </div>
    </div>
  );
}