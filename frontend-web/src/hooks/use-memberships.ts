"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { membershipService } from "@/services/membership.service";
import { toast } from "sonner";
import { AxiosError } from "axios";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useMyMemberships(status?: string) {
  return useQuery({
    queryKey: ["myMemberships", status],
    queryFn: () => membershipService.getMyMemberships(status),
  });
}

export function useInstitutionMemberships(
  institutionId: string | undefined,
  params: { status?: string; page?: number }
) {
  return useQuery({
    queryKey: ["institutionMemberships", institutionId, params],
    queryFn: () => membershipService.getInstitutionMemberships(institutionId!, params),
    enabled: !!institutionId,
  });
}

export function useCreateMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: membershipService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myMemberships"] });
      toast.success("Membership request submitted");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ membershipId, ...payload }: { membershipId: string; action: "APPROVE" | "REJECT"; rejection_reason?: string }) =>
      membershipService.updateMembership(membershipId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institutionMemberships"] });
      queryClient.invalidateQueries({ queryKey: ["myInstitution"] });
      toast.success("Membership updated");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useRemoveMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (membershipId: string) => membershipService.removeMember(membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institutionMemberships"] });
      queryClient.invalidateQueries({ queryKey: ["myInstitution"] });
      toast.success("Member removed");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
