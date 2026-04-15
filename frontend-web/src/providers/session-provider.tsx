"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { Loader2 } from "lucide-react";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // setTimeout(0) ensures zustand persist has hydrated from localStorage
    // (persist resolves via microtask; setTimeout fires after all microtasks)
    const id = setTimeout(async () => {
      const { user, accessToken, setAuth, setUser, logout } =
        useAuthStore.getState();

      if (user && !accessToken) {
        try {
          const result = await authService.refresh();
          setAuth(user, result.access_token);

          // Backfill account_type for sessions created before this field existed
          if (!user.account_type) {
            const profile = await userService.getMe();
            setUser({ ...user, account_type: profile.account_type });
          }
        } catch {
          logout();
        }
      }

      setIsReady(true);
    }, 0);

    return () => clearTimeout(id);
  }, []);

  if (!isReady) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
