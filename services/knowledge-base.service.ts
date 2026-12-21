import api from "@/services/api";

import {KnowledgeBase, KnowledgeBaseListResponse, CreateKnowledgeBaseRequest, UpdateKnowledgeBaseRequest,} from "@/types/knowledge-base";

export const createKnowledgeBase = async (data: CreateKnowledgeBaseRequest): Promise<KnowledgeBase> => {
  const response = await api.post<KnowledgeBase>("/knowledge-bases",data);
  return response.data;
};


export const getKnowledgeBases = async (): Promise<KnowledgeBaseListResponse> => {
  const response = await api.get<KnowledgeBaseListResponse>("/knowledge-bases" );
  return response.data;
};


export const getKnowledgeBaseById = async (knowledgeBaseId: string): Promise<KnowledgeBase> => {
  const response = await api.get<KnowledgeBase>(`/knowledge-bases/${knowledgeBaseId}`);
  return response.data;
};

export const updateKnowledgeBase = async ( knowledgeBaseId: string,data: UpdateKnowledgeBaseRequest): Promise<KnowledgeBase> => {
  const response = await api.patch<KnowledgeBase>(`/knowledge-bases/${knowledgeBaseId}`,data);
  return response.data;
};

export const archiveKnowledgeBase = async ( knowledgeBaseId: string): Promise<KnowledgeBase> => {
  const response = await api.patch<KnowledgeBase>(`/knowledge-bases/${knowledgeBaseId}/archive`);
  return response.data;
};

// 6. Delete Knowledge Base
export const deleteKnowledgeBase = async ( knowledgeBaseId: string): Promise<void> => {
  await api.delete(`/knowledge-bases/${knowledgeBaseId}`);
};