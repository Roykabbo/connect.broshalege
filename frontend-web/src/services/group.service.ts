import apiClient from "@/lib/api-client";

export interface Group {
  id: string;
  name: string;
  department: string;
  batch: string;
  status: "ACTIVE" | "ARCHIVED";
  institution_id: string;
  cr_user_id?: string | null;
  cr_user?: {
    id: string;
    full_name: string;
    profile_picture?: string | null;
  } | null;
  member_count: number;
  institution?: { id: string; name: string; logo?: string | null };
  created_at: string;
}

export interface GroupMember {
  id: string;
  user: { id: string; full_name: string; profile_picture?: string | null };
  role: "MEMBER" | "CR";
  joined_at: string;
}

export interface MyGroup extends Group {
  my_role: "MEMBER" | "CR";
}

export const groupService = {
  async getMyGroup(institutionId: string): Promise<MyGroup | null> {
    const { data } = await apiClient.get("/v1/groups/me", {
      params: { institution_id: institutionId },
    });
    return data.data;
  },

  async getInstitutionGroups(
    institutionId: string,
    params?: { status?: "ACTIVE" | "ARCHIVED"; department?: string }
  ): Promise<Group[]> {
    const { data } = await apiClient.get(
      `/v1/institutions/${institutionId}/groups`,
      { params }
    );
    return data.data;
  },

  async getGroup(groupId: string): Promise<Group> {
    const { data } = await apiClient.get(`/v1/groups/${groupId}`);
    return data.data;
  },

  async getGroupMembers(
    groupId: string,
    params?: { page?: number; limit?: number; role?: string }
  ): Promise<{ members: GroupMember[]; meta: any }> {
    const { data } = await apiClient.get(`/v1/groups/${groupId}/members`, { params });
    return { members: data.data, meta: data.meta };
  },

  async assignCR(groupId: string, userId: string): Promise<any> {
    const { data } = await apiClient.patch(`/v1/groups/${groupId}/assign-cr`, { user_id: userId });
    return data.data;
  },

  async removeCR(groupId: string): Promise<any> {
    const { data } = await apiClient.patch(`/v1/groups/${groupId}/remove-cr`);
    return data.data;
  },

  async archiveGroup(groupId: string): Promise<any> {
    const { data } = await apiClient.patch(`/v1/groups/${groupId}/archive`);
    return data.data;
  },
};
