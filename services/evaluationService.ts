import api from "@/services/api";

export interface EvaluationDocument {
  id: string;
  filename: string;
  file_type: string;
  status: string;
  file_size: number;
  created_at: string;
}


export interface EvaluationMetrics {
  precision_at_k: number;
  recall_at_k: number;
  mrr: number;
  ndcg_at_k: number;
}


export interface SingleQuestionEvaluationRequest {
  document_id: string;
  question: string;
  k: number;
}


export interface RetrievalMetrics {
  precision_at_k: number;
  recall_at_k: number;
  mrr: number;
  ndcg_at_k: number;
}

export interface SingleQuestionEvaluationResponse {
  success: boolean;
  document: {
    id: string;
    filename: string;
  };
  question: string;
  document_id: string;
  total_corpus_chunks: number;
  total_relevant_chunks: number;
  retrieved_chunks: number;
  k: number;
  metrics: RetrievalMetrics;
  evaluation_method: string;
  relevance_threshold: number | null;
}


const evaluationService = {
  async getDocuments(knowledgeBaseId: string) {
    const response = await api.get(`/knowledge-bases/${knowledgeBaseId}/evaluation/documents`);
    return response.data;
  },

  // Run single-question RAG evaluation
async runSingleQuestionEvaluation(knowledgeBaseId: string,data: SingleQuestionEvaluationRequest): Promise<SingleQuestionEvaluationResponse> {
  const response = await api.post(`/knowledge-bases/${knowledgeBaseId}/evaluation/run-question`,data,
    {
      timeout: 90000,
    }
  );

  return response.data;
},

};


export default evaluationService;
