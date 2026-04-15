"use client";

import { useState } from "react";
import { useConversations } from "@/hooks/use-conversations";
import { useAuthStore } from "@/stores/auth-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Search, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFileUrl } from "@/lib/utils/get-file-url";
import type { ConversationSummary } from "shared/src/types";

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(date).toLocaleDateString();
}

// Deterministic color from name initial
function avatarColor(name: string) {
  const colors = [
    "bg-amber-100 text-amber-700",
    "bg-blue-100 text-blue-700",
    "bg-green-100 text-green-700",
    "bg-purple-100 text-purple-700",
    "bg-rose-100 text-rose-700",
    "bg-teal-100 text-teal-700",
  ];
  return colors[name.charCodeAt(0) % colors.length];
}

interface ConversationListProps {
  activeId: string | null;
  onSelect: (conversation: ConversationSummary) => void;
}

export function ConversationList({ activeId, onSelect }: ConversationListProps) {
  const { data, isLoading } = useConversations();
  const { user } = useAuthStore();
  const [search, setSearch] = useState("");

  const conversations = data?.data ?? [];
  const filtered = search.trim()
    ? conversations.filter((c) =>
        c.other_participant.full_name.toLowerCase().includes(search.toLowerCase())
      )
    : conversations;

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="border-b border-stone-100 px-4 pt-4 pb-3">
        <h2 className="text-base font-bold text-stone-900 mb-3">Messages</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400 pointer-events-none" />
          <input
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full bg-stone-100 py-2 pl-8 pr-4 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-5 w-5 animate-spin text-stone-300" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-2 text-stone-400">
            <MessageSquare className="h-8 w-8 opacity-40" />
            <p className="text-sm">
              {conversations.length === 0 ? "No conversations yet" : "No matches"}
            </p>
          </div>
        ) : (
          filtered.map((conv) => {
            const other = conv.other_participant;
            const isActive = activeId === conv.id;
            const isSender = conv.last_message?.sender_id === user?.id;
            const hasUnread = conv.unread_count > 0;

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv)}
                className={cn(
                  "relative flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                  isActive
                    ? "bg-amber-50"
                    : "hover:bg-stone-50"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full bg-amber-500" />
                )}

                {/* Avatar */}
                <div className="relative shrink-0">
                  <Avatar className="h-11 w-11">
                    <AvatarImage src={getFileUrl(other.profile_picture)} />
                    <AvatarFallback className={cn("text-sm font-semibold", avatarColor(other.full_name))}>
                      {other.full_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-1">
                    <p className={cn("truncate text-sm", hasUnread ? "font-semibold text-stone-900" : "font-medium text-stone-700")}>
                      {other.full_name}
                    </p>
                    {conv.last_message && (
                      <span className={cn("shrink-0 text-[11px]", hasUnread ? "text-amber-600 font-medium" : "text-stone-400")}>
                        {timeAgo(conv.last_message.created_at)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    <p className={cn("truncate text-xs", hasUnread ? "text-stone-600" : "text-stone-400")}>
                      {conv.last_message
                        ? `${isSender ? "You: " : ""}${conv.last_message.content}`
                        : "Start a conversation"}
                    </p>
                    {hasUnread && (
                      <span className="ml-1 shrink-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                        {conv.unread_count > 99 ? "99+" : conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
