"use client";

import { X } from "lucide-react";

interface CreateDatasetModalProps {
  isOpen: boolean;
  datasetName: string;
  datasetDescription: string;
  isSaving: boolean;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function CreateDatasetModal({isOpen, datasetName, datasetDescription, isSaving, onNameChange, onDescriptionChange,onClose,onSubmit,}: CreateDatasetModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Create Evaluation Dataset
          </h2>

          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 hover:bg-gray-100"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Dataset Name
            </label>

            <input
              value={datasetName}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="e.g. RAG Retrieval Quality Test"
              className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              value={datasetDescription}
              onChange={(event) =>
                onDescriptionChange(event.target.value)
              }
              rows={3}
              placeholder="Describe the evaluation dataset..."
              className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-700 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onSubmit}
            disabled={isSaving || !datasetName.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isSaving ? "Creating..." : "Create Dataset"}
          </button>
        </div>
      </div>
    </div>
  );
}
