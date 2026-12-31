"use client";
import { FileText, Plus, Trash2 } from "lucide-react";
import type { EvaluationCase } from "@/services/evaluationService";
interface EvaluationCasesProps {
  cases: EvaluationCase[];
  selectedDataset: string;
  selectedDatasetName?: string;
  onAddQuestion: () => void;
  onDeleteCase: (caseId: string) => void;
}

export default function EvaluationCases({ cases, selectedDataset, selectedDatasetName, onAddQuestion, onDeleteCase,}: EvaluationCasesProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-gray-900">
            Evaluation Questions
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {selectedDatasetName
              ? `${selectedDatasetName} · ${cases.length} questions`
              : "Select an evaluation dataset to manage questions."}
          </p>
        </div>

        <button
          onClick={onAddQuestion}
          disabled={!selectedDataset}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Question
        </button>
      </div>

      {!selectedDataset ? (
        <div className="px-6 py-12 text-center text-sm text-gray-500">
          Select a dataset to view its evaluation questions.
        </div>
      ) : cases.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-gray-300" />

          <h3 className="mt-3 font-medium text-gray-900">
            No evaluation questions
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Add questions and verified relevant chunks to this dataset.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {cases.map((item, index) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 p-5"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-400">
                  QUESTION {index + 1}
                </p>

                <p className="mt-2 text-sm font-medium text-gray-800">
                  {item.query}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  {item.relevant_chunk_ids.length} relevant chunk(s)
                </p>
              </div>

              <button
                onClick={() => onDeleteCase(item.id)}
                aria-label="Delete evaluation question"
                className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
