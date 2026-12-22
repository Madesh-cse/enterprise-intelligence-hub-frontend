"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {Search,Database,MoreHorizontal,Pencil,Archive,Trash2,CalendarDays,RefreshCw,FolderOpen,} from "lucide-react";
import {KnowledgeBase,KnowledgeBaseStatus,} from "@/types/knowledge-base";

interface KnowledgeBaseTableProps {
  knowledgeBases: KnowledgeBase[];
  isLoading: boolean;
  onEdit: (knowledgeBase: KnowledgeBase) => void;
  onArchive: (knowledgeBase: KnowledgeBase) => void;
  onDelete: (knowledgeBase: KnowledgeBase) => void;
}

export default function KnowledgeBaseTable({
  knowledgeBases,
  isLoading,
  onEdit,
  onArchive,
  onDelete,
}: KnowledgeBaseTableProps) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredKnowledgeBases = useMemo(() => {
    return knowledgeBases.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(searchValue) ||
        (item.description ?? "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [knowledgeBases, search, statusFilter]);

  const getStatusStyle = (status: KnowledgeBaseStatus) => {
    return status === "ACTIVE"
      ? "bg-green-50 text-green-700"
      : "bg-zinc-100 text-zinc-600";
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleManageDocuments = (knowledgeBaseId: string) => {
    setOpenMenuId(null);

    router.push(
      `/dashboard/knowledge-base/${knowledgeBaseId}/documents`
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-zinc-200 bg-white py-20">
        <RefreshCw
          size={18}
          className="mr-2 animate-spin text-zinc-500"
        />
        <span className="text-sm text-zinc-500">
          Loading knowledge bases...
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      {/* Search and Filter */}
      <div className="flex flex-col gap-2 border-b border-zinc-200 p-4 sm:flex-row">
        <div className="relative w-full sm:w-56">
          <Search
            size={15}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search knowledge bases..."
            className="h-8 w-full rounded-md border border-zinc-300 bg-white pl-8 pr-3 text-[13px] text-zinc-900 outline-none scheme-light placeholder:text-zinc-500 focus:border-zinc-900"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-8 rounded-md border border-zinc-300 bg-white px-2 text-[13px] font-medium text-zinc-700 outline-none scheme-light focus:border-zinc-900"
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* Empty State */}
      {filteredKnowledgeBases.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 rounded-md bg-zinc-100 p-3">
            <Database size={22} className="text-zinc-500" />
          </div>

          <h3 className="text-sm font-semibold text-zinc-900">
            No knowledge bases found
          </h3>

          <p className="mt-1 text-[13px] text-zinc-500">
            Try changing your search or status filter.
          </p>
        </div>
      ) : (
        /* Knowledge Base Table */
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-100 text-[13px] text-zinc-600">
              <tr>
                <th className="px-4 py-2.5 font-medium">
                  Knowledge Base
                </th>
                <th className="px-4 py-2.5 font-medium">
                  Description
                </th>
                <th className="px-4 py-2.5 font-medium">
                  Status
                </th>
                <th className="px-4 py-2.5 font-medium">
                  Created
                </th>
                <th className="px-4 py-2.5 font-medium">
                  Last Updated
                </th>
                <th className="px-4 py-2.5 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-200">
              {filteredKnowledgeBases.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-1.5">
                    <div className="flex items-center gap-2">
                      <Database
                        size={15}
                        className="shrink-0 text-zinc-500"
                      />

                      <span className="text-zinc-900">
                        {item.name}
                      </span>
                    </div>
                  </td>

                  <td className="max-w-xs px-4 py-1.5">
                    <p className="truncate text-zinc-600">
                      {item.description || "No description provided"}
                    </p>
                  </td>

                  <td className="px-4 py-1.5">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[13px] font-medium lowercase first-letter:uppercase ${getStatusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-1.5 text-zinc-500">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={14} />
                      {formatDate(item.created_at)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-1.5 text-zinc-500">
                    {formatDate(item.updated_at)}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-1.5 text-right">
                    <div className="relative inline-block">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(
                            openMenuId === item.id ? null : item.id
                          )
                        }
                        className="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
                        aria-label={`Actions for ${item.name}`}
                        aria-expanded={openMenuId === item.id}
                      >
                        <MoreHorizontal size={16} />
                      </button>

                      {openMenuId === item.id && (
                        <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-md border border-zinc-200 bg-white p-1 text-left shadow-lg">

                          {/* Manage Documents */}
                          <button
                            type="button"
                            onClick={() =>
                              handleManageDocuments(item.id)
                            }
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] text-zinc-700 hover:bg-zinc-100"
                          >
                            <FolderOpen size={14} />
                            Manage Documents
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEdit(item);
                            }}
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] text-zinc-700 hover:bg-zinc-100"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          {/* Archive */}
                          {item.status === "ACTIVE" && (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                onArchive(item);
                              }}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] text-orange-700 hover:bg-orange-50"
                            >
                              <Archive size={14} />
                              Archive
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDelete(item);
                            }}
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3">
        <p className="text-[13px] text-zinc-500">
          Showing {filteredKnowledgeBases.length} of{" "}
          {knowledgeBases.length} knowledge bases
        </p>
      </div>
    </div>
  );
}
