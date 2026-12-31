"use client";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,} from "recharts";
import type { EvaluationQueryResult } from "@/services/evaluationService";

interface RetrievalPerformanceChartProps {
  results: EvaluationQueryResult[];
}

export default function RetrievalPerformanceChart({ results,}: RetrievalPerformanceChartProps) {
  const chartData = results.map((result, index) => ({
    query: `Query ${index + 1}`,
    precision: (result.metrics.precision_at_k ?? 0) * 100,
    recall: (result.metrics.recall_at_k ?? 0) * 100,
    mrr: (result.metrics.mrr ?? 0) * 100,
    ndcg: (result.metrics.ndcg_at_k ?? 0) * 100,
    fullQuery: result.query,
  }));

  if (results.length === 0) {
    return null;
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Retrieval Performance Analysis
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Query-wise comparison of retrieval quality metrics.
        </p>
      </div>

      <div className="h-85 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 20,
              left: 0,
              bottom: 10,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="query"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tick={{ fontSize: 12 }}
            />

            <Tooltip
              formatter={(value) =>
                `${Number(value).toFixed(2)}%`
              }
              labelFormatter={(label, payload) => {
                const query = payload?.[0]?.payload?.fullQuery;
                return query
                  ? `${label}: ${query}`
                  : label;
              }}
            />

            <Legend />

            <Line
              type="monotone"
              dataKey="precision"
              name="Precision@K"
              stroke="#2563eb"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />

            <Line
              type="monotone"
              dataKey="recall"
              name="Recall@K"
              stroke="#16a34a"
              strokeWidth={2}
              dot={{ r: 4 }}
            />

            <Line
              type="monotone"
              dataKey="mrr"
              name="MRR"
              stroke="#9333ea"
              strokeWidth={2}
              dot={{ r: 4 }}
            />

            <Line
              type="monotone"
              dataKey="ndcg"
              name="nDCG@K"
              stroke="#ea580c"
              strokeWidth={2}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-4 text-xs text-gray-400">
        Each point represents one evaluation query. Values are percentages.
      </p>
    </section>
  );
}
