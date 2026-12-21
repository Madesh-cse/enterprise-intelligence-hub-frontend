"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Database, X, Loader2 } from "lucide-react";
import { createKnowledgeBase } from "@/services/knowledge-base.service";
const knowledgeBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must contain at least 3 characters.")
    .max(150, "Name cannot exceed 150 characters."),
  description: z.string().max(2000, "Description cannot exceed 2000 characters.").optional(),
});
type KnowledgeBaseFormData = z.infer<typeof knowledgeBaseSchema>;
interface CreateKnowledgeBaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError?: (message: string) => void;
}
export default function CreateKnowledgeBaseModal({ isOpen, onClose, onSuccess, onError }: CreateKnowledgeBaseModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<KnowledgeBaseFormData>({
    resolver: zodResolver(knowledgeBaseSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });
  useEffect(() => {
    if (isOpen) {
      reset({
        name: "",
        description: "",
      });
    }
  }, [isOpen, reset]);
  if (!isOpen) return null;
  const onSubmit = async (data: KnowledgeBaseFormData) => {
    try {
      await createKnowledgeBase({
        name: data.name,
        description: data.description || null,
      });
      reset();
      onSuccess();
      onClose();
    } catch (error) {
      const apiError = error as {
        response?: {
          data?: {
            detail?: string;
            message?: string;
          };
        };
      };
      onError?.(
        apiError.response?.data?.detail ||
          apiError.response?.data?.message ||
          "Unable to create Knowledge Base. Please try again.",
      );
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-100">
              <Database size={16} className="text-zinc-700" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Create Knowledge Base</h2>
              <p className="text-[13px] text-zinc-500">Organize your organization&apos;s knowledge.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 px-5 py-5">
            <div>
              <label className="mb-1 block text-[13px] font-medium text-zinc-900">
                Knowledge Base Name
                <span className="ml-1 text-red-700">*</span>
              </label>
              <input
                {...register("name")}
                placeholder="e.g. Engineering Knowledge"
                disabled={isSubmitting}
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 outline-none scheme-light placeholder:text-zinc-500 focus:border-zinc-900 disabled:bg-zinc-100"
              />
              {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-medium text-zinc-900">Description</label>
              <textarea
                {...register("description")}
                rows={4}
                placeholder="Describe what information this knowledge base will contain..."
                disabled={isSubmitting}
                className="w-full resize-none rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none scheme-light placeholder:text-zinc-500 focus:border-zinc-900 disabled:bg-zinc-100"
              />
              {errors.description && <p className="mt-1 text-xs text-red-700">{errors.description.message}</p>}
            </div>
            <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3">
              <p className="text-xs leading-5 text-zinc-600">
                Your knowledge base will be created within your organization. You can upload documents after creation.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-zinc-200 px-5 py-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 rounded-md border border-zinc-300 bg-white px-3 text-[13px] font-medium text-zinc-900 transition hover:bg-zinc-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-9 items-center gap-2 rounded-md bg-zinc-900 px-3 text-[13px] font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 size={15} className="animate-spin" />}
              {isSubmitting ? "Creating..." : "Create Knowledge Base"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}