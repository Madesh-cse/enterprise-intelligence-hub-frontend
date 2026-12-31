"use client";

import { RefreshCw } from "lucide-react";

interface EvaluationHeaderProps {
  onRefresh: () => void;
  isRefreshing: boolean;
  disabled: boolean;
}

export default function EvaluationHeader({onRefresh,isRefreshing,disabled,}: EvaluationHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span>AI Platform</span>
          <span>/</span>
          <span className="text-gray-700">AI Evaluations</span>
        </div>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
          AI Evaluations
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage evaluation datasets and measure your RAG retrieval quality.
        </p>
      </div>

      <button
        onClick={onRefresh}
        disabled={disabled || isRefreshing}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
      >
        <RefreshCw
          className={`h-4 w-4 ${
            isRefreshing ? "animate-spin" : ""
          }`}
        />
        Refresh
      </button>
    </div>
  );
}