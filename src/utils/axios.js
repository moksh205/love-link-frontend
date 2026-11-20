import axios from "axios";
import { toast } from "react-toastify";
import { isDemo, endDemo, demoAdapter } from "./demo";

const BASE_URL = "https://love-link-1755966442032.azurewebsites.net/api";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Important for sending cookies (refresh token)
});

// Demo mode: answer every request locally with fake data
axiosInstance.interceptors.request.use((config) => {
  if (isDemo()) config.adapter = demoAdapter;
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // ✅ Only retry if not already retried and not from refresh/login/verify-otp
    const shouldRetry =
      (error.response?.status === 503 ||
        error.response?.status === 403) &&
      !originalRequest._retry &&
      !originalRequest.silent &&
      !originalRequest.url.includes("/login") &&
      !originalRequest.url.includes("/verify-otp") &&
      !originalRequest.url.includes("/users/refresh");

    if (shouldRetry) {
      originalRequest._retry = true;

      try {
        // ✅ Use a separate axios instance to avoid interceptor loops
        await axios.post(`${BASE_URL}/users/refresh`, {}, { withCredentials: true });

        // ✅ Retry the original request
        return axiosInstance(originalRequest);
      } catch {

        // Detect banned user
        if (
          error.response?.status === 403 &&
          typeof error.response?.data === "string" &&
          error.response?.data.includes("User is banned")
        ) {
          window.location.href = "/banned";
          return; // prevent toast and further handling
        }

        if (
          error.response?.status === 503 &&
          typeof error.response?.data === "string" &&
          error.response?.data.includes("The service is temporarily unavailable due to maintenance.")
        ) {
          window.location.href = "/maintenance";
          return; // prevent toast and further handling
        }

        if (
          error.response?.status === 401 &&
          typeof error.response?.data === "string" &&
          ["No refresh token", "Missing token ID", "Invalid refresh token", "Invalid or expired refresh token"]
            .some(msg => error.response.data.includes(msg))
        ) {
          window.location.href = "/auth";
          return; // prevent toast and further handling
        }

        // ❌ Refresh failed — clear auth and redirect
        clearAuth();
        window.location.href = "/auth"; // Or your login page
        return Promise.reject(error);
      }
    }

    // Show a toast for the error
    const message =
      error.response?.data?.message ||
      error.response?.data ||
      error.message ||
      "Something went wrong.";

    // Requests sent with { silent: true } handle their own errors (no toast)
    if (!originalRequest?.silent) toast.error(message, { toastId: "auth-toast" });

    return Promise.reject(error);
  }
);

// Store user info object in localStorage
export const setUser = (user) => {
  if (user) {
    localStorage.setItem("user", JSON.stringify(user));
  }
};

// Get user info from localStorage
export const getUser = () => {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
};

// Clear token and user info from memory and storage (e.g. on logout)
export const clearAuth = () => {
  endDemo();
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
};

export const fetchProfile = async () => {
  try {
    const response = await axiosInstance.get(`/user-profiles/${getUser()}`, {
    });
    // If your backend stores interests as JSON string, parse here:
    let profileData = response.data;
    return profileData;
  } catch {
      // handled by the axios interceptor
    }
};

export const fetchUser = async () => {
  try {
    const response = await axiosInstance.get(`/users/${getUser()}`, {
    });
    // If your backend stores interests as JSON string, parse here:
    let profileData = response.data;
    return profileData;
  } catch {
      // handled by the axios interceptor
    }
};
export default axiosInstance;
