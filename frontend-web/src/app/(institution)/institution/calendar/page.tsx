"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useMyInstitution } from "@/hooks/use-institutions";
import {
  useCalendar,
  useCreateInstitutionEvent,
  useDeleteEvent,
} from "@/hooks/use-calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Building2,
  Trash2,
  CalendarDays,
  Info,
  Users,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
  startOfDay,
} from "date-fns";
import type {
  CalendarEvent,
  CreateInstitutionEventPayload,
} from "@/services/calendar.service";

const INSTITUTION_EVENT_TYPES = [
  { value: "HOLIDAY", label: "Holiday", emoji: "🏖️" },
  { value: "EXAM_PERIOD", label: "Exam Period", emoji: "📝" },
  { value: "UNIVERSITY_EVENT", label: "University Event", emoji: "🏛️" },
  { value: "DEADLINE", label: "Deadline", emoji: "⏰" },
  { value: "NOTICE", label: "Notice", emoji: "📢" },
] as const;

const GROUP_EVENT_TYPE_LABELS: Record<string, { label: string; emoji: string }> = {
  CLASS_SCHEDULED: { label: "Class", emoji: "📚" },
  CLASS_RESCHEDULED: { label: "Rescheduled", emoji: "🔄" },
  CLASS_CANCELLED: { label: "Cancelled", emoji: "❌" },
  ASSIGNMENT_DUE: { label: "Assignment", emoji: "📋" },
  EXAM: { label: "Exam", emoji: "📝" },
  CUSTOM: { label: "Event", emoji: "🎉" },
};

function getEventStyle(event: CalendarEvent) {
  if (event.source === "INSTITUTION") {
    return "bg-purple-100 text-purple-800 border-l-2 border-purple-400";
  }
  if (event.event_type === "CLASS_CANCELLED") {
    return "bg-red-100 text-red-800 border-l-2 border-red-400";
  }
  return "bg-amber-100 text-amber-800 border-l-2 border-amber-400";
}

