import api from "@/services/api";

export interface EvaluationDocument {
  id: string;
  filename: string;
  file_type: string;
  status: string;
  file_size: number;
  created_at: string;
}

export interface EvaluationDataset {
  id: string;
  organization_id: string;
  knowledge_base_id: string;
  document_id: string;
  created_by: string | null;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface EvaluationCase {
  id: string;
  dataset_id: string;
  query: string;
  relevant_chunk_ids: string[];
  relevance_scores: Record<string, number>;
  created_at: string;
  updated_at: string;
}

export interface CreateEvaluationDatasetRequest {
  name: string;
  description?: string | null;
}

export interface CreateEvaluationCaseRequest {
  query: string;
  relevant_chunk_ids: string[];
  relevance_scores: Record<string, number>;
}

export interface UpdateEvaluationCaseRequest {
  query?: string;
  relevant_chunk_ids?: string[];
  relevance_scores?: Record<string, number>;
}

export interface EvaluationMetrics {
  precision_at_k: number;
  recall_at_k: number;
  mrr: number;
  ndcg_at_k: number;
}

export interface EvaluationQueryResult {
  case_id: string;
  query: string;
  retrieved_count: number;
  retrieved_chunk_ids: string[];
  metrics: EvaluationMetrics;
}

export interface EvaluationResponse {
  dataset_id: string;
  document_id: string;
  total_queries: number;
  k: number;
  metrics: EvaluationMetrics;
  results: EvaluationQueryResult[];
}

export interface EvaluationRunResponse {
  success: boolean;
  document: {
    id: string;
    filename: string;
  };
  evaluation: EvaluationResponse;
}


const evaluationService = {
  async getDocuments(knowledgeBaseId: string) {
    const response = await api.get(`/knowledge-bases/${knowledgeBaseId}/evaluation/documents`);
    return response.data;
  },

  // Create evaluation dataset
  async createDataset( knowledgeBaseId: string, documentId: string, data: CreateEvaluationDatasetRequest ): Promise<EvaluationDataset> {
    const response = await api.post( `/knowledge-bases/${knowledgeBaseId}/evaluation/documents/${documentId}/datasets`,
      data
    );
    return response.data;
  },

  // Get datasets for document
  async getDatasets( knowledgeBaseId: string, documentId: string): Promise<EvaluationDataset[]> {
    const response = await api.get( `/knowledge-bases/${knowledgeBaseId}/evaluation/documents/${documentId}/datasets`);
    return response.data;
  },

  // Create evaluation question
  async createCase( knowledgeBaseId: string, datasetId: string, data: CreateEvaluationCaseRequest): Promise<EvaluationCase> {
    const response = await api.post( `/knowledge-bases/${knowledgeBaseId}/evaluation/datasets/${datasetId}/cases`, data );
    return response.data;
  },

  // Get evaluation questions
  async getCases( knowledgeBaseId: string, datasetId: string): Promise<EvaluationCase[]> {
    const response = await api.get( `/knowledge-bases/${knowledgeBaseId}/evaluation/datasets/${datasetId}/cases`);
    return response.data;
  },

  // Update evaluation question
  async updateCase(  knowledgeBaseId: string,  datasetId: string,  caseId: string,  data: UpdateEvaluationCaseRequest): Promise<EvaluationCase> {
    const response = await api.patch(`/knowledge-bases/${knowledgeBaseId}/evaluation/datasets/${datasetId}/cases/${caseId}`, data );
    return response.data;
  },

  // Delete evaluation question
  async deleteCase( knowledgeBaseId: string,datasetId: string,caseId: string): Promise<void> {
    await api.delete( `/knowledge-bases/${knowledgeBaseId}/evaluation/datasets/${datasetId}/cases/${caseId}`);
  },

  // Run dynamic evaluation
  async runEvaluation( knowledgeBaseId: string, documentId: string, datasetId: string, k: number = 5): Promise<EvaluationRunResponse> {
    const response = await api.post( `/knowledge-bases/${knowledgeBaseId}/evaluation/run`, null,
      {
        params: {
          document_id: documentId,
          dataset_id: datasetId,
          k,
        },
      }
    );
    return response.data;
  },
};

export default evaluationService;
