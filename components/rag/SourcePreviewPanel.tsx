"use client";

import { X, FileText, Download, Hash, Database, Loader2 } from "lucide-react";
import type { RAGSource } from "@/types/rag";
import { downloadDocument } from "@/services/document.service";
import { useState } from "react";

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

  return (
    <aside className="flex h-full w-full flex-col border-l border-zinc-200 bg-white shadow-xl">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100">
            <FileText size={18} className="text-zinc-700" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-900">
              Source preview
            </h3>
            <p className="text-xs text-zinc-500">
              Retrieved document reference
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close source preview"
          className="rounded-md p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
        >
          <X size={17} />
        </button>
      </header>

      {/* Document Details */}
      <div className="shrink-0 border-b border-zinc-100 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50">
            <FileText size={19} className="text-red-600" />
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="wrap-break-words text-sm font-semibold text-zinc-900">
              {source.source_label}
            </h4>

            <p className="mt-1 text-xs text-zinc-500">
              Retrieved document source
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-zinc-200 p-3">
            <div className="flex items-center gap-1.5 text-zinc-500">
              <Hash size={13} />
              <span className="text-[10px] font-medium">Chunk</span>
            </div>

            <p className="mt-1 text-sm font-semibold text-zinc-900">
              #{source.chunk_index + 1}
            </p>
          </div>

          <div className="rounded-lg border border-zinc-200 p-3">
            <div className="flex items-center gap-1.5 text-zinc-500">
              <Database size={13} />
              <span className="text-[10px] font-medium">Relevance</span>
            </div>

            <p className="mt-1 text-sm font-semibold text-zinc-900">
              {(Math.max(0, 1 - source.distance) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Retrieved Chunk */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mb-3">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Relevant document content
          </h4>

          <p className="mt-1 text-xs text-zinc-400">
            Retrieved passage from your knowledge base
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="whitespace-pre-wrap wrap-break-words text-sm leading-7 text-zinc-800">
            {source.content}
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="shrink-0 border-t border-zinc-200 bg-white p-4">
        {error && (
          <p className="mb-3 text-xs text-red-600">{error}</p>
        )}

        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isDownloading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Download size={15} />
          )}

          {isDownloading ? "Downloading..." : "Download original document"}
        </button>
      </footer>
    </aside>
  );
}
