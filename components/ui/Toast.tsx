"use client";

import { useEffect } from "react";
import {CheckCircle2,AlertCircle,Info,X,} from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type: ToastType;
  isVisible: boolean;
  onClose: () => void;
}

const styles = {
  success: {
    icon: CheckCircle2,
    container: "border-emerald-200 bg-white",
    iconColor: "text-emerald-600",
  },
  error: {
    icon: AlertCircle,
    container: "border-red-200 bg-white",
    iconColor: "text-red-600",
  },
  info: {
    icon: Info,
    container: "border-blue-200 bg-white",
    iconColor: "text-blue-600",
  },
};

export default function Toast({message,type,isVisible,onClose,}: ToastProps) {
  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [isVisible, message, onClose]);

  if (!isVisible) return null;
  const style = styles[type];
  const Icon = style.icon;

  return (
    <div className="fixed right-5 top-5 z-100 w-[calc(100%-40px)] max-w-sm">
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${style.container}`}
      >
        <Icon size={21} className={style.iconColor} />

        <p className="flex-1 text-sm font-medium text-zinc-800">
          {message}
        </p>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="text-zinc-400 hover:text-zinc-900"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}