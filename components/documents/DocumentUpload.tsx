"use client";
import { useRef, useState } from "react";
import {CloudUpload, FileText, File, FileType, X, LoaderCircle, CheckCircle2,} from "lucide-react";

import { uploadDocument } from "@/services/document.service";
import Toast from "@/components/ui/Toast";

interface DocumentUploadProps {
  knowledgeBaseId: string;
  onUploadSuccess: () => void | Promise<void>;
  onClose?: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt"];

type ToastType = "success" | "error" | "info";

interface ApiErrorResponse {
  detail?: string | Array<{
    msg?: string;
    loc?: Array<string | number>;
  }>;
  message?: string;
}

export default function DocumentUpload({knowledgeBaseId,onUploadSuccess,onClose,}: DocumentUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  // Safely extract backend error messages.
  const getErrorMessage = (error: unknown): string => {
    if (
      typeof error !== "object" ||
      error === null ||
      !("response" in error)
    ) {
      return "Unable to upload document. Please try again.";
    }

    const response = (
      error as {
        response?: {
          data?: ApiErrorResponse;
        };
      }
    ).response;

    const detail = response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item) => {
          const field = item.loc?.at(-1);
          const message = item.msg ?? "Validation error";

          return field ? `${String(field)}: ${message}` : message;
        })
        .join(", ");
    }

    return (
      response?.data?.message ??
      "Unable to upload document. Please try again."
    );
  };

  // Validate selected file.
  const validateFile = (file: File): boolean => {
    const extension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setToast({
        message: "Only PDF, DOCX and TXT files are allowed.",
        type: "error",
      });
      return false;
    }

    if (file.size === 0) {
      setToast({
        message: "Empty files cannot be uploaded.",
        type: "error",
      });
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      setToast({
        message: "File size cannot exceed 10 MB.",
        type: "error",
      });
      return false;
    }

    return true;
  };

  // Handle file selection.
  const handleFileSelection = (file?: File) => {
    if (!file || isUploading) return;

    if (validateFile(file)) {
      setSelectedFile(file);
      setProgress(0);
      setToast(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Drag and drop.
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (isUploading) return;

    if (event.dataTransfer.files.length > 1) {
      setToast({
        message: "Please select one document at a time.",
        type: "error",
      });
      return;
    }

    handleFileSelection(event.dataTransfer.files[0]);
  };

  // Upload document.
  const handleUpload = async () => {
    if (!selectedFile || isUploading) return;

    try {
      setIsUploading(true);
      setProgress(0);
      setToast(null);

      await uploadDocument(
        knowledgeBaseId,
        selectedFile,
        (percentage: number) => {
          setProgress(percentage);
        }
      );

      await onUploadSuccess();

      setToast({
        message: "Document uploaded successfully.",
        type: "success",
      });

      setSelectedFile(null);
      setProgress(0);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error: unknown) {
      setToast({
        message: getErrorMessage(error),
        type: "error",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Format file size.
  const formatFileSize = (size: number) => {
    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  // File icons.
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();

    if (extension === "pdf") {
      return <FileType className="h-6 w-6 text-red-600" />;
    }

    if (extension === "docx") {
      return <FileText className="h-6 w-6 text-blue-600" />;
    }

    return <File className="h-6 w-6 text-gray-600" />;
  };

  return (
    <div className="w-full max-w-xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Upload Document
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add a document to your Knowledge Base.
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            aria-label="Close upload"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        )}
      </div>

      {/* Drag and Drop */}
      <div
        onDragOver={(event) => {
          event.preventDefault();

          if (!isUploading) {
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? "border-black bg-gray-50"
            : "border-gray-300 hover:border-gray-500"
        }`}
      >
        <CloudUpload className="mx-auto mb-3 h-10 w-10 text-gray-500" />

        <p className="text-sm font-semibold text-gray-800">
          Drag and drop your document here
        </p>

        <p className="mt-1 text-xs text-gray-500">
          PDF, DOCX or TXT · Maximum 10 MB
        </p>

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50"
        >
          Browse files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          disabled={isUploading}
          onChange={(event) =>
            handleFileSelection(event.target.files?.[0])
          }
        />
      </div>

      {/* Selected File */}
      {selectedFile && (
        <div className="mt-5 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            {getFileIcon(selectedFile.name)}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900">
                {selectedFile.name}
              </p>

              <p className="text-xs text-gray-500">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>

            {!isUploading && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setProgress(0);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                aria-label="Remove selected file"
                className="rounded-md p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={17} />
              </button>
            )}
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="mt-4">
              <div className="mb-2 flex justify-between text-xs text-gray-500">
                <span>Uploading document...</span>
                <span>{progress}%</span>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-gray-100"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-black transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-6 flex justify-end gap-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <CheckCircle2 size={16} />
              Upload Document
            </>
          )}
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={true}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
