export interface AskRequest {
  question: string;
  top_k?: number;
}

export interface RAGSource {
  source_label: string;
  document_id: string;
  chunk_id: string;
  chunk_index: number;
  distance: number;
}

export interface AskResponse {
  question: string;
  answer: string;
  sources: RAGSource[];
  total_chunks: number;
}
