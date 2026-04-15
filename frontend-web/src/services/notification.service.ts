import apiClient from "@/lib/api-client";

export interface Notification {
  id: string;
  type: string;
  title: string;
  content: string;
  related_id?: string | null;
  related_type?: string | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
}

export const notificationService = {
  async getNotifications(params?: {
    page?: number;
    limit?: number;
    unread_only?: boolean;
  }): Promise<{ data: Notification[]; meta: any }> {
    const { data } = await apiClient.get("/v1/notifications", { params });
    return { data: data.data, meta: data.meta };
  },

  async getUnreadCount(): Promise<number> {
    const { data } = await apiClient.get("/v1/notifications/unread-count");
    return data.data.count;
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`/v1/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch("/v1/notifications/read-all");
  },
};
