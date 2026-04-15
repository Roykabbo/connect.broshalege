"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { postService } from "@/services/post.service";
import { toast } from "sonner";
import { AxiosError } from "axios";
import type { VoteType } from "shared/src/types";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useInstitutionPosts(
  institutionId: string | null,
  page: number = 1
) {
  return useQuery({
    queryKey: ["institutionPosts", institutionId, page],
    queryFn: () => postService.getInstitutionPosts(institutionId!, { page }),
    enabled: !!institutionId,
  });
}

export function useUserPosts(
  userId: string,
  institutionId?: string | null,
  page: number = 1
) {
  return useQuery({
    queryKey: ["userPosts", userId, institutionId, page],
    queryFn: () =>
      postService.getUserPosts(userId, {
        institution_id: institutionId ?? undefined,
        page,
      }),
    enabled: !!userId,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: {
      institution_id: string;
      content: string;
      visibility?: "PUBLIC" | "INSTITUTION";
      files?: File[];
    }) => postService.createPost(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institutionPosts"] });
      toast.success("Post created");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postService.deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institutionPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
      toast.success("Post deleted");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useVotePost(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (value: VoteType) => postService.votePost(postId, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institutionPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function usePostComments(postId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["postComments", postId],
    queryFn: () => postService.getComments(postId),
    enabled,
  });
}

export function useCreateComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ content, parent_id }: { content: string; parent_id?: string }) =>
      postService.createComment(postId, content, parent_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["postComments", postId] });
      queryClient.invalidateQueries({ queryKey: ["institutionPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => postService.deleteComment(postId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["postComments", postId] });
      queryClient.invalidateQueries({ queryKey: ["institutionPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useVoteComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, value }: { commentId: string; value: VoteType }) =>
      postService.voteComment(postId, commentId, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["postComments", postId] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
