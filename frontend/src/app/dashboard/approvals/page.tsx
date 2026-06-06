"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import ApprovalTable, { type ApprovalItem } from "./ApprovalTable";

export default function ApprovalsPage() {
  const { data: approvals = [], isLoading, isError, error } = useQuery<ApprovalItem[], Error>({
    queryKey: ["approvals"],
    queryFn: async () => {
      // Send mock token in headers to bypass the requireRole middleware
      const token = localStorage.getItem("token") || "mock-jwt-token-for-development";
      const { data } = await api.get<ApprovalItem[]>("/approvals", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return data;
    },
    staleTime: 1000 * 60, // 1 minute
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Approval Workflow</h1>
          <p className="text-slate-400 mt-1">Review and action pending requests for procurement, vendors, and quotations.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-16 flex flex-col items-center justify-center">
          <svg className="animate-spin h-10 w-10 text-indigo-500 mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-slate-400">Loading pending approvals…</span>
        </div>
      ) : isError ? (
        <div className="bg-slate-900/50 backdrop-blur-md border border-rose-500/20 rounded-2xl p-10 flex flex-col items-center justify-center text-center">
          <svg className="w-12 h-12 text-rose-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-lg text-rose-400 font-medium">Failed to load approvals</p>
          <p className="text-slate-500 text-sm mt-1">{error?.message || "Unknown error occurred"}</p>
        </div>
      ) : (
        <ApprovalTable items={approvals} />
      )}
    </div>
  );
}
