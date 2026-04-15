"use client";

import { useCallback, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageService } from "@/services/message.service";
import { useSocket } from "@/providers/socket-provider";
import { useMessageStore } from "@/stores/message-store";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { AxiosError } from "axios";
import type { MessageDetail } from "shared/src/types";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useMessages(conversationId: string | null, page: number = 1) {
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  const { user } = useAuthStore();

  const query = useQuery({
    queryKey: ["messages", conversationId, page],
    queryFn: () => messageService.getMessages(conversationId!, { page }),
    enabled: !!conversationId,
  });

  // When messages are fetched, the backend auto-marks them as read.
  // Invalidate unread count and conversations to reflect the change.
  useEffect(() => {
    if (query.data && conversationId) {
      queryClient.invalidateQueries({ queryKey: ["unreadCount"] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }
  }, [query.data, conversationId, queryClient]);

  // Listen for new messages via socket
  useEffect(() => {
    if (!socket || !conversationId) return;

    const handleNewMessage = (message: MessageDetail) => {
      if (message.conversation_id !== conversationId) return;

      queryClient.setQueryData(
        ["messages", conversationId, page],
        (old: any) => {
          if (!old) return old;
          // Avoid duplicates
          const exists = old.data.some((m: MessageDetail) => m.id === message.id);
          if (exists) return old;
          return {
            ...old,
            data: [...old.data, message],
          };
        }
      );

      // We're viewing this conversation, so refetch to mark new messages as read
      if (message.receiver_id === user?.id) {
        queryClient.invalidateQueries({
          queryKey: ["messages", conversationId],
        });
      }
    };

    // Listen for read receipts from other user (their messages now show double-check)
    const handleMessagesRead = ({
      conversationId: readConvId,
    }: {
      conversationId: string;
      readBy: string;
    }) => {
      if (readConvId === conversationId) {
        queryClient.invalidateQueries({
          queryKey: ["messages", conversationId],
        });
      }
    };

    socket.on("message:new", handleNewMessage);
    socket.on("messages:read", handleMessagesRead);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("messages:read", handleMessagesRead);
    };
  }, [socket, conversationId, page, queryClient, user?.id]);

  return query;
}

export function useSendMessage(conversationId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      content,
      files,
    }: {
      content: string;
      files?: File[];
    }) => messageService.sendMessage(conversationId!, content, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: messageService.deleteMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useTypingIndicator(
  conversationId: string | null,
  receiverId: string | null
) {
  const { socket } = useSocket();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTyping = useCallback(() => {
    if (!socket || !conversationId || !receiverId) return;
    socket.emit("typing:start", { conversationId, receiverId });

    // Auto-stop after 3 seconds
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      socket.emit("typing:stop", { conversationId, receiverId });
    }, 3000);
  }, [socket, conversationId, receiverId]);

  const stopTyping = useCallback(() => {
    if (!socket || !conversationId || !receiverId) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    socket.emit("typing:stop", { conversationId, receiverId });
  }, [socket, conversationId, receiverId]);

  return { startTyping, stopTyping };
}
