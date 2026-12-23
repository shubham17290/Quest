import axios from "axios";
import { API_BASE_URL } from "./config";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 second timeout
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      switch (error.response.status) {
        case 401: {
          // Unauthorized - clear stale auth state and redirect to login.
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          const publicAuthPaths = ["/login", "/register", "/forgot-password", "/"];
          if (!publicAuthPaths.includes(window.location.pathname)) {
            window.location.href = "/login";
          }
          break;
        }
        case 403:
          console.error("Access forbidden");
          break;
        case 404:
          console.error("Resource not found");
          break;
        case 429:
          console.error("Rate limited");
          break;
        case 500:
          console.error("Server error");
          break;
      }
    } else if (error.request) {
      // Request made but no response
      console.error("Network error - please check your connection");
    }
    return Promise.reject(error);
  },
);

// Wake the serverless backend early (cold starts can take ~15s) so the
// first real request (login/register) does not feel stuck.
let warmedUp = false;
export function warmUpBackend() {
  if (warmedUp) return;
  warmedUp = true;
  const origin = API_BASE_URL.replace(/\/api\/?$/, "");
  fetch(origin + "/", { method: "GET" }).catch(() => {});
}

export default api;
