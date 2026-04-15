import apiClient from "@/lib/api-client";

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: string;
  source: "INSTITUTION" | "GROUP";
  start_datetime: string;
  end_datetime?: string;
  is_all_day: boolean;
  is_recurring: boolean;
  recurrence_rule?: string;
  room_number?: string;
  teacher_name?: string;
  subject_name?: string;
  attachment_url?: string;
  attachment_name?: string;
  notification_priority: "NORMAL" | "HIGH";
  institution?: { id: string; name: string } | null;
  group?: { id: string; name: string; department?: string; batch?: string } | null;
  creator?: { id: string; full_name: string };
  original_event?: { id: string; title: string; start_datetime: string } | null;
}

export interface CalendarData {
  events: CalendarEvent[];
  meta: {
    institution_event_count: number;
    group_event_count: number;
    total: number;
    user_group: {
      id: string;
      name: string;
      cr_user?: { id: string; full_name: string; profile_picture?: string } | null;
    } | null;
  };
}

export interface CreateInstitutionEventPayload {
  institution_id: string;
  title: string;
  description?: string;
  event_type: "HOLIDAY" | "EXAM_PERIOD" | "UNIVERSITY_EVENT" | "DEADLINE" | "NOTICE";
  start_datetime: string;
  end_datetime?: string;
  is_all_day?: boolean;
  is_recurring?: boolean;
  recurrence_rule?: string;
  recurrence_end?: string;
  attachment_url?: string;
  attachment_name?: string;
}

export interface CreateGroupEventPayload {
  group_id: string;
  title: string;
  description?: string;
  event_type:
    | "CLASS_SCHEDULED"
    | "CLASS_RESCHEDULED"
    | "CLASS_CANCELLED"
    | "ASSIGNMENT_DUE"
    | "EXAM"
    | "CUSTOM";
  start_datetime: string;
  end_datetime?: string;
  is_all_day?: boolean;
  is_recurring?: boolean;
  recurrence_rule?: string;
  recurrence_end?: string;
  room_number?: string;
  teacher_name?: string;
  subject_name?: string;
  original_event_id?: string;
}

export const calendarService = {
  async getCalendar(
    institutionId: string,
    startDate?: string,
    endDate?: string,
    viewAllGroups?: boolean
  ): Promise<CalendarData> {
    const params: Record<string, string> = { institution_id: institutionId };
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    if (viewAllGroups) params.view = "all_groups";
    const { data } = await apiClient.get("/v1/calendar", { params });
    return data.data;
  },

  async createInstitutionEvent(payload: CreateInstitutionEventPayload): Promise<CalendarEvent> {
    const { data } = await apiClient.post("/v1/calendar/institution", payload);
    return data.data;
  },

  async createGroupEvent(payload: CreateGroupEventPayload): Promise<CalendarEvent> {
    const { data } = await apiClient.post("/v1/calendar/group", payload);
    return data.data;
  },

  async updateEvent(
    eventId: string,
    payload: Partial<CreateGroupEventPayload>
  ): Promise<CalendarEvent> {
    const { data } = await apiClient.patch(`/v1/calendar/${eventId}`, payload);
    return data.data;
  },

  async deleteEvent(eventId: string): Promise<void> {
    await apiClient.delete(`/v1/calendar/${eventId}`);
  },
};
