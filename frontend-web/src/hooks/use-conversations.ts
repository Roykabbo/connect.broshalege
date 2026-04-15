"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { conversationService } from "@/services/conversation.service";
import { useMessageStore } from "@/stores/message-store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { useEffect } from "react";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useConversations(page: number = 1) {
  return useQuery({
    queryKey: ["conversations", page],
    queryFn: () => conversationService.getConversations({ page }),
  });
}

export function useCreateConversation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (participantId: string) =>
      conversationService.createConversation(participantId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      router.push(`/messages?conversation=${data.id}`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUnreadCount() {
  const { setUnreadCount } = useMessageStore();

  const query = useQuery({
    queryKey: ["unreadCount"],
    queryFn: conversationService.getUnreadCount,
    refetchInterval: 30000, // Poll every 30s as fallback
  });

  useEffect(() => {
    if (query.data !== undefined) {
      setUnreadCount(query.data);
    }
  }, [query.data, setUnreadCount]);

  return query;
}
