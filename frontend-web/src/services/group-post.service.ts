import apiClient from "@/lib/api-client";

export interface GroupPost {
  id: string;
  group_id: string;
  content: string;
  is_announcement: boolean;
  is_pinned: boolean;
  pin_order?: number | null;
  attachments: string[];
  created_at: string;
  updated_at: string;
  author: {
    id: string;
    full_name: string;
    profile_picture?: string | null;
  };
  _count: {
    comments: number;
    likes: number;
  };
}

export interface GroupPostsData {
  pinned: GroupPost[];
  posts: GroupPost[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const groupPostService = {
  async getPosts(groupId: string, page = 1): Promise<GroupPostsData> {
    const { data } = await apiClient.get(`/v1/groups/${groupId}/posts`, {
      params: { page },
    });
    return data.data;
  },

  async createPost(
    groupId: string,
    payload: { content: string; is_announcement?: boolean }
  ): Promise<GroupPost> {
    const { data } = await apiClient.post(`/v1/groups/${groupId}/posts`, {
      content: payload.content,
      is_announcement: payload.is_announcement ?? false,
    });
    return data.data;
  },

  async deletePost(groupId: string, postId: string): Promise<void> {
    await apiClient.delete(`/v1/groups/${groupId}/posts/${postId}`);
  },

  async toggleLike(
    groupId: string,
    postId: string
  ): Promise<{ liked: boolean }> {
    const { data } = await apiClient.post(
      `/v1/groups/${groupId}/posts/${postId}/like`
    );
    return data.data;
  },

  async pinPost(
    groupId: string,
    postId: string,
    pinOrder: 1 | 2 | 3
  ): Promise<void> {
    await apiClient.patch(
      `/v1/groups/${groupId}/posts/${postId}/pin`,
      { pin_order: pinOrder }
    );
  },

  async unpinPost(groupId: string, postId: string): Promise<void> {
    await apiClient.delete(`/v1/groups/${groupId}/posts/${postId}/pin`);
  },
};
