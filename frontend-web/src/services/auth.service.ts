import apiClient from "@/lib/api-client";
import type { ApiResponse, LoginResponse } from "shared/src/types";

interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  account_type: "STUDENT" | "INSTITUTION";
}

interface ResetPasswordPayload {
  token: string;
  password: string;
}

export const authService = {
  async login(email: string, password: string) {
    const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
      "/v1/auth/login",
      { email, password }
    );
    return data.data!;
  },

  async register(payload: RegisterPayload) {
    const { data } = await apiClient.post<ApiResponse>("/v1/auth/register", payload);
    return data.data;
  },

  async refresh() {
    const { data } = await apiClient.post<
      ApiResponse<{ access_token: string; expires_in: number }>
    >("/v1/auth/refresh");
    return data.data!;
  },

  async logout() {
    await apiClient.post("/v1/auth/logout");
  },

  async forgotPassword(email: string) {
    const { data } = await apiClient.post<ApiResponse>("/v1/auth/forgot-password", {
      email,
    });
    return data.data;
  },

  async resetPassword(payload: ResetPasswordPayload) {
    const { data } = await apiClient.post<ApiResponse>(
      "/v1/auth/reset-password",
      payload
    );
    return data.data;
  },
};
