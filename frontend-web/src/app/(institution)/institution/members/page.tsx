"use client";

import { useState } from "react";
import Link from "next/link";
import { useMyInstitution } from "@/hooks/use-institutions";
import {
  useInstitutionMemberships,
  useRemoveMember,
} from "@/hooks/use-memberships";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  User,
  CheckCircle2,
  Trash2,
  Eye,
  IdCard,
  CalendarDays,
  GraduationCap,
  BookOpen,
  Mail,
  Layers,
} from "lucide-react";
import { getFileUrl } from "@/lib/utils/get-file-url";
import type { MembershipRequest } from "shared/src/types";

export default function MembersPage() {
  const { data: institution, isLoading: instLoading } = useMyInstitution();
  const { data: result, isLoading: memLoading } = useInstitutionMemberships(
    institution?.id,
    { status: "VERIFIED" }
  );
  const removeMember = useRemoveMember();

  const [removeDialogId, setRemoveDialogId] = useState<string | null>(null);
  const [profileMember, setProfileMember] = useState<MembershipRequest | null>(null);

  const isLoading = instLoading || memLoading;
  const members = result?.data || [];

  function handleRemove() {
    if (!removeDialogId) return;
    removeMember.mutate(removeDialogId, {
      onSuccess: () => setRemoveDialogId(null),
    });
  }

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
            <Users className="mb-3 h-10 w-10" />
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

  return (
    <div className="mx-auto max-w-5xl">
      <Card>
        <CardHeader>
          <CardTitle>Verified Members</CardTitle>
          <CardDescription>
            {members.length} verified member{members.length !== 1 ? "s" : ""} in
            your institution
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          {members.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="mb-4 h-12 w-12" />
              <p className="text-lg font-medium">No members yet</p>
              <p className="mt-1 text-sm">
                Members will appear here once they are verified.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Student ID</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Enrollment</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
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
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-medium">
                                {member.user.full_name}
                              </p>
                              <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {member.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {member.student_id || "-"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {member.department || "-"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {member.enrollment_year || "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setProfileMember(member)}
                              title="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setRemoveDialogId(member.id)}
                              title="Remove member"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile card list */}
              <div className="space-y-3 md:hidden">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                      {member.user.profile_picture ? (
                        <img
                          src={getFileUrl(member.user.profile_picture)}
                          alt=""
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-medium">{member.user.full_name}</p>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {member.role}{member.department && ` · ${member.department}`}
                        {member.enrollment_year && ` · ${member.enrollment_year}`}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setProfileMember(member)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRemoveDialogId(member.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Profile Detail Dialog */}
      <Dialog
        open={!!profileMember}
        onOpenChange={(open) => {
          if (!open) setProfileMember(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Member Details</DialogTitle>
          </DialogHeader>
          {profileMember && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-muted">
                  {profileMember.user.profile_picture ? (
                    <img
                      src={getFileUrl(profileMember.user.profile_picture)}
                      alt=""
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-lg">{profileMember.user.full_name}</p>
                  <Badge variant="outline" className="text-xs">
                    {profileMember.role}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 rounded-md bg-muted/50 p-3 text-sm">
                <ProfileRow icon={Mail} label="Email" value={profileMember.user.email} />
                <ProfileRow icon={IdCard} label="Student ID" value={profileMember.student_id} />
                <ProfileRow icon={BookOpen} label="Department" value={profileMember.department} />
                <ProfileRow icon={Layers} label="Program" value={profileMember.program} />
                <ProfileRow icon={CalendarDays} label="Batch" value={profileMember.batch} />
                <ProfileRow icon={CalendarDays} label="Enrollment Year" value={profileMember.enrollment_year?.toString()} />
                <ProfileRow icon={GraduationCap} label="Graduation Year" value={profileMember.graduation_year?.toString()} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Remove Confirmation Dialog */}
      <Dialog
        open={!!removeDialogId}
        onOpenChange={(open) => {
          if (!open) setRemoveDialogId(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remove Member</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to remove this member from your institution?
            They will need to submit a new request to rejoin.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRemoveDialogId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemove}
              disabled={removeMember.isPending}
            >
              {removeMember.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Remove
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProfileRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <span className="text-muted-foreground min-w-[110px]">{label}:</span>
      <span className="font-medium">{value || "-"}</span>
    </div>
  );
}
