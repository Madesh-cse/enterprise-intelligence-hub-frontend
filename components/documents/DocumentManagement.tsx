"use client";
import { useCallback, useEffect, useState } from "react";
import {FileText,CloudUpload,RefreshCw,X, AlertTriangle,} from "lucide-react";
import type { Document } from "@/types/document";
import {getDocuments,downloadDocument,deleteDocument,} from "@/services/document.service";
import DocumentUpload from "./DocumentUpload";
import DocumentTable from "./DocumentTable";
import Toast from "@/components/ui/Toast";

interface DocumentManagementProps {
  knowledgeBaseId: string;
  knowledgeBaseName?: string;
}

type ToastType = "success" | "error" | "info";

export default function DocumentManagement({ knowledgeBaseId, knowledgeBaseName,}: DocumentManagementProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] =useState<Document | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [toast, setToast] = useState<{message: string;type: ToastType;} | null>(null);
  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };
  const getErrorMessage = (error: unknown): string => {
    const apiError = error as {
      response?: {
        data?: {
          detail?: string;
          message?: string;
        };
      };
    };

    return (
      apiError?.response?.data?.detail ||
      apiError?.response?.data?.message ||
      "Something went wrong. Please try again."
    );
  };

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getDocuments(knowledgeBaseId);
      setDocuments(response.documents);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsLoading(false);
    }
  }, [knowledgeBaseId]);

  useEffect(() => {
    void fetchDocuments();
  }, [fetchDocuments]);

  // Download document
  const handleDownload = async (document: Document) => {
    try {
      setIsDownloading(true);
      await downloadDocument(
        knowledgeBaseId,
        document.id,
        document.original_filename
      );

      showToast("Document download started.", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsDownloading(false);
    }
  };

  // Open delete confirmation
  const handleDelete = (document: Document) => {
    setSelectedDocument(document);
    setIsDeleteOpen(true);
  };

  // Confirm deletion
  const handleDeleteConfirm = async () => {
    if (!selectedDocument) return;
    try {
      setIsDeleting(true);
      await deleteDocument(
        knowledgeBaseId,
        selectedDocument.id
      );
      setIsDeleteOpen(false);
      setSelectedDocument(null);
      await fetchDocuments();
      showToast("Document deleted successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsDeleting(false);
    }
  };
  // Upload completed
  const handleUploadSuccess = async () => {
    await fetchDocuments();
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-gray-800" />
            <h1 className="text-2xl font-semibold text-gray-900">
              Documents
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {knowledgeBaseName
              ? `Manage documents in ${knowledgeBaseName}.`
              : "Manage documents in your Knowledge Base."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchDocuments()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            <CloudUpload size={17} />
            Upload Document
          </button>
        </div>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">
          Total Documents
        </p>
        <p className="mt-1 text-2xl font-semibold text-gray-900">
          {documents.length}
        </p>
      </div>
      <DocumentTable
        documents={documents}
        isLoading={isLoading}
        onDownload={handleDownload}
        onDelete={handleDelete}
      />
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <DocumentUpload
            knowledgeBaseId={knowledgeBaseId}
            onUploadSuccess={handleUploadSuccess}
            onClose={() => setIsUploadOpen(false)}
          />
        </div>
      )}
      {isDeleteOpen && selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl">

            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-red-50">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isDeleting) {
                    setIsDeleteOpen(false);
                    setSelectedDocument(null);
                  }
                }}
                disabled={isDeleting}
                aria-label="Close dialog"
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              Delete Document?
            </h2>
            <p className="mt-2 wrap-break-words text-sm leading-6 text-gray-600">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-gray-900">
                {selectedDocument.original_filename}
              </span>
              ?
            </p>
            <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
              <p className="text-xs leading-5 text-red-700">
                The stored file and its database metadata will be deleted.
                This action cannot be undone.
              </p>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setIsDeleteOpen(false);
                  setSelectedDocument(null);
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteConfirm}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={!!toast}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
