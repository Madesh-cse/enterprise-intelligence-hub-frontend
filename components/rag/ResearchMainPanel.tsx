
"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Bot,
  Check,
  Copy,
  Database,
  Loader2,
  Plus,
  Sparkles,
  User,
  PanelRightClose,
} from "lucide-react";

import {
  createConversation,
  getConversation,
  askConversation,
} from "@/services/conversation.service";

import type { ConversationMessage } from "@/types/conversation";
import type { RAGSource } from "@/types/rag";

import Toast, { type ToastType } from "@/components/ui/Toast";
import AssistantMessageContent from "@/components/rag/AssistantMessageContent";
import SourcePreviewPanel from "@/components/rag/SourcePreviewPanel";

interface ResearchMainPanelProps {
  knowledgeBaseId: string;
  knowledgeBaseName: string;
  topK: number;
  conversationId: string | null;
  onConversationCreated: (id: string) => void | Promise<void>;
}

const suggestions = [
  "Summarize my uploaded documents",
  "Identify key findings",
  "Explain the important challenges",
];

export default function ResearchMainPanel({
  knowledgeBaseId,
  knowledgeBaseName,
  topK,
  conversationId,
  onConversationCreated,
}: ResearchMainPanelProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [objective, setObjective] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);

  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<RAGSource | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const requestIdRef = useRef(0);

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
    setToast({ message, type, isVisible: true });
  };

  // Load selected conversation.
  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const loadConversation = async () => {
      if (!conversationId) {
        setMessages([]);
        setObjective("");
        setSelectedSource(null);
        setIsLoadingConversation(false);
        return;
      }

      setIsLoadingConversation(true);
      setMessages([]);
      setObjective("");
      setSelectedSource(null);

      try {
        const response = await getConversation(conversationId);

        if (requestId !== requestIdRef.current) return;

        setMessages(response.messages ?? []);
      } catch {
        if (requestId === requestIdRef.current) {
          showToast("Unable to load this conversation.", "error");
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoadingConversation(false);
        }
      }
    };

    loadConversation();

    return () => {
      requestIdRef.current++;
    };
  }, [conversationId]);

  // Scroll to latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  // Auto-resize composer.
  const handleObjectiveChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setObjective(event.target.value);

    const textarea = event.target;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  };

  // Send research question.
  const handleResearch = async () => {
    const question = objective.trim();

    if (question.length < 3) {
      showToast("Please enter at least 3 characters.", "error");
      return;
    }

    if (question.length > 2000) {
      showToast("Your question cannot exceed 2000 characters.", "error");
      return;
    }

    if (isLoading || isLoadingConversation) return;

    setObjective("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setIsLoading(true);

    const temporaryId = `temporary-${Date.now()}`;

    const userMessage: ConversationMessage = {
      id: temporaryId,
      conversation_id: conversationId ?? "",
      role: "user",
      content: question,
      sources: null,
      created_at: new Date().toISOString(),
    };

    setMessages((previous) => [...previous, userMessage]);

    try {
      let activeId = conversationId;

      if (!activeId) {
        const created = await createConversation({
          knowledge_base_id: knowledgeBaseId,
          title:
            question.length > 60
              ? `${question.slice(0, 57)}...`
              : question,
        });

        activeId = created.id;
        await onConversationCreated(activeId);
      }

      await askConversation(activeId, {
        question,
        top_k: topK,
      });

      const conversation = await getConversation(activeId);

      setMessages(conversation.messages ?? []);
    } catch {
      setMessages((previous) =>
        previous.filter((message) => message.id !== temporaryId)
      );

      setObjective(question);

      showToast(
        "Unable to complete your research. Please try again.",
        "error"
      );
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  // Copy assistant response.
  const handleCopy = async (message: ConversationMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);

      setCopiedMessageId(message.id);

      window.setTimeout(() => {
        setCopiedMessageId((previous) =>
          previous === message.id ? null : previous
        );
      }, 2000);
    } catch {
      showToast("Unable to copy this response.", "error");
    }
  };

  // New chat.
  const handleNewResearch = () => {
    if (isLoading || isLoadingConversation) return;

    setMessages([]);
    setObjective("");
    setCopiedMessageId(null);
    setSelectedSource(null);

    textareaRef.current?.focus();
  };

  // Open source preview.
  const handleSourceClick = (source: RAGSource) => {
    if (!source.document_id || !source.content) {
      showToast("Source preview content is unavailable.", "error");
      return;
    }

    setSelectedSource(source);
  };

  // Render retrieved source references.
  const renderSources = (sources: RAGSource[] | null) => {
    if (!sources?.length) return null;

    return (
      <div className="mt-5 border-t border-zinc-200 pt-4">
        <div className="mb-3 flex items-center gap-2">
          <Database size={14} className="text-zinc-500" />

          <h4 className="text-xs font-semibold text-zinc-800">
            Source references
          </h4>

          <span className="text-xs text-zinc-400">
            {sources.length} sources
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {sources.map((source, index) => (
            <button
              key={source.chunk_id}
              type="button"
              onClick={() => handleSourceClick(source)}
              className={`rounded-md border px-3 py-2 text-left transition ${
                selectedSource?.chunk_id === source.chunk_id
                  ? "border-blue-300 bg-blue-50"
                  : "border-zinc-200 bg-white hover:border-blue-300 hover:bg-blue-50/50"
              }`}
            >
              <p className="max-w-60 truncate text-xs font-medium text-zinc-800">
                Source {index + 1}: {source.source_label}
              </p>

              <p className="mt-1 text-[10px] text-zinc-500">
                Chunk {source.chunk_index + 1}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 w-full overflow-hidden bg-white">

      {/* Main Chat Area */}
      <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

        {/* Chat Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Sparkles size={17} />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-zinc-900">
                Research Assistant
              </h1>

              <p className="truncate text-[11px] text-zinc-500">
                {knowledgeBaseName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedSource && (
              <button
                type="button"
                onClick={() => setSelectedSource(null)}
                className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-2 text-xs text-zinc-600 hover:bg-zinc-50"
              >
                <PanelRightClose size={14} />
                <span className="hidden sm:inline">Close preview</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNewResearch}
              disabled={isLoading || isLoadingConversation}
              className="flex shrink-0 items-center gap-2 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-40"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">New chat</span>
            </button>
          </div>
        </header>

        {/* Messages Area */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-7 px-4 py-6 sm:px-6">

            {/* Empty State */}
            {!isLoadingConversation &&
              messages.length === 0 &&
              !isLoading && (
                <div className="flex min-h-80 flex-col items-center justify-center text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100">
                    <Sparkles size={28} className="text-zinc-700" />
                  </div>

                  <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
                    What would you like to research?
                  </h2>

                  <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
                    Ask questions about your organization&apos;s documents.
                    Your AI research assistant will retrieve relevant
                    information and provide source references.
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setObjective(suggestion)}
                        className="rounded-full border border-zinc-200 px-3 py-2 text-xs text-zinc-600 transition hover:border-zinc-400 hover:bg-zinc-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* Loading Conversation */}
            {isLoadingConversation && (
              <div className="flex min-h-60 items-center justify-center gap-2 text-sm text-zinc-500">
                <Loader2 size={17} className="animate-spin" />
                Loading conversation...
              </div>
            )}

            {/* Conversation Messages */}
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <article
                  key={message.id}
                  className={`flex w-full gap-3 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
                      <Bot size={17} />
                    </div>
                  )}

                  <div
                    className={`min-w-0 ${
                      isUser
                        ? "flex max-w-[85%] flex-col items-end"
                        : "flex-1"
                    }`}
                  >
                    <div
                      className={`mb-2 flex items-center gap-2 text-[11px] font-medium ${
                        isUser ? "text-zinc-500" : "text-zinc-800"
                      }`}
                    >
                      {isUser ? (
                        <>
                          You
                          <User size={12} />
                        </>
                      ) : (
                        "EIH Research Assistant"
                      )}
                    </div>

                    {/* User Question */}
                    {isUser ? (
                      <div className="max-w-full rounded-2xl rounded-br-md border border-zinc-200 bg-zinc-100 px-4 py-3 text-sm leading-6 text-zinc-900 shadow-sm">
                        <p className="whitespace-pre-wrap wrap-break-words">
                          {message.content}
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Assistant Response with Clickable Citations */}
                        <div className="w-full min-w-0">
                          <AssistantMessageContent
                            content={message.content}
                            sources={message.sources}
                            onSourceClick={handleSourceClick}
                          />
                        </div>

                        {/* Source References */}
                        {renderSources(message.sources)}

                        {/* Copy Response */}
                        <button
                          type="button"
                          onClick={() => handleCopy(message)}
                          className="mt-3 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                        >
                          {copiedMessageId === message.id ? (
                            <Check size={13} />
                          ) : (
                            <Copy size={13} />
                          )}

                          {copiedMessageId === message.id
                            ? "Copied"
                            : "Copy response"}
                        </button>
                      </>
                    )}
                  </div>

                  {isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600">
                      <User size={16} />
                    </div>
                  )}
                </article>
              );
            })}

            {/* AI Generating State */}
            {isLoading && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
                  <Bot size={17} />
                </div>

                <div className="pt-1">
                  <p className="text-xs font-semibold text-zinc-800">
                    EIH Research Assistant
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
                    <Loader2 size={14} className="animate-spin" />
                    Retrieving documents and generating your answer...
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Composer */}
        <footer className="shrink-0 border-t border-zinc-200 bg-white px-4 py-2 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-xl border border-zinc-300 bg-white px-3 py-2 shadow-sm transition focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-100">
              <textarea
                ref={textareaRef}
                value={objective}
                onChange={handleObjectiveChange}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    handleResearch();
                  }
                }}
                placeholder="Ask anything about your knowledge base..."
                rows={1}
                maxLength={2000}
                disabled={isLoading || isLoadingConversation}
                className="max-h-32 min-h-8 w-full resize-none border-0 bg-transparent px-1 py-1.5 text-sm leading-5 text-zinc-900 outline-none placeholder:text-zinc-400 disabled:opacity-50"
              />

              <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-2">
                <div className="min-w-0">
                  <p className="truncate text-[10px] text-zinc-500">
                    {knowledgeBaseName}
                  </p>

                  <p className="text-[10px] text-zinc-400">
                    {topK} retrieval chunks · Shift + Enter for new line
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResearch}
                  disabled={
                    isLoading ||
                    isLoadingConversation ||
                    objective.trim().length < 3
                  }
                  aria-label="Send research question"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {isLoading ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <ArrowUp size={17} />
                  )}
                </button>
              </div>
            </div>

            <p className="mt-1 text-center text-[9px] text-zinc-400">
              AI-generated responses may contain inaccuracies. Verify
              important information against source documents.
            </p>
          </div>
        </footer>
      </section>

      {/* Right Source Preview Panel */}
      {selectedSource && (
        <div className="h-full w-95 shrink-0 max-w-[45%] border-l border-zinc-200 max-xl:absolute max-xl:inset-y-0 max-xl:right-0 max-xl:z-30 max-xl:w-95 max-xl:max-w-[90%]">
          <SourcePreviewPanel
            source={selectedSource}
            knowledgeBaseId={knowledgeBaseId}
            onClose={() => setSelectedSource(null)}
          />
        </div>
      )}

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
