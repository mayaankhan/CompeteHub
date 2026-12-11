import axios from "axios";
import { API_BASE_URL } from "../config/env";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Attach the saved login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ch_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Turn Axios errors into short messages a student can understand
function friendlyMessage(error) {
  if (error.code === "ECONNABORTED") {
    return "The server took too long to respond. Please try again.";
  }
  if (!error.response) {
    return "Cannot reach the server. Check your connection and try again.";
  }
  const { status, data } = error.response;
  // Never show raw server error text for 5xx: it can leak internal details
  if (status >= 500)
    return "Something went wrong on the server. Please try again later.";
  if (data && typeof data.message === "string" && data.message)
    return data.message;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find what you were looking for.";
  return "Something went wrong. Please try again.";
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // 401 while we hold a token means it expired or is invalid.
    // AuthContext listens for this event and logs the user out.
    if (status === 401 && localStorage.getItem("ch_token")) {
      window.dispatchEvent(new Event("ch:unauthorized"));
    }

    const friendly = new Error(friendlyMessage(error));
    friendly.status = status;
    return Promise.reject(friendly);
  },
);

export default api;
