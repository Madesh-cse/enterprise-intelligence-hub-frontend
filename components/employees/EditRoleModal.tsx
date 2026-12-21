"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, X, LoaderCircle } from "lucide-react";

import type { Employee, EmployeeRole } from "@/types/employee";

interface EditRoleModalProps {
  employee: Employee | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (role: EmployeeRole) => void;
}

export default function EditRoleModal({employee,isOpen,isSubmitting,onClose,onSubmit,}: EditRoleModalProps) {
  const [role, setRole] = useState<EmployeeRole>("EMPLOYEE");
  useEffect(() => {
    if (employee) {
      setRole(employee.role);
    }
  }, [employee]);

  if (!isOpen || !employee) return null;
  const availableRoles: EmployeeRole[] = ["ADMIN","MANAGER","EMPLOYEE","VIEWER",];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <ShieldCheck size={20} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                Update Employee Role
              </h2>
              <p className="text-xs text-zinc-500">
                Manage organization permissions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100"
          >
            <X size={18} />
          </button>
        </div>
        {/* Employee Details */}
        <div className="border-b border-zinc-100 px-5 py-4">
          <p className="text-sm font-medium text-zinc-900">
            {employee.full_name}
          </p>

          <p className="mt-1 text-xs text-zinc-500">
            {employee.email}
          </p>

          <div className="mt-3">
            <span className="text-xs text-zinc-500">
              Current role:
            </span>

            <span className="ml-2 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
              {employee.role.replaceAll("_", " ")}
            </span>
          </div>
        </div>
        {/* Role Selection */}
        <div className="space-y-2 p-5">
          <label className="block text-sm font-medium text-zinc-700">
            Select new role
          </label>
          <select
            value={role}
            onChange={(event) =>
              setRole(event.target.value as EmployeeRole)
            }
            disabled={isSubmitting}
            className="h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-indigo-500"
          >
            {availableRoles.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll("_", " ")}
              </option>
            ))}
          </select>

          <p className="text-xs text-zinc-500">
            Changing an employee's role changes their organization permissions.
          </p>
        </div>
        <div className="flex justify-end gap-3 border-t border-zinc-100 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting || role === employee.role}
            onClick={() => onSubmit(role)}
            className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && (
              <LoaderCircle size={15} className="animate-spin" />
            )}

            {isSubmitting ? "Updating..." : "Update Role"}
          </button>
        </div>
      </div>
    </div>
  );
}