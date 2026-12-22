export type DocumentStatus =| "UPLOADED"| "PROCESSING"| "READY"| "FAILED";
export type DocumentFileType = "PDF" | "DOCX" | "TXT";

export interface Document {
  id: string;
  organization_id: string;
  knowledge_base_id: string;
  uploaded_by: string | null;
  original_filename: string;
  file_type: DocumentFileType;
  mime_type: string;
  file_size: number;
  status: DocumentStatus;
  created_at: string;
  updated_at: string;
}

export interface DocumentListResponse {
  total: number;
  documents: Document[];
}
