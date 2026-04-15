"use client";

import { useState } from "react";
import { useMyInstitution } from "@/hooks/use-institutions";
import { useInstitutionPosts } from "@/hooks/use-posts";
import { PostCard } from "@/components/posts/post-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
} from "lucide-react";

export default function InstitutionPostsPage() {
  const { data: institution, isLoading: instLoading } = useMyInstitution();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useInstitutionPosts(
    institution?.id ?? null,
    page
  );

  if (instLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Create your institution first to manage posts.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Posts</CardTitle>
          <CardDescription>
            Posts from members of {institution.name}
          </CardDescription>
        </CardHeader>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !data?.data.length ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <FileText className="mb-4 h-12 w-12" />
            <p className="text-lg font-medium">No posts yet</p>
            <p className="mt-1 text-sm">
              Posts from your institution members will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-4">
            {data.data.map((post) => (
              <PostCard key={post.id} post={post} />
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
