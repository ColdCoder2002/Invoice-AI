import { create } from "zustand";
import { authApi } from "../api/auth.api.js";

// Token JS mein kahin nahi rakhte, wo httpOnly cookie mein hai. Yahan sirf user profile hai.
export const useAuthStore = create((set, get) => ({
  user: null,
  status: "loading", // loading | in | out

  init: async () => {
    try {
      set({ user: await authApi.me(), status: "in" });
    } catch {
      set({ user: null, status: "out" });
    }
  },

  login: async (credentials) => {
    set({ user: await authApi.login(credentials), status: "in" });
  },

  register: async (form) => {
    await authApi.register(form);
    await get().login({ email: form.email, password: form.password });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, status: "out" });
    }
  },

  sessionExpired: () => set({ user: null, status: "out" }),
  setOrg: (org) => set((state) => ({ user: { ...state.user, org } })),
}));
