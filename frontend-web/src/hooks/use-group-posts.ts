"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { groupPostService } from "@/services/group-post.service";
import { toast } from "sonner";
import { AxiosError } from "axios";

function getErrorMsg(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useGroupPosts(groupId: string | null, page = 1) {
  return useQuery({
    queryKey: ["groupPosts", groupId, page],
    queryFn: () => groupPostService.getPosts(groupId!, page),
    enabled: !!groupId,
  });
}

export function useCreateGroupPost(groupId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { content: string; is_announcement?: boolean }) =>
      groupPostService.createPost(groupId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}

export function useDeleteGroupPost(groupId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) =>
      groupPostService.deletePost(groupId!, postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      toast.success("Post deleted");
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}

export function useToggleLike(groupId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) =>
      groupPostService.toggleLike(groupId!, postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}

export function usePinPost(groupId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, pinOrder }: { postId: string; pinOrder: 1 | 2 | 3 }) =>
      groupPostService.pinPost(groupId!, postId, pinOrder),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      toast.success("Post pinned");
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}

export function useUnpinPost(groupId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) =>
      groupPostService.unpinPost(groupId!, postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groupPosts", groupId] });
      toast.success("Post unpinned");
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}
