"use client";

import { format, isSameDay } from "date-fns";
import { X, Trash2, MapPin, User, BookOpen, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDeleteEvent } from "@/hooks/use-calendar";
import { toast } from "sonner";
import type { CalendarEvent } from "@/services/calendar.service";

const EVENT_TYPE_LABELS: Record<string, string> = {
  HOLIDAY: "Holiday",
  EXAM_PERIOD: "Exam Period",
  UNIVERSITY_EVENT: "University Event",
  DEADLINE: "Deadline",
  NOTICE: "Notice",
  CLASS_SCHEDULED: "Class",
  CLASS_RESCHEDULED: "Rescheduled Class",
  CLASS_CANCELLED: "Cancelled Class",
  ASSIGNMENT_DUE: "Assignment Due",
  EXAM: "Exam",
  CUSTOM: "Custom Event",
};

interface Props {
  event: CalendarEvent;
  onClose: () => void;
  canEdit: boolean;
}

export default function EventDetailSheet({ event, onClose, canEdit }: Props) {
  const deleteEvent = useDeleteEvent();

  const handleDelete = async () => {
    if (!confirm("Delete this event?")) return;
    try {
      await deleteEvent.mutateAsync(event.id);
      toast.success("Event deleted");
      onClose();
    } catch {
      toast.error("Failed to delete event");
    }
  };

  const isHighPriority = event.notification_priority === "HIGH";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg p-6 shadow-xl">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={event.source === "INSTITUTION" ? "secondary" : "default"}>
                {EVENT_TYPE_LABELS[event.event_type] ?? event.event_type}
              </Badge>
              {isHighPriority && (
                <Badge className="bg-red-100 text-red-700 border-red-200">High Priority</Badge>
              )}
            </div>
            <h2 className="text-xl font-bold text-stone-900">{event.title}</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-3 text-sm">
          {/* Time */}
          <div className="flex items-center gap-2 text-stone-600">
            <span className="text-stone-400">🕐</span>
            {event.is_all_day ? (
              <span>
                All day — {format(new Date(event.start_datetime), "MMMM d, yyyy")}
                {event.end_datetime && !isSameDay(new Date(event.start_datetime), new Date(event.end_datetime)) && (
                  <> – {format(new Date(event.end_datetime), "MMMM d, yyyy")}</>
                )}
              </span>
            ) : (
              <span>
                {format(new Date(event.start_datetime), "MMM d, yyyy · h:mm a")}
                {event.end_datetime && ` – ${format(new Date(event.end_datetime), "h:mm a")}`}
              </span>
            )}
          </div>

          {/* Room */}
          {event.room_number && (
            <div className="flex items-center gap-2 text-stone-600">
              <MapPin className="h-4 w-4 text-stone-400" />
              {event.room_number}
            </div>
          )}

          {/* Teacher */}
          {event.teacher_name && (
            <div className="flex items-center gap-2 text-stone-600">
              <User className="h-4 w-4 text-stone-400" />
              {event.teacher_name}
            </div>
          )}

          {/* Subject */}
          {event.subject_name && (
            <div className="flex items-center gap-2 text-stone-600">
              <BookOpen className="h-4 w-4 text-stone-400" />
              {event.subject_name}
            </div>
          )}

          {/* Description */}
          {event.description && (
            <p className="text-stone-600 bg-stone-50 rounded-lg p-3">{event.description}</p>
          )}

          {/* Attachment */}
          {event.attachment_url && (
            <a
              href={event.attachment_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-amber-600 hover:underline"
            >
              <Paperclip className="h-4 w-4" />
              {event.attachment_name ?? "Attachment"}
            </a>
          )}

          {/* Recurring info */}
          {event.is_recurring && event.recurrence_rule && (
            <p className="text-xs text-stone-400">🔁 Recurring event</p>
          )}

          {/* Group / Institution source */}
          <div className="text-xs text-stone-400 pt-1 border-t border-stone-100">
            {event.source === "INSTITUTION"
              ? `Institution-wide · ${event.institution?.name ?? ""}`
              : `Group: ${event.group?.name ?? ""}`}
            {event.creator && ` · by ${event.creator.full_name}`}
          </div>

          {/* Original event reference */}
          {event.original_event && (
            <p className="text-xs text-stone-400">
              Rescheduled from:{" "}
              <span className="font-medium">{event.original_event.title}</span>{" "}
              ({format(new Date(event.original_event.start_datetime), "MMM d")})
            </p>
          )}
        </div>

        {canEdit && (
          <div className="flex justify-end mt-5 pt-4 border-t border-stone-100">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={deleteEvent.isPending}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
              Delete Event
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
