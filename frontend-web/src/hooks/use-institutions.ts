"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { institutionService } from "@/services/institution.service";
import { toast } from "sonner";
import { AxiosError } from "axios";
import type { InstitutionStructure } from "shared/src/types";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useMyInstitution() {
  return useQuery({
    queryKey: ["myInstitution"],
    queryFn: institutionService.getMyInstitution,
  });
}

export function useSearchInstitutions(q: string) {
  return useQuery({
    queryKey: ["searchInstitutions", q],
    queryFn: () => institutionService.search({ q }),
    enabled: q.length >= 2,
  });
}

export function useCreateInstitution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: institutionService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInstitution"] });
      toast.success("Institution created successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateStructure() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, structure }: { id: string; structure: InstitutionStructure }) =>
      institutionService.updateStructure(id, structure),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInstitution"] });
      toast.success("Structure updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateInstitution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string; name?: string; description?: string; website?: string; city?: string; country?: string; contact_email?: string }) =>
      institutionService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInstitution"] });
      toast.success("Institution updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useUpdateInstitutionLogo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      institutionService.updateLogo(id, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myInstitution"] });
      toast.success("Logo updated successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
