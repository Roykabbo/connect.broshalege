import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AccountType } from "shared/src/types";

interface User {
  id: string;
  email: string;
  full_name: string;
  profile_picture: string | null;
  account_type: AccountType;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setAuth: (user, accessToken) =>
        set({ user, accessToken, isAuthenticated: true }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setUser: (user) => set({ user }),
      logout: () =>
        set({ user: null, accessToken: null, isAuthenticated: false }),
    }),
    {
      name: "broshalege-auth",
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (!error && state) {
            // Restore isAuthenticated from persisted user via proper setState
            useAuthStore.setState({
              isAuthenticated: state.user !== null,
            });
          }
        };
      },
    }
  )
);
