"use client";

import { useEffect, useRef } from "react";
import { useMessages } from "@/hooks/use-messages";
import { useSocket } from "@/providers/socket-provider";
import { useAuthStore } from "@/stores/auth-store";
import { useMessageStore } from "@/stores/message-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageInput } from "./message-input";
import { AttachmentGallery } from "@/components/posts/attachment-gallery";
import { ArrowLeft, Check, CheckCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFileUrl } from "@/lib/utils/get-file-url";
import Link from "next/link";
import type { ConversationSummary, MessageDetail } from "shared/src/types";

function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(date: string): string {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

interface MessageThreadProps {
  conversation: ConversationSummary;
  onBack?: () => void;
}

export function MessageThread({ conversation, onBack }: MessageThreadProps) {
  const { user } = useAuthStore();
  const { socket } = useSocket();
  const { typingUsers } = useMessageStore();
  const { data, isLoading } = useMessages(conversation.id);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const other = conversation.other_participant;
  const receiverId = other.id;
  const typingKey = `${conversation.id}:${receiverId}`;
  const isOtherTyping = typingUsers[typingKey];

  useEffect(() => {
    if (!socket) return;
    const { setTyping } = useMessageStore.getState();
    const handleStart = ({ conversationId, userId }: { conversationId: string; userId: string }) =>
      setTyping(conversationId, userId, true);
    const handleStop = ({ conversationId, userId }: { conversationId: string; userId: string }) =>
      setTyping(conversationId, userId, false);
    socket.on("typing:start", handleStart);
    socket.on("typing:stop", handleStop);
    return () => {
      socket.off("typing:start", handleStart);
      socket.off("typing:stop", handleStop);
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.data]);

  const messages = data?.data ?? [];
  let lastDate = "";

  return (
    <div className="flex h-full flex-col bg-stone-50">
      {/* Header */}
      <div className="shrink-0 flex items-center gap-3 border-b border-stone-100 bg-white px-4 py-3">
        {onBack && (
          <button
            onClick={onBack}
            className="shrink-0 lg:hidden h-8 w-8 flex items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <Link href={`/profile/${other.id}`} className="shrink-0">
          <Avatar className="h-9 w-9 hover:opacity-80 transition-opacity">
            <AvatarImage src={getFileUrl(other.profile_picture)} />
            <AvatarFallback className="bg-amber-100 text-amber-700 text-sm font-semibold">
              {other.full_name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/profile/${other.id}`} className="hover:underline">
            <p className="text-sm font-semibold text-stone-900 truncate">{other.full_name}</p>
          </Link>
          {isOtherTyping ? (
            <div className="flex items-center gap-1">
              <span className="text-xs text-amber-600">typing</span>
              <span className="flex gap-0.5 items-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1 w-1 rounded-full bg-amber-500 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </span>
            </div>
          ) : (
            <p className="text-xs text-stone-400">Direct message</p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-stone-300" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-stone-400">
            <p className="text-sm">No messages yet</p>
            <p className="text-xs">Say hello 👋</p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {messages.map((msg: MessageDetail, idx) => {
              const isMine = msg.sender_id === user?.id;
              const msgDate = formatDate(msg.created_at);
              let showDateSep = false;
              if (msgDate !== lastDate) {
                showDateSep = true;
                lastDate = msgDate;
              }

              // Group consecutive messages: only show timestamp gap for first in group
              const prevMsg = messages[idx - 1];
              const nextMsg = messages[idx + 1];
              const isFirstInGroup = !prevMsg || prevMsg.sender_id !== msg.sender_id;
              const isLastInGroup = !nextMsg || nextMsg.sender_id !== msg.sender_id;

              return (
                <div key={msg.id}>
                  {showDateSep && (
                    <div className="flex items-center gap-3 py-4">
                      <div className="flex-1 border-t border-stone-200" />
                      <span className="text-[11px] font-medium text-stone-400 bg-stone-50 px-2">
                        {msgDate}
                      </span>
                      <div className="flex-1 border-t border-stone-200" />
                    </div>
                  )}

                  <div className={cn("flex", isMine ? "justify-end" : "justify-start", isLastInGroup ? "mb-2" : "mb-0.5")}>
                    <div className={cn("max-w-[78%] sm:max-w-[65%]", isMine ? "items-end" : "items-start", "flex flex-col")}>
                      {/* Bubble */}
                      <div
                        className={cn(
                          "px-3.5 py-2.5 text-sm leading-relaxed break-words",
                          isMine
                            ? "bg-amber-600 text-white rounded-2xl rounded-br-sm"
                            : "bg-white border border-stone-200 text-stone-800 rounded-2xl rounded-bl-sm shadow-sm",
                          !isFirstInGroup && isMine && "rounded-tr-sm",
                          !isFirstInGroup && !isMine && "rounded-tl-sm"
                        )}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-1.5">
                            <AttachmentGallery attachments={msg.attachments} />
                          </div>
                        )}
                      </div>

                      {/* Timestamp + read receipts — only on last in group */}
                      {isLastInGroup && (
                        <div className={cn("flex items-center gap-1 mt-1 px-1", isMine ? "justify-end" : "justify-start")}>
                          <span className="text-[10px] text-stone-400">{formatTime(msg.created_at)}</span>
                          {isMine && (
                            msg.is_read
                              ? <CheckCheck className="h-3 w-3 text-amber-500" />
                              : <Check className="h-3 w-3 text-stone-400" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <MessageInput conversationId={conversation.id} receiverId={receiverId} />
    </div>
  );
}
