"use client";

import { useRef } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useUpdateProfilePicture } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFileUrl } from "@/lib/utils/get-file-url";
import { Camera, Loader2, User } from "lucide-react";

export function ProfilePictureUpload() {
  const { user } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updatePicture = useUpdateProfilePicture();

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    updatePicture.mutate(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  const pictureUrl = getFileUrl(user?.profile_picture);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleClick}
        disabled={updatePicture.isPending}
        className="group relative h-16 w-16 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Avatar className="h-16 w-16">
          <AvatarImage src={pictureUrl} />
          <AvatarFallback className="text-xl">
            {user?.full_name?.charAt(0).toUpperCase() || (
              <User className="h-8 w-8" />
            )}
          </AvatarFallback>
        </Avatar>
        {/* Full overlay on hover (desktop) */}
        <div className="absolute inset-0 hidden items-center justify-center rounded-full bg-black/40 transition-opacity group-hover:flex">
          {updatePicture.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin text-white" />
          ) : (
            <Camera className="h-5 w-5 text-white" />
          )}
        </div>
        {/* Always-visible badge on mobile */}
        <div className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary shadow-sm sm:hidden">
          {updatePicture.isPending ? (
            <Loader2 className="h-3 w-3 animate-spin text-white" />
          ) : (
            <Camera className="h-3 w-3 text-white" />
          )}
        </div>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
