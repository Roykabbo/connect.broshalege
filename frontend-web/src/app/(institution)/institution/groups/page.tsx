"use client";

import { useState } from "react";
import Link from "next/link";
import { useMyInstitution } from "@/hooks/use-institutions";
import {
  useInstitutionGroups,
  useGroupMembers,
  useAssignCR,
  useRemoveCR,
  useArchiveGroup,
} from "@/hooks/use-groups";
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
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  Users,
  UserCheck,
  UserX,
  Archive,
  Star,
  User,
  Building2,
} from "lucide-react";
import { getFileUrl } from "@/lib/utils/get-file-url";
import type { Group, GroupMember } from "@/services/group.service";

export default function GroupsPage() {
  const { data: institution, isLoading: instLoading } = useMyInstitution();
  const [statusFilter, setStatusFilter] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE");
  const { data: groups, isLoading: groupsLoading } = useInstitutionGroups(
    institution?.id,
    { status: statusFilter }
  );

  const [assignGroupId, setAssignGroupId] = useState<string | null>(null);
  const [archiveGroupId, setArchiveGroupId] = useState<string | null>(null);

  const removeCR = useRemoveCR();
  const archiveGroup = useArchiveGroup();

  const isLoading = instLoading || groupsLoading;

  if (isLoading) {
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
            <p className="mt-1 text-sm">
              Go to the Dashboard to create your institution first.
            </p>
            <Button asChild className="mt-4" size="sm">
              <Link href="/institution/dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const assignGroup = groups?.find((g) => g.id === assignGroupId) ?? null;
  const activeCount = statusFilter === "ACTIVE" ? (groups?.length ?? 0) : undefined;
  const crAssignedCount = groups?.filter((g) => g.cr_user_id).length ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Class Groups</CardTitle>
              <CardDescription>
                Groups are auto-created when memberships with department &amp; batch info are approved.
                Assign a Class Representative (CR) to each group.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={statusFilter === "ACTIVE" ? "default" : "outline"}
                onClick={() => setStatusFilter("ACTIVE")}
              >
                Active
              </Button>
              <Button
                size="sm"
                variant={statusFilter === "ARCHIVED" ? "default" : "outline"}
                onClick={() => setStatusFilter("ARCHIVED")}
              >
                Archived
              </Button>
            </div>
          </div>
        </CardHeader>

        {statusFilter === "ACTIVE" && groups && groups.length > 0 && (
          <>
            <Separator />
            <div className="grid grid-cols-2 gap-4 px-6 py-4 sm:grid-cols-3">
              <Stat label="Total Groups" value={String(groups.length)} />
              <Stat label="CR Assigned" value={String(crAssignedCount)} />
              <Stat label="Needs CR" value={String(groups.length - crAssignedCount)} />
            </div>
          </>
        )}

        <Separator />
        <CardContent className="pt-6">
          {!groups || groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="mb-4 h-12 w-12" />
              <p className="text-lg font-medium">
                {statusFilter === "ARCHIVED" ? "No archived groups" : "No groups yet"}
              </p>
              <p className="mt-1 text-sm text-center max-w-sm">
                {statusFilter === "ACTIVE"
                  ? "Groups are created automatically when you approve student memberships that include department and batch information."
                  : "Groups you archive will appear here."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {groups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  onAssignCR={() => setAssignGroupId(group.id)}
                  onRemoveCR={() => removeCR.mutate(group.id)}
                  onArchive={() => setArchiveGroupId(group.id)}
                  removeCRPending={removeCR.isPending}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign CR Dialog */}
      {assignGroup && (
        <AssignCRDialog
          group={assignGroup}
          open={!!assignGroupId}
          onOpenChange={(open) => {
            if (!open) setAssignGroupId(null);
          }}
        />
      )}

      {/* Archive Confirmation */}
      <Dialog
        open={!!archiveGroupId}
        onOpenChange={(open) => {
          if (!open) setArchiveGroupId(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Archive Group</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Archiving hides this group from students but preserves all data. You
            can view archived groups using the Archived filter.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setArchiveGroupId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={archiveGroup.isPending}
              onClick={() => {
                archiveGroup.mutate(archiveGroupId!, {
                  onSuccess: () => setArchiveGroupId(null),
                });
              }}
            >
              {archiveGroup.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Archive Group
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

function GroupCard({
  group,
  onAssignCR,
  onRemoveCR,
  onArchive,
  removeCRPending,
}: {
  group: Group;
  onAssignCR: () => void;
  onRemoveCR: () => void;
  onArchive: () => void;
  removeCRPending: boolean;
}) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {group.department}
            </p>
            <CardTitle className="text-base leading-snug mt-0.5">
              {group.batch}
            </CardTitle>
          </div>
          {group.status === "ARCHIVED" && (
            <Badge variant="secondary" className="shrink-0 text-xs">
              Archived
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        {/* Member count */}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          <span>
            {group.member_count} member{group.member_count !== 1 ? "s" : ""}
          </span>
        </div>

        {/* CR info */}
        <div className="rounded-md bg-muted/50 px-3 py-2">
          {group.cr_user ? (
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                {group.cr_user.profile_picture ? (
                  <img
                    src={getFileUrl(group.cr_user.profile_picture)}
                    alt=""
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-3.5 w-3.5 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">
                  Class Representative
                </p>
                <p className="truncate text-sm font-medium">
                  {group.cr_user.full_name}
                </p>
              </div>
              <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <UserX className="h-4 w-4" />
              <span className="text-xs">No CR assigned</span>
            </div>
          )}
        </div>

        {/* Actions */}
        {group.status === "ACTIVE" && (
          <div className="mt-auto flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-xs"
              onClick={onAssignCR}
            >
              <UserCheck className="mr-1.5 h-3.5 w-3.5" />
              {group.cr_user ? "Change CR" : "Assign CR"}
            </Button>
            {group.cr_user && (
              <Button
                size="sm"
                variant="ghost"
                className="text-xs text-destructive hover:text-destructive"
                onClick={onRemoveCR}
                disabled={removeCRPending}
                title="Remove CR"
              >
                <UserX className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="text-xs text-muted-foreground hover:text-muted-foreground"
              onClick={onArchive}
              title="Archive group"
            >
              <Archive className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AssignCRDialog({
  group,
  open,
  onOpenChange,
}: {
  group: Group;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { data, isLoading } = useGroupMembers(open ? group.id : null, {
    limit: 200,
  });
  const assignCR = useAssignCR();

  const members: GroupMember[] = data?.members ?? [];

  function handleAssign() {
    if (!selectedUserId) return;
    assignCR.mutate(
      { groupId: group.id, userId: selectedUserId },
      {
        onSuccess: () => {
          setSelectedUserId(null);
          onOpenChange(false);
        },
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Assign CR — {group.department} · {group.batch}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : members.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No members in this group yet.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Select a member to appoint as Class Representative. They will be
              notified and gain CR privileges.
            </p>
            <div className="max-h-72 space-y-1 overflow-y-auto rounded-md border p-1">
              {members.map((member) => (
                <button
                  key={member.user.id}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    selectedUserId === member.user.id
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted"
                  }`}
                  onClick={() => setSelectedUserId(member.user.id)}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    {member.user.profile_picture ? (
                      <img
                        src={getFileUrl(member.user.profile_picture)}
                        alt=""
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <span className="flex-1 font-medium">
                    {member.user.full_name}
                  </span>
                  {member.role === "CR" && (
                    <Badge variant="outline" className="text-xs shrink-0">
                      Current CR
                    </Badge>
                  )}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAssign}
                disabled={!selectedUserId || assignCR.isPending}
              >
                {assignCR.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Assign CR
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
