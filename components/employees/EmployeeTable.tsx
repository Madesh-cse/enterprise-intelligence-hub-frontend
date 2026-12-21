"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Search, Users, RefreshCw } from "lucide-react";
import {
  getEmployees,
  updateEmployeeRole,
  suspendEmployee,
  reactivateEmployee,
  removeEmployee,
} from "@/services/employee.service";
import type { Employee, EmployeeRole } from "@/types/employee";
import EmployeeActions from "@/components/employees/EmployeeActions";
import EditRoleModal from "@/components/employees/EditRoleModal";
import SuspendEmployeeModal from "@/components/employees/SuspendEmployeeModal";
import ReactivateEmployeeModal from "@/components/employees/ReactivateEmployeeModal";
import RemoveEmployeeModal from "./RemoveEmployeeModal";
import Toast, { type ToastType } from "@/components/ui/Toast";

import { useAuth } from "@/context/AuthContext";

const roleStyles: Record<EmployeeRole, string> = {
  ORGANIZATION_OWNER: "bg-purple-50 text-purple-700",
  ADMIN: "bg-blue-50 text-blue-700",
  MANAGER: "bg-indigo-50 text-indigo-700",
  EMPLOYEE: "bg-emerald-50 text-emerald-700",
  VIEWER: "bg-zinc-100 text-zinc-600",
};

