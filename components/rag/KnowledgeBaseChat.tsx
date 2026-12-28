"use client";

import { useState } from "react";
import {
  Bot,
  User,
  Send,
  Loader2,
  Sparkles,
  FileText,
  MessageSquare,
} from "lucide-react";

import { askKnowledgeBase } from "@/services/rag.service";
import type { AskResponse } from "@/types/rag";
import Toast, { type ToastType } from "@/components/ui/Toast";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: AskResponse["sources"];
}

interface KnowledgeBaseChatProps {
  knowledgeBaseId: string;
}

export default function KnowledgeBaseChat({knowledgeBaseId,}: KnowledgeBaseChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [toast, setToast] = useState<{ message: string;   type: ToastType;   isVisible: boolean; }>({
    message: "",
    type: "info",
    isVisible: false,
  });

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type, isVisible: true });
  };

  const handleAskQuestion = async ( event: React.FormEvent<HTMLFormElement> ) => {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (trimmedQuestion.length < 3) {
      showToast("Please enter at least 3 characters.", "error");
      return;
    }
    if (trimmedQuestion.length > 2000) {
      showToast("Your question cannot exceed 2000 characters.", "error");
      return;
    }
    if (isLoading) return;
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
    };
    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setIsLoading(true);
    try {
      const response = await askKnowledgeBase(knowledgeBaseId, {
        question: trimmedQuestion,
        top_k: 5,
      });

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer,
        sources: response.sources,
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error: unknown) {
      let errorMessage = "Unable to generate an answer. Please try again.";

      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const response = error.response;

        if (
          typeof response === "object" &&
          response !== null &&
          "data" in response
        ) {
          const data = response.data;

          if (
            typeof data === "object" &&
            data !== null &&
            "detail" in data &&
            typeof data.detail === "string"
          ) {
            errorMessage = data.detail;
          }
        }
      }

      showToast(errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] min-h-137.5 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center gap-3 border-b border-zinc-100 px-6 py-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
          <Sparkles size={21} />
        </div>

        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Knowledge Base AI
          </h2>
          <p className="text-xs text-zinc-500">
            Ask questions about your organization's documents
          </p>
        </div>

        <div className="ml-auto hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-medium text-emerald-700">
            AI Assistant
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-6 overflow-y-auto bg-zinc-50/50 px-4 py-6 sm:px-6">

        {messages.length === 0 && (
          <div className="flex h-full min-h-87.5 flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-lg">
              <Bot size={30} />
            </div>

            <h3 className="text-xl font-semibold text-zinc-900">
              Ask your Knowledge Base anything
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
              Get answers from your uploaded documents using
              AI-powered retrieval and contextual understanding.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[
                "Summarize the uploaded documents",
                "What are the key findings?",
                "Explain the main concepts",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuestion(suggestion)}
                  className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-900"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
                <Bot size={19} />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                message.role === "user"
                  ? "rounded-tr-sm bg-zinc-900 text-white"
                  : "rounded-tl-sm border border-zinc-200 bg-white text-zinc-800 shadow-sm"
              }`}
            >
              <div className="mb-2 flex items-center gap-2">
                {message.role === "assistant" ? (
                  <>
                    <Sparkles size={13} className="text-zinc-500" />
                    <span className="text-xs font-semibold text-zinc-500">
                      AI Assistant
                    </span>
                  </>
                ) : (
                  <>
                    <User size={13} />
                    <span className="text-xs font-semibold">
                      You
                    </span>
                  </>
                )}
              </div>

              <p className="whitespace-pre-wrap text-sm leading-7">
                {message.content}
              </p>

              {/* Sources */}
              {message.sources && message.sources.length > 0 && (
                <div className="mt-4 border-t border-zinc-100 pt-3">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-zinc-600">
                    <FileText size={14} />
                    Retrieved sources ({message.sources.length})
                  </p>

                  <div className="space-y-2">
                    {message.sources.map((source) => (
                      <div
                        key={source.chunk_id}
                        className="rounded-lg border border-zinc-100 bg-zinc-50 p-3"
                      >
                        <p className="text-xs font-medium text-zinc-800">
                          {source.source_label}
                        </p>
                        <p className="mt-1 text-[11px] text-zinc-500">
                          Chunk {source.chunk_index + 1}
                          {" · "}
                          Relevance distance: {source.distance.toFixed(4)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {message.role === "user" && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-200 text-zinc-700">
                <User size={18} />
              </div>
            )}
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
              <Bot size={19} />
            </div>

            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-zinc-200 bg-white px-4 py-3 shadow-sm">
              <Loader2 size={16} className="animate-spin text-zinc-600" />
              <span className="text-sm text-zinc-500">
                Analyzing your documents...
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-zinc-200 bg-white p-4 sm:p-5">
        <form
          onSubmit={handleAskQuestion}
          className="flex items-end gap-3"
        >
          <div className="flex-1">
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask something about your documents..."
              rows={2}
              maxLength={2000}
              disabled={isLoading}
              className="max-h-32 min-h-13 w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:ring-2 focus:ring-zinc-100 disabled:opacity-60"
            />

            <p className="mt-1 text-right text-[11px] text-zinc-400">
              {question.length}/2000 · Enter to send · Shift + Enter for new line
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading || question.trim().length < 3}
            className="flex h-13 shrink-0 items-center justify-center gap-2 rounded-xl bg-black px-5 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Send size={17} />
            )}
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </form>
      </div>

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
