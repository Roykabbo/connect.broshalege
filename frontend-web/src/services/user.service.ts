import apiClient from "@/lib/api-client";
import type { ApiResponse, UserProfile } from "shared/src/types";

interface UpdateProfilePayload {
  full_name?: string;
  bio?: string;
  location?: string;
  phone_number?: string;
  date_of_birth?: string;
}

export const userService = {
  async getMe() {
    const { data } = await apiClient.get<ApiResponse<UserProfile>>("/v1/users/me");
    return data.data!;
  },

  async getPublicProfile(userId: string) {
    const { data } = await apiClient.get<ApiResponse>(`/v1/users/${userId}`);
    return data.data!;
  },

  async updateMe(payload: UpdateProfilePayload) {
    const { data } = await apiClient.patch<ApiResponse<UserProfile>>(
      "/v1/users/me",
      payload
    );
    return data.data!;
  },

  async updateProfilePicture(file: File) {
    const formData = new FormData();
    formData.append("profile_picture", file);
    const { data } = await apiClient.patch<ApiResponse>(
      "/v1/users/me/profile-picture",
      formData
    );
    return data.data!;
  },

  async changePassword(payload: { current_password: string; new_password: string }) {
    await apiClient.patch("/v1/users/me/password", payload);
  },
};
