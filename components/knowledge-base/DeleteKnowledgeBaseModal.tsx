"use client";

import { AlertTriangle, X } from "lucide-react";
import type { KnowledgeBase } from "@/types/knowledge-base";

interface DeleteKnowledgeBaseModalProps {
  knowledgeBase: KnowledgeBase | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteKnowledgeBaseModal({ knowledgeBase,isOpen,isSubmitting,onClose,onConfirm,}: DeleteKnowledgeBaseModalProps) {
  if (!isOpen || !knowledgeBase) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-50">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Delete Knowledge Base?
        </h2>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          You are about to permanently delete{" "}
          <span className="font-semibold text-gray-900">
            {knowledgeBase.name}
          </span>
          . This action cannot be undone.
        </p>
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
          <p className="text-xs leading-5 text-red-700">
            Important: Make sure you understand the impact before proceeding.
            Associated data may require separate cleanup depending on your
            backend implementation.
          </p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Deleting..." : "Delete permanently"}
          </button>
        </div>
      </div>
    </div>
  );
}