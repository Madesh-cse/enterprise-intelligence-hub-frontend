"use client";
import { useCallback, useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Loader2, Play, RefreshCw, X } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { KnowledgeBase } from "@/types/knowledge-base";
import { getKnowledgeBases } from "@/services/knowledge-base.service";
import evaluationService, { type EvaluationDocument, type SingleQuestionEvaluationResponse } from "@/services/evaluationService";
import EvaluationHeader from "../../../../components/evaluations/EvaluationHeader";
import EvaluationConfiguration from "../../../../components/evaluations/EvaluationConfiguration";


const cardClass = "rounded-xl border border-zinc-200 bg-white p-5";
const metricColors = ["#2563EB", "#16A34A", "#9333EA", "#D97706"];
const radius = 42;
const circumference = 2 * Math.PI * radius;
const formatScore = (value: unknown): [string, string] => [`${Number(value).toFixed(1)}%`, "Score"];


function getErrorMessage(error: unknown): string {
  const apiError = error as { response?: { data?: { detail?: string; message?: string } } };
  return apiError.response?.data?.detail || apiError.response?.data?.message || (error instanceof Error ? error.message : "") || "Something went wrong. Please try again.";
}


export default function EvaluationsPage() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] = useState("");
  const [documents, setDocuments] = useState<EvaluationDocument[]>([]);
  const [selectedDocument, setSelectedDocument] = useState("");
  const [question, setQuestion] = useState("");
  const [k, setK] = useState(5);
  const [evaluation, setEvaluation] = useState<SingleQuestionEvaluationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const clearStatus = () => {
    setError("");
    setSuccess("");
  };
  const fetchKnowledgeBases = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      const response = await getKnowledgeBases();
      const active = response.knowledge_bases.filter((item: KnowledgeBase) => item.status === "ACTIVE");
      setKnowledgeBases(active);
      setSelectedKnowledgeBase((current) => (current && active.some((item) => item.id === current) ? current : active[0]?.id || ""));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    void fetchKnowledgeBases();
  }, [fetchKnowledgeBases]);
  const fetchDocuments = useCallback(async () => {
    if (!selectedKnowledgeBase) {
      setDocuments([]);
      setSelectedDocument("");
      setEvaluation(null);
      return;
    }
    try {
      setIsLoadingDocuments(true);
      clearStatus();
      setDocuments([]);
      setSelectedDocument("");
      setEvaluation(null);
      const response = await evaluationService.getDocuments(selectedKnowledgeBase);
      const availableDocuments: EvaluationDocument[] = response.documents || [];
      setDocuments(availableDocuments);
      const readyDocument = availableDocuments.find((document) => document.status === "READY");
      if (readyDocument) setSelectedDocument(readyDocument.id);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingDocuments(false);
    }
  }, [selectedKnowledgeBase]);
  useEffect(() => {
    void fetchDocuments();
  }, [fetchDocuments]);
  const handleRunEvaluation = async () => {
    if (!selectedKnowledgeBase || !selectedDocument) {
      setError("Select a knowledge base and ready document.");
      return;
    }
    if (question.trim().length < 3) {
      setError("Enter a question with at least 3 characters.");
      return;
    }
    try {
      setIsRunning(true);
      clearStatus();
      setEvaluation(null);
      const response = await evaluationService.runSingleQuestionEvaluation(selectedKnowledgeBase, { document_id: selectedDocument, question: question.trim(), k });
      setEvaluation(response);
      setSuccess("Retrieval evaluation completed successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsRunning(false);
    }
  };
  const metrics = evaluation?.metrics;
  const scores = metrics
    ? [
        { metric: "Precision", title: "Precision@K", score: metrics.precision_at_k * 100, description: "Proportion of retrieved chunks that are relevant." },
        { metric: "Recall", title: "Recall@K", score: metrics.recall_at_k * 100, description: "Proportion of all relevant chunks retrieved." },
        { metric: "MRR", title: "MRR", score: metrics.mrr * 100, description: "Ranking position of the first relevant result." },
        { metric: "nDCG", title: "nDCG@K", score: metrics.ndcg_at_k * 100, description: "Ranking quality considering graded relevance." },
      ]
    : [];
  const hasNoReadyDocuments = documents.length > 0 && !documents.some((document) => document.status === "READY");
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-zinc-500">
        <RefreshCw className="h-5 w-5 animate-spin" />
        Loading evaluation workspace...
      </div>
    );
  }
  return (
    <div className="min-w-0 space-y-4 pb-10">
      <EvaluationHeader onRefresh={() => void fetchDocuments()} isRefreshing={isLoadingDocuments} disabled={!selectedKnowledgeBase} />
      {error && <Notice tone="border-red-200 bg-red-50 text-red-700" onClose={() => setError("")}>{error}</Notice>}
      {success && <Notice tone="border-emerald-200 bg-emerald-50 text-emerald-700" onClose={() => setSuccess("")}>{success}</Notice>}
      <EvaluationConfiguration
        knowledgeBases={knowledgeBases}
        selectedKnowledgeBase={selectedKnowledgeBase}
        onKnowledgeBaseChange={(value) => {
          setSelectedKnowledgeBase(value);
          setEvaluation(null);
          clearStatus();
        }}
        documents={documents}
        selectedDocument={selectedDocument}
        onDocumentChange={(value) => {
          setSelectedDocument(value);
          setEvaluation(null);
          clearStatus();
        }}
        k={k}
        onKChange={setK}
        isLoadingDocuments={isLoadingDocuments}
      />
      <section className={cardClass}>
        <label htmlFor="evaluationQuestion" className="mb-2 block text-sm font-semibold text-zinc-900">Evaluation question</label>
        <textarea
          id="evaluationQuestion"
          value={question}
          onChange={(event) => {
            setQuestion(event.target.value);
            clearStatus();
          }}
          maxLength={2000}
          rows={3}
          placeholder="Example: When is lexical retrieval useful in an enterprise knowledge base?"
          className="w-full resize-y rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm leading-6 text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-zinc-500">{question.length}/2000 · AI assesses relevance across the selected document.</p>
          <button
            type="button"
            onClick={() => void handleRunEvaluation()}
            disabled={isRunning || !selectedKnowledgeBase || !selectedDocument || question.trim().length < 3}
            className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {isRunning ? "Evaluating..." : "Run evaluation"}
          </button>
        </div>
      </section>
      {isRunning && (
        <div className={`${cardClass} flex items-center gap-3 text-sm text-zinc-600`} aria-live="polite">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
          Evaluating relevance and calculating metrics. Large documents may take longer.
        </div>
      )}
      {evaluation && metrics && (
        <>
          <div>
            <h2 className="text-base font-semibold text-zinc-900">Retrieval performance · K = {evaluation.k}</h2>
            <p className="text-xs text-zinc-500 wrap-break-word">{evaluation.document.filename}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {scores.map((item, index) => (
              <CircularMetric key={item.title} title={item.title} value={item.score} description={item.description} color={metricColors[index]} />
            ))}
          </div>
          <dl className={`${cardClass} grid gap-3 sm:grid-cols-3`}>
            {[
              { label: "Corpus chunks", value: evaluation.total_corpus_chunks },
              { label: "AI-relevant chunks", value: evaluation.total_relevant_chunks },
              { label: "Retrieved chunks", value: evaluation.retrieved_chunks },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-zinc-500">{item.label}</dt>
                <dd className="mt-1 text-lg font-semibold text-zinc-900">{item.value}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-4 xl:grid-cols-2">
            <ChartCard title="Metric comparison">
              <LineChart data={scores} margin={{ top: 15, right: 15, left: -15, bottom: 5 }}>
                <CartesianGrid stroke="#E4E4E7" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} padding={{ left: 20, right: 20 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip formatter={formatScore} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line type="monotone" dataKey="score" name="Retrieval Score" stroke="#2563EB" strokeWidth={3} dot={{ r: 5, fill: "#2563EB", strokeWidth: 2, stroke: "#FFFFFF" }} activeDot={{ r: 7 }} />
              </LineChart>
            </ChartCard>
            <ChartCard title="Quality profile">
              <RadarChart data={scores} outerRadius="75%">
                <PolarGrid stroke="#e4e4e7" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <Tooltip formatter={formatScore} />
                <Radar name="Retrieval score" dataKey="score" stroke="#7C3AED" fill="#8B5CF6" fillOpacity={0.25} />
              </RadarChart>
            </ChartCard>
          </div>
          <section className={cardClass}>
            <h3 className="text-sm font-semibold text-zinc-900">Evaluation methodology</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{evaluation.evaluation_method}. The AI relevance threshold is {evaluation.relevance_threshold ?? 2}. Chunks scored at or above this threshold are treated as relevant.</p>
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">Metrics use AI-assessed relevance labels and are estimates of retrieval quality, not human-verified ground truth.</p>
          </section>
        </>
      )}
      {!evaluation && !isRunning && !error && selectedKnowledgeBase && !isLoadingDocuments && (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-10 text-center">
          <h3 className="text-sm font-semibold text-zinc-900">No evaluation yet</h3>
          <p className="mt-1 text-xs text-zinc-500">Select a document and run a question to see Precision@K, Recall@K, MRR and nDCG@K.</p>
        </div>
      )}
      {knowledgeBases.length === 0 && <Notice tone="border-amber-200 bg-amber-50 text-amber-800">No active knowledge bases found. Create or activate one before running an evaluation.</Notice>}
      {selectedKnowledgeBase && !isLoadingDocuments && hasNoReadyDocuments && <Notice tone="border-amber-200 bg-amber-50 text-amber-800">No ready documents available. Wait for document processing to complete.</Notice>}
      {selectedKnowledgeBase && !isLoadingDocuments && documents.length === 0 && !error && <Notice tone="border-amber-200 bg-amber-50 text-amber-800">No documents found in this knowledge base.</Notice>}
    </div>
  );
}
function CircularMetric({ title, value, description, color }: { title: string; value: number; description: string; color: string }) {
  const score = Math.max(0, Math.min(100, value));
  return (
    <div className={`${cardClass} text-center transition-shadow hover:shadow-md`}>
      <h3 className="text-sm font-semibold text-zinc-700">{title}</h3>
      <div className="relative mx-auto mt-4 h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#E4E4E7" strokeWidth="8" />
          <circle cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(score / 100) * circumference} ${circumference}`} className="transition-all duration-700" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-zinc-900">{score.toFixed(1)}%</span>
      </div>
      <p className="mt-3 text-xs leading-5 text-zinc-500">{description}</p>
    </div>
  );
}
function Notice({ tone, onClose, children }: { tone: string; onClose?: () => void; children: ReactNode }) {
  return (
    <div className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${tone}`}>
      <p>{children}</p>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
function ChartCard({ title, children }: { title: string; children: ReactElement }) {
  return (
    <section className={`${cardClass} min-w-0`}>
      <h3 className="mb-3 text-sm font-semibold text-zinc-900">{title}</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </section>
  );
}