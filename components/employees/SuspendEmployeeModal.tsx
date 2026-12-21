"use client";

import { useEffect } from "react";
import {AlertTriangle, X,LoaderCircle,ShieldAlert,} from "lucide-react";

import type { Employee } from "@/types/employee";

interface SuspendEmployeeModalProps {
  employee: Employee | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function SuspendEmployeeModal({employee,isOpen,isSubmitting,onClose,onConfirm,}: SuspendEmployeeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !employee) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
              <ShieldAlert size={20} className="text-amber-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Suspend Employee
              </h2>
              <p className="text-xs text-zinc-500">
                Confirm organization access restriction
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

        {/* Employee Details */}
        <div className="p-5">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm font-semibold text-zinc-900">
              {employee.full_name}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {employee.email}
            </p>
            <div className="mt-3">
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                {employee.role.replaceAll("_", " ")}
              </span>
            </div>
          </div>
          {/* Warning */}
          <div className="mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertTriangle
              size={19}
              className="mt-0.5 shrink-0 text-amber-600"
            />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Are you sure you want to suspend this employee?
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-800">
                This will deactivate their user account and prevent access
                to protected resources. This may affect access across
                other organizations if the account is shared.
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
            className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && (
              <LoaderCircle size={15} className="animate-spin" />
            )}

            {isSubmitting ? "Suspending..." : "Suspend Employee"}
          </button>
        </div>
      </div>
    </div>
  );
}