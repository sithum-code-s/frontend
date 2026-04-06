import axios from "axios";
import { supabase } from "./supabase";

export const api = axios.create({
  baseURL: import.meta.env.VITE_PUBLIC_API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    // Attach CSRF token from cookie to header
    if (typeof window !== "undefined") {
      const csrfToken = document.cookie
        .split(";")
        .map((c) => c.trim())
        .find((c) => c.startsWith("csrf_token="));
      if (csrfToken) {
        config.headers["X-CSRF-Token"] = csrfToken.split("=")[1];
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor with silent session renewal
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;

    if (status === 401) {
      // Attempt silent Supabase session refresh
      try {
        const { data, error: refreshError } = await supabase.auth.refreshSession();
        if (!refreshError && data.session?.access_token) {
          // Call backend refresh endpoint
          await api.post("/auth/refresh", { token: data.session.access_token });
          // Retry original request
          error.config._retry = true;
          return api(error.config);
        }
      } catch {
        // Optionally handle refresh error
      }
    }

    if (status === 500) {
      console.log("Server error");
    }

    return Promise.reject(error);
  }
);
