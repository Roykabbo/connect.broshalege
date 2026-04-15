"use client";

import { useRef, useState } from "react";
import { useSendMessage, useTypingIndicator } from "@/hooks/use-messages";
import { FilePreview } from "@/components/posts/file-preview";
import { Loader2, Paperclip, Send } from "lucide-react";
import { toast } from "sonner";

const MAX_FILES = 5;

interface MessageInputProps {
  conversationId: string;
  receiverId: string;
}

export function MessageInput({ conversationId, receiverId }: MessageInputProps) {
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendMessage = useSendMessage(conversationId);
  const { startTyping, stopTyping } = useTypingIndicator(conversationId, receiverId);

  const handleSubmit = () => {
    if (!content.trim() && files.length === 0) return;
    sendMessage.mutate(
      { content: content.trim() || "(attachment)", files: files.length > 0 ? files : undefined },
      {
        onSuccess: () => {
          setContent("");
          setFiles([]);
          stopTyping();
          // reset textarea height
          if (textareaRef.current) textareaRef.current.style.height = "auto";
        },
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    // auto-grow
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
    startTyping();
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

  const canSend = !sendMessage.isPending && (!!content.trim() || files.length > 0);

  return (
    <div className="shrink-0 border-t border-stone-100 bg-white px-3 py-3">
      {/* File previews */}
      {files.length > 0 && (
        <div className="mb-2 grid gap-2 sm:grid-cols-2">
          {files.map((file, i) => (
            <FilePreview
              key={`${file.name}-${i}`}
              file={file}
              onRemove={() => setFiles((p) => p.filter((_, j) => j !== i))}
            />
          ))}
        </div>
      )}

      {/* Unified input pill */}
      <div className="flex items-end gap-1 rounded-2xl border border-stone-200 bg-stone-50 px-1 py-1 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
        {/* Attach */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={sendMessage.isPending || files.length >= MAX_FILES}
          className="h-8 w-8 shrink-0 flex items-center justify-center rounded-xl text-stone-400 hover:text-stone-600 hover:bg-stone-200 disabled:opacity-40 transition-colors"
          aria-label="Attach file"
        >
          <Paperclip className="h-4 w-4" />
        </button>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          placeholder="Message…"
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={sendMessage.isPending}
          rows={1}
          className="flex-1 min-w-0 bg-transparent py-1.5 text-sm text-stone-800 placeholder:text-stone-400 resize-none focus:outline-none leading-relaxed"
          style={{ minHeight: "32px", maxHeight: "120px" }}
        />

        {/* Send */}
        <button
          onClick={handleSubmit}
          disabled={!canSend}
          className="h-8 w-8 shrink-0 flex items-center justify-center rounded-xl bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Send message"
        >
          {sendMessage.isPending
            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
            : <Send className="h-3.5 w-3.5" />
          }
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
    </div>
  );
}
