"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useConversations } from "@/hooks/use-conversations";
import { ConversationList } from "@/components/messages/conversation-list";
import { MessageThread } from "@/components/messages/message-thread";
import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ConversationSummary } from "shared/src/types";

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const conversationParam = searchParams.get("conversation");
  const { data } = useConversations();
  const [activeConversation, setActiveConversation] = useState<ConversationSummary | null>(null);

  useEffect(() => {
    if (conversationParam && data?.data) {
      const found = data.data.find((c) => c.id === conversationParam);
      if (found) setActiveConversation(found);
    }
  }, [conversationParam, data?.data]);

  return (
    <div className="mx-auto h-[calc(100vh-3.5rem-5.5rem)] max-w-5xl lg:h-[calc(100vh-3.5rem)]">
      <div className="flex h-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {/* Sidebar — hidden on mobile when thread is open */}
        <div
          className={cn(
            "w-full shrink-0 border-r border-stone-100 sm:w-80",
            activeConversation ? "hidden sm:flex sm:flex-col" : "flex flex-col"
          )}
        >
          <ConversationList
            activeId={activeConversation?.id ?? null}
            onSelect={(conv) => setActiveConversation(conv)}
          />
        </div>

        {/* Thread panel */}
        <div
          className={cn(
            "flex-1 min-w-0",
            activeConversation ? "flex flex-col" : "hidden sm:flex sm:flex-col"
          )}
        >
          {activeConversation ? (
            <MessageThread
              conversation={activeConversation}
              onBack={() => setActiveConversation(null)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-stone-100">
                <MessageSquare className="h-7 w-7 text-stone-400" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-stone-700">Your Messages</p>
                <p className="mt-1 text-sm text-stone-400">
                  Select a conversation to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
