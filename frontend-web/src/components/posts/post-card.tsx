"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MoreHorizontal,
  Trash2,
  MessageCircle,
  Pin,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useDeletePost, useVotePost } from "@/hooks/use-posts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PostSummary, VoteType } from "shared/src/types";
import { AttachmentGallery } from "./attachment-gallery";
import { CommentSection } from "./comment-section";
import { getFileUrl } from "@/lib/utils/get-file-url";
import { cn } from "@/lib/utils";

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d`;
  return new Date(date).toLocaleDateString();
}

interface PostCardProps {
  post: PostSummary;
}

export function PostCard({ post }: PostCardProps) {
  const { user } = useAuthStore();
  const deletePost = useDeletePost();
  const votePost = useVotePost(post.id);
  const [showComments, setShowComments] = useState(false);

  const isAuthor = user?.id === post.author.id;
  const profileHref =
    user?.account_type === "INSTITUTION"
      ? `/institution/profile/${post.author.id}`
      : `/profile/${post.author.id}`;

  const score = post.upvote_count - post.downvote_count;

  function handleVote(value: VoteType) {
    votePost.mutate(value);
  }

  const upvoted = post.user_vote === "UPVOTE";
  const downvoted = post.user_vote === "DOWNVOTE";

  return (
    <article className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden transition-shadow duration-200 hover:shadow-md">
      {/* Header */}
      <div className="flex items-start justify-between px-4 pt-4 pb-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link href={profileHref} className="shrink-0">
            <Avatar className="h-10 w-10 ring-2 ring-stone-100 ring-offset-1">
              <AvatarImage src={getFileUrl(post.author.profile_picture)} />
              <AvatarFallback className="bg-amber-100 text-amber-700 text-sm font-semibold">
                {post.author.full_name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={profileHref}
                className="text-sm font-semibold text-stone-900 hover:text-amber-700 transition-colors leading-tight"
              >
                {post.author.full_name}
              </Link>
              {post.is_pinned && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                  <Pin className="h-2.5 w-2.5" />
                  Pinned
                </span>
              )}
            </div>
            <p className="text-xs text-stone-400 mt-0.5">{timeAgo(post.created_at)}</p>
          </div>
        </div>

        {isAuthor && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-2 shrink-0 h-8 w-8 flex items-center justify-center rounded-full text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => deletePost.mutate(post.id)}
                disabled={deletePost.isPending}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Body */}
      <div className="px-4 pt-3 pb-4">
        <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
        {post.attachments && post.attachments.length > 0 && (
          <div className="mt-3">
            <AttachmentGallery attachments={post.attachments} />
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-stone-100" />

      {/* Action bar */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        {/* Vote pill */}
        <div
          className={cn(
            "inline-flex items-center rounded-full border text-xs font-medium overflow-hidden transition-colors",
            upvoted
              ? "border-amber-300 bg-amber-50"
              : downvoted
                ? "border-blue-200 bg-blue-50"
                : "border-stone-200 bg-stone-50"
          )}
        >
          {/* Upvote */}
          <button
            onClick={() => handleVote("UPVOTE")}
            disabled={votePost.isPending}
            aria-label="Upvote"
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 transition-colors",
              upvoted
                ? "text-amber-600"
                : "text-stone-500 hover:text-amber-600 hover:bg-amber-50"
            )}
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Upvote</span>
          </button>

          {/* Score */}
          <div className="flex items-center px-2.5 border-x border-stone-200 select-none">
            <span
              className={cn(
                "font-bold tabular-nums",
                upvoted
                  ? "text-amber-600"
                  : downvoted
                    ? "text-blue-500"
                    : "text-stone-600"
              )}
            >
              {score}
            </span>
          </div>

          {/* Downvote */}
          <button
            onClick={() => handleVote("DOWNVOTE")}
            disabled={votePost.isPending}
            aria-label="Downvote"
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 transition-colors",
              downvoted
                ? "text-blue-500"
                : "text-stone-500 hover:text-blue-500 hover:bg-blue-50"
            )}
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Downvote</span>
          </button>
        </div>

        {/* Comment button */}
        <button
          onClick={() => setShowComments((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors",
            showComments
              ? "border-stone-300 bg-stone-100 text-stone-700"
              : "border-stone-200 bg-stone-50 text-stone-500 hover:border-stone-300 hover:text-stone-700"
          )}
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>
            {post.comment_count}
            <span className="hidden sm:inline">
              {" "}{post.comment_count === 1 ? "comment" : "comments"}
            </span>
          </span>
        </button>
      </div>

      {/* Comment section */}
      {showComments && (
        <div className="border-t border-stone-100 px-4 pt-3 pb-4">
          <CommentSection postId={post.id} />
        </div>
      )}
    </article>
  );
}
