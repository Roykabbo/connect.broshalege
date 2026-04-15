"use client";

import { useState } from "react";
import { useInstitutionStore } from "@/stores/institution-store";
import { useInstitutionMembers } from "@/hooks/use-people";
import { useDebounce } from "@/hooks/use-debounce";
import { MemberCard } from "@/components/people/member-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
} from "lucide-react";
import Link from "next/link";

export default function PeoplePage() {
  const { activeInstitutionId, activeInstitutionName } = useInstitutionStore();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useInstitutionMembers(activeInstitutionId, {
    search: debouncedSearch || undefined,
    page,
  });

  if (!activeInstitutionId) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Building2 className="mb-3 h-12 w-12 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No Active Institution</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Join an institution to browse fellow members.
            </p>
            <Link href="/profile">
              <Button className="mt-4" size="sm">
                Go to Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h2 className="text-lg font-semibold">People</h2>
        <p className="text-sm text-muted-foreground">
          Members of {activeInstitutionName}
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !data?.data.length ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p className="text-sm">
              {debouncedSearch
                ? "No members found matching your search."
                : "No verified members yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.data.map((member) => (
              <MemberCard key={member.user_id} member={member} />
            ))}
          </div>

          {data.meta && (data.meta.hasNext || data.meta.hasPrev) && (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p - 1)}
                disabled={!data.meta.hasPrev}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.meta.hasNext}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
