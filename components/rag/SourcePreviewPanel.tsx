
"use client";

import { useEffect, useState } from "react";
import {
  X,
  FileText,
  Download,
  Hash,
  Database,
  Loader2,
  FileDown,
  BookOpen,
  Sparkles,
} from "lucide-react";

import type { RAGSource } from "@/types/rag";
import { downloadDocument } from "@/services/document.service";

interface SourcePreviewPanelProps {
  source: RAGSource | null;
  knowledgeBaseId: string;
  onClose: () => void;
}

export default function SourcePreviewPanel({
  source,
  knowledgeBaseId,
  onClose,
}: SourcePreviewPanelProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setIsVisible(true);
    });

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  if (!source) return null;

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      setError("");

      await downloadDocument(
        knowledgeBaseId,
        source.document_id,
        source.source_label
      );
    } catch {
      setError("Unable to download the original document.");
    } finally {
      setIsDownloading(false);
    }
  };

  const hasContent = Boolean(source.content?.trim());

  return (
    <div className="fixed inset-0 z-100 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close source preview"
        onClick={onClose}
        className={`absolute inset-0 cursor-default bg-zinc-950/40 backdrop-blur-[3px] transition-opacity duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Sliding Modal */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="source-preview-title"
        onClick={(event) => event.stopPropagation()}
        className={`relative z-10 flex h-full w-full flex-col border-l border-zinc-200 bg-white shadow-2xl transition-transform duration-300 ease-out sm:max-w-xl lg:max-w-2xl ${
          isVisible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
              <BookOpen size={20} />
            </div>

            <div>
              <h2
                id="source-preview-title"
                className="text-base font-semibold text-zinc-900"
              >
                Source preview
              </h2>

              <p className="mt-0.5 text-xs text-zinc-500">
                Document evidence and references
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X size={18} />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="space-y-6 p-5 sm:p-7">

            {/* Document Information */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FileText size={16} className="text-zinc-500" />

                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Document information
                </h3>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50">
                    <FileText size={23} className="text-red-600" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="wrap-break-words text-sm font-semibold leading-6 text-zinc-900">
                      {source.source_label}
                    </h4>

                    <p className="mt-1 text-xs text-zinc-500">
                      Retrieved from your knowledge base
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-zinc-200 pt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Document ID
                  </p>

                  <p className="mt-1 break-all font-mono text-xs text-zinc-600">
                    {source.document_id}
                  </p>
                </div>
              </div>
            </section>

            {/* Retrieval Metrics */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Database size={16} className="text-zinc-500" />

                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Retrieval information
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Hash size={15} />

                    <span className="text-xs font-medium">
                      Chunk index
                    </span>
                  </div>

                  <p className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">
                    #{source.chunk_index + 1}
                  </p>

                  <p className="mt-1 text-[11px] text-zinc-400">
                    Retrieved passage
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Sparkles size={15} />

                    <span className="text-xs font-medium">
                      Similarity score*
                    </span>
                  </div>

                  <p className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">
                    {(Math.max(0, 1 - source.distance) * 100).toFixed(1)}%
                  </p>

                  <p className="mt-1 text-[11px] text-zinc-400">
                    Based on retrieval distance
                  </p>
                </div>
              </div>

              <p className="mt-2 text-[10px] leading-4 text-zinc-400">
                *This is a distance-derived display score, not a calibrated
                probability of relevance.
              </p>
            </section>

            {/* Retrieved Content */}
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Retrieved document content
                  </h3>

                  <p className="mt-1 text-xs text-zinc-400">
                    Original passage used to generate the AI response
                  </p>
                </div>

                <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                  Retrieved
                </span>
              </div>

              {hasContent ? (
                <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2 border-b border-zinc-100 pb-3">
                    <FileText size={15} className="text-zinc-400" />

                    <span className="text-xs font-medium text-zinc-500">
                      Source {source.chunk_index + 1}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap wrap-break-words text-sm leading-8 text-zinc-700">
                    {source.content}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                  <p className="text-sm font-medium text-amber-800">
                    Source preview content is unavailable.
                  </p>

                  <p className="mt-2 text-xs leading-6 text-amber-700">
                    This conversation does not contain the retrieved document
                    passage. Try generating a new research response.
                  </p>
                </div>
              )}
            </section>

          </div>
        </div>

        {/* Footer */}
        <footer className="shrink-0 border-t border-zinc-200 bg-white px-5 py-4 sm:px-7">
          {error && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDownloading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <FileDown size={17} />
            )}

            {isDownloading
              ? "Downloading document..."
              : "Download original document"}
          </button>

          <p className="mt-2 text-center text-[10px] text-zinc-400">
            Original file from your organization's knowledge base
          </p>
        </footer>
      </aside>
    </div>
  );
}
