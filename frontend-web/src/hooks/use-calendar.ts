import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  calendarService,
  type CreateInstitutionEventPayload,
  type CreateGroupEventPayload,
} from "@/services/calendar.service";
import { format, startOfMonth, endOfMonth } from "date-fns";

export function useCalendar(
  institutionId: string | null,
  date: Date,
  viewAllGroups = false
) {
  const start = format(startOfMonth(date), "yyyy-MM-dd'T'00:00:00'Z'");
  const end = format(endOfMonth(date), "yyyy-MM-dd'T'23:59:59'Z'");

  return useQuery({
    queryKey: ["calendar", institutionId, start, end, viewAllGroups],
    queryFn: () => calendarService.getCalendar(institutionId!, start, end, viewAllGroups),
    enabled: !!institutionId,
  });
}

export function useCreateInstitutionEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateInstitutionEventPayload) =>
      calendarService.createInstitutionEvent(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calendar"] }),
  });
}

export function useCreateGroupEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGroupEventPayload) =>
      calendarService.createGroupEvent(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calendar"] }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => calendarService.deleteEvent(eventId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["calendar"] }),
  });
}
