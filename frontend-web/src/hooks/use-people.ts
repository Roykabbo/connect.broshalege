"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import type { ApiResponse, InstitutionMember, PaginationMeta } from "shared/src/types";

interface MembersParams {
  search?: string;
  department?: string;
  role?: string;
  page?: number;
  limit?: number;
}

async function fetchInstitutionMembers(
  institutionId: string,
  params: MembersParams
) {
  const { data } = await apiClient.get<
    ApiResponse<InstitutionMember[]> & { meta: PaginationMeta }
  >(`/v1/institutions/${institutionId}/members`, { params });
  return { data: data.data!, meta: data.meta! };
}

export function useInstitutionMembers(
  institutionId: string | null,
  params: MembersParams = {}
) {
  return useQuery({
    queryKey: ["institutionMembers", institutionId, params],
    queryFn: () => fetchInstitutionMembers(institutionId!, params),
    enabled: !!institutionId,
  });
}
