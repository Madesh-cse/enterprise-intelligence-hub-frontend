"use client";
import { useState } from "react";
import { Play, Loader2, Copy, Check } from "lucide-react";
import { askKnowledgeBase } from "@/services/rag.service";
import type { AskResponse } from "@/types/rag";
import Toast, { type ToastType } from "@/components/ui/Toast";
interface ResearchMainPanelProps {
  knowledgeBaseId: string;
  knowledgeBaseName: string;
  topK: number;
}
const buttonClass =
  "flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40";
const cardClass = "rounded-lg border border-zinc-200 bg-white p-4";
const comingSoon = ["Export PDF", "Export DOCX", "Share", "Save research"];
export default function ResearchMainPanel({ knowledgeBaseId, knowledgeBaseName, topK }: ResearchMainPanelProps) {
  const [objective, setObjective] = useState("");
  const [result, setResult] = useState<AskResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({
    message: "",
    type: "info",
    isVisible: false,
  });
  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type, isVisible: true });
  };
  const handleResearch = async () => {
    const question = objective.trim();
    if (question.length < 3) {
      showToast("Enter a research objective of at least 3 characters.", "error");
      return;
    }
    if (question.length > 2000) {
      showToast("Your research objective cannot exceed 2000 characters.", "error");
      return;
    }
    if (isLoading) return;
    setIsLoading(true);
    setResult(null);
    try {
      const response = await askKnowledgeBase(knowledgeBaseId, { question, top_k: topK });
      setResult(response);
    } catch (error: unknown) {
      let message = "Research failed. Please try again.";
      if (typeof error === "object" && error !== null && "response" in error) {
        const response = error.response;
        if (typeof response === "object" && response !== null && "data" in response) {
          const data = response.data;
          if (typeof data === "object" && data !== null && "detail" in data && typeof data.detail === "string") {
            message = data.detail;
          }
        }
      }
      showToast(message, "error");
    } finally {
      setIsLoading(false);
    }
  };
  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Unable to copy the research answer.", "error");
    }
  };
  const handleNewResearch = () => {
    setObjective("");
    setResult(null);
    setCopied(false);
  };
  return (
    <section className="min-w-0 bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white px-4 py-3">
        <h1 className="text-base font-semibold text-zinc-900">Research Workspace</h1>
        <div className="mt-2 flex flex-wrap gap-1">
          <button type="button" onClick={handleNewResearch} disabled={isLoading} className={buttonClass}>
            New research
          </button>
          {result && (
            <button type="button" onClick={handleCopy} className={buttonClass}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy answer"}
            </button>
          )}
          {comingSoon.map((label) => (
            <button key={label} type="button" disabled title="Coming soon" className={buttonClass}>
              {label}
            </button>
          ))}
        </div>
      </header>
      <div className="space-y-4 p-4">
        <div className={cardClass}>
          <label htmlFor="research-objective" className="mb-2 block text-xs font-medium text-zinc-600">
            Research objective
          </label>
          <textarea
            id="research-objective"
            value={objective}
            onChange={(event) => setObjective(event.target.value)}
            placeholder="Analyze the key findings and challenges of RAG architectures in enterprise AI systems."
            rows={3}
            maxLength={2000}
            disabled={isLoading}
            className="w-full resize-y rounded-md border border-zinc-200 bg-zinc-50 p-3 text-sm leading-5 text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-500">
              {knowledgeBaseName} · {topK} chunks · {objective.length}/2000
            </p>
            <button
              type="button"
              onClick={handleResearch}
              disabled={isLoading || objective.trim().length < 3}
              className="flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              {isLoading ? "Researching..." : "Run research"}
            </button>
          </div>
        </div>
        {(isLoading || result) && (
          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-zinc-900">Execution timeline</h2>
            <div className="flex items-center gap-2 text-[13px] text-zinc-800" aria-live="polite">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-white">
                {isLoading ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
              </span>
              Retrieving chunks and generating answer
              <span className="ml-auto text-xs text-zinc-500">{isLoading ? "Running" : "Completed"}</span>
            </div>
          </div>
        )}
        <div className={cardClass}>
          {result ? (
            <>
              <nav className="flex flex-wrap items-center gap-3 border-b border-zinc-200 pb-2 text-xs font-medium text-zinc-700">
                <span className="text-zinc-400">Contents</span>
                <a href="#research-answer" className="hover:text-zinc-900">Answer</a>
                <a href="#research-sources" className="hover:text-zinc-900">Source References</a>
              </nav>
              <h2 id="research-answer" className="mt-5 text-base font-semibold text-zinc-900">
                {result.question}
              </h2>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-5 text-zinc-700">{result.answer}</div>
              <div className="mb-2 mt-6 flex items-center justify-between">
                <h2 id="research-sources" className="text-base font-semibold text-zinc-900">
                  Source References
                </h2>
                <span className="text-xs text-zinc-500">{result.total_chunks} chunks retrieved</span>
              </div>
              {result.sources.length > 0 ? (
                <ol className="divide-y divide-zinc-200 rounded-md border border-zinc-200">
                  {result.sources.map((source, index) => (
                    <li key={source.chunk_id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                      <span className="text-[13px] text-zinc-900">
                        {index + 1}. {source.source_label}
                        <span className="text-xs text-zinc-500"> · Chunk {source.chunk_index + 1}</span>
                      </span>
                      <span className="text-xs text-zinc-500">Distance {source.distance.toFixed(4)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-zinc-500">No source references were returned.</p>
              )}
            </>
          ) : (
            <p className="py-10 text-center text-sm text-zinc-500">
              {isLoading
                ? "Your answer will appear here."
                : "Enter a research objective and run it to get an answer with source references."}
            </p>
          )}
        </div>
      </div>
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast((previous) => ({ ...previous, isVisible: false }))}
      />
    </section>
  );
}