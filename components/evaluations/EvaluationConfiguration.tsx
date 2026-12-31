"use client";
import { ChevronDown } from "lucide-react";
import type { KnowledgeBase } from "@/types/knowledge-base";
import type { EvaluationDocument } from "@/services/evaluationService";


interface EvaluationConfigurationProps {
  knowledgeBases: KnowledgeBase[];
  selectedKnowledgeBase: string;
  onKnowledgeBaseChange: (value: string) => void;
  documents: EvaluationDocument[];
  selectedDocument: string;
  onDocumentChange: (value: string) => void;
  k: number;
  onKChange: (value: number) => void;
  isLoadingDocuments: boolean;
}
const selectClass = "w-full appearance-none rounded-md border border-zinc-200 bg-white py-2 pl-3 pr-9 text-sm text-zinc-800 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100 disabled:cursor-not-allowed disabled:bg-zinc-50";
export default function EvaluationConfiguration({ knowledgeBases, selectedKnowledgeBase, onKnowledgeBaseChange, documents, selectedDocument, onDocumentChange, k, onKChange, isLoadingDocuments }: EvaluationConfigurationProps) {
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold text-zinc-900">Configuration</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Knowledge base">
          <select value={selectedKnowledgeBase} onChange={(event) => onKnowledgeBaseChange(event.target.value)} className={selectClass}>
            <option value="">Select knowledge base</option>
            {knowledgeBases.map((kb) => (
              <option key={kb.id} value={kb.id}>{kb.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Document">
          <select value={selectedDocument} onChange={(event) => onDocumentChange(event.target.value)} disabled={!selectedKnowledgeBase || isLoadingDocuments} className={selectClass}>
            <option value="">{isLoadingDocuments ? "Loading documents..." : "Select document"}</option>
            {documents.map((document) => (
              <option key={document.id} value={document.id} disabled={document.status !== "READY"}>
                {document.filename}
                {document.status !== "READY" ? ` (${document.status})` : ""}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Retrieval Top K">
          <select value={k} onChange={(event) => onKChange(Number(event.target.value))} className={selectClass}>
            {[3, 5, 10, 15, 20].map((value) => (
              <option key={value} value={value}>Top {value} chunks</option>
            ))}
          </select>
        </Field>
      </div>
    </section>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-medium text-zinc-600">{label}</span>
      <span className="relative block">
        {children}
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
      </span>
    </label>
  );
}