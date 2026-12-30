import api from "@/services/api";
import type { Conversation, ConversationDetail, ConversationListResponse, CreateConversationRequest, UpdateConversationRequest, ConversationMessage,} from "@/types/conversation";

import type { AskRequest, AskResponse } from "@/types/rag";

export const createConversation = async ( data: CreateConversationRequest): Promise<Conversation> => {
  const response = await api.post<Conversation>( "/conversations", data );
  return response.data;
};


export const getConversations = async (skip = 0,limit = 20): Promise<ConversationListResponse> => {
  const response = await api.get<ConversationListResponse>("/conversations",{ params: { skip, limit } } );
  return response.data;
};


export const getConversation = async ( conversationId: string): Promise<ConversationDetail> => {
  const response = await api.get<ConversationDetail>( `/conversations/${conversationId}`);
  return response.data;
};


export const updateConversation = async ( conversationId: string, data: UpdateConversationRequest): Promise<Conversation> => {
  const response = await api.patch<Conversation>(`/conversations/${conversationId}`,data);
  return response.data;
};


export const deleteConversation = async ( conversationId: string): Promise<void> => {
  await api.delete(`/conversations/${conversationId}`);
};


export const askConversation = async (conversationId: string,data: AskRequest): Promise<AskResponse> => {
  const response = await api.post<AskResponse>( `/conversations/${conversationId}/ask`, data,{
    timeout: 120000, // 120 seconds
  });
  return response.data;
};


export const getConversationMessages = async (conversationId: string): Promise<ConversationMessage[]> => {
  const response = await api.get<ConversationMessage[]>(`/messages/${conversationId}`);
  return response.data;
};
