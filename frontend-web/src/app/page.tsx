"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Loader2 } from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Wait for Zustand persist hydration
    const id = setTimeout(() => {
      const { user } = useAuthStore.getState();
      if (user?.account_type === "INSTITUTION") {
        router.replace("/institution/dashboard");
      } else {
        router.replace("/feed");
      }
    }, 0);

    return () => clearTimeout(id);
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}
