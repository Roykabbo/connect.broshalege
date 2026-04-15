"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

function isImageUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return IMAGE_EXTENSIONS.some((ext) => lower.includes(ext));
}

function getFileName(url: string): string {
  const parts = url.split("/");
  return parts[parts.length - 1];
}

interface AttachmentGalleryProps {
  attachments: string[];
}

export function AttachmentGallery({ attachments }: AttachmentGalleryProps) {
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const images = attachments.filter(isImageUrl);
  const documents = attachments.filter((a) => !isImageUrl(a));

  return (
    <div className="mt-3 space-y-2">
      {images.length > 0 && (
        <div
          className={`grid gap-2 ${
            images.length === 1
              ? "grid-cols-1"
              : images.length === 2
                ? "grid-cols-2"
                : "grid-cols-2 sm:grid-cols-3"
          }`}
        >
          {images.map((url) => (
            <button
              key={url}
              type="button"
              className="overflow-hidden rounded-md border focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              onClick={() => setViewingImage(url)}
            >
              <img
                src={`${API_URL}${url}`}
                alt="Post attachment"
                className="h-48 w-full object-cover transition-transform hover:scale-105"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      {documents.length > 0 && (
        <div className="space-y-1">
          {documents.map((url) => (
            <a
              key={url}
              href={`${API_URL}${url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md border p-2 text-sm transition-colors hover:bg-muted"
            >
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{getFileName(url)}</span>
              <Download className="h-4 w-4 shrink-0 text-muted-foreground" />
            </a>
          ))}
        </div>
      )}

      <Dialog
        open={!!viewingImage}
        onOpenChange={(open) => !open && setViewingImage(null)}
      >
        <DialogContent className="max-w-3xl p-2">
          <DialogTitle className="sr-only">Image preview</DialogTitle>
          {viewingImage && (
            <img
              src={`${API_URL}${viewingImage}`}
              alt="Full size attachment"
              className="w-full rounded"
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
