// src/lib/errorHandler.ts
import toast from "react-hot-toast";

export function handleApiError(error: any) {
  // Log detailed error for developers
  console.error("API Error:", error);

  // Determine user-friendly message
  const message =
    error?.response?.data?.message ||
    error?.message ||
    "An unexpected error occurred";

  // Show toast notification
  toast.error(message);
}
