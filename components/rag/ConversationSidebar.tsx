"use client";

import { useMemo, useState } from "react";
import { Plus, Search, MessageSquare, Trash2, Loader2,} from "lucide-react";
import type { Conversation } from "@/types/conversation";

interface ConversationSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

export default function ConversationSidebar({ conversations,  activeConversationId,  isLoading,  onNewConversation,  onSelectConversation, onDeleteConversation,}: ConversationSidebarProps) {
  const [search, setSearch] = useState("");

  const filteredConversations = useMemo(
    () =>
      conversations.filter((conversation) =>
        conversation.title
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [conversations, search]
  );

  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-zinc-200 bg-white">

      {/* New Research */}
      <div className="border-b border-zinc-200 p-3">
        <button
          type="button"
          onClick={onNewConversation}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
        >
          <Plus size={15} />
          New Research
        </button>

        {/* Search */}
        <div className="mt-3 flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-2">
          <Search size={14} className="text-zinc-400" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search conversations..."
            className="w-full min-w-0 bg-transparent text-xs text-zinc-800 outline-none placeholder:text-zinc-400"
          />
        </div>
      </div>

      {/* Conversation history */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <h3 className="mb-3 px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Recent conversations
        </h3>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2
              size={18}
              className="animate-spin text-zinc-400"
            />
          </div>
        ) : filteredConversations.length === 0 ? (
          <p className="px-1 py-5 text-center text-xs text-zinc-400">
            {search
              ? "No matching conversations."
              : "No conversations yet. Start your first research."}
          </p>
        ) : (
          <div className="space-y-1">
            {filteredConversations.map((conversation) => {
              const isActive =
                activeConversationId === conversation.id;

              return (
                <div
                  key={conversation.id}
                  className={`group flex items-center gap-1 rounded-md transition ${
                    isActive
                      ? "bg-zinc-100"
                      : "hover:bg-zinc-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onSelectConversation(conversation.id)
                    }
                    className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2.5 text-left"
                  >
                    <MessageSquare
                      size={14}
                      className="shrink-0 text-zinc-400"
                    />

                    <span className="truncate text-xs font-medium text-zinc-700">
                      {conversation.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    title="Delete conversation"
                    aria-label={`Delete ${conversation.title}`}
                    onClick={() =>
                      onDeleteConversation(conversation.id)
                    }
                    className="mr-1 rounded p-1.5 text-zinc-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-200 p-3">
        <p className="text-center text-[10px] text-zinc-400">
          Your research conversations are saved securely.
        </p>
      </div>
    </aside>
  );
}
