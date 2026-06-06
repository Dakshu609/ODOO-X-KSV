// src/lib/api.ts
import axios from "axios";
import { handleApiError } from "./errorHandler";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    // Only access document if we are in the browser
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(new RegExp('(^| )token=([^;]+)'));
      if (match) {
        config.headers.Authorization = `Bearer ${match[2]}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to forward errors to unified handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    handleApiError(error);
    return Promise.reject(error);
  }
);

export default api;
