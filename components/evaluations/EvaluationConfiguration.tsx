"use client";

import { BarChart3, ChevronDown, Database, FileText, Play, RefreshCw,} from "lucide-react";
import type { KnowledgeBase } from "@/types/knowledge-base";
import type { EvaluationDocument, EvaluationDataset } from "@/services/evaluationService";

interface EvaluationConfigurationProps {
  knowledgeBases: KnowledgeBase[];
  selectedKnowledgeBase: string;
  onKnowledgeBaseChange: (value: string) => void;
  documents: EvaluationDocument[];
  selectedDocument: string;
  onDocumentChange: (value: string) => void;
  datasets: EvaluationDataset[];
  selectedDataset: string;
  onDatasetChange: (value: string) => void;
  k: number;
  onKChange: (value: number) => void;
  isLoadingDocuments: boolean;
  isLoadingDatasets: boolean;
  isRunning: boolean;
  canRunEvaluation: boolean;
  onRunEvaluation: () => void;
}

export default function EvaluationConfiguration({ knowledgeBases, selectedKnowledgeBase, onKnowledgeBaseChange, documents, selectedDocument,
  onDocumentChange,
  datasets,
  selectedDataset,
  onDatasetChange,
  k,
  onKChange,
  isLoadingDocuments,
  isLoadingDatasets,
  isRunning,
  canRunEvaluation,
  onRunEvaluation,
}: EvaluationConfigurationProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <div className="rounded-lg bg-blue-50 p-2">
          <BarChart3 className="h-5 w-5 text-blue-600" />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">
            Evaluation Configuration
          </h2>

          <p className="text-xs text-gray-500">
            Select a knowledge base, document and evaluation dataset.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {/* Knowledge Base */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Knowledge Base
          </label>

          <div className="relative">
            <Database className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <select
              value={selectedKnowledgeBase}
              onChange={(event) =>
                onKnowledgeBaseChange(event.target.value)
              }
              className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-9 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select knowledge base</option>

              {knowledgeBases.map((kb) => (
                <option key={kb.id} value={kb.id}>
                  {kb.name}
                </option>
              ))}
            </select>

            <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Document */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Document
          </label>

          <div className="relative">
            <FileText className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <select
              value={selectedDocument}
              onChange={(event) =>
                onDocumentChange(event.target.value)
              }
              disabled={!selectedKnowledgeBase || isLoadingDocuments}
              className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-9 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
            >
              <option value="">
                {isLoadingDocuments
                  ? "Loading documents..."
                  : "Select document"}
              </option>

              {documents.map((document) => (
                <option
                  key={document.id}
                  value={document.id}
                  disabled={document.status !== "READY"}
                >
                  {document.filename}
                  {document.status !== "READY"
                    ? ` (${document.status})`
                    : ""}
                </option>
              ))}
            </select>

            <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Dataset */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Evaluation Dataset
          </label>

          <div className="relative">
            <Database className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <select
              value={selectedDataset}
              onChange={(event) =>
                onDatasetChange(event.target.value)
              }
              disabled={!selectedDocument || isLoadingDatasets}
              className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-9 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
            >
              <option value="">
                {isLoadingDatasets
                  ? "Loading datasets..."
                  : "Select dataset"}
              </option>

              {datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))}
            </select>

            <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* Top K */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Retrieval Top K
          </label>

          <select
            value={k}
            onChange={(event) => onKChange(Number(event.target.value))}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {[3, 5, 10, 15].map((value) => (
              <option key={value} value={value}>
                Top {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-col justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
        <p className="text-xs text-gray-500">
          Evaluation uses verified relevance labels from your dataset.
        </p>

        <button
          onClick={onRunEvaluation}
          disabled={!canRunEvaluation || isRunning}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRunning ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}

          {isRunning ? "Running Evaluation..." : "Run Evaluation"}
        </button>
      </div>
    </section>
  );
}