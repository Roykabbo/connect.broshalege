"use client";

import { useRef, useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useInstitutionStore } from "@/stores/institution-store";
import { useMyGroup } from "@/hooks/use-groups";
import { useGroupMembers } from "@/hooks/use-groups";
import {
  useGroupPosts,
  useCreateGroupPost,
  useDeleteGroupPost,
  useToggleLike,
  usePinPost,
  useUnpinPost,
} from "@/hooks/use-group-posts";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Users,
  Star,
  User,
  Send,
  Megaphone,
  Pin,
  PinOff,
  Trash2,
  Heart,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  GraduationCap,
} from "lucide-react";
import { getFileUrl } from "@/lib/utils/get-file-url";
import { formatDistanceToNow } from "date-fns";
import type { GroupPost } from "@/services/group-post.service";
import type { GroupMember } from "@/services/group.service";

export default function GroupPage() {
  const activeInstitutionId = useInstitutionStore((s) => s.activeInstitutionId);
  const { data: myGroup, isLoading: groupLoading } = useMyGroup();
  const { data: postsData, isLoading: postsLoading } = useGroupPosts(
    myGroup?.id ?? null
  );
  const [membersOpen, setMembersOpen] = useState(false);

  const isLoading = groupLoading || (!!myGroup && postsLoading);

  if (!activeInstitutionId) {
    return <NoInstitution />;
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!myGroup) {
    return <NoGroup />;
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem-5.5rem)] max-w-4xl flex-col gap-0 overflow-hidden lg:h-[calc(100vh-3.5rem)]">
      {/* Group Header */}
      <GroupHeader
        group={myGroup}
        onViewMembers={() => setMembersOpen(true)}
      />

      {/* Pinned Posts */}
      {postsData && postsData.pinned.length > 0 && (
        <PinnedSection
          posts={postsData.pinned}
          groupId={myGroup.id}
          isCR={myGroup.my_role === "CR"}
        />
      )}

      {/* Feed + Compose */}
      <GroupFeed
        group={myGroup}
        posts={postsData?.posts ?? []}
        postsLoading={postsLoading && !postsData}
      />

      {/* Members Dialog */}
      <MembersDialog
        groupId={myGroup.id}
        open={membersOpen}
        onOpenChange={setMembersOpen}
      />
    </div>
  );
}

// ─── Group Header ────────────────────────────────────────────────────────────

