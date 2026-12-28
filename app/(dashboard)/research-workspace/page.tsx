
"use client";

import { useEffect, useState, useCallback } from "react";
import { Database, RefreshCw } from "lucide-react";

import ResearchMainPanel from "@/components/rag/ResearchMainPanel";
import ResearchSettings from "@/components/rag/ResearchSettings";
import ConversationSidebar from "@/components/rag/ConversationSidebar";

import { getKnowledgeBases } from "@/services/knowledge-base.service";
import {
  getConversations,
  deleteConversation,
} from "@/services/conversation.service";

import type { KnowledgeBase } from "@/types/knowledge-base";
import type { Conversation } from "@/types/conversation";

import Toast, { type ToastType } from "@/components/ui/Toast";

export default function ResearchWorkspacePage() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [selectedKnowledgeBaseId, setSelectedKnowledgeBaseId] = useState("");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null
  );

  const [topK, setTopK] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [isConversationsLoading, setIsConversationsLoading] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    isVisible: boolean;
  }>({
    message: "",
    type: "info",
    isVisible: false,
  });

  const showToast = (message: string, type: ToastType) => {
    setToast({
      message,
      type,
      isVisible: true,
    });
  };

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
        showToast("Unable to load your Knowledge Bases.", "error");
      } finally {
        setIsLoading(false);
      }
    };

    loadKnowledgeBases();
  }, []);

  // Load persistent conversations
  const loadConversations = useCallback(async () => {
    setIsConversationsLoading(true);

    try {
      const response = await getConversations(0, 100);
      setConversations(response.conversations ?? []);
    } catch {
      showToast("Unable to load conversation history.", "error");
    } finally {
      setIsConversationsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && selectedKnowledgeBaseId) {
      loadConversations();
    }
  }, [isLoading, selectedKnowledgeBaseId, loadConversations]);

  // Filter conversations by selected Knowledge Base
  const knowledgeBaseConversations = conversations.filter(
    (conversation) =>
      conversation.knowledge_base_id === selectedKnowledgeBaseId
  );

  // Start new research
  const handleNewConversation = () => {
    setActiveConversationId(null);
  };

  // Open an existing conversation
  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  // Called when the first question creates a conversation
  const handleConversationCreated = async (id: string) => {
    setActiveConversationId(id);
    await loadConversations();
  };

  // Delete conversation
  const handleDeleteConversation = async (id: string) => {
    const conversation = conversations.find((item) => item.id === id);

    if (!conversation) return;

    try {
      await deleteConversation(id);

      setConversations((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (activeConversationId === id) {
        setActiveConversationId(null);
      }

      showToast("Conversation deleted successfully.", "success");
    } catch {
      showToast("Unable to delete this conversation.", "error");
    }
  };

  const selectedKnowledgeBase = knowledgeBases.find(
    (item) => item.id === selectedKnowledgeBaseId
  );

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden">

      {/* Loading state */}
      {isLoading ? (
        <div className="flex min-h-0 flex-1 items-center justify-center bg-white">
          <RefreshCw
            size={22}
            className="animate-spin text-zinc-500"
          />
        </div>
      ) : knowledgeBases.length === 0 ? (

        /* Empty Knowledge Base state */
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-white px-6 text-center">
          <Database size={34} className="mb-4 text-zinc-400" />

          <h3 className="text-base font-semibold text-zinc-900">
            No Knowledge Bases found
          </h3>

          <p className="mt-2 max-w-md text-xs leading-6 text-zinc-500">
            Create a Knowledge Base and upload documents before starting
            AI-powered research.
          </p>
        </div>
      ) : selectedKnowledgeBase ? (

        /* Fixed-height Research Workspace */
        <div className="grid h-full min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden xl:grid-cols-[220px_minmax(0,1fr)_300px]">

          {/* Left: Conversation Sidebar */}
          <aside className="hidden h-full min-h-0 overflow-hidden xl:block">
            <ConversationSidebar
              conversations={knowledgeBaseConversations}
              activeConversationId={activeConversationId}
              isLoading={isConversationsLoading}
              onNewConversation={handleNewConversation}
              onSelectConversation={handleSelectConversation}
              onDeleteConversation={handleDeleteConversation}
            />
          </aside>

          {/* Center: Research Main Panel */}
          <main className="h-full min-h-0 min-w-0 overflow-hidden">
            <ResearchMainPanel
              key={selectedKnowledgeBaseId}
              knowledgeBaseId={selectedKnowledgeBaseId}
              knowledgeBaseName={selectedKnowledgeBase.name}
              topK={topK}
              conversationId={activeConversationId}
              onConversationCreated={handleConversationCreated}
            />
          </main>

          {/* Right: Original Research Settings */}
          <aside className="hidden h-full min-h-0 overflow-y-auto border-l border-zinc-200 xl:block">
            <ResearchSettings
              topK={topK}
              onTopKChange={setTopK}
              knowledgeBaseName={selectedKnowledgeBase.name}
              knowledgeBases={knowledgeBases}
              selectedKnowledgeBaseId={selectedKnowledgeBaseId}
              onSelectKnowledgeBase={(id) => {
                setSelectedKnowledgeBaseId(id);
                setActiveConversationId(null);
              }}
            />
          </aside>

        </div>
      ) : null}

      {/* Toast Notifications */}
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
