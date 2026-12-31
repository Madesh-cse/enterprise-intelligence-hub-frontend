"use client";

import { X } from "lucide-react";

interface CreateEvaluationCaseModalProps {
  isOpen: boolean;
  caseQuery: string;
  chunkIds: string;
  relevanceScores: string;
  isSaving: boolean;
  onQueryChange: (value: string) => void;
  onChunkIdsChange: (value: string) => void;
  onRelevanceScoresChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function CreateEvaluationCaseModal({
  isOpen,
  caseQuery,
  chunkIds,
  relevanceScores,
  isSaving,
  onQueryChange,
  onChunkIdsChange,
  onRelevanceScoresChange,
  onClose,
  onSubmit,
}: CreateEvaluationCaseModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div className="my-6 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Add Evaluation Question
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
              Evaluation Question
            </label>

            <textarea
              value={caseQuery}
              onChange={(event) => onQueryChange(event.target.value)}
              rows={3}
              placeholder="Enter a question that the RAG system should answer..."
              className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Relevant Chunk UUIDs
            </label>

            <textarea
              value={chunkIds}
              onChange={(event) => onChunkIdsChange(event.target.value)}
              rows={4}
              placeholder="Paste verified chunk UUIDs, one per line"
              className="w-full rounded-lg border border-gray-200 px-3 py-3 font-mono text-xs outline-none focus:border-blue-500"
            />

            <p className="mt-1 text-xs text-gray-500">
              Use chunk IDs belonging to the selected document.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Relevance Scores
            </label>

            <textarea
              value={relevanceScores}
              onChange={(event) =>
                onRelevanceScoresChange(event.target.value)
              }
              rows={3}
              placeholder={"chunk-uuid:3\nchunk-uuid:2"}
              className="w-full rounded-lg border border-gray-200 px-3 py-3 font-mono text-xs outline-none focus:border-blue-500"
            />

            <p className="mt-1 text-xs text-gray-500">
              Optional. Use one entry per line with scores from 1 to 3.
            </p>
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
            disabled={isSaving || !caseQuery.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
