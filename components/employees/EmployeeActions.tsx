"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, ShieldCheck, UserX, UserCheck, Trash2 } from "lucide-react";
import type { Employee } from "@/types/employee";
interface EmployeeActionsProps {
  employee: Employee;
  currentUserId: string;
  onEditRole: (employee: Employee) => void;
  onSuspend: (employee: Employee) => void;
  onReactivate: (employee: Employee) => void;
  onRemove: (employee: Employee) => void;
}
const MENU_HEIGHT = 140;
const itemClass = "flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm";
export default function EmployeeActions({ employee, currentUserId, onEditRole, onSuspend, onReactivate, onRemove }: EmployeeActionsProps) {
  const [position, setPosition] = useState<CSSProperties | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpen = position !== null;
  useEffect(() => {
    if (!isOpen) return;
    const close = () => setPosition(null);
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !buttonRef.current?.contains(target)) close();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [isOpen]);
  const toggleMenu = () => {
    if (isOpen || !buttonRef.current) {
      setPosition(null);
      return;
    }
    const rect = buttonRef.current.getBoundingClientRect();
    const right = document.documentElement.clientWidth - rect.right;
    const opensUp = window.innerHeight - rect.bottom < MENU_HEIGHT + 8;
    setPosition(opensUp ? { right, bottom: window.innerHeight - rect.top + 4 } : { right, top: rect.bottom + 4 });
  };
  const handleAction = (callback: (member: Employee) => void) => {
    setPosition(null);
    callback(employee);
  };
  if (employee.role === "ORGANIZATION_OWNER" || employee.user_id === currentUserId) {
    return <span className="text-xs text-zinc-400">Protected</span>;
  }
  return (
    <div className="flex justify-end">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${employee.full_name}`}
        aria-expanded={isOpen}
        onClick={toggleMenu}
        className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
      >
        <MoreHorizontal size={19} />
      </button>
      {position &&
        createPortal(
          <div ref={menuRef} style={position} className="fixed z-50 w-52 rounded-lg border border-zinc-200 bg-white py-1 shadow-xl">
            <button type="button" onClick={() => handleAction(onEditRole)} className={`${itemClass} text-zinc-700 hover:bg-zinc-50`}>
              <ShieldCheck size={16} />
              Edit Role
            </button>
            {employee.is_active ? (
              <button type="button" onClick={() => handleAction(onSuspend)} className={`${itemClass} text-amber-700 hover:bg-amber-50`}>
                <UserX size={16} />
                Suspend Employee
              </button>
            ) : (
              <button type="button" onClick={() => handleAction(onReactivate)} className={`${itemClass} text-emerald-700 hover:bg-emerald-50`}>
                <UserCheck size={16} />
                Reactivate Employee
              </button>
            )}
            <div className="my-1 border-t border-zinc-100" />
            <button type="button" onClick={() => handleAction(onRemove)} className={`${itemClass} text-red-600 hover:bg-red-50`}>
              <Trash2 size={16} />
              Remove Employee
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}