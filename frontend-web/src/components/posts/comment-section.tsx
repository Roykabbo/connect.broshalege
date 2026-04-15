"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, CornerDownRight, Loader2 } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import {
  usePostComments,
  useCreateComment,
  useDeleteComment,
  useVoteComment,
} from "@/hooks/use-posts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { CommentDetail, VoteType } from "shared/src/types";
import { getFileUrl } from "@/lib/utils/get-file-url";
import { cn } from "@/lib/utils";

function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

interface CommentItemProps {
  comment: CommentDetail;
  postId: string;
  depth?: number;
}

function CommentItem({ comment, postId, depth = 0 }: CommentItemProps) {
  const { user } = useAuthStore();
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const deleteComment = useDeleteComment(postId);
  const voteComment = useVoteComment(postId);
  const createComment = useCreateComment(postId);

  const isAuthor = user?.id === comment.author.id;
  const score = comment.upvote_count - comment.downvote_count;

  function handleVote(value: VoteType) {
    voteComment.mutate({ commentId: comment.id, value });
  }

  function handleReplySubmit() {
    if (!replyText.trim()) return;
    createComment.mutate(
      { content: replyText.trim(), parent_id: comment.id },
      {
        onSuccess: () => {
          setReplyText("");
          setShowReply(false);
        },
      }
    );
  }

  return (
    <div className={cn("flex gap-2", depth > 0 && "ml-6 mt-2")}>
      {/* Indent guide line for replies */}
      {depth > 0 && (
        <div className="w-0.5 shrink-0 rounded-full bg-border" />
      )}

      <div className="flex-1 min-w-0">
        {/* Author row */}
        <div className="flex items-center gap-1.5">
          <Avatar className="h-6 w-6">
            <AvatarImage src={getFileUrl(comment.author.profile_picture)} />
            <AvatarFallback className="text-xs">
              {comment.author.full_name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs font-semibold">{comment.author.full_name}</span>
          <span className="text-xs text-muted-foreground">·</span>
          <span className="text-xs text-muted-foreground">{timeAgo(comment.created_at)}</span>
        </div>

        {/* Comment body */}
        <p className="mt-1 text-sm whitespace-pre-wrap">{comment.content}</p>

        {/* Actions row */}
        <div className="mt-1 flex items-center gap-0">
          {/* Upvote */}
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-6 w-6",
              comment.user_vote === "UPVOTE"
                ? "text-primary"
                : "text-muted-foreground hover:text-primary"
            )}
            onClick={() => handleVote("UPVOTE")}
            disabled={voteComment.isPending}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>

          {/* Score */}
          <span
            className={cn(
              "text-xs font-bold tabular-nums px-0.5",
              comment.user_vote === "UPVOTE"
                ? "text-primary"
                : comment.user_vote === "DOWNVOTE"
                  ? "text-blue-500"
                  : "text-muted-foreground"
            )}
          >
            {score}
          </span>

          {/* Downvote */}
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-6 w-6",
              comment.user_vote === "DOWNVOTE"
                ? "text-blue-500"
                : "text-muted-foreground hover:text-blue-500"
            )}
            onClick={() => handleVote("DOWNVOTE")}
            disabled={voteComment.isPending}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>

          {/* Reply button (only on top-level) */}
          {depth === 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setShowReply((v) => !v)}
            >
              <CornerDownRight className="h-3 w-3" />
              Reply
            </Button>
          )}

          {/* Delete */}
          {isAuthor && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-destructive"
              onClick={() => deleteComment.mutate(comment.id)}
              disabled={deleteComment.isPending}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>

        {/* Inline reply form */}
        {showReply && (
          <div className="mt-2 flex flex-col gap-2">
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="min-h-[60px] text-sm resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  handleReplySubmit();
                }
              }}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                className="h-7 text-xs"
                onClick={handleReplySubmit}
                disabled={!replyText.trim() || createComment.isPending}
              >
                {createComment.isPending && (
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                )}
                Reply
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => {
                  setShowReply(false);
                  setReplyText("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Nested replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} postId={postId} depth={1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface CommentSectionProps {
  postId: string;
}

export function CommentSection({ postId }: CommentSectionProps) {
  const { data: comments, isLoading } = usePostComments(postId, true);
  const createComment = useCreateComment(postId);
  const [newComment, setNewComment] = useState("");
  const { user } = useAuthStore();

  function handleSubmit() {
    if (!newComment.trim()) return;
    createComment.mutate(
      { content: newComment.trim() },
      { onSuccess: () => setNewComment("") }
    );
  }

  return (
    <div className="mt-3 space-y-4 border-t pt-3">
      {/* New comment form */}
      {user && (
        <div className="flex gap-2">
          <Avatar className="h-7 w-7 shrink-0 mt-0.5">
            <AvatarImage src={getFileUrl(user.profile_picture)} />
            <AvatarFallback className="text-xs">
              {user.full_name?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="min-h-[60px] text-sm resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  handleSubmit();
                }
              }}
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">Ctrl+Enter to submit</p>
              <Button
                size="sm"
                className="h-7 text-xs"
                onClick={handleSubmit}
                disabled={!newComment.trim() || createComment.isPending}
              >
                {createComment.isPending && (
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                )}
                Comment
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Comments list */}
      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : !comments?.length ? (
        <p className="py-2 text-center text-xs text-muted-foreground">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} postId={postId} />
          ))}
        </div>
      )}
    </div>
  );
}
