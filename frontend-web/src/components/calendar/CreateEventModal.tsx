"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateGroupEvent, useCreateInstitutionEvent } from "@/hooks/use-calendar";
import { toast } from "sonner";

const INSTITUTION_EVENT_TYPES = [
  { value: "HOLIDAY", label: "🏖️ Holiday" },
  { value: "EXAM_PERIOD", label: "📝 Exam Period" },
  { value: "UNIVERSITY_EVENT", label: "🏛️ University Event" },
  { value: "DEADLINE", label: "⏰ Deadline" },
  { value: "NOTICE", label: "📢 Notice" },
];

const GROUP_EVENT_TYPES = [
  { value: "CLASS_SCHEDULED", label: "📚 Class Scheduled" },
  { value: "CLASS_RESCHEDULED", label: "🔄 Class Rescheduled" },
  { value: "CLASS_CANCELLED", label: "❌ Class Cancelled" },
  { value: "ASSIGNMENT_DUE", label: "📋 Assignment Due" },
  { value: "EXAM", label: "📝 Exam" },
  { value: "CUSTOM", label: "🎉 Custom" },
];

interface Props {
  userRole: "STUDENT" | "CR" | "ADMIN";
  groupId?: string;
  institutionId: string;
  onClose: () => void;
}

export default function CreateEventModal({ userRole, groupId, institutionId, onClose }: Props) {
  const [eventScope, setEventScope] = useState<"group" | "institution">(
    userRole === "ADMIN" ? "institution" : "group"
  );
  const [form, setForm] = useState({
    title: "",
    description: "",
    event_type: "",
    start_datetime: "",
    end_datetime: "",
    is_all_day: false,
    room_number: "",
    teacher_name: "",
    subject_name: "",
    is_recurring: false,
    recurrence_rule: "",
  });

  const createGroupEvent = useCreateGroupEvent();
  const createInstitutionEvent = useCreateInstitutionEvent();

  const isPending = createGroupEvent.isPending || createInstitutionEvent.isPending;
  const eventTypes = eventScope === "group" ? GROUP_EVENT_TYPES : INSTITUTION_EVENT_TYPES;
  const showClassFields = ["CLASS_SCHEDULED", "CLASS_RESCHEDULED", "CLASS_CANCELLED"].includes(
    form.event_type
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.event_type || !form.start_datetime) {
      toast.error("Title, type, and start time are required");
      return;
    }

    try {
      if (eventScope === "group") {
        if (!groupId) {
          toast.error("No group found. You must be a CR with a group assigned.");
          return;
        }
        await createGroupEvent.mutateAsync({
          group_id: groupId,
          title: form.title,
          description: form.description || undefined,
          event_type: form.event_type as any,
          start_datetime: new Date(form.start_datetime).toISOString(),
          end_datetime: form.end_datetime ? new Date(form.end_datetime).toISOString() : undefined,
          is_all_day: form.is_all_day,
          room_number: form.room_number || undefined,
          teacher_name: form.teacher_name || undefined,
          subject_name: form.subject_name || undefined,
          is_recurring: form.is_recurring,
          recurrence_rule: form.recurrence_rule || undefined,
        });
      } else {
        await createInstitutionEvent.mutateAsync({
          institution_id: institutionId,
          title: form.title,
          description: form.description || undefined,
          event_type: form.event_type as any,
          start_datetime: new Date(form.start_datetime).toISOString(),
          end_datetime: form.end_datetime ? new Date(form.end_datetime).toISOString() : undefined,
          is_all_day: form.is_all_day,
        });
      }
      toast.success("Event created");
      onClose();
    } catch {
      toast.error("Failed to create event");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 shadow-xl max-h-[90vh] overflow-y-auto sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-stone-900">Add Calendar Event</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Scope toggle (admin only) */}
          {userRole === "ADMIN" && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant={eventScope === "institution" ? "default" : "outline"}
                size="sm"
                onClick={() => { setEventScope("institution"); setForm(f => ({ ...f, event_type: "" })); }}
              >
                Institution-wide
              </Button>
              {groupId && (
                <Button
                  type="button"
                  variant={eventScope === "group" ? "default" : "outline"}
                  size="sm"
                  onClick={() => { setEventScope("group"); setForm(f => ({ ...f, event_type: "" })); }}
                >
                  Group
                </Button>
              )}
            </div>
          )}

          <div>
            <Label>Event Type</Label>
            <Select
              value={form.event_type}
              onValueChange={v => setForm(f => ({ ...f, event_type: v }))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select type..." />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map(t => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Title</Label>
            <Input
              className="mt-1"
              placeholder="e.g. Fluid Mechanics"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div>
            <Label>Description (optional)</Label>
            <Textarea
              className="mt-1"
              placeholder="Additional details..."
              rows={2}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label>Start</Label>
              <Input
                type="datetime-local"
                className="mt-1"
                value={form.start_datetime}
                onChange={e => setForm(f => ({ ...f, start_datetime: e.target.value }))}
              />
            </div>
            <div>
              <Label>End (optional)</Label>
              <Input
                type="datetime-local"
                className="mt-1"
                value={form.end_datetime}
                onChange={e => setForm(f => ({ ...f, end_datetime: e.target.value }))}
              />
            </div>
          </div>

          {showClassFields && (
            <>
              <div>
                <Label>Room / Location</Label>
                <Input
                  className="mt-1"
                  placeholder="e.g. Room 204"
                  value={form.room_number}
                  onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Label>Teacher</Label>
                  <Input
                    className="mt-1"
                    placeholder="e.g. Dr. Karim"
                    value={form.teacher_name}
                    onChange={e => setForm(f => ({ ...f, teacher_name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Subject</Label>
                  <Input
                    className="mt-1"
                    placeholder="e.g. Fluid Mechanics"
                    value={form.subject_name}
                    onChange={e => setForm(f => ({ ...f, subject_name: e.target.value }))}
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="all_day"
              checked={form.is_all_day}
              onChange={e => setForm(f => ({ ...f, is_all_day: e.target.checked }))}
              className="rounded"
            />
            <Label htmlFor="all_day" className="cursor-pointer">All-day event</Label>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={isPending}>
              {isPending ? "Creating..." : "Create Event"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
