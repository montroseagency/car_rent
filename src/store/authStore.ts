import { create } from "zustand";
import { auth, type User } from "@/lib/api";

interface AuthState {
  user: User | null;
  loading: boolean;
  /** Fetch current user from /api/v1/auth/me/ and store in state */
  fetchMe: () => Promise<void>;
  /** Login with email/password, then fetch user profile */
  login: (email: string, password: string) => Promise<void>;
  /** Blacklist refresh token and clear state */
  logout: () => Promise<void>;
  /** Hydrate from localStorage without a network call — call on app mount */
  hydrate: () => boolean;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,

  hydrate() {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("velox_access")
        : null;
    return Boolean(token);
  },

  async fetchMe() {
    set({ loading: true });
    try {
      const user = await auth.me();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  async login(email, password) {
    set({ loading: true });
    try {
      await auth.login(email, password);
      const user = await auth.me();
      set({ user, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  async logout() {
    set({ loading: true });
    try {
      await auth.logout();
    } finally {
      set({ user: null, loading: false });
    }
  },
}));
