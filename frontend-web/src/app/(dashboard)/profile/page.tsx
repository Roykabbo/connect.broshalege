"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCurrentUser } from "@/hooks/use-auth";
import { useMyMemberships } from "@/hooks/use-memberships";
import { userService } from "@/services/user.service";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { AddInstitutionDialog } from "@/components/membership/add-institution-dialog";
import { toast } from "sonner";
import { Loader2, User, Plus, Building2, CheckCircle2, Clock, XCircle, Star } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useInstitutionStore } from "@/stores/institution-store";
import { ProfilePictureUpload } from "@/components/profile/profile-picture-upload";

const profileSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters").max(100),
  bio: z.string().max(500).optional().or(z.literal("")),
  phone_number: z.string().max(20).optional().or(z.literal("")),
  location: z.string().max(100).optional().or(z.literal("")),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { data: user, isLoading } = useCurrentUser();
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user: authUser } = useAuthStore();
  const isStudent = authUser?.account_type === "STUDENT";

  const { activeInstitutionId, setActiveInstitution } = useInstitutionStore();
  const { data: memberships, isLoading: membershipsLoading } = useMyMemberships();

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      full_name: user?.full_name ?? "",
      bio: user?.bio ?? "",
      phone_number: user?.phone_number ?? "",
      location: user?.location ?? "",
    },
  });

  async function onSubmit(values: ProfileValues) {
    setIsSaving(true);
    try {
      await userService.updateMe(values);
      await queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <ProfilePictureUpload />
            <div className="min-w-0">
              <CardTitle className="truncate">{user?.full_name}</CardTitle>
              <CardDescription className="truncate">{user?.email}</CardDescription>
              <p className="mt-1 text-xs text-muted-foreground">
                {user?.account_type} &middot; Joined{" "}
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : ""}
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Edit Profile</CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Tell us about yourself..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="City, Country" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSaving} className="w-full sm:w-auto">
                {isSaving && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* My Institutions - only for students */}
      {isStudent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="text-lg">My Institutions</CardTitle>
                <CardDescription>
                  Institutions you are associated with
                </CardDescription>
              </div>
              <Button size="sm" className="shrink-0" onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Add Institution</span>
              </Button>
            </div>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6">
            {membershipsLoading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : !memberships || memberships.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Building2 className="mb-3 h-10 w-10" />
                <p className="text-sm">No institutions yet</p>
                <p className="mt-1 text-xs">
                  Click &quot;Add Institution&quot; to request membership.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {memberships.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-sm">
                          {m.institution.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {m.role}
                          {m.department && ` \u00b7 ${m.department}`}
                          {m.enrollment_year && ` \u00b7 ${m.enrollment_year}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {m.status === "VERIFIED" && (
                        activeInstitutionId === m.institution.id ? (
                          <Badge variant="outline" className="text-xs">
                            <Star className="mr-1 h-3 w-3 fill-primary text-primary" />
                            Active
                          </Badge>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() =>
                              setActiveInstitution(
                                m.institution.id,
                                m.institution.name
                              )
                            }
                          >
                            Set Active
                          </Button>
                        )
                      )}
                      <StatusBadge status={m.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>

          <AddInstitutionDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
          />
        </Card>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "VERIFIED":
      return (
        <Badge variant="default" className="bg-green-600 hover:bg-green-600">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Verified
        </Badge>
      );
    case "PENDING":
      return (
        <Badge variant="secondary">
          <Clock className="mr-1 h-3 w-3" /> Pending
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" /> Rejected
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
