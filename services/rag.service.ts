import api from "@/services/api";
import type { AskRequest, AskResponse } from "@/types/rag";

export const askKnowledgeBase = async ( knowledgeBaseId: string, data: AskRequest): Promise<AskResponse> => {
  const response = await api.post<AskResponse>(`/knowledge-bases/${knowledgeBaseId}/ask`, data);
  return response.data;
};