function getEventEmoji(event: CalendarEvent): string {
  if (event.source === "INSTITUTION") {
    return (
      INSTITUTION_EVENT_TYPES.find((t) => t.value === event.event_type)
        ?.emoji ?? "📅"
    );
  }
  return GROUP_EVENT_TYPE_LABELS[event.event_type]?.emoji ?? "📅";
}

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarPage() {
  const { data: institution, isLoading: instLoading } = useMyInstitution();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewAllGroups, setViewAllGroups] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const { data: calendarData, isLoading: calLoading } = useCalendar(
    institution?.id ?? null,
    currentDate,
    viewAllGroups
  );

  const deleteEvent = useDeleteEvent();

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of calendarData?.events ?? []) {
      const start = startOfDay(new Date(event.start_datetime));
      const end = event.end_datetime ? startOfDay(new Date(event.end_datetime)) : start;
      const days = eachDayOfInterval({ start, end });
      for (const day of days) {
        const key = format(day, "yyyy-MM-dd");
        if (!map.has(key)) map.set(key, []);
        if (!map.get(key)!.find(e => e.id === event.id)) {
          map.get(key)!.push(event);
        }
      }
    }
    return map;
  }, [calendarData]);

  const selectedDayEvents = useMemo(() => {
    if (!selectedDay) return [];
    const key = format(selectedDay, "yyyy-MM-dd");
    return eventsByDate.get(key) ?? [];
  }, [selectedDay, eventsByDate]);

  if (instLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center text-muted-foreground">
            <Building2 className="mb-3 h-10 w-10" />
            <p className="font-medium">No institution set up yet</p>
            <Button asChild className="mt-4" size="sm">
              <Link href="/institution/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Institution Calendar</CardTitle>
              <CardDescription>
                Manage institution-wide events and view all class group calendars.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={viewAllGroups ? "default" : "outline"}
                onClick={() => setViewAllGroups((v) => !v)}
                title="Toggle all group events"
              >
                <Users className="mr-1.5 h-3.5 w-3.5" />
                {viewAllGroups ? "All Groups" : "Groups Off"}
              </Button>
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="mr-1.5 h-4 w-4" />
                Add Event
              </Button>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          {/* Month navigation */}
          <div className="mb-4 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentDate((d) => subMonths(d, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-base font-semibold">
              {format(currentDate, "MMMM yyyy")}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentDate((d) => addMonths(d, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Legend */}
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-purple-400" />
              Institution
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
              Group
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-red-400" />
              Cancelled
            </span>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAYS_OF_WEEK.map((d) => (
              <div
                key={d}
                className="py-1 text-center text-xs font-medium text-muted-foreground"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          {calLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-px rounded-lg border bg-border">
              {calendarDays.map((day) => {
                const key = format(day, "yyyy-MM-dd");
                const dayEvents = eventsByDate.get(key) ?? [];
                const inMonth = isSameMonth(day, currentDate);
                const isSelected = selectedDay
                  ? isSameDay(day, selectedDay)
                  : false;
                const todayDay = isToday(day);

                return (
                  <button
                    key={key}
                    onClick={() =>
                      setSelectedDay((prev) =>
                        prev && isSameDay(prev, day) ? null : day
                      )
                    }
                    className={`min-h-[52px] bg-background p-1 text-left transition-colors hover:bg-muted/50 first:rounded-tl-lg last:rounded-br-lg sm:min-h-[80px] ${
                      isSelected ? "bg-primary/5 ring-1 ring-inset ring-primary/30" : ""
                    } ${!inMonth ? "opacity-40" : ""}`}
                  >
                    <span
                      className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                        todayDay
                          ? "bg-primary text-primary-foreground"
                          : "text-stone-700"
                      }`}
                    >
                      {format(day, "d")}
                    </span>
                    <div className="space-y-0.5">
                      {dayEvents.slice(0, 2).map((event) => (
                        <div
                          key={event.id}
                          className={`truncate rounded px-1 py-0.5 text-[10px] font-medium ${getEventStyle(event)}`}
                        >
                          {getEventEmoji(event)} {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="px-1 text-[10px] text-muted-foreground">
                          +{dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Day Events */}
      {selectedDay && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              {format(selectedDay, "EEEE, MMMM d, yyyy")}
            </CardTitle>
            <CardDescription>
              {selectedDayEvents.length === 0
                ? "No events on this day"
                : `${selectedDayEvents.length} event${selectedDayEvents.length !== 1 ? "s" : ""}`}
            </CardDescription>
          </CardHeader>
          {selectedDayEvents.length > 0 && (
            <>
              <Separator />
              <CardContent className="pt-4 space-y-3">
                {selectedDayEvents.map((event) => (
                  <EventRow
                    key={event.id}
                    event={event}
                    onView={() => setSelectedEvent(event)}
                    onDelete={() => {
                      if (event.source === "INSTITUTION") {
                        deleteEvent.mutate(event.id);
                      }
                    }}
                    canDelete={event.source === "INSTITUTION"}
                    isDeleting={deleteEvent.isPending}
                  />
                ))}
              </CardContent>
            </>
          )}
        </Card>
      )}

      {/* Upcoming Events (next 7 days if no day selected) */}
      {!selectedDay && !calLoading && (calendarData?.events?.length ?? 0) > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">All Events This Month</CardTitle>
            <CardDescription>
              {calendarData!.meta.institution_event_count} institution ·{" "}
              {calendarData!.meta.group_event_count} group
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent className="pt-4 space-y-3">
            {calendarData!.events.slice(0, 10).map((event) => (
              <EventRow
                key={event.id}
                event={event}
                onView={() => setSelectedEvent(event)}
                onDelete={() => {
                  if (event.source === "INSTITUTION") {
                    deleteEvent.mutate(event.id);
                  }
                }}
                canDelete={event.source === "INSTITUTION"}
                isDeleting={deleteEvent.isPending}
              />
            ))}
            {calendarData!.events.length > 10 && (
              <p className="text-xs text-center text-muted-foreground pt-1">
                Click a day on the calendar to see all events for that day.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Event Detail Dialog */}
      <Dialog
        open={!!selectedEvent}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedEvent && (
                <>
                  <span>{getEventEmoji(selectedEvent)}</span>
                  {selectedEvent.title}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    selectedEvent.source === "INSTITUTION"
                      ? "border-purple-300 text-purple-700"
                      : "border-amber-300 text-amber-700"
                  }`}
                >
                  {selectedEvent.source === "INSTITUTION"
                    ? "Institution"
                    : selectedEvent.group?.name ?? "Group"}
                </Badge>
                {selectedEvent.notification_priority === "HIGH" && (
                  <Badge variant="destructive" className="text-xs">
                    High Priority
                  </Badge>
                )}
              </div>

              <div className="space-y-1.5 rounded-md bg-muted/50 p-3">
                <DetailRow
                  label="Date"
                  value={format(
                    new Date(selectedEvent.start_datetime),
                    selectedEvent.is_all_day
                      ? "EEEE, MMMM d, yyyy"
                      : "EEEE, MMMM d, yyyy · h:mm a"
                  )}
                />
                {selectedEvent.end_datetime && (
                  <DetailRow
                    label="Ends"
                    value={format(
                      new Date(selectedEvent.end_datetime),
                      selectedEvent.is_all_day ? "EEEE, MMMM d, yyyy" : "h:mm a"
                    )}
                  />
                )}
                {selectedEvent.room_number && (
                  <DetailRow label="Room" value={selectedEvent.room_number} />
                )}
                {selectedEvent.teacher_name && (
                  <DetailRow
                    label="Teacher"
                    value={selectedEvent.teacher_name}
                  />
                )}
                {selectedEvent.subject_name && (
                  <DetailRow
                    label="Subject"
                    value={selectedEvent.subject_name}
                  />
                )}
                {selectedEvent.creator && (
                  <DetailRow
                    label="Created by"
                    value={selectedEvent.creator.full_name}
                  />
                )}
              </div>

              {selectedEvent.description && (
                <p className="text-muted-foreground">
                  {selectedEvent.description}
                </p>
              )}

              {selectedEvent.source === "INSTITUTION" && (
                <div className="flex justify-end">
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={deleteEvent.isPending}
                    onClick={() => {
                      deleteEvent.mutate(selectedEvent.id, {
                        onSuccess: () => setSelectedEvent(null),
                      });
                    }}
                  >
                    {deleteEvent.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="mr-2 h-4 w-4" />
                    )}
                    Delete Event
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Event Dialog */}
      <CreateEventDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        institutionId={institution.id}
      />
    </div>
  );
}

function EventRow({
  event,
  onView,
  onDelete,
  canDelete,
  isDeleting,
}: {
  event: CalendarEvent;
  onView: () => void;
  onDelete: () => void;
  canDelete: boolean;
  isDeleting: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm ${
          event.source === "INSTITUTION"
            ? "bg-purple-100 text-purple-700"
            : event.event_type === "CLASS_CANCELLED"
            ? "bg-red-100 text-red-700"
            : "bg-amber-100 text-amber-700"
        }`}
      >
        {getEventEmoji(event)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{event.title}</p>
        <p className="text-xs text-muted-foreground">
          {event.is_all_day
            ? "All day"
            : format(new Date(event.start_datetime), "h:mm a")}
          {event.group && ` · ${event.group.name}`}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onView}
          className="h-7 w-7 p-0"
          title="View details"
        >
          <Info className="h-3.5 w-3.5" />
        </Button>
        {canDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            disabled={isDeleting}
            className="h-7 w-7 p-0 text-destructive hover:text-destructive"
            title="Delete event"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="min-w-[80px] text-muted-foreground">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function CreateEventDialog({
  open,
  onOpenChange,
  institutionId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  institutionId: string;
}) {
  const createEvent = useCreateInstitutionEvent();

  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState<string>("UNIVERSITY_EVENT");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isAllDay, setIsAllDay] = useState(false);
  const [description, setDescription] = useState("");

  function reset() {
    setTitle("");
    setEventType("UNIVERSITY_EVENT");
    setStartDate("");
    setStartTime("");
    setEndDate("");
    setEndTime("");
    setIsAllDay(false);
    setDescription("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!startDate) return;

    const buildDatetime = (date: string, time: string, endOfDay = false) => {
      if (!time) {
        return endOfDay
          ? `${date}T23:59:59.000Z`
          : `${date}T00:00:00.000Z`;
      }
      return `${date}T${time}:00.000Z`;
    };

    const payload: CreateInstitutionEventPayload = {
      institution_id: institutionId,
      title,
      event_type: eventType as CreateInstitutionEventPayload["event_type"],
      start_datetime: isAllDay
        ? `${startDate}T00:00:00.000Z`
        : buildDatetime(startDate, startTime),
      end_datetime: endDate
        ? isAllDay
          ? `${endDate}T23:59:59.000Z`
          : buildDatetime(endDate, endTime, true)
        : undefined,
      is_all_day: isAllDay,
      description: description || undefined,
    };

    createEvent.mutate(payload, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            New Institution Event
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="evt-title">Title *</Label>
            <Input
              id="evt-title"
              className="mt-1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mid-term Exam Period"
              required
            />
          </div>

          <div>
            <Label>Event Type *</Label>
            <Select value={eventType} onValueChange={setEventType}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INSTITUTION_EVENT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.emoji} {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="all-day"
              type="checkbox"
              checked={isAllDay}
              onChange={(e) => setIsAllDay(e.target.checked)}
              className="h-4 w-4 rounded border-input accent-primary"
            />
            <Label htmlFor="all-day" className="cursor-pointer">
              All day
            </Label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="start-date">Start Date *</Label>
              <Input
                id="start-date"
                type="date"
                className="mt-1"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            {!isAllDay && (
              <div>
                <Label htmlFor="start-time">Start Time</Label>
                <Input
                  id="start-time"
                  type="time"
                  className="mt-1"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                className="mt-1"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
              />
            </div>
            {!isAllDay && endDate && (
              <div>
                <Label htmlFor="end-time">End Time</Label>
                <Input
                  id="end-time"
                  type="time"
                  className="mt-1"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description or notes for students…"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createEvent.isPending}>
              {createEvent.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Event
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
