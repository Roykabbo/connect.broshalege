"use client";

import React from "react";
import { usePublicProfile } from "@/hooks/use-auth";
import { useUserPosts } from "@/hooks/use-posts";
import { useMyInstitution } from "@/hooks/use-institutions";
import { PostCard } from "@/components/posts/post-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getFileUrl } from "@/lib/utils/get-file-url";
import {
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  Loader2,
} from "lucide-react";

export default function InstitutionProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = React.use(params);
  const { data: institution } = useMyInstitution();
  const { data: profile, isLoading } = usePublicProfile(userId);
  const { data: postsData, isLoading: postsLoading } = useUserPosts(userId, institution?.id);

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
          <Avatar className="h-20 w-20 ring-4 ring-stone-100">
            <AvatarImage src={getFileUrl(user.profile_picture)} />
            <AvatarFallback className="text-2xl bg-amber-100 text-amber-700 font-bold">
              {user.full_name?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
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
