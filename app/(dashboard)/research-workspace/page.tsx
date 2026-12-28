
"use client";

import { useEffect, useState } from "react";
import {
  Database,
  ChevronDown,
  RefreshCw,
} from "lucide-react";

import ResearchMainPanel from "@/components/rag/ResearchMainPanel";
import ResearchSettings from "@/components/rag/ResearchSettings";

import { getKnowledgeBases } from "@/services/knowledge-base.service";
import type { KnowledgeBase } from "@/types/knowledge-base";

import Toast, { type ToastType } from "@/components/ui/Toast";

export default function ResearchWorkspacePage() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);

  const [selectedKnowledgeBaseId, setSelectedKnowledgeBaseId] =
    useState("");

  const [topK, setTopK] = useState(5);

  const [isLoading, setIsLoading] = useState(true);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    isVisible: boolean;
  }>({
    message: "",
    type: "info",
    isVisible: false,
  });

  // Load Knowledge Bases
  useEffect(() => {
    const loadKnowledgeBases = async () => {
      try {
        const response = await getKnowledgeBases();

        const knowledgeBaseList = response.knowledge_bases ?? [];

        setKnowledgeBases(knowledgeBaseList);

        if (knowledgeBaseList.length > 0) {
          setSelectedKnowledgeBaseId(knowledgeBaseList[0].id);
        }
      } catch {
        setToast({
          message: "Unable to load your Knowledge Bases.",
          type: "error",
          isVisible: true,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadKnowledgeBases();
  }, []);

  const selectedKnowledgeBase = knowledgeBases.find(
    (item) => item.id === selectedKnowledgeBaseId
  );

  return (
    <div className="min-h-full space-y-4">

      {/* Knowledge Base Selector */}
      <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
              <Database size={19} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Select Knowledge Base
              </h2>

              <p className="mt-0.5 text-xs text-zinc-500">
                Choose the documents AI should reference.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <select
              value={selectedKnowledgeBaseId}
              onChange={(event) =>
                setSelectedKnowledgeBaseId(event.target.value)
              }
              disabled={isLoading || knowledgeBases.length === 0}
              className="w-full appearance-none rounded-lg border border-zinc-200 bg-white px-3 py-2.5 pr-9 text-xs font-medium text-zinc-800 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100 disabled:cursor-not-allowed disabled:bg-zinc-50"
            >
              <option value="">
                {isLoading
                  ? "Loading Knowledge Bases..."
                  : "Select a Knowledge Base"}
              </option>

              {knowledgeBases.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
          </div>
        </div>

        {selectedKnowledgeBase && (
          <div className="mt-3 rounded-lg bg-zinc-50 px-3 py-2.5">
            <p className="text-xs font-semibold text-zinc-800">
              {selectedKnowledgeBase.name}
            </p>

            {selectedKnowledgeBase.description && (
              <p className="mt-1 text-[11px] text-zinc-500">
                {selectedKnowledgeBase.description}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex min-h-112.5 items-center justify-center rounded-xl border border-zinc-200 bg-white">
          <RefreshCw
            size={22}
            className="animate-spin text-zinc-500"
          />
        </div>

      ) : knowledgeBases.length === 0 ? (

        /* Empty State */
        <div className="flex min-h-87.5 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 text-center">
          <Database size={34} className="mb-4 text-zinc-400" />

          <h3 className="text-base font-semibold text-zinc-900">
            No Knowledge Bases found
          </h3>

          <p className="mt-2 max-w-md text-xs leading-6 text-zinc-500">
            Create a Knowledge Base and upload documents before
            starting AI-powered research.
          </p>
        </div>

      ) : selectedKnowledgeBase ? (

        /* Research Workspace */
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">

          {/* Center Research Panel */}
          <ResearchMainPanel
            key={selectedKnowledgeBaseId}
            knowledgeBaseId={selectedKnowledgeBaseId}
            knowledgeBaseName={selectedKnowledgeBase.name}
            topK={topK}
          />

          {/* Right Settings Panel */}
          <ResearchSettings
            topK={topK}
            onTopKChange={setTopK}
            knowledgeBaseName={selectedKnowledgeBase.name}
          />

        </div>

      ) : null}

      {/* Toast */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() =>
          setToast((previous) => ({
            ...previous,
            isVisible: false,
          }))
        }
      />
    </div>
  );
}
