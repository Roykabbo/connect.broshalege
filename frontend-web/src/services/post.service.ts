import apiClient from "@/lib/api-client";
import type { ApiResponse, PostSummary, PaginationMeta, CommentDetail, VoteType } from "shared/src/types";

interface CreatePostPayload {
  institution_id: string;
  content: string;
  visibility?: "PUBLIC" | "INSTITUTION";
  files?: File[];
}

export const postService = {
  async createPost(payload: CreatePostPayload) {
    const formData = new FormData();
    formData.append("institution_id", payload.institution_id);
    formData.append("content", payload.content);
    if (payload.visibility) {
      formData.append("visibility", payload.visibility);
    }
    if (payload.files) {
      payload.files.forEach((file) => formData.append("files", file));
    }
    const { data } = await apiClient.post<ApiResponse<PostSummary>>(
      "/v1/posts",
      formData
    );
    return data.data!;
  },

  async getInstitutionPosts(
    institutionId: string,
    params: { page?: number; limit?: number }
  ) {
    const { data } = await apiClient.get<
      ApiResponse<PostSummary[]> & { meta: PaginationMeta }
    >("/v1/posts", {
      params: { institution_id: institutionId, ...params },
    });
    return { data: data.data!, meta: data.meta! };
  },

  async getUserPosts(
    userId: string,
    params: { institution_id?: string; page?: number }
  ) {
    const { data } = await apiClient.get<
      ApiResponse<PostSummary[]> & { meta: PaginationMeta }
    >(`/v1/posts/user/${userId}`, { params });
    return { data: data.data!, meta: data.meta! };
  },

  async deletePost(postId: string) {
    await apiClient.delete(`/v1/posts/${postId}`);
  },

  async votePost(postId: string, value: VoteType) {
    const { data } = await apiClient.post<ApiResponse<{ upvote_count: number; downvote_count: number; user_vote: VoteType | null }>>(
      `/v1/posts/${postId}/vote`,
      { value }
    );
    return data.data!;
  },

  async getComments(postId: string) {
    const { data } = await apiClient.get<ApiResponse<CommentDetail[]>>(`/v1/posts/${postId}/comments`);
    return data.data!;
  },

  async createComment(postId: string, content: string, parent_id?: string) {
    const { data } = await apiClient.post<ApiResponse<CommentDetail>>(`/v1/posts/${postId}/comments`, {
      content,
      parent_id,
    });
    return data.data!;
  },

  async deleteComment(postId: string, commentId: string) {
    await apiClient.delete(`/v1/posts/${postId}/comments/${commentId}`);
  },

  async voteComment(postId: string, commentId: string, value: VoteType) {
    const { data } = await apiClient.post<ApiResponse<{ upvote_count: number; downvote_count: number; user_vote: VoteType | null }>>(
      `/v1/posts/${postId}/comments/${commentId}/vote`,
      { value }
    );
    return data.data!;
  },
};
