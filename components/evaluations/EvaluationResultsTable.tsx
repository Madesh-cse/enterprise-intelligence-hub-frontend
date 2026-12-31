"use client";

import { BarChart3, Search } from "lucide-react";
import type { EvaluationQueryResult } from "@/services/evaluationService";

interface EvaluationResultsTableProps {
  results: EvaluationQueryResult[];
  totalQueries: number;
  topK: number;
  hasEvaluation: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function EvaluationResultsTable({ results, totalQueries, topK, hasEvaluation, searchQuery, onSearchChange,}: EvaluationResultsTableProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-gray-900">
            Evaluation Query Results
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {hasEvaluation
              ? `${totalQueries} queries evaluated · Top ${topK}`
              : "Query-level retrieval evaluation details"}
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search evaluation queries..."
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
          />
        </div>
      </div>

      {!hasEvaluation ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <BarChart3 className="h-8 w-8 text-gray-300" />

          <h3 className="mt-4 font-medium text-gray-900">
            No evaluation results yet
          </h3>

          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Select a dataset containing evaluation questions and run an
            evaluation to view retrieval performance.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-gray-500">
          No matching evaluation queries found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Query</th>
                <th className="px-5 py-3 font-medium">Retrieved</th>
                <th className="px-5 py-3 font-medium">Precision</th>
                <th className="px-5 py-3 font-medium">Recall</th>
                <th className="px-5 py-3 font-medium">MRR</th>
                <th className="px-5 py-3 font-medium">NDCG</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {results.map((result, index) => (
                <tr
                  key={result.case_id || `${index}-${result.query}`}
                  className="transition hover:bg-gray-50"
                >
                  <td className="max-w-md px-5 py-4 font-medium text-gray-800">
                    {result.query}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {result.retrieved_count}
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {(result.metrics.precision_at_k * 100).toFixed(1)}%
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {(result.metrics.recall_at_k * 100).toFixed(1)}%
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {(result.metrics.mrr * 100).toFixed(1)}%
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {(result.metrics.ndcg_at_k * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hasEvaluation && (
        <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
          Showing {results.length} of {totalQueries} evaluation queries
        </div>
      )}
    </section>
  );
}