export default function EmployeeTable() {
  const { user } = useAuth();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [isEditRoleOpen, setIsEditRoleOpen] = useState(false);

  const [isSuspendOpen, setIsSuspendOpen] = useState(false);
  const [selectedSuspendEmployee, setSelectedSuspendEmployee] =
    useState<Employee | null>(null);
  const [isSuspending, setIsSuspending] = useState(false);

  const [isReactivateOpen, setIsReactivateOpen] = useState(false);
  const [selectedReactivateEmployee, setSelectedReactivateEmployee] =
    useState<Employee | null>(null);
  const [isReactivating, setIsReactivating] = useState(false);

  const [isRemoveOpen, setIsRemoveOpen] = useState(false);
  const [selectedRemoveEmployee, setSelectedRemoveEmployee] =
    useState<Employee | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    isVisible: boolean;
  }>({
    message: "",
    type: "success",
    isVisible: false,
  });

  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({
      message,
      type,
      isVisible: true,
    });
  }, []);

  const closeToast = useCallback(() => {
    setToast((previous) => ({
      ...previous,
      isVisible: false,
    }));
  }, []);

  const fetchEmployees = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getEmployees();

      setEmployees(response.members);
      setTotal(response.total);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
      setError("Unable to load organization members. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const matchesSearch =
        employee.full_name.toLowerCase().includes(search.toLowerCase()) ||
        employee.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        selectedRole === "ALL" || employee.role === selectedRole;

      return matchesSearch && matchesRole;
    });
  }, [employees, search, selectedRole]);

  const handleEditRole = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditRoleOpen(true);
  };

  const handleUpdateRole = async (newRole: EmployeeRole) => {
    if (!selectedEmployee) return;

    try {
      setIsUpdatingRole(true);

      await updateEmployeeRole(selectedEmployee.user_id, {
        role: newRole,
      });

      setIsEditRoleOpen(false);
      setSelectedEmployee(null);

      await fetchEmployees();

      showToast("Employee role updated successfully.", "success");
    } catch (error) {
      console.error("Role update failed:", error);

      showToast(
        "Unable to update employee role. Please check your permissions and try again.",
        "error",
      );
    } finally {
      setIsUpdatingRole(false);
    }
  };

  const handleSuspend = (employee: Employee) => {
    setSelectedSuspendEmployee(employee);
    setIsSuspendOpen(true);
  };

  const handleConfirmSuspend = async () => {
    if (!selectedSuspendEmployee) return;

    try {
      setIsSuspending(true);
      await suspendEmployee(selectedSuspendEmployee.user_id);
      setIsSuspendOpen(false);
      setSelectedSuspendEmployee(null);
      await fetchEmployees();
      showToast("Employee suspended successfully.", "success");
    } catch (error) {
      console.error("Employee suspension failed:", error);
      showToast(
        "Unable to suspend employee. Please check your permissions and try again.",
        "error",
      );
    } finally {
      setIsSuspending(false);
    }
  };

  const handleReactivate = (employee: Employee) => {
    setSelectedReactivateEmployee(employee);
    setIsReactivateOpen(true);
  };

  const handleConfirmReactivate = async () => {
    if (!selectedReactivateEmployee) return;
    try {
      setIsReactivating(true);
      await reactivateEmployee(selectedReactivateEmployee.user_id);
      setIsReactivateOpen(false);
      setSelectedReactivateEmployee(null);
      await fetchEmployees();
      showToast("Employee reactivated successfully.", "success");
    } catch (error) {
      console.error("Employee reactivation failed:", error);
      showToast(
        "Unable to reactivate employee. Please check your permissions and try again.",
        "error",
      );
    } finally {
      setIsReactivating(false);
    }
  };

  const handleRemove = (employee: Employee) => {
    setSelectedRemoveEmployee(employee);
    setIsRemoveOpen(true);
  };

  const handleConfirmRemove = async () => {
    if (!selectedRemoveEmployee) return;

    try {
      setIsRemoving(true);

      await removeEmployee(selectedRemoveEmployee.user_id);

      setIsRemoveOpen(false);
      setSelectedRemoveEmployee(null);

      await fetchEmployees();

      showToast("Employee removed successfully.", "success");
    } catch (error) {
      console.error("Employee removal failed:", error);

      showToast(
        "Unable to remove employee. Please check your permissions and try again.",
        "error",
      );
    } finally {
      setIsRemoving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
        <RefreshCw className="mx-auto animate-spin text-zinc-500" size={22} />
        <p className="mt-3 text-sm text-zinc-500">
          Loading organization members...
        </p>
      </div>
    );
  }

  return (
    <>
      <section className="rounded-xl border border-zinc-200 bg-white">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">All Members</h2>
            <p className="mt-1 text-xs text-zinc-500">
              {total} members in your organization
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />

              <input
                type="text"
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 pl-9 pr-3 text-sm outline-none focus:border-zinc-400 sm:w-56"
              />
            </div>

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="h-9 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-600 outline-none focus:border-zinc-400"
            >
              <option value="ALL">All Roles</option>
              <option value="ORGANIZATION_OWNER">Owner</option>
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="EMPLOYEE">Employee</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={() => void fetchEmployees()}
              className="rounded-md px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Employee Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-50">
              <tr className="text-xs font-medium text-zinc-500">
                <th className="px-5 py-3">EMPLOYEE</th>
                <th className="px-5 py-3">ROLE</th>
                <th className="px-5 py-3">STATUS</th>
                <th className="px-5 py-3 text-right">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {filteredEmployees.map((employee) => (
                <tr
                  key={employee.user_id}
                  className="transition hover:bg-zinc-50"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700">
                        {employee.full_name
                          .split(" ")
                          .map((name) => name[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900">
                          {employee.full_name}
                        </p>

                        <p className="truncate text-xs text-zinc-500">
                          {employee.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleStyles[employee.role]}`}
                    >
                      {employee.role.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        employee.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {employee.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <EmployeeActions
                      employee={employee}
                      currentUserId={user?.id ?? ""}
                      onEditRole={handleEditRole}
                      onSuspend={handleSuspend}
                      onReactivate={handleReactivate}
                      onRemove={handleRemove}
                    />
                  </td>
                </tr>
              ))}

              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center">
                    <Users className="mx-auto text-zinc-400" size={24} />

                    <p className="mt-3 text-sm font-medium text-zinc-700">
                      No employees found
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Try changing your search or role filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-zinc-200 px-5 py-3">
          <p className="text-xs text-zinc-500">
            Showing {filteredEmployees.length} of {total} members
          </p>
        </div>
      </section>

      {/* Edit Role Modal */}
      <EditRoleModal
        employee={selectedEmployee}
        isOpen={isEditRoleOpen}
        isSubmitting={isUpdatingRole}
        onClose={() => {
          if (!isUpdatingRole) {
            setIsEditRoleOpen(false);
            setSelectedEmployee(null);
          }
        }}
        onSubmit={handleUpdateRole}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={closeToast}
      />
      <SuspendEmployeeModal
        employee={selectedSuspendEmployee}
        isOpen={isSuspendOpen}
        isSubmitting={isSuspending}
        onClose={() => {
          if (!isSuspending) {
            setIsSuspendOpen(false);
            setSelectedSuspendEmployee(null);
          }
        }}
        onConfirm={handleConfirmSuspend}
      />
      <ReactivateEmployeeModal
        employee={selectedReactivateEmployee}
        isOpen={isReactivateOpen}
        isSubmitting={isReactivating}
        onClose={() => {
          if (!isReactivating) {
            setIsReactivateOpen(false);
            setSelectedReactivateEmployee(null);
          }
        }}
        onConfirm={handleConfirmReactivate}
      />
      <RemoveEmployeeModal
        employee={selectedRemoveEmployee}
        isOpen={isRemoveOpen}
        isSubmitting={isRemoving}
        onClose={() => {
          setIsRemoveOpen(false);
          setSelectedRemoveEmployee(null);
        }}
        onConfirm={handleConfirmRemove}
      />
    </>
  );
}
