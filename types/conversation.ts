import type { RAGSource } from "@/types/rag";

export interface Conversation {
  id: string;
  organization_id: string;
  knowledge_base_id: string;
  created_by: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationListResponse {
  total: number;
  conversations: Conversation[];
}

export interface CreateConversationRequest {
  knowledge_base_id: string;
  title?: string;
}

export interface UpdateConversationRequest {
  title: string;
}

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  sources: RAGSource[] | null;
  created_at: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  knowledge_base_id: string;
  messages: ConversationMessage[];
}
