
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";

import type { KnowledgeBase } from "@/types/knowledge-base";
import { getKnowledgeBases } from "@/services/knowledge-base.service";

import evaluationService, {
  type EvaluationDocument,
  type EvaluationDataset,
  type EvaluationCase,
  type EvaluationRunResponse,
} from "@/services/evaluationService";

// Extracted UI components
import EvaluationHeader from "../../../../components/evaluations/EvaluationHeader";
import EvaluationConfiguration from "../../../../components/evaluations/EvaluationConfiguration";
import EvaluationDatasetManager from "../../../../components/evaluations/EvaluationDatasetManager";
import CreateDatasetModal from "../../../../components/evaluations/CreateDatasetModal";
import EvaluationCases from "../../../../components/evaluations/EvaluationCases";
import CreateEvaluationCaseModal from "../../../../components/evaluations/CreateEvaluationCaseModal";
import EvaluationMetrics from "../../../../components/evaluations/EvaluationMetrics";
import RetrievalPerformanceChart from "../../../../components/evaluations/RetrievalPerformanceChart";
import EvaluationResultsTable from "../../../../components/evaluations/EvaluationResultsTable";
import EvaluationSummary from "../../../../components/evaluations/EvaluationSummary";

export default function EvaluationsPage() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] = useState("");
  const [documents, setDocuments] = useState<EvaluationDocument[]>([]);
  const [selectedDocument, setSelectedDocument] = useState("");
  const [datasets, setDatasets] = useState<EvaluationDataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState("");
  const [cases, setCases] = useState<EvaluationCase[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationRunResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [isLoadingDatasets, setIsLoadingDatasets] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Notifications
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Evaluation configuration
  const [k, setK] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [showDatasetForm, setShowDatasetForm] = useState(false);
  const [showCaseForm, setShowCaseForm] = useState(false);

  // Dataset form
  const [datasetName, setDatasetName] = useState("");
  const [datasetDescription, setDatasetDescription] = useState("");

  // Evaluation case form
  const [caseQuery, setCaseQuery] = useState("");
  const [chunkIds, setChunkIds] = useState("");
  const [relevanceScores, setRelevanceScores] = useState("");

  const getErrorMessage = (err: unknown): string => {
    const apiError = err as {
      response?: {
        data?: {
          detail?: string;
          message?: string;
        };
      };
    };

    return (
      apiError.response?.data?.detail ||
      apiError.response?.data?.message ||
      (err instanceof Error ? err.message : "") ||
      "Something went wrong. Please try again."
    );
  };


  const fetchKnowledgeBases = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getKnowledgeBases();

      const active = response.knowledge_bases.filter(
        (item: KnowledgeBase) => item.status === "ACTIVE"
      );

      setKnowledgeBases(active);

      if (active.length > 0) {
        setSelectedKnowledgeBase(active[0].id);
      } else {
        setSelectedKnowledgeBase("");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchKnowledgeBases();
  }, [fetchKnowledgeBases]);

  // FETCH DOCUMENTS
  const fetchDocuments = useCallback(async () => {
    if (!selectedKnowledgeBase) {
      setDocuments([]);
      return;
    }

    try {
      setIsLoadingDocuments(true);
      setError("");

      setDocuments([]);
      setSelectedDocument("");
      setDatasets([]);
      setSelectedDataset("");
      setCases([]);
      setEvaluation(null);

      const response = await evaluationService.getDocuments(
        selectedKnowledgeBase
      );

      setDocuments(response.documents || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingDocuments(false);
    }
  }, [selectedKnowledgeBase]);

  useEffect(() => {
    void fetchDocuments();
  }, [fetchDocuments]);

  // FETCH DATASETS
  const fetchDatasets = useCallback(async () => {
    if (!selectedKnowledgeBase || !selectedDocument) {
      setDatasets([]);
      return;
    }

    try {
      setIsLoadingDatasets(true);
      setError("");

      setDatasets([]);
      setSelectedDataset("");
      setCases([]);
      setEvaluation(null);

      const response = await evaluationService.getDatasets(
        selectedKnowledgeBase,
        selectedDocument
      );

      setDatasets(response);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoadingDatasets(false);
    }
  }, [selectedKnowledgeBase, selectedDocument]);

  useEffect(() => {
    void fetchDatasets();
  }, [fetchDatasets]);

  // FETCH EVALUATION CASES
  const fetchCases = useCallback(async () => {
    if (!selectedKnowledgeBase || !selectedDataset) {
      setCases([]);
      return;
    }

    try {
      setError("");

      const response = await evaluationService.getCases(
        selectedKnowledgeBase,
        selectedDataset
      );

      setCases(response);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [selectedKnowledgeBase, selectedDataset]);

  useEffect(() => {
    void fetchCases();
  }, [fetchCases]);

  // CREATE EVALUATION DATASET
  const handleCreateDataset = async () => {
    if (!datasetName.trim()) {
      setError("Please enter an evaluation dataset name.");
      return;
    }

    if (!selectedKnowledgeBase || !selectedDocument) {
      setError("Select a knowledge base and document first.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const created = await evaluationService.createDataset(
        selectedKnowledgeBase,
        selectedDocument,
        {
          name: datasetName.trim(),
          description: datasetDescription.trim() || null,
        }
      );

      setDatasets((previous) => [created, ...previous]);
      setSelectedDataset(created.id);

      setDatasetName("");
      setDatasetDescription("");
      setShowDatasetForm(false);

      setSuccess("Evaluation dataset created successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  // CREATE EVALUATION CASE
  const handleCreateCase = async () => {
    const ids = chunkIds
      .split(/[\n,]+/)
      .map((id) => id.trim())
      .filter(Boolean);

    const scores: Record<string, number> = {};

    try {
      if (!caseQuery.trim()) {
        setError("Please enter an evaluation question.");
        return;
      }

      if (!selectedKnowledgeBase || !selectedDataset) {
        setError("Select an evaluation dataset first.");
        return;
      }

      for (const entry of relevanceScores.split(/[\n,]+/)) {
        const value = entry.trim();

        if (!value) continue;

        const separator = value.lastIndexOf(":");

        if (separator === -1) {
          throw new Error(
            "Use chunk UUID:score format for relevance scores."
          );
        }

        const id = value.slice(0, separator).trim();
        const score = Number(value.slice(separator + 1).trim());

        if (!ids.includes(id)) {
          throw new Error(
            "Every scored chunk must be included in the relevant chunk IDs."
          );
        }

        if (![1, 2, 3].includes(score)) {
          throw new Error("Relevance scores must be 1, 2, or 3.");
        }

        scores[id] = score;
      }

      if (ids.length === 0) {
        setError("Add at least one relevant chunk UUID.");
        return;
      }

      setIsSaving(true);
      setError("");
      setSuccess("");

      const created = await evaluationService.createCase(
        selectedKnowledgeBase,
        selectedDataset,
        {
          query: caseQuery.trim(),
          relevant_chunk_ids: ids,
          relevance_scores: scores,
        }
      );

      setCases((previous) => [...previous, created]);

      setCaseQuery("");
      setChunkIds("");
      setRelevanceScores("");
      setShowCaseForm(false);

      setEvaluation(null);
      setSuccess("Evaluation question added successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : getErrorMessage(err)
      );
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE EVALUATION CASE
  const handleDeleteCase = async (caseId: string) => {
    try {
      setError("");
      setSuccess("");

      await evaluationService.deleteCase(
        selectedKnowledgeBase,
        selectedDataset,
        caseId
      );

      setCases((previous) =>
        previous.filter((item) => item.id !== caseId)
      );

      setEvaluation(null);
      setSuccess("Evaluation question deleted successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // RUN EVALUATION
  const handleRunEvaluation = async () => {
    if (
      !selectedKnowledgeBase ||
      !selectedDocument ||
      !selectedDataset
    ) {
      setError("Select a knowledge base, document and dataset.");
      return;
    }

    if (cases.length === 0) {
      setError("Add at least one evaluation question before running.");
      return;
    }

    try {
      setIsRunning(true);
      setError("");
      setSuccess("");
      setEvaluation(null);

      const result = await evaluationService.runEvaluation(
        selectedKnowledgeBase,
        selectedDocument,
        selectedDataset,
        k
      );

      setEvaluation(result);
      setSuccess("Evaluation completed successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsRunning(false);
    }
  };

  // DERIVED DATA
  const filteredResults = evaluation?.evaluation.results.filter((item) =>
      item.query.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const metrics = evaluation?.evaluation.metrics;

  const selectedDocumentName = documents.find(
    (document) => document.id === selectedDocument
  )?.filename;

  const selectedDatasetName = datasets.find(
    (dataset) => dataset.id === selectedDataset
  )?.name;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />

        <span className="ml-3 text-sm text-gray-500">
          Loading evaluation workspace...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <EvaluationHeader
        onRefresh={() => void fetchDocuments()}
        isRefreshing={isLoadingDocuments}
        disabled={!selectedKnowledgeBase}
      />
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-red-600" />

            <p className="text-sm text-red-700">
              {error}
            </p>
          </div>

          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4 text-red-500" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-600" />

            <p className="text-sm text-green-700">
              {success}
            </p>
          </div>

          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss success"
          >
            <X className="h-4 w-4 text-green-600" />
          </button>
        </div>
      )}
      <EvaluationConfiguration
        knowledgeBases={knowledgeBases}
        selectedKnowledgeBase={selectedKnowledgeBase}
        onKnowledgeBaseChange={setSelectedKnowledgeBase}
        documents={documents}
        selectedDocument={selectedDocument}
        onDocumentChange={(value) => {
          setSelectedDocument(value);
          setEvaluation(null);
          setSelectedDataset("");
          setDatasets([]);
          setCases([]);
        }}
        datasets={datasets}
        selectedDataset={selectedDataset}
        onDatasetChange={(value) => {
          setSelectedDataset(value);
          setEvaluation(null);
        }}
        k={k}
        onKChange={setK}
        isLoadingDocuments={isLoadingDocuments}
        isLoadingDatasets={isLoadingDatasets}
        isRunning={isRunning}
        canRunEvaluation={
          Boolean(selectedDataset) &&
          cases.length > 0 &&
          documents.find((doc) => doc.id === selectedDocument)?.status ===
            "READY"
        }
        onRunEvaluation={() => void handleRunEvaluation()}
      />
      <EvaluationDatasetManager
        selectedDocument={selectedDocument}
        selectedDocumentName={selectedDocumentName}
        datasets={datasets}
        selectedDataset={selectedDataset}
        isLoadingDatasets={isLoadingDatasets}
        onCreateDataset={() => {
          setError("");
          setShowDatasetForm(true);
        }}
        onSelectDataset={(datasetId) => {
          setSelectedDataset(datasetId);
          setEvaluation(null);
        }}
      />
      <CreateDatasetModal
        isOpen={showDatasetForm}
        datasetName={datasetName}
        datasetDescription={datasetDescription}
        isSaving={isSaving}
        onNameChange={setDatasetName}
        onDescriptionChange={setDatasetDescription}
        onClose={() => setShowDatasetForm(false)}
        onSubmit={() => void handleCreateDataset()}
      />
      <EvaluationCases
        cases={cases}
        selectedDataset={selectedDataset}
        selectedDatasetName={selectedDatasetName}
        onAddQuestion={() => {
          setError("");
          setShowCaseForm(true);
        }}
        onDeleteCase={(caseId) => void handleDeleteCase(caseId)}
      />
      <CreateEvaluationCaseModal
        isOpen={showCaseForm}
        caseQuery={caseQuery}
        chunkIds={chunkIds}
        relevanceScores={relevanceScores}
        isSaving={isSaving}
        onQueryChange={setCaseQuery}
        onChunkIdsChange={setChunkIds}
        onRelevanceScoresChange={setRelevanceScores}
        onClose={() => setShowCaseForm(false)}
        onSubmit={() => void handleCreateCase()}
      />
      <EvaluationMetrics
        metrics={metrics}
        documentName={evaluation?.document.filename}
        isCompleted={Boolean(evaluation)}
      />
      {evaluation && (
        <RetrievalPerformanceChart
          results={evaluation.evaluation.results}
        />
      )}
      <EvaluationResultsTable
        results={filteredResults}
        totalQueries={evaluation?.evaluation.total_queries ?? 0}
        topK={evaluation?.evaluation.k ?? k}
        hasEvaluation={Boolean(evaluation)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      {evaluation && (
        <EvaluationSummary
          documentName={selectedDocumentName}
          datasetName={selectedDatasetName}
          totalQueries={evaluation.evaluation.total_queries}
        />
      )}
    </div>
  );
}
