"use client";

import { useInstitutionStore } from "@/stores/institution-store";
import { useAuthStore } from "@/stores/auth-store";
import { useMyGroup } from "@/hooks/use-groups";
import CalendarView from "@/components/calendar/CalendarView";
import { CalendarIcon } from "lucide-react";

export default function CalendarPage() {
  const { activeInstitutionId } = useInstitutionStore();
  const { user } = useAuthStore();
  const { data: myGroup } = useMyGroup();

  if (!activeInstitutionId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-stone-400">
        <CalendarIcon className="h-12 w-12 mb-3 opacity-30" />
        <p className="text-lg font-medium text-stone-600">No institution selected</p>
        <p className="text-sm mt-1">Select an institution from the sidebar to view its calendar.</p>
      </div>
    );
  }

  const userRole =
    user?.account_type === "INSTITUTION"
      ? "ADMIN"
      : myGroup?.my_role === "CR"
      ? "CR"
      : "STUDENT";

  return (
    <div className="mx-auto max-w-6xl">
      <CalendarView userRole={userRole} groupId={myGroup?.id} />
    </div>
  );
}
