"use client";

import { useState } from "react";
import Link from "next/link";
import { useMyInstitution } from "@/hooks/use-institutions";
import {
  useInstitutionMemberships,
  useUpdateMembership,
} from "@/hooks/use-memberships";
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
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  UserCheck,
  Check,
  X,
  User,
  IdCard,
  CalendarDays,
  GraduationCap,
  BookOpen,
  Mail,
  Layers,
} from "lucide-react";
import { getFileUrl } from "@/lib/utils/get-file-url";
import type { MembershipRequest } from "shared/src/types";

export default function RequestsPage() {
  const { data: institution, isLoading: instLoading } = useMyInstitution();
  const { data: result, isLoading: reqLoading } = useInstitutionMemberships(
    institution?.id,
    { status: "PENDING" }
  );
  const updateMembership = useUpdateMembership();

  const [rejectDialogId, setRejectDialogId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const isLoading = instLoading || reqLoading;
  const requests = result?.data || [];

  function handleApprove(id: string) {
    updateMembership.mutate({ membershipId: id, action: "APPROVE" });
  }

  function handleReject() {
    if (!rejectDialogId || !rejectReason.trim()) return;
    updateMembership.mutate(
      {
        membershipId: rejectDialogId,
        action: "REJECT",
        rejection_reason: rejectReason.trim(),
      },
      {
        onSuccess: () => {
          setRejectDialogId(null);
          setRejectReason("");
        },
      }
    );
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
            <UserCheck className="mb-3 h-10 w-10" />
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
    <div className="mx-auto max-w-4xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Membership Requests</CardTitle>
          <CardDescription>
            {requests.length} pending request{requests.length !== 1 ? "s" : ""} to review
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          {requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <UserCheck className="mb-4 h-12 w-12" />
              <p className="text-lg font-medium">No pending requests</p>
              <p className="mt-1 text-sm">
                Membership requests will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <RequestCard
                  key={req.id}
                  request={req}
                  onApprove={() => handleApprove(req.id)}
                  onReject={() => setRejectDialogId(req.id)}
                  isPending={updateMembership.isPending}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reject Dialog */}
      <Dialog
        open={!!rejectDialogId}
        onOpenChange={(open) => {
          if (!open) {
            setRejectDialogId(null);
            setRejectReason("");
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Reason for rejection..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setRejectDialogId(null);
                  setRejectReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={
                  !rejectReason.trim() || updateMembership.isPending
                }
              >
                {updateMembership.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Reject
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RequestCard({
  request,
  onApprove,
  onReject,
  isPending,
}: {
  request: MembershipRequest;
  onApprove: () => void;
  onReject: () => void;
  isPending: boolean;
}) {
  return (
    <div className="rounded-lg border p-4 space-y-3">
      {/* Header: avatar + name + role badge */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
            {request.user.profile_picture ? (
              <img
                src={getFileUrl(request.user.profile_picture)}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <User className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div>
            <p className="font-medium">{request.user.full_name}</p>
            <p className="text-xs text-muted-foreground">
              Requested {new Date(request.requested_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <Badge variant="outline">{request.role}</Badge>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 gap-y-2 rounded-md bg-muted/50 p-3 text-sm sm:grid-cols-2 sm:gap-x-6">
        <DetailRow icon={Mail} label="Email" value={request.user.email} />
        <DetailRow icon={IdCard} label="Student ID" value={request.student_id} />
        <DetailRow icon={BookOpen} label="Department" value={request.department} />
        <DetailRow icon={Layers} label="Program" value={request.program} />
        <DetailRow icon={CalendarDays} label="Enrollment Year" value={request.enrollment_year?.toString()} />
        <DetailRow icon={GraduationCap} label="Graduation Year" value={request.graduation_year?.toString()} />
        {request.batch && (
          <DetailRow icon={CalendarDays} label="Batch" value={request.batch} />
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-1">
        <Button
          size="sm"
          onClick={onApprove}
          disabled={isPending}
        >
          <Check className="mr-1 h-3 w-3" /> Accept
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onReject}
          disabled={isPending}
        >
          <X className="mr-1 h-3 w-3" /> Reject
        </Button>
      </div>
    </div>
  );
}

function DetailRow({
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
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-medium truncate">{value || "-"}</span>
    </div>
  );
}
