"use client";

import { useState } from "react";
import { useInstitutionStore } from "@/stores/institution-store";
import { useInstitutionPosts } from "@/hooks/use-posts";
import { CreatePostForm } from "@/components/posts/create-post-form";
import { PostCard } from "@/components/posts/post-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";

export default function FeedPage() {
  const { activeInstitutionId, activeInstitutionName } = useInstitutionStore();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useInstitutionPosts(activeInstitutionId, page);

  if (!activeInstitutionId) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Building2 className="mb-3 h-12 w-12 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No Active Institution</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Join an institution to see posts from your community.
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
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="px-1">
        <h2 className="text-lg font-bold text-stone-900">{activeInstitutionName}</h2>
        <p className="text-sm text-stone-400 mt-0.5">Institution feed</p>
      </div>

      <CreatePostForm />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !data?.data.length ? (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm py-12 text-center text-stone-400">
          <p className="text-sm">No posts yet. Be the first to share something!</p>
        </div>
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
