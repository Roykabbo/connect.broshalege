import apiClient from "@/lib/api-client";
import type {
  ApiResponse,
  ConversationSummary,
  PaginationMeta,
} from "shared/src/types";

export const conversationService = {
  async getConversations(params: { page?: number; limit?: number }) {
    const { data } = await apiClient.get<
      ApiResponse<ConversationSummary[]> & { meta: PaginationMeta }
    >("/v1/conversations", { params });
    return { data: data.data!, meta: data.meta! };
  },

  async createConversation(participantId: string) {
    const { data } = await apiClient.post<ApiResponse<ConversationSummary>>(
      "/v1/conversations",
      { participant_id: participantId }
    );
    return data.data!;
  },

  async getUnreadCount() {
    const { data } = await apiClient.get<ApiResponse<{ count: number }>>(
      "/v1/conversations/unread-count"
    );
    return data.data!.count;
  },
};
