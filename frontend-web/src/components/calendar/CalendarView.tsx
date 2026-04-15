"use client";

import { useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCalendar } from "@/hooks/use-calendar";
import { useInstitutionStore } from "@/stores/institution-store";
import type { CalendarEvent } from "@/services/calendar.service";
import EventDetailSheet from "./EventDetailSheet";
import CreateEventModal from "./CreateEventModal";

const EVENT_TYPE_ICON: Record<string, string> = {
  HOLIDAY: "🏖️",
  EXAM_PERIOD: "📝",
  UNIVERSITY_EVENT: "🏛️",
  DEADLINE: "⏰",
  NOTICE: "📢",
  CLASS_SCHEDULED: "📚",
  CLASS_RESCHEDULED: "🔄",
  CLASS_CANCELLED: "❌",
  ASSIGNMENT_DUE: "📋",
  EXAM: "📝",
  CUSTOM: "🎉",
};

function getEventColor(event: CalendarEvent) {
  if (event.source === "INSTITUTION") return "bg-purple-100 text-purple-800 border-purple-200";
  if (event.event_type === "CUSTOM") return "bg-green-100 text-green-800 border-green-200";
  if (event.event_type === "CLASS_CANCELLED") return "bg-red-100 text-red-800 border-red-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

interface CalendarViewProps {
  userRole: "STUDENT" | "CR" | "ADMIN";
  groupId?: string;
}

export default function CalendarView({ userRole, groupId }: CalendarViewProps) {
  const { activeInstitutionId } = useInstitutionStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewAllGroups, setViewAllGroups] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data, isLoading } = useCalendar(activeInstitutionId, currentDate, viewAllGroups);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getEventsForDay = (day: Date): CalendarEvent[] => {
    if (!data?.events) return [];
    const dayStart = startOfDay(day);
    const dayEnd = endOfDay(day);
    return data.events.filter(e => {
      const evStart = startOfDay(new Date(e.start_datetime));
      const evEnd = e.end_datetime ? endOfDay(new Date(e.end_datetime)) : endOfDay(evStart);
      return evStart <= dayEnd && evEnd >= dayStart;
    });
  };

  const dayEvents = selectedDate ? getEventsForDay(selectedDate) : [];

  const canCreateEvent = userRole === "CR" || userRole === "ADMIN";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900 sm:text-2xl">Calendar</h1>
          {data?.meta?.user_group && (
            <p className="text-sm text-stone-500 mt-0.5">
              {data.meta.user_group.name}
              {data.meta.user_group.cr_user && (
                <span className="ml-2 text-amber-600">
                  CR: {data.meta.user_group.cr_user.full_name}
                </span>
              )}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {(userRole === "CR" || userRole === "ADMIN") && (
            <Button
              variant={viewAllGroups ? "default" : "outline"}
              size="sm"
              onClick={() => setViewAllGroups(!viewAllGroups)}
            >
              {viewAllGroups ? "All Groups" : "My Group"}
            </Button>
          )}
          {canCreateEvent && (
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              + Add Event
            </Button>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-purple-200 border border-purple-300" />
          Institution
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-200 border border-amber-300" />
          My Class
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-green-200 border border-green-300" />
          Custom
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-200 border border-red-300" />
          Cancelled
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Calendar Grid */}
        <div className="bg-white rounded-2xl border border-stone-200 p-3 sm:p-4 lg:col-span-2">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-stone-900">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentDate(d => subMonths(d, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentDate(new Date())}
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCurrentDate(d => addMonths(d, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <div key={d} className="text-center text-xs font-medium text-stone-400 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-stone-400">
              Loading...
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-px bg-stone-100 border border-stone-100 rounded-lg overflow-hidden">
              {calendarDays.map(day => {
                const events = getEventsForDay(day);
                const isToday = isSameDay(day, new Date());
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(isSelected ? null : day)}
                    className={`
                      bg-white p-1 min-h-[52px] text-left transition-colors hover:bg-stone-50 sm:p-1.5 sm:min-h-[72px]
                      ${!isCurrentMonth ? "opacity-40" : ""}
                      ${isSelected ? "bg-amber-50 ring-1 ring-inset ring-amber-400" : ""}
                    `}
                  >
                    <span
                      className={`
                        text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1
                        ${isToday ? "bg-amber-600 text-white" : "text-stone-700"}
                      `}
                    >
                      {format(day, "d")}
                    </span>
                    <div className="space-y-0.5">
                      {events.slice(0, 2).map(e => (
                        <div
                          key={e.id}
                          className={`text-[10px] leading-tight px-1 py-0.5 rounded border truncate ${getEventColor(e)}`}
                        >
                          {EVENT_TYPE_ICON[e.event_type]} {e.title}
                        </div>
                      ))}
                      {events.length > 2 && (
                        <div className="text-[10px] text-stone-400 pl-1">
                          +{events.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Day detail panel */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          {selectedDate ? (
            <>
              <h3 className="font-semibold text-stone-900 mb-3">
                {format(selectedDate, "EEEE, MMMM d")}
              </h3>
              {dayEvents.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-8">No events this day</p>
              ) : (
                <div className="space-y-2">
                  {dayEvents.map(event => (
                    <button
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className={`w-full text-left p-3 rounded-lg border text-sm transition-opacity hover:opacity-80 ${getEventColor(event)}`}
                    >
                      <div className="font-medium">
                        {EVENT_TYPE_ICON[event.event_type]} {event.title}
                      </div>
                      {!event.is_all_day && (
                        <div className="text-xs mt-0.5 opacity-75">
                          {format(new Date(event.start_datetime), "h:mm a")}
                          {event.end_datetime && ` – ${format(new Date(event.end_datetime), "h:mm a")}`}
                        </div>
                      )}
                      {event.room_number && (
                        <div className="text-xs mt-0.5 opacity-75">📍 {event.room_number}</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-stone-400 py-8">
              <CalendarIcon className="h-10 w-10 mb-2 opacity-30" />
              <p className="text-sm">Click a day to see events</p>
              {data?.meta && (
                <div className="mt-4 text-center text-xs space-y-1">
                  <p>{data.meta.institution_event_count} institution events</p>
                  <p>{data.meta.group_event_count} class events</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Event detail sheet */}
      {selectedEvent && (
        <EventDetailSheet
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          canEdit={
            (userRole === "CR" && selectedEvent.source === "GROUP") ||
            (userRole === "ADMIN" && selectedEvent.source === "INSTITUTION")
          }
        />
      )}

      {/* Create event modal */}
      {showCreateModal && (
        <CreateEventModal
          userRole={userRole}
          groupId={groupId}
          institutionId={activeInstitutionId ?? ""}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
}