function GroupHeader({
  group,
  onViewMembers,
}: {
  group: NonNullable<ReturnType<typeof useMyGroup>["data"]>;
  onViewMembers: () => void;
}) {
  return (
    <div className="shrink-0 border-b bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <GraduationCap className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold text-stone-900">{group.name}</p>
            {group.my_role === "CR" && (
              <Badge className="shrink-0 text-xs bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-300">
                <Star className="mr-1 h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                CR
              </Badge>
            )}
          </div>
          <button
            onClick={onViewMembers}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <Users className="h-3 w-3" />
            {group.member_count} member{group.member_count !== 1 ? "s" : ""}
            {group.cr_user && (
              <>
                <span className="mx-1">·</span>
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                CR: {group.cr_user.full_name}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Pinned Posts ─────────────────────────────────────────────────────────────

function PinnedSection({
  posts,
  groupId,
  isCR,
}: {
  posts: GroupPost[];
  groupId: string;
  isCR: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const unpinPost = useUnpinPost(groupId);

  return (
    <div className="shrink-0 border-b bg-amber-50/50 px-4 py-2">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-1.5 text-xs font-medium text-amber-700"
      >
        <Pin className="h-3 w-3" />
        {posts.length} Pinned Post{posts.length !== 1 ? "s" : ""}
        {expanded ? (
          <ChevronUp className="ml-auto h-3.5 w-3.5" />
        ) : (
          <ChevronDown className="ml-auto h-3.5 w-3.5" />
        )}
      </button>
      {expanded && (
        <div className="mt-2 space-y-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-start gap-2 rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            >
              {post.is_announcement && (
                <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              )}
              <p className="flex-1 text-stone-700 line-clamp-2">{post.content}</p>
              {isCR && (
                <button
                  onClick={() => unpinPost.mutate(post.id)}
                  disabled={unpinPost.isPending}
                  className="ml-1 shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                  title="Unpin"
                >
                  <PinOff className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Group Feed ───────────────────────────────────────────────────────────────

function GroupFeed({
  group,
  posts,
  postsLoading,
}: {
  group: NonNullable<ReturnType<typeof useMyGroup>["data"]>;
  posts: GroupPost[];
  postsLoading: boolean;
}) {
  const { user } = useAuthStore();
  const createPost = useCreateGroupPost(group.id);
  const deletePost = useDeleteGroupPost(group.id);
  const toggleLike = useToggleLike(group.id);
  const pinPost = usePinPost(group.id);

  const [content, setContent] = useState("");
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const feedBottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isCR = group.my_role === "CR";

  // Scroll to bottom when new posts arrive
  useEffect(() => {
    feedBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [posts.length]);

  function handleSend() {
    if (!content.trim()) return;
    createPost.mutate(
      { content: content.trim(), is_announcement: isAnnouncement },
      {
        onSuccess: () => {
          setContent("");
          setIsAnnouncement(false);
          textareaRef.current?.focus();
        },
      }
    );
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // Reverse so newest is at bottom (chat style)
  const orderedPosts = [...posts].reverse();

  return (
    <>
      {/* Scrollable feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {postsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : orderedPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
            <MessageCircle className="mb-3 h-10 w-10" />
            <p className="font-medium">No posts yet</p>
            <p className="mt-1 text-sm">
              Be the first to post something in your class group!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orderedPosts.map((post) => (
              <PostBubble
                key={post.id}
                post={post}
                currentUserId={user?.id ?? ""}
                isCR={isCR}
                onDelete={() => deletePost.mutate(post.id)}
                onLike={() => toggleLike.mutate(post.id)}
                onPin={() => pinPost.mutate({ postId: post.id, pinOrder: 1 })}
                isDeleting={deletePost.isPending}
                isLiking={toggleLike.isPending}
              />
            ))}
          </div>
        )}
        <div ref={feedBottomRef} />
      </div>

      {/* Compose bar */}
      <div className="shrink-0 border-t border-stone-100 bg-white px-3 py-3">
        <div
          className={`flex items-end gap-1 rounded-2xl border px-1 py-1 transition-all focus-within:ring-2 ${
            isAnnouncement
              ? "border-amber-300 bg-amber-50 focus-within:border-amber-400 focus-within:ring-amber-500/20"
              : "border-stone-200 bg-stone-50 focus-within:border-amber-400 focus-within:ring-amber-500/20"
          }`}
        >
          {/* Announcement toggle — CR only */}
          {isCR && (
            <button
              type="button"
              onClick={() => setIsAnnouncement((v) => !v)}
              className={`h-8 w-8 shrink-0 flex items-center justify-center rounded-xl transition-colors ${
                isAnnouncement
                  ? "bg-amber-500 text-white"
                  : "text-stone-400 hover:text-amber-600 hover:bg-stone-200"
              }`}
              title={isAnnouncement ? "Announcement on" : "Post as announcement"}
            >
              <Megaphone className="h-4 w-4" />
            </button>
          )}

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isCR && isAnnouncement ? "Announce to your class…" : "Message your class…"
            }
            rows={1}
            disabled={createPost.isPending}
            className="flex-1 min-w-0 bg-transparent py-1.5 text-sm text-stone-800 placeholder:text-stone-400 resize-none focus:outline-none leading-relaxed"
            style={{ minHeight: "32px", maxHeight: "120px" }}
          />

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={!content.trim() || createPost.isPending}
            className="h-8 w-8 shrink-0 flex items-center justify-center rounded-xl bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Send"
          >
            {createPost.isPending
              ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
              : <Send className="h-3.5 w-3.5" />
            }
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Post Bubble ──────────────────────────────────────────────────────────────

function PostBubble({
  post,
  currentUserId,
  isCR,
  onDelete,
  onLike,
  onPin,
  isDeleting,
  isLiking,
}: {
  post: GroupPost;
  currentUserId: string;
  isCR: boolean;
  onDelete: () => void;
  onLike: () => void;
  onPin: () => void;
  isDeleting: boolean;
  isLiking: boolean;
}) {
  const isOwn = post.author.id === currentUserId;

  return (
    <div
      className={`flex gap-2 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center self-end rounded-full bg-muted">
        {post.author.profile_picture ? (
          <img
            src={getFileUrl(post.author.profile_picture)}
            alt=""
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <User className="h-4 w-4 text-muted-foreground" />
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] ${isOwn ? "items-end" : "items-start"} flex flex-col gap-1`}>
        {/* Sender name + time */}
        <div
          className={`flex items-center gap-1.5 text-xs text-muted-foreground ${
            isOwn ? "flex-row-reverse" : ""
          }`}
        >
          <span className="font-medium text-stone-700">
            {isOwn ? "You" : post.author.full_name}
          </span>
          <span>·</span>
          <span>
            {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
          </span>
        </div>

        {/* Message card */}
        <div
          className={`relative rounded-2xl px-3.5 py-2.5 text-sm ${
            post.is_announcement
              ? "border border-amber-300 bg-amber-50 text-amber-900"
              : isOwn
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-stone-800"
          }`}
        >
          {post.is_announcement && (
            <div className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-amber-700">
              <Megaphone className="h-3 w-3" />
              Announcement
            </div>
          )}
          <p className="whitespace-pre-wrap leading-relaxed">{post.content}</p>

          {/* Like/comment counts */}
          {(post._count.likes > 0 || post._count.comments > 0) && (
            <div
              className={`mt-1.5 flex items-center gap-2 text-xs ${
                isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
              }`}
            >
              {post._count.likes > 0 && (
                <span className="flex items-center gap-0.5">
                  <Heart className="h-3 w-3" />
                  {post._count.likes}
                </span>
              )}
              {post._count.comments > 0 && (
                <span className="flex items-center gap-0.5">
                  <MessageCircle className="h-3 w-3" />
                  {post._count.comments}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action bar */}
        <div className={`flex items-center gap-1 ${isOwn ? "flex-row-reverse" : ""}`}>
            <button
              onClick={onLike}
              disabled={isLiking}
              className="rounded-full p-1 text-muted-foreground hover:text-red-500 transition-colors"
              title="Like"
            >
              <Heart className="h-3.5 w-3.5" />
            </button>
            {isCR && !post.is_pinned && (
              <button
                onClick={onPin}
                className="rounded-full p-1 text-muted-foreground hover:text-amber-600 transition-colors"
                title="Pin post"
              >
                <Pin className="h-3.5 w-3.5" />
              </button>
            )}
            {(isOwn || isCR) && (
              <button
                onClick={onDelete}
                disabled={isDeleting}
                className="rounded-full p-1 text-muted-foreground hover:text-destructive transition-colors"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
      </div>
    </div>
  );
}

// ─── Members Dialog ───────────────────────────────────────────────────────────

function MembersDialog({
  groupId,
  open,
  onOpenChange,
}: {
  groupId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data, isLoading } = useGroupMembers(open ? groupId : null, {
    limit: 100,
  });
  const members: GroupMember[] = data?.members ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            Group Members
          </DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : (
          <div className="max-h-80 space-y-1 overflow-y-auto">
            {members.map((member) => (
              <div
                key={member.user.id}
                className="flex items-center gap-3 rounded-md px-2 py-2"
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
                <span className="flex-1 text-sm font-medium">
                  {member.user.full_name}
                </span>
                {member.role === "CR" && (
                  <span className="flex items-center gap-1 text-xs text-amber-600">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    CR
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Empty States ─────────────────────────────────────────────────────────────

function NoInstitution() {
  return (
    <Card className="mx-auto max-w-md mt-8">
      <CardContent className="flex flex-col items-center py-12 text-center text-muted-foreground">
        <GraduationCap className="mb-3 h-10 w-10" />
        <p className="font-medium">No active institution</p>
        <p className="mt-1 text-sm">
          Select an institution from the switcher in the sidebar to see your
          class group.
        </p>
      </CardContent>
    </Card>
  );
}

function NoGroup() {
  return (
    <Card className="mx-auto max-w-md mt-8">
      <CardContent className="flex flex-col items-center py-12 text-center text-muted-foreground">
        <Users className="mb-3 h-10 w-10" />
        <p className="font-medium">No class group yet</p>
        <p className="mt-1 text-sm">
          You haven&apos;t been assigned to a group yet. Groups are created
          automatically when your membership is approved and includes your
          department and batch information.
        </p>
      </CardContent>
    </Card>
  );
}
