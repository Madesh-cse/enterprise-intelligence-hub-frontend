"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Database, RefreshCw } from "lucide-react";
import type {
  KnowledgeBase,
  UpdateKnowledgeBaseRequest,
} from "@/types/knowledge-base";
import {
  getKnowledgeBases,
  updateKnowledgeBase,
  archiveKnowledgeBase,
  deleteKnowledgeBase,
} from "@/services/knowledge-base.service";

import KnowledgeBaseOverview from "./KnowledgeBaseOverview";
import KnowledgeBaseTable from "./KnowledgeBaseTable";
import CreateKnowledgeBaseModal from "./CreateKnowledgeBaseModal";
import EditKnowledgeBaseModal from "./EditKnowledgeBaseModal";
import ArchiveKnowledgeBaseModal from "./ArchiveKnowledgeBaseModal";
import DeleteKnowledgeBaseModal from "./DeleteKnowledgeBaseModal";

import Toast from "@/components/ui/Toast";

type ToastType = "success" | "error" | "info";

interface ToastState {
  message: string;
  type: ToastType;
}

export default function KnowledgeBaseContent() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedKnowledgeBase, setSelectedKnowledgeBase] =
    useState<KnowledgeBase | null>(null);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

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

  // Fetch Knowledge Bases
  const fetchKnowledgeBases = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getKnowledgeBases();
      setKnowledgeBases(response.knowledge_bases);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchKnowledgeBases();
  }, [fetchKnowledgeBases]);

  // Create success callback
  const handleCreateSuccess = async () => {
    await fetchKnowledgeBases();
    showToast("Knowledge Base created successfully.", "success");
  };

  // Edit Knowledge Base
  const handleEdit = (knowledgeBase: KnowledgeBase) => {
    setSelectedKnowledgeBase(knowledgeBase);
    setIsEditOpen(true);
  };

  const handleUpdate = async (data: UpdateKnowledgeBaseRequest) => {
    if (!selectedKnowledgeBase) return;
    try {
      setIsSubmitting(true);
      await updateKnowledgeBase(selectedKnowledgeBase.id, data);
      setIsEditOpen(false);
      setSelectedKnowledgeBase(null);
      await fetchKnowledgeBases();
      showToast("Knowledge Base updated successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Archive Knowledge Base
  const handleArchive = (knowledgeBase: KnowledgeBase) => {
    setSelectedKnowledgeBase(knowledgeBase);
    setIsArchiveOpen(true);
  };
  const handleArchiveConfirm = async () => {
    if (!selectedKnowledgeBase) return;
    try {
      setIsSubmitting(true);
      await archiveKnowledgeBase(selectedKnowledgeBase.id);
      setIsArchiveOpen(false);
      setSelectedKnowledgeBase(null);
      await fetchKnowledgeBases();
      showToast("Knowledge Base archived successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Knowledge Base
  const handleDelete = (knowledgeBase: KnowledgeBase) => {
    setSelectedKnowledgeBase(knowledgeBase);
    setIsDeleteOpen(true);
  };
  const handleDeleteConfirm = async () => {
    if (!selectedKnowledgeBase) return;
    try {
      setIsSubmitting(true);
      await deleteKnowledgeBase(selectedKnowledgeBase.id);
      setIsDeleteOpen(false);
      setSelectedKnowledgeBase(null);
      await fetchKnowledgeBases();
      showToast("Knowledge Base deleted successfully.", "success");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Database className="h-6 w-6 text-blue-600" />

            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Knowledge Base
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Manage your organization's knowledge and information sources.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => void fetchKnowledgeBases()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <Plus size={17} />
            Create Knowledge Base
          </button>
        </div>
      </div>
      <KnowledgeBaseOverview knowledgeBases={knowledgeBases} />
      <KnowledgeBaseTable
        knowledgeBases={knowledgeBases}
        isLoading={isLoading}
        onEdit={handleEdit}
        onArchive={handleArchive}
        onDelete={handleDelete}
      />
      <CreateKnowledgeBaseModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleCreateSuccess}
        onError={(message) => showToast(message, "error")}
      />
      <EditKnowledgeBaseModal
        knowledgeBase={selectedKnowledgeBase}
        isOpen={isEditOpen}
        isSubmitting={isSubmitting}
        onClose={() => {
          if (!isSubmitting) {
            setIsEditOpen(false);
            setSelectedKnowledgeBase(null);
          }
        }}
        onSubmit={handleUpdate}
      />
      <ArchiveKnowledgeBaseModal
        knowledgeBase={selectedKnowledgeBase}
        isOpen={isArchiveOpen}
        isSubmitting={isSubmitting}
        onClose={() => {
          if (!isSubmitting) {
            setIsArchiveOpen(false);
            setSelectedKnowledgeBase(null);
          }
        }}
        onConfirm={handleArchiveConfirm}
      />
      <DeleteKnowledgeBaseModal
        knowledgeBase={selectedKnowledgeBase}
        isOpen={isDeleteOpen}
        isSubmitting={isSubmitting}
        onClose={() => {
          if (!isSubmitting) {
            setIsDeleteOpen(false);
            setSelectedKnowledgeBase(null);
          }
        }}
        onConfirm={handleDeleteConfirm}
      />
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
