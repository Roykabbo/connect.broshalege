"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { groupService } from "@/services/group.service";
import { useInstitutionStore } from "@/stores/institution-store";
import { toast } from "sonner";
import { AxiosError } from "axios";

function getErrorMsg(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useMyGroup() {
  const activeInstitutionId = useInstitutionStore((s) => s.activeInstitutionId);
  return useQuery({
    queryKey: ["myGroup", activeInstitutionId],
    queryFn: () => groupService.getMyGroup(activeInstitutionId!),
    enabled: !!activeInstitutionId,
  });
}

export function useInstitutionGroups(
  institutionId: string | null | undefined,
  params?: { status?: "ACTIVE" | "ARCHIVED" }
) {
  return useQuery({
    queryKey: ["groups", institutionId, params],
    queryFn: () => groupService.getInstitutionGroups(institutionId!, params),
    enabled: !!institutionId,
  });
}

export function useGroupMembers(
  groupId: string | null,
  params?: { page?: number; limit?: number }
) {
  return useQuery({
    queryKey: ["groupMembers", groupId, params],
    queryFn: () => groupService.getGroupMembers(groupId!, params),
    enabled: !!groupId,
  });
}

export function useAssignCR() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ groupId, userId }: { groupId: string; userId: string }) =>
      groupService.assignCR(groupId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("CR assigned successfully");
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}

export function useRemoveCR() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (groupId: string) => groupService.removeCR(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("CR role removed");
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}

export function useArchiveGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (groupId: string) => groupService.archiveGroup(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      toast.success("Group archived");
    },
    onError: (error) => toast.error(getErrorMsg(error)),
  });
}
