"use client";
import { useMemo, useState } from "react";
import { Search, FileText, File, FileType, Download, Trash2, MoreVertical, RefreshCw } from "lucide-react";
import type { Document, DocumentFileType, DocumentStatus } from "@/types/document";
interface DocumentTableProps {
  documents: Document[];
  isLoading: boolean;
  onDownload: (document: Document) => void;
  onDelete: (document: Document) => void;
}
type FileFilter = "ALL" | DocumentFileType;
type StatusFilter = "ALL" | DocumentStatus;
export default function DocumentTable({ documents, isLoading, onDownload, onDelete }: DocumentTableProps) {
  const [search, setSearch] = useState("");
  const [fileFilter, setFileFilter] = useState<FileFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const matchesSearch = document.original_filename.toLowerCase().includes(search.toLowerCase());
      const matchesFileType = fileFilter === "ALL" || document.file_type === fileFilter;
      const matchesStatus = statusFilter === "ALL" || document.status === statusFilter;
      return matchesSearch && matchesFileType && matchesStatus;
    });
  }, [documents, search, fileFilter, statusFilter]);
  const formatFileSize = (size: number) => {
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  const getFileIcon = (type: DocumentFileType) => {
    switch (type) {
      case "PDF":
        return <FileType className="h-4 w-4 shrink-0 text-zinc-500" />;
      case "DOCX":
        return <FileText className="h-4 w-4 shrink-0 text-zinc-500" />;
      default:
        return <File className="h-4 w-4 shrink-0 text-zinc-500" />;
    }
  };
  const getStatusStyle = (status: DocumentStatus) => {
    switch (status) {
      case "READY":
        return "bg-green-50 text-green-700";
      case "PROCESSING":
        return "bg-orange-50 text-orange-700";
      case "FAILED":
        return "bg-red-50 text-red-700";
      default:
        return "bg-zinc-100 text-zinc-600";
    }
  };
  const filterClass =
    "h-8 rounded-md border border-zinc-300 bg-white px-2 text-[13px] font-medium text-zinc-700 outline-none scheme-light focus:border-zinc-900";
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 p-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Documents</h2>
          <p className="mt-1 text-sm text-zinc-600">Manage documents uploaded to this Knowledge Base.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search documents..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-8 w-full rounded-md border border-zinc-300 bg-white pl-8 pr-3 text-[13px] text-zinc-900 outline-none scheme-light placeholder:text-zinc-500 focus:border-zinc-900 sm:w-52"
            />
          </div>
          <select
            value={fileFilter}
            onChange={(event) => setFileFilter(event.target.value as FileFilter)}
            className={filterClass}
          >
            <option value="ALL">All file types</option>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="TXT">TXT</option>
          </select>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            className={filterClass}
          >
            <option value="ALL">All statuses</option>
            <option value="UPLOADED">Uploaded</option>
            <option value="PROCESSING">Processing</option>
            <option value="READY">Ready</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-100 text-[13px] text-zinc-600">
            <tr>
              <th className="px-4 py-2.5 font-medium">Document</th>
              <th className="px-4 py-2.5 font-medium">File Type</th>
              <th className="px-4 py-2.5 font-medium">File Size</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Uploaded</th>
              <th className="px-4 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <RefreshCw className="mx-auto h-5 w-5 animate-spin text-zinc-500" />
                  <p className="mt-2 text-sm text-zinc-500">Loading documents...</p>
                </td>
              </tr>
            ) : filteredDocuments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <FileText className="mx-auto h-7 w-7 text-zinc-400" />
                  <p className="mt-3 text-sm font-semibold text-zinc-900">No documents found</p>
                  <p className="mt-1 text-[13px] text-zinc-500">Try another search or upload a document.</p>
                </td>
              </tr>
            ) : (
              filteredDocuments.map((document) => (
                <tr key={document.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      {getFileIcon(document.file_type)}
                      <div className="min-w-0">
                        <p className="max-w-xs truncate text-zinc-900">{document.original_filename}</p>
                        <p className="font-mono text-xs text-zinc-500">{document.id.slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-zinc-500">{document.file_type}</td>
                  <td className="whitespace-nowrap px-4 py-2 text-zinc-600">{formatFileSize(document.file_size)}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[13px] font-medium lowercase first-letter:uppercase ${getStatusStyle(
                        document.status
                      )}`}
                    >
                      {document.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 text-zinc-500">{formatDate(document.created_at)}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onDownload(document)}
                        title="Download document"
                        className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                      >
                        <Download size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(document)}
                        title="Delete document"
                        className="rounded-md p-1.5 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {!isLoading && (
        <div className="border-t border-zinc-200 px-4 py-3">
          <p className="text-[13px] text-zinc-500">
            Showing {filteredDocuments.length} of {documents.length} documents
          </p>
        </div>
      )}
    </div>
  );
}