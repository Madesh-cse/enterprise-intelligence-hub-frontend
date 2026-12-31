interface EvaluationSummaryProps {
  documentName?: string;
  datasetName?: string;
  totalQueries: number;
}

export default function EvaluationSummary({documentName,datasetName, totalQueries,}: EvaluationSummaryProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="font-semibold text-gray-900">
        Evaluation Summary
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-gray-500">
            Evaluated document
          </p>

          <p className="mt-1 truncate text-sm font-medium text-gray-800">
            {documentName || "—"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            Evaluation dataset
          </p>

          <p className="mt-1 text-sm font-medium text-gray-800">
            {datasetName || "—"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            Total queries
          </p>

          <p className="mt-1 text-sm font-medium text-gray-800">
            {totalQueries}
          </p>
        </div>
      </div>
    </section>
  );
}
