"use client";
import {Activity, Target, TrendingUp, Trophy,} from "lucide-react";
import type { EvaluationMetrics as EvaluationMetricsType } from "@/services/evaluationService";

interface EvaluationMetricsProps {
  metrics?: EvaluationMetricsType;
  documentName?: string;
  isCompleted: boolean;
}

interface MetricCardProps {
  title: string;
  value: number | undefined;
  description: string;
  icon: React.ElementType;
}

function MetricCard({title,value,description,icon: Icon,}: MetricCardProps) {
  const percentage = value ?? 0;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className="rounded-lg bg-blue-50 p-2">
          <Icon className="h-5 w-5 text-blue-600" />
        </div>
      </div>

      <div className="mb-2 flex items-baseline gap-1">
        <span className="text-2xl font-bold text-gray-900">
          {value !== undefined
            ? `${(percentage * 100).toFixed(1)}%`
            : "--"}
        </span>
      </div>

      <p className="mb-3 text-xs text-gray-500">
        {description}
      </p>

      <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all"
          style={{
            width: `${Math.min(100, Math.max(0, percentage * 100))}%`,
          }}
        />
      </div>
    </div>
  );
}

export default function EvaluationMetrics({
  metrics,
  documentName,
  isCompleted,
}: EvaluationMetricsProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Retrieval Performance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {isCompleted
              ? `Evaluation metrics for ${documentName ?? "selected document"}`
              : "Run an evaluation to view retrieval performance metrics."}
          </p>
        </div>

        {isCompleted && (
          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            Evaluation completed
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Precision@K"
          value={metrics?.precision_at_k}
          description="Relevance of retrieved chunks"
          icon={Target}
        />

        <MetricCard
          title="Recall@K"
          value={metrics?.recall_at_k}
          description="Relevant chunks successfully retrieved"
          icon={Activity}
        />

        <MetricCard
          title="MRR"
          value={metrics?.mrr}
          description="Ranking of the first relevant result"
          icon={TrendingUp}
        />

        <MetricCard
          title="nDCG@K"
          value={metrics?.ndcg_at_k}
          description="Quality of ranked retrieval results"
          icon={Trophy}
        />
      </div>
    </section>
  );
}
