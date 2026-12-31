"use client";

import { Database, Plus } from "lucide-react";
import type { EvaluationDataset } from "@/services/evaluationService";

interface EvaluationDatasetManagerProps {
  selectedDocument: string;
  selectedDocumentName?: string;
  datasets: EvaluationDataset[];
  selectedDataset: string;
  isLoadingDatasets: boolean;
  onCreateDataset: () => void;
  onSelectDataset: (datasetId: string) => void;
}

export default function EvaluationDatasetManager({ selectedDocument, selectedDocumentName, datasets, selectedDataset, isLoadingDatasets,onCreateDataset, onSelectDataset,}: EvaluationDatasetManagerProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-gray-900">
            Evaluation Dataset Management
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Create and manage ground-truth evaluation datasets.
          </p>
        </div>

        <button
          onClick={onCreateDataset}
          disabled={!selectedDocument}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Create Dataset
        </button>
      </div>

      {selectedDocument && (
        <div className="mt-5 rounded-lg bg-gray-50 p-4">
          <p className="text-xs text-gray-500">Selected document</p>
          <p className="mt-1 text-sm font-medium text-gray-800">
            {selectedDocumentName}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            {datasets.length} evaluation dataset(s) available
          </p>
        </div>
      )}

      {!selectedDocument ? (
        <p className="mt-6 text-center text-sm text-gray-500">
          Select a document to manage its evaluation datasets.
        </p>
      ) : isLoadingDatasets ? (
        <p className="py-10 text-center text-sm text-gray-500">
          Loading evaluation datasets...
        </p>
      ) : datasets.length === 0 ? (
        <div className="py-10 text-center">
          <Database className="mx-auto h-8 w-8 text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-700">
            No evaluation datasets yet
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Create a dataset to start adding evaluation questions.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          {datasets.map((dataset) => (
            <button
              key={dataset.id}
              onClick={() => onSelectDataset(dataset.id)}
              className={`flex w-full items-center justify-between rounded-lg border p-4 text-left transition ${
                selectedDataset === dataset.id
                  ? "border-blue-300 bg-blue-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800">
                  {dataset.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {dataset.description || "No description"}
                </p>
              </div>

              <span className="ml-3 shrink-0 text-xs text-gray-500">
                {selectedDataset === dataset.id ? "Selected" : "Select"}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
