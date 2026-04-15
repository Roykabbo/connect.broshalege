import apiClient from "@/lib/api-client";
import type {
  ApiResponse,
  MembershipSummary,
  MembershipRequest,
  PaginationMeta,
} from "shared/src/types";

interface CreateMembershipPayload {
  institution_id: string;
  role: string;
  batch?: string;
  department?: string;
  program?: string;
  student_id?: string;
  enrollment_year?: number;
  graduation_year?: number;
}

interface UpdateMembershipPayload {
  action: "APPROVE" | "REJECT";
  rejection_reason?: string;
}

export const membershipService = {
  async create(payload: CreateMembershipPayload) {
    const { data } = await apiClient.post<ApiResponse<MembershipSummary>>(
      "/v1/memberships",
      payload
    );
    return data.data!;
  },

  async getMyMemberships(status?: string) {
    const { data } = await apiClient.get<ApiResponse<MembershipSummary[]>>(
      "/v1/memberships",
      { params: status ? { status } : {} }
    );
    return data.data!;
  },

  async getInstitutionMemberships(
    institutionId: string,
    params: { status?: string; page?: number; limit?: number }
  ) {
    const { data } = await apiClient.get<
      ApiResponse<MembershipRequest[]> & { meta: PaginationMeta }
    >(`/v1/institutions/${institutionId}/memberships`, { params });
    return { data: data.data!, meta: data.meta! };
  },

  async updateMembership(membershipId: string, payload: UpdateMembershipPayload) {
    const { data } = await apiClient.patch<ApiResponse>(
      `/v1/memberships/${membershipId}`,
      payload
    );
    return data.data;
  },

  async removeMember(membershipId: string) {
    await apiClient.delete(`/v1/memberships/${membershipId}`);
  },
};
