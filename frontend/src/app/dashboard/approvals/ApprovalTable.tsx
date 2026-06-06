"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "@/lib/api";

export interface ApprovalItem {
  id: string;
  type: string;
  referenceId: string;
  title: string;
  submittedBy: string;
  status: string;
  createdAt: string;
}

export default function ApprovalTable({ items }: { items: ApprovalItem[] }) {
  const queryClient = useQueryClient();

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "APPROVED" | "REJECTED" }) => {
      // Pass token in headers for requireRole middleware
      const token = localStorage.getItem("token") || "mock-jwt-token-for-development";
      const { data } = await api.post(`/approvals/${id}/status`, { status }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return data;
    },
    onSuccess: (data, variables) => {
      toast.success(`Item successfully ${variables.status.toLowerCase()}.`);
      // Invalidate the cache to remove the item from the list
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
    },
    onError: (error: any) => {
      console.error("Update failed:", error);
      // Let the global error handler handle the toast message
    }
  });

  const handleAction = (id: string, status: "APPROVED" | "REJECTED") => {
    updateStatusMutation.mutate({ id, status });
  };

  if (items.length === 0) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-16 flex flex-col items-center justify-center">
        <svg className="w-12 h-12 text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-lg text-slate-300 font-medium">No pending approvals</p>
        <p className="text-slate-500 text-sm mt-1">You're all caught up!</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
      <div className="p-5 border-b border-white/10 bg-slate-900/80 flex justify-between items-center">
        <h2 className="font-bold text-white text-lg">Pending Approvals</h2>
        <span className="bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-xs font-semibold">
          {items.length} items
        </span>
      </div>
      
      <div className="overflow-x-auto min-h-[300px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-white/[0.02]">
            <tr className="text-slate-400 border-b border-white/10 text-xs uppercase tracking-wider">
              <th className="px-6 py-4 font-medium">Type / Reference</th>
              <th className="px-6 py-4 font-medium">Details</th>
              <th className="px-6 py-4 font-medium">Submitted By</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-slate-200 text-sm">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-white">{item.type}</span>
                    <span className="text-xs text-slate-500 font-mono mt-0.5">{item.referenceId}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-300 max-w-xs truncate" title={item.title}>
                  {item.title}
                </td>
                <td className="px-6 py-4 text-slate-400">
                  {item.submittedBy}
                </td>
                <td className="px-6 py-4 text-slate-400 text-xs">
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => handleAction(item.id, "REJECTED")}
                      disabled={updateStatusMutation.isPending}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/50 transition-colors disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleAction(item.id, "APPROVED")}
                      disabled={updateStatusMutation.isPending}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-50"
                    >
                      Approve
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
