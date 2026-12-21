export type KnowledgeBaseStatus = "ACTIVE" | "ARCHIVED";

export interface KnowledgeBase {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  status: KnowledgeBaseStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateKnowledgeBaseRequest {
  name: string;
  description?: string | null;
}

export interface UpdateKnowledgeBaseRequest {
  name?: string;
  description?: string | null;
}

export interface KnowledgeBaseListResponse {
  total: number;
  knowledge_bases: KnowledgeBase[];
}