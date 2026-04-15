"use client";

import { useRef, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useInstitutionStore } from "@/stores/institution-store";
import { useCreatePost } from "@/hooks/use-posts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FilePreview } from "./file-preview";
import { getFileUrl } from "@/lib/utils/get-file-url";
import { Loader2, Send, Paperclip } from "lucide-react";
import { toast } from "sonner";

const MAX_FILES = 10;

export function CreatePostForm() {
  const { user } = useAuthStore();
  const { activeInstitutionId } = useInstitutionStore();
  const createPost = useCreatePost();
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !activeInstitutionId) return;
    createPost.mutate(
      { institution_id: activeInstitutionId, content: content.trim(), files: files.length > 0 ? files : undefined },
      { onSuccess: () => { setContent(""); setFiles([]); } }
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (files.length + selected.length > MAX_FILES) {
      toast.error(`Max ${MAX_FILES} files`);
      return;
    }
    setFiles((prev) => [...prev, ...selected]);
    e.target.value = "";
  };

  const canPost = !!content.trim() && !!activeInstitutionId && !createPost.isPending;

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
      <form onSubmit={handleSubmit}>
        {/* Input area */}
        <div className="flex gap-3 px-4 pt-4 pb-3">
          <Avatar className="h-9 w-9 shrink-0 ring-2 ring-stone-100 ring-offset-1 mt-0.5">
            <AvatarImage src={getFileUrl(user?.profile_picture)} />
            <AvatarFallback className="bg-amber-100 text-amber-700 text-sm font-semibold">
              {user?.full_name?.charAt(0).toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <textarea
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            disabled={!activeInstitutionId || createPost.isPending}
            className="flex-1 min-w-0 resize-none bg-transparent text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none leading-relaxed"
          />
        </div>

        {/* File previews */}
        {files.length > 0 && (
          <div className="px-4 pb-3 grid gap-2 sm:grid-cols-2">
            {files.map((file, i) => (
              <FilePreview key={`${file.name}-${i}`} file={file} onRemove={() => setFiles((p) => p.filter((_, j) => j !== i))} />
            ))}
          </div>
        )}

        {/* Action bar — always visible, separated by a border */}
        <div className="border-t border-stone-100 flex items-center justify-between px-3 py-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={!activeInstitutionId || createPost.isPending || files.length >= MAX_FILES}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-stone-500 hover:text-stone-700 hover:bg-stone-100 disabled:opacity-40 transition-colors"
          >
            <Paperclip className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Attach</span>
            {files.length > 0 && <span className="text-stone-400">· {files.length}</span>}
          </button>

          <button
            type="submit"
            disabled={!canPost}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 active:bg-amber-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {createPost.isPending
              ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
              : <Send className="h-3.5 w-3.5" />
            }
            Post
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/gif,image/webp,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,text/plain"
          onChange={handleFileSelect}
          className="hidden"
        />
      </form>
    </div>
  );
}
