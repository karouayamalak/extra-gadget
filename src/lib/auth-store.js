import { create } from "zustand";
import { apiClient } from "./api/client";

const useAuth = create((set, get) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("xtra-auth-token") : null,
  isLoading: false,
  isInitialized: false,
  error: null,
  googleLogin: async (credential) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiClient.post("/auth/google", { credential });
      localStorage.setItem("xtra-auth-token", data.token);
      set({ user: data, token: data.token, isLoading: false, isInitialized: true });
      return data;
    } catch (err) {
      const msg = err.message || "Google authentication failed";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiClient.post("/auth/login", { email, password });
      localStorage.setItem("xtra-auth-token", data.token);
      set({ user: data, token: data.token, isLoading: false, isInitialized: true });
      return data;
    } catch (err) {
      const msg = err.message || "Login failed";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },
  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await apiClient.post("/auth/register", { name, email, password });
      localStorage.setItem("xtra-auth-token", data.token);
      set({ user: data, token: data.token, isLoading: false, isInitialized: true });
      return data;
    } catch (err) {
      const msg = err.message || "Registration failed";
      set({ isLoading: false, error: msg });
      throw new Error(msg);
    }
  },
  logout: () => {
    localStorage.removeItem("xtra-auth-token");
    set({ user: null, token: null, error: null });
  },
  fetchMe: async () => {
    const { token } = get();
    if (!token) {
      set({ isInitialized: true });
      return null;
    }
    set({ isLoading: true, error: null });
    try {
      const user = await apiClient.get("/auth/me");
      set({ user, isLoading: false, isInitialized: true });
      return user;
    } catch (err) {
      localStorage.removeItem("xtra-auth-token");
      set({ user: null, token: null, isLoading: false, isInitialized: true });
      return null;
    }
  },
  clearError: () => set({ error: null }),
}));
export { useAuth };
