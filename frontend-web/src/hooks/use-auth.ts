"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { useInstitutionStore } from "@/stores/institution-store";
import { toast } from "sonner";
import { AxiosError } from "axios";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.error?.message || error.message;
  }
  return "Something went wrong";
}

export function useLogin() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: (data) => {
      setAuth(data.user, data.access_token);
      router.push(
        data.user.account_type === "INSTITUTION"
          ? "/institution/dashboard"
          : "/feed"
      );
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: authService.register,
    onSuccess: () => {
      router.push("/login?registered=true");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      logout();
      useInstitutionStore.getState().clearActiveInstitution();
      queryClient.clear();
      router.push("/login");
    },
    onError: () => {
      // Force logout even if API call fails (backend logout might 401 if token expired).
      // Use /api/auth/signout instead of /login directly so the httpOnly cookie is
      // cleared server-side — otherwise middleware sees the stale cookie and redirects
      // the user back away from /login in an infinite loop.
      logout();
      useInstitutionStore.getState().clearActiveInstitution();
      queryClient.clear();
      window.location.href = "/api/auth/signout";
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useResetPassword() {
  const router = useRouter();

  return useMutation({
    mutationFn: authService.resetPassword,
    onSuccess: () => {
      router.push("/login?reset=true");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function useCurrentUser() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ["currentUser"],
    queryFn: userService.getMe,
    enabled: isAuthenticated,
  });
}

export function useUpdateProfilePicture() {
  const queryClient = useQueryClient();
  const { setUser, user } = useAuthStore();

  return useMutation({
    mutationFn: (file: File) => userService.updateProfilePicture(file),
    onSuccess: (data: any) => {
      // Update auth store so header reflects change immediately
      if (user) {
        setUser({ ...user, profile_picture: data.profile_picture });
      }
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      toast.success("Profile picture updated");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

export function usePublicProfile(userId: string) {
  return useQuery({
    queryKey: ["publicProfile", userId],
    queryFn: () => userService.getPublicProfile(userId),
    enabled: !!userId,
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: { current_password: string; new_password: string }) =>
      userService.changePassword(payload),
    onSuccess: () => {
      toast.success("Password changed successfully");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}
