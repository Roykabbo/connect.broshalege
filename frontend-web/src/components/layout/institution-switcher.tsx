"use client";

import { useEffect } from "react";
import { useMyMemberships } from "@/hooks/use-memberships";
import { useInstitutionStore } from "@/stores/institution-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2 } from "lucide-react";
import Link from "next/link";

export function InstitutionSwitcher() {
  const { data: memberships } = useMyMemberships();
  const {
    activeInstitutionId,
    setActiveInstitution,
    clearActiveInstitution,
  } = useInstitutionStore();

  const verified = memberships?.filter((m) => m.status === "VERIFIED") ?? [];

  // Auto-select first institution if none active
  useEffect(() => {
    if (verified.length === 0) {
      if (activeInstitutionId) clearActiveInstitution();
      return;
    }

    // Validate active institution still exists in memberships
    const still = verified.find(
      (m) => m.institution.id === activeInstitutionId
    );
    if (!still) {
      setActiveInstitution(verified[0].institution.id, verified[0].institution.name);
    }
  }, [verified.length, activeInstitutionId]);

  if (verified.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-3 text-center text-xs text-muted-foreground">
        <Building2 className="mx-auto mb-1 h-4 w-4" />
        <p>No verified institutions</p>
        <Link href="/profile" className="text-primary hover:underline">
          Join an institution
        </Link>
      </div>
    );
  }

  if (verified.length === 1) {
    return (
      <div className="flex items-center gap-2 rounded-md border px-3 py-2">
        <Building2 className="h-4 w-4 shrink-0 text-primary" />
        <span className="truncate text-sm font-medium">
          {verified[0].institution.name}
        </span>
      </div>
    );
  }

  return (
    <Select
      value={activeInstitutionId ?? undefined}
      onValueChange={(id) => {
        const m = verified.find((v) => v.institution.id === id);
        if (m) setActiveInstitution(m.institution.id, m.institution.name);
      }}
    >
      <SelectTrigger className="w-full">
        <Building2 className="mr-2 h-4 w-4 shrink-0 text-primary" />
        <SelectValue placeholder="Select institution" />
      </SelectTrigger>
      <SelectContent>
        {verified.map((m) => (
          <SelectItem key={m.institution.id} value={m.institution.id}>
            {m.institution.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
