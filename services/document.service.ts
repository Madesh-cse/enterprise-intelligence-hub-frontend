import api from "@/services/api";
import type {Document,DocumentListResponse,} from "@/types/document";

const BASE_URL = "/knowledge-bases";


export const uploadDocument = async (knowledgeBaseId: string,file: File,onProgress?: (percentage: number) => void): Promise<Document> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<Document>(`/knowledge-bases/${knowledgeBaseId}/documents`,formData,
    {
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentage = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          onProgress?.(percentage);
        }
      },
    }
  );

  return response.data;
};



export const getDocuments = async (knowledgeBaseId: string): Promise<DocumentListResponse> => {
  const response = await api.get<DocumentListResponse>(`${BASE_URL}/${knowledgeBaseId}/documents`);
  return response.data;
};

export const getDocumentById = async (knowledgeBaseId: string,documentId: string): Promise<Document> => {
  const response = await api.get<Document>(`${BASE_URL}/${knowledgeBaseId}/documents/${documentId}`);
  return response.data;
};

export const downloadDocument = async (knowledgeBaseId: string,documentId: string,filename: string): Promise<void> => {
  const response = await api.get<Blob>(
    `${BASE_URL}/${knowledgeBaseId}/documents/${documentId}/download`,
    {
      responseType: "blob",
    }
  );

  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

export const deleteDocument = async (knowledgeBaseId: string,documentId: string): Promise<void> => {
  await api.delete(`${BASE_URL}/${knowledgeBaseId}/documents/${documentId}`);
};
