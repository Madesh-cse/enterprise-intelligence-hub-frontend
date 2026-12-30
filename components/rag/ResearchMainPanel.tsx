"use client";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { AlertTriangle, ArrowUp, BookOpen, Bot, BrainCircuit, Check, Copy, Database, ExternalLink, FileSearch, Globe, Lightbulb, ListChecks, Loader2, PanelRightClose, Plus, Search, Sparkles, Target, User } from "lucide-react";
import { createConversation, getConversation, askConversation } from "@/services/conversation.service";
import { runAutonomousResearch } from "@/services/research.service";
import type { ConversationMessage } from "@/types/conversation";
import type { RAGSource } from "@/types/rag";
import type { ResearchResponse } from "@/types/research";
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

type ResearchMode = "conversational" | "autonomous";
const suggestions = ["Summarize my uploaded documents", "Identify key findings", "Explain the important challenges"];
const modes = [
  { value: "conversational", label: "Conversational", Icon: Bot },
  { value: "autonomous", label: "Autonomous", Icon: BrainCircuit },
] as const;
const steps = [
  { title: "Research planning", description: "Break your question into focused tasks.", Icon: Search },
  { title: "Evidence collection", description: "Retrieve internal and external information.", Icon: Database },
  { title: "AI synthesis", description: "Generate findings and recommendations.", Icon: BookOpen },
];
const outlineButton = "flex shrink-0 items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-40";
const avatar = "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white";
export default function ResearchMainPanel({ knowledgeBaseId, knowledgeBaseName, topK, conversationId, onConversationCreated }: ResearchMainPanelProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [objective, setObjective] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<RAGSource | null>(null);
  const [researchMode, setResearchMode] = useState<ResearchMode>("conversational");
  const [autonomousQuestion, setAutonomousQuestion] = useState("");
  const [autonomousLoading, setAutonomousLoading] = useState(false);
  const [autonomousResult, setAutonomousResult] = useState<ResearchResponse | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const requestIdRef = useRef(0);
  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({ message: "", type: "info", isVisible: false });
  const showToast = (message: string, type: ToastType) => setToast({ message, type, isVisible: true });
  const isConversational = researchMode === "conversational";
  const isBusy = isLoading || isLoadingConversation;
  useEffect(() => {
    const requestId = ++requestIdRef.current;
    const loadConversation = async () => {
      setObjective("");
      setSelectedSource(null);
      setMessages([]);
      if (!conversationId) {
        setIsLoadingConversation(false);
        return;
      }
      setIsLoadingConversation(true);
      try {
        const response = await getConversation(conversationId);
        if (requestId !== requestIdRef.current) return;
        setMessages(response.messages ?? []);
      } catch {
        if (requestId === requestIdRef.current) showToast("Unable to load this conversation.", "error");
      } finally {
        if (requestId === requestIdRef.current) setIsLoadingConversation(false);
      }
    };
    loadConversation();
    return () => {
      requestIdRef.current++;
    };
  }, [conversationId]);
  useEffect(() => {
    if (researchMode === "conversational") messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading, researchMode]);
  const handleObjectiveChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setObjective(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
  };
  
  const handleResearch = async () => {
  const question = objective.trim();

  if (question.length < 3) {
    return showToast("Please enter at least 3 characters.", "error");
  }

  if (question.length > 2000) {
    return showToast("Your question cannot exceed 2000 characters.", "error");
  }

  if (isBusy) return;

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

    const response = await askConversation(activeId, {
      question,
      top_k: topK,
    });

    const assistantMessage: ConversationMessage = {
      id: `assistant-${Date.now()}`,
      conversation_id: activeId,
      role: "assistant",
      content: response.answer,
      sources: response.sources ?? [],
      created_at: new Date().toISOString(),
    };

    setMessages((previous) => [
      ...previous.filter((message) => message.id !== temporaryId),
      {
        ...userMessage,
        conversation_id: activeId,
      },
      assistantMessage,
    ]);
  } catch (error) {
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
  const handleCopy = async (message: ConversationMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedMessageId(message.id);
      window.setTimeout(() => setCopiedMessageId((previous) => (previous === message.id ? null : previous)), 2000);
    } catch {
      showToast("Unable to copy this response.", "error");
    }
  };
  const handleCopySummary = async (result: ResearchResponse) => {
    const report = result.final_report;
    const text = [report.executive_summary, ...report.key_findings.map((finding) => `${finding.title}\n${finding.claim}\n${finding.explanation}`), ...report.recommendations.map((item) => `${item.recommendation}\n${item.rationale}`)].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Research summary copied.", "success");
    } catch {
      showToast("Unable to copy research summary.", "error");
    }
  };
  const handleNew = () => {
    if (!isConversational) {
      setAutonomousQuestion("");
      setAutonomousResult(null);
      return;
    }
    setMessages([]);
    setObjective("");
    setCopiedMessageId(null);
    setSelectedSource(null);
    textareaRef.current?.focus();
  };
  const handleSourceClick = (source: RAGSource) => {
    if (!source.document_id || !source.content) return showToast("Source preview content is unavailable.", "error");
    setSelectedSource(source);
  };
  const handleAutonomousResearch = async () => {
    const question = autonomousQuestion.trim();
    if (question.length < 10) return showToast("Please enter a research question with at least 10 characters.", "error");
    if (question.length > 5000) return showToast("Your research question cannot exceed 5000 characters.", "error");
    if (autonomousLoading) return;
    setAutonomousLoading(true);
    setAutonomousResult(null);
    try {
      const response = await runAutonomousResearch({ question, knowledge_base_id: knowledgeBaseId, internal_top_k: topK, web_max_results: 5, relevance_threshold: 50 });
      setAutonomousResult(response);
      showToast("Autonomous research completed successfully.", "success");
    } catch (error: unknown) {
      console.error("Autonomous research error:", error);
      const data = (error as { response?: { data?: { detail?: string; message?: string } } } | null)?.response?.data;
      showToast(data?.detail ?? data?.message ?? "Unable to complete autonomous research.", "error");
    } finally {
      setAutonomousLoading(false);
    }
  };
  const renderSources = (sources: RAGSource[] | null) => {
    if (!sources?.length) return null;
    return (
      <div className="mt-4 border-t border-zinc-200 pt-3">
        <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold text-zinc-800">
          <Database size={14} className="text-zinc-500" />
          Source references
          <span className="font-normal text-zinc-400">{sources.length} sources</span>
        </h4>
        <div className="flex flex-wrap gap-2">
          {sources.map((source, index) => (
            <button key={source.chunk_id} type="button" onClick={() => handleSourceClick(source)} className={`rounded-lg border px-3 py-2 text-left transition ${selectedSource?.chunk_id === source.chunk_id ? "border-zinc-900 bg-zinc-100" : "border-zinc-200 bg-white hover:border-zinc-400"}`}>
              <p className="max-w-60 truncate text-xs font-medium text-zinc-800">Source {index + 1}: {source.source_label}</p>
              <p className="mt-1 text-[10px] text-zinc-500">Chunk {source.chunk_index + 1}</p>
            </button>
          ))}
        </div>
      </div>
    );
  };
  return (
    <div className="flex h-full min-h-0 w-full min-w-0 overflow-hidden bg-white">
      <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-zinc-900">Research Assistant</h1>
            <p className="truncate text-[11px] text-zinc-500">{knowledgeBaseName}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedSource && isConversational && (
              <button type="button" onClick={() => setSelectedSource(null)} className={outlineButton}>
                <PanelRightClose size={14} />
                <span className="hidden sm:inline">Close preview</span>
              </button>
            )}
            <div className="flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5">
              {modes.map(({ value, label, Icon }) => (
                <button key={value} type="button" onClick={() => setResearchMode(value)} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${researchMode === value ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}>
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleNew} disabled={isConversational ? isBusy : autonomousLoading} className={outlineButton}>
              <Plus size={14} />
              <span className="hidden sm:inline">{isConversational ? "New chat" : "New research"}</span>
            </button>
          </div>
        </header>
        {isConversational ? (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-zinc-50">
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
                {!isBusy && messages.length === 0 && (
                  <div className="flex min-h-80 flex-col items-center justify-center text-center">
                    <Sparkles size={28} className="mb-4 text-zinc-700" />
                    <h2 className="text-xl font-semibold tracking-tight text-zinc-900">What would you like to research?</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">Ask questions about your organization&apos;s documents. Your AI research assistant will retrieve relevant information and provide source references.</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      {suggestions.map((suggestion) => (
                        <button key={suggestion} type="button" onClick={() => setObjective(suggestion)} className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600 transition hover:border-zinc-400">
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {isLoadingConversation && (
                  <div className="flex min-h-60 items-center justify-center gap-2 text-sm text-zinc-500">
                    <Loader2 size={17} className="animate-spin" />
                    Loading conversation...
                  </div>
                )}
                {messages.map((message) =>
                  message.role === "user" ? (
                    <article key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-zinc-900 px-4 py-3 text-sm leading-6 text-white">
                        <p className="whitespace-pre-wrap wrap-break-word">{message.content}</p>
                      </div>
                      <User size={16} className="ml-2 mt-3 shrink-0 text-zinc-400" />
                    </article>
                  ) : (
                    <article key={message.id} className="flex w-full gap-3">
                      <div className={avatar}>
                        <Bot size={17} />
                      </div>
                      <div className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white p-4">
                        <p className="mb-2 text-[11px] font-medium text-zinc-800">EIH Research Assistant</p>
                        <AssistantMessageContent content={message.content} sources={message.sources} onSourceClick={handleSourceClick} />
                        {renderSources(message.sources)}
                        <button type="button" onClick={() => handleCopy(message)} className="mt-3 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700">
                          {copiedMessageId === message.id ? <Check size={13} /> : <Copy size={13} />}
                          {copiedMessageId === message.id ? "Copied" : "Copy response"}
                        </button>
                      </div>
                    </article>
                  ),
                )}
                {isLoading && (
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    <div className={avatar}>
                      <Loader2 size={15} className="animate-spin" />
                    </div>
                    Retrieving documents and generating your answer...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
            <footer className="shrink-0 border-t border-zinc-200 bg-white px-4 py-2 sm:px-6">
              <div className="mx-auto max-w-3xl">
                <div className="flex items-end gap-2 rounded-xl border border-zinc-300 px-3 py-2 focus-within:border-zinc-500 focus-within:ring-2 focus-within:ring-zinc-100">
                  <textarea
                    ref={textareaRef}
                    value={objective}
                    onChange={handleObjectiveChange}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                        event.preventDefault();
                        handleResearch();
                      }
                    }}
                    placeholder="Ask anything about your knowledge base..."
                    rows={1}
                    maxLength={2000}
                    disabled={isBusy}
                    className="max-h-32 min-h-8 w-full resize-none bg-transparent py-1.5 text-sm leading-5 text-zinc-900 outline-none placeholder:text-zinc-400 disabled:opacity-50"
                  />
                  <button type="button" onClick={handleResearch} disabled={isBusy || objective.trim().length < 3} aria-label="Send research question" className={`${avatar} disabled:opacity-30`}>
                    {isLoading ? <Loader2 size={15} className="animate-spin" /> : <ArrowUp size={17} />}
                  </button>
                </div>
                <p className="mt-1 text-center text-[10px] text-zinc-400">{topK} retrieval chunks · Shift + Enter for new line · Verify important information against sources.</p>
              </div>
            </footer>
          </>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto bg-zinc-50">
            <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6 sm:px-6">
              <div className="rounded-xl border border-zinc-200 bg-white p-5">
                <label htmlFor="autonomous-research-question" className="mb-2 block text-sm font-semibold text-zinc-900">What would you like to investigate?</label>
                <textarea id="autonomous-research-question" value={autonomousQuestion} onChange={(event) => setAutonomousQuestion(event.target.value)} rows={4} maxLength={5000} disabled={autonomousLoading} placeholder="Example: Analyze the cybersecurity risks described in our internal documents and compare them with current industry best practices." className="w-full resize-y rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm leading-6 text-zinc-800 outline-none placeholder:text-zinc-400 focus:border-zinc-500 disabled:opacity-50" />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-zinc-500">{knowledgeBaseName} · {topK} chunks · 5 web results · Threshold 50</p>
                  <button type="button" onClick={handleAutonomousResearch} disabled={autonomousLoading || autonomousQuestion.trim().length < 10} className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40">
                    {autonomousLoading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                    {autonomousLoading ? "Researching..." : "Start autonomous research"}
                  </button>
                </div>
                {autonomousLoading && <p className="mt-4 animate-pulse text-xs text-zinc-500" aria-live="polite">Planning tasks, collecting evidence and preparing the report. This may take a few minutes.</p>}
              </div>
              {autonomousResult ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-zinc-900">Research results</h2>
                    <button type="button" onClick={() => handleCopySummary(autonomousResult)} className={`${outlineButton} bg-white`}>
                      <Copy size={13} />
                      Copy summary
                    </button>
                  </div>
                  <AutonomousReport result={autonomousResult} />
                </>
              ) : (
                !autonomousLoading && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {steps.map(({ title, description, Icon }) => (
                      <div key={title} className="rounded-xl border border-zinc-200 bg-white p-4">
                        <Icon size={17} className="text-zinc-700" />
                        <h3 className="mt-3 text-xs font-semibold text-zinc-900">{title}</h3>
                        <p className="mt-1 text-[11px] leading-5 text-zinc-500">{description}</p>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </section>
      {selectedSource && isConversational && <SourcePreviewPanel source={selectedSource} knowledgeBaseId={knowledgeBaseId} onClose={() => setSelectedSource(null)} />}
      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={() => setToast((previous) => ({ ...previous, isVisible: false }))} />
    </div>
  );
}
const priorityStyles: Record<string, string> = { high: "bg-red-50 text-red-700", medium: "bg-amber-50 text-amber-700" };
const typeStyles: Record<string, string> = { internal: "bg-blue-50 text-blue-700", web: "bg-emerald-50 text-emerald-700", both: "bg-violet-50 text-violet-700" };
const badgeClass = "rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize";
function AutonomousReport({ result }: { result: ResearchResponse }) {
  const report = result.final_report;
  const summary = result.execution_summary;
  const metrics = [
    { label: "Research tasks", value: summary.total_tasks, icon: <ListChecks size={15} /> },
    { label: "Collected evidence", value: summary.total_collected_evidence, icon: <Database size={15} /> },
    { label: "Relevant evidence", value: summary.total_relevant_evidence, icon: <Check size={15} /> },
    { label: "Synthesis sources", value: summary.total_synthesis_sources, icon: <BookOpen size={15} /> },
  ];
  return (
    <div className="space-y-4">
      <Section title="Executive summary" icon={<Check size={16} className="text-emerald-600" />}>
        <p className="text-xs font-medium text-zinc-500">{result.research_objective}</p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-800">{report.executive_summary}</p>
      </Section>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="bg-white p-3">
            <div className="flex items-center justify-between gap-2 text-zinc-400">
              <span className="text-[11px] text-zinc-500">{metric.label}</span>
              {metric.icon}
            </div>
            <p className="mt-1 text-xl font-semibold text-zinc-900">{metric.value}</p>
          </div>
        ))}
      </div>
      <Section title="Research plan" icon={<BrainCircuit size={16} />}>
        <div className="divide-y divide-zinc-100">
          {result.research_plan.map((task) => (
            <div key={task.task_id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-medium text-zinc-900">{task.task_id}. {task.title}</h4>
                <div className="flex gap-2">
                  <span className={`${badgeClass} ${typeStyles[task.research_type] ?? "bg-zinc-100 text-zinc-600"}`}>{task.research_type}</span>
                  <span className={`${badgeClass} ${priorityStyles[task.priority] ?? "bg-zinc-100 text-zinc-600"}`}>{task.priority}</span>
                </div>
              </div>
              <p className="mt-1 text-xs leading-5 text-zinc-600">{task.description}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Key findings" icon={<Lightbulb size={16} />} count={report.key_findings.length}>
        {report.key_findings.length === 0 && <Empty message="No key findings were returned." />}
        <div className="divide-y divide-zinc-100">
          {report.key_findings.map((finding, index) => (
            <div key={`${finding.title}-${index}`} className="py-3 first:pt-0 last:pb-0">
              <h4 className="text-sm font-semibold text-zinc-900">{index + 1}. {finding.title}</h4>
              <p className="mt-1 text-sm leading-6 text-zinc-700">{finding.claim}</p>
              <p className="mt-1 text-xs leading-5 text-zinc-500">{finding.explanation}</p>
              <EvidenceTags ids={finding.supporting_evidence_ids} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Recommendations" icon={<Target size={16} />} count={report.recommendations.length}>
        {report.recommendations.length === 0 && <Empty message="No recommendations were returned." />}
        <div className="space-y-3">
          {report.recommendations.map((item, index) => (
            <div key={`${item.recommendation}-${index}`} className="rounded-lg bg-zinc-50 p-3">
              <h4 className="text-sm font-semibold text-zinc-900">{index + 1}. {item.recommendation}</h4>
              <p className="mt-1 text-xs leading-5 text-zinc-600">{item.rationale}</p>
              <EvidenceTags ids={item.supporting_evidence_ids} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Knowledge gaps" icon={<AlertTriangle size={16} className="text-amber-600" />}>
        {report.knowledge_gaps.length === 0 && <Empty message="No knowledge gaps were identified." />}
        <ul className="list-disc space-y-1 pl-4 marker:text-amber-500">
          {report.knowledge_gaps.map((gap, index) => (
            <li key={`${gap}-${index}`} className="text-sm leading-6 text-zinc-700">{gap}</li>
          ))}
        </ul>
      </Section>
      <Section title="Conflicting evidence" icon={<AlertTriangle size={16} className="text-orange-500" />}>
        {report.conflicting_evidence.length === 0 && <Empty message="No conflicting evidence was identified." />}
        <div className="space-y-3">
          {report.conflicting_evidence.map((conflict, index) => (
            <div key={`${conflict.description}-${index}`} className="rounded-lg border border-orange-100 bg-orange-50/50 p-3">
              <p className="text-sm leading-6 text-zinc-700">{conflict.description}</p>
              <EvidenceTags ids={conflict.evidence_ids} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Research sources" icon={<Database size={16} />} count={report.total_sources}>
        {report.sources.length === 0 && <Empty message="No sources were returned." />}
        <div className="divide-y divide-zinc-100">
          {report.sources.map((source) => (
            <div key={source.evidence_id} className="flex min-w-0 gap-3 py-3 first:pt-0 last:pb-0">
              <span className="mt-0.5 shrink-0 text-zinc-500">{source.source_type === "web" ? <Globe size={15} /> : <FileSearch size={15} />}</span>
              <div className="min-w-0 flex-1 wrap-break-word">
                <p className="text-[10px] font-semibold uppercase text-zinc-400">{source.source_type === "web" ? "Web source" : "Internal document"} · {source.evidence_id}</p>
                <p className="mt-1 text-xs font-medium text-zinc-800">{source.title || source.source_label || "Untitled source"}</p>
                {source.source_label && source.title && <p className="mt-1 text-[11px] text-zinc-500">{source.source_label}</p>}
                {source.source_type === "web" && isSafeHttpUrl(source.url) && (
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-900">
                    Open source
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Expected output" icon={<ListChecks size={16} />}>
        <p className="text-xs leading-5 text-zinc-600">{result.expected_output}</p>
      </Section>
    </div>
  );
}
function Section({ title, icon, count, children }: { title: string; icon: ReactNode; count?: number; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-900">
        {icon}
        {title}
        {count !== undefined && <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-600">{count}</span>}
      </h3>
      {children}
    </section>
  );
}
function EvidenceTags({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <span key={id} className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600">{id}</span>
      ))}
    </div>
  );
}
function Empty({ message }: { message: string }) {
  return <p className="text-xs text-zinc-500">{message}</p>;
}
function isSafeHttpUrl(value: string | null): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}