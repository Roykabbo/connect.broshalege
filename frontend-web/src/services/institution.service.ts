import apiClient from "@/lib/api-client";
import { AxiosError } from "axios";
import type {
  ApiResponse,
  InstitutionDetail,
  InstitutionSummary,
  InstitutionStructure,
  InstitutionType,
  PaginationMeta,
} from "shared/src/types";

interface CreateInstitutionPayload {
  name: string;
  type: InstitutionType;
  country: string;
  city: string;
  contact_email: string;
  website?: string;
  description?: string;
}

export const institutionService = {
  async getMyInstitution(): Promise<InstitutionDetail | null> {
    try {
      const { data } = await apiClient.get<ApiResponse<InstitutionDetail>>(
        "/v1/institutions/me"
      );
      return data.data!;
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  async create(payload: CreateInstitutionPayload) {
    const { data } = await apiClient.post<ApiResponse<InstitutionDetail>>(
      "/v1/institutions",
      payload
    );
    return data.data!;
  },

  async getById(id: string) {
    const { data } = await apiClient.get<ApiResponse<InstitutionDetail>>(
      `/v1/institutions/${id}`
    );
    return data.data!;
  },

  async search(params: { q?: string; type?: string; page?: number }) {
    const { data } = await apiClient.get<
      ApiResponse<InstitutionSummary[]> & { meta: PaginationMeta }
    >("/v1/institutions", { params });
    return { data: data.data!, meta: data.meta! };
  },

  async updateStructure(id: string, structure: InstitutionStructure) {
    const { data } = await apiClient.patch<ApiResponse<InstitutionDetail>>(
      `/v1/institutions/${id}/structure`,
      { structure }
    );
    return data.data!;
  },

  async update(id: string, payload: { name?: string; description?: string; website?: string; city?: string; country?: string; contact_email?: string }) {
    const { data } = await apiClient.patch<ApiResponse<InstitutionDetail>>(
      `/v1/institutions/${id}`,
      payload
    );
    return data.data!;
  },

  async updateLogo(id: string, file: File) {
    const formData = new FormData();
    formData.append("logo", file);
    const { data } = await apiClient.patch<ApiResponse<InstitutionDetail>>(
      `/v1/institutions/${id}/logo`,
      formData
    );
    return data.data!;
  },
};
