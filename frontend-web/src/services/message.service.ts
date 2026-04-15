import apiClient from "@/lib/api-client";
import type {
  ApiResponse,
  MessageDetail,
  PaginationMeta,
} from "shared/src/types";

export const messageService = {
  async getMessages(
    conversationId: string,
    params: { page?: number; limit?: number }
  ) {
    const { data } = await apiClient.get<
      ApiResponse<MessageDetail[]> & { meta: PaginationMeta }
    >(`/v1/conversations/${conversationId}/messages`, { params });
    return { data: data.data!, meta: data.meta! };
  },

  async sendMessage(
    conversationId: string,
    content: string,
    files?: File[]
  ) {
    const formData = new FormData();
    formData.append("content", content);
    if (files) {
      files.forEach((file) => formData.append("files", file));
    }
    const { data } = await apiClient.post<ApiResponse<MessageDetail>>(
      `/v1/conversations/${conversationId}/messages`,
      formData
    );
    return data.data!;
  },

  async deleteMessage(messageId: string) {
    await apiClient.delete(`/v1/conversations/messages/${messageId}`);
  },
};
