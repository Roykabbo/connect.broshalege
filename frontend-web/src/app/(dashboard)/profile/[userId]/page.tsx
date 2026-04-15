"use client";

import React from "react";
import { usePublicProfile } from "@/hooks/use-auth";
import { useUserPosts } from "@/hooks/use-posts";
import { useInstitutionStore } from "@/stores/institution-store";
import { PostCard } from "@/components/posts/post-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateConversation } from "@/hooks/use-conversations";
import { useAuthStore } from "@/stores/auth-store";
import { getFileUrl } from "@/lib/utils/get-file-url";
import {
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  Loader2,
  MessageSquare,
} from "lucide-react";

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = React.use(params);
  const { data: profile, isLoading } = usePublicProfile(userId);
  const { activeInstitutionId } = useInstitutionStore();
  const { user: currentUser } = useAuthStore();
  const createConversation = useCreateConversation();
  const isOwnProfile = currentUser?.id === userId;
  const { data: postsData, isLoading: postsLoading } = useUserPosts(
    userId,
    activeInstitutionId
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            User not found.
          </CardContent>
        </Card>
      </div>
    );
  }

  const user = profile as any;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          {/* Avatar + Message button row */}
          <div className="flex items-start justify-between gap-4">
            <Avatar className="h-20 w-20 shrink-0 ring-4 ring-stone-100">
              <AvatarImage src={getFileUrl(user.profile_picture)} />
              <AvatarFallback className="text-2xl bg-amber-100 text-amber-700 font-bold">
                {user.full_name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {!isOwnProfile && (
              <button
                onClick={() => createConversation.mutate(userId)}
                disabled={createConversation.isPending}
                className="shrink-0 flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 hover:border-stone-300 disabled:opacity-50 transition-colors"
              >
                {createConversation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MessageSquare className="h-4 w-4" />
                )}
                Message
              </button>
            )}
          </div>

          {/* Name + Bio + Meta */}
          <div className="mt-4">
            <h1 className="text-xl font-bold text-stone-900">{user.full_name}</h1>
            {user.bio && (
              <p className="mt-1 text-sm text-stone-500 leading-relaxed">{user.bio}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-400">
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {user.location}
                </span>
              )}
              {user.created_at && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Joined {new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Institutions */}
      {user.memberships?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" />
              Institutions
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-4">
            <div className="space-y-3">
              {user.memberships.map((m: any) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 rounded-md border p-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                    <Building2 className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {m.institution?.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {m.role}
                      {m.department && ` · ${m.department}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Work Experience */}
      {user.work_experiences?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Briefcase className="h-4 w-4" />
              Work Experience
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-4">
            <div className="space-y-4">
              {user.work_experiences.map((exp: any) => (
                <div key={exp.id} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{exp.position}</p>
                    <p className="text-xs text-muted-foreground">
                      {exp.company} · {exp.employment_type?.replace("_", " ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(exp.start_date).toLocaleDateString(undefined, {
                        month: "short",
                        year: "numeric",
                      })}
                      {" - "}
                      {exp.is_current
                        ? "Present"
                        : exp.end_date
                          ? new Date(exp.end_date).toLocaleDateString(
                              undefined,
                              { month: "short", year: "numeric" }
                            )
                          : ""}
                    </p>
                    {exp.is_current && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        Current
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Posts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Posts</CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4">
          {postsLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : !postsData?.data.length ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No posts to show.
            </p>
          ) : (
            <div className="space-y-4">
              {postsData.data.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
