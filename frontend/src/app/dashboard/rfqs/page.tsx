"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Link from "next/link";

export default function RFQsPage() {
  const queryClient = useQueryClient();
  
  // Form State
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [targetDeliveryDays, setTargetDeliveryDays] = useState("");

  // 1. Fetch Logic: Data Revalidation automatically tracked by React Query
  const { data: rfqs = [], isLoading, isError, error } = useQuery({
    queryKey: ["rfqs"],
    queryFn: async () => {
      try {
        const res = await fetch("http://localhost:5000/api/rfqs");
        if (!res.ok) {
          const errorBody = await res.text();
          throw new Error(`HTTP ${res.status}: ${errorBody || res.statusText}`);
        }
        return res.json();
      } catch (err: any) {
        console.error("Network Inspection - Full Error Object:", err);
        throw err;
      }
    }
  });

  // 2. Mutation Logic: Create RFQ and invalidate cache to trigger re-render
  const createRfqMutation = useMutation({
    mutationFn: async (newRfq: { title: string, deadline: string, minBudget: string, maxBudget: string, targetDeliveryDays: string }) => {
      const res = await fetch("http://localhost:5000/api/rfqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRfq)
      });
      if (!res.ok) throw new Error("Failed to create RFQ");
      return res.json();
    },
    onMutate: async (newRfq) => {
      // Optimistic UI Update
      await queryClient.cancelQueries({ queryKey: ["rfqs"] });
      const previousRfqs = queryClient.getQueryData(["rfqs"]);
      
      const optimisticRfq = {
        id: "RFQ-TEMP",
        title: newRfq.title,
        status: "DRAFT",
        deadline: newRfq.deadline,
        minBudget: parseFloat(newRfq.minBudget) || 0,
        maxBudget: parseFloat(newRfq.maxBudget) || 0,
        targetDeliveryDays: parseInt(newRfq.targetDeliveryDays) || 0,
        createdAt: new Date().toISOString()
      };
      
      queryClient.setQueryData(["rfqs"], (old: any) => [optimisticRfq, ...(old || [])]);
      
      // Clear form immediately
      setTitle("");
      setDeadline("");
      setMinBudget("");
      setMaxBudget("");
      setTargetDeliveryDays("");
      
      return { previousRfqs };
    },
    onError: (err, newRfq, context) => {
      queryClient.setQueryData(["rfqs"], context?.previousRfqs);
      toast.error("Failed to create RFQ. Server error.");
    },
    onSuccess: () => {
      toast.success("RFQ created successfully!");
    },
    onSettled: () => {
      // 3. Cache Invalidation Trigger ensures sidebar and dashboard share same source of truth
      queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      // Also invalidate activity logs so the main dashboard feed updates
      queryClient.invalidateQueries({ queryKey: ["activityLogs"] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline || !minBudget || !maxBudget || !targetDeliveryDays) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (parseFloat(minBudget) > parseFloat(maxBudget)) {
      toast.error("Minimum Budget cannot be greater than Maximum Budget.");
      return;
    }
    createRfqMutation.mutate({ title, deadline, minBudget, maxBudget, targetDeliveryDays });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">RFQ Management</h1>
          <p className="text-slate-400 mt-1">Create new procurement workflows and track active RFQs.</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
        
        {/* Left Column: RFQ Sidebar List */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-white/10 bg-slate-900/80 shrink-0">
            <h2 className="font-semibold text-white">Active RFQs</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
            {isLoading ? (
              <div className="flex justify-center items-center h-full text-slate-500 text-sm">
                <svg className="animate-spin h-5 w-5 text-indigo-500 mr-2" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Syncing database...
              </div>
            ) : isError ? (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm break-words">
                <p className="font-semibold mb-1">Error loading RFQs.</p>
                <p className="text-xs opacity-80">{error instanceof Error ? error.message : "Unknown error occurred"}</p>
              </div>
            ) : rfqs.length === 0 ? (
              <div className="text-center text-slate-500 text-sm mt-10">
                No RFQs found. Create your first one.
              </div>
            ) : (
              rfqs.map((rfq: any) => (
                <Link href={`/dashboard/rfqs/${rfq.id}`} key={rfq.id} className="block p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-slate-200 text-sm group-hover:text-indigo-300 transition-colors">{rfq.title}</h3>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-xs text-slate-500">{rfq.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                      rfq.status === 'PUBLISHED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      'bg-slate-500/10 text-slate-400 border-slate-500/20'
                    }`}>
                      {rfq.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right Column: RFQ Creation Form */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col">
          <h2 className="text-xl font-bold text-white mb-6">Create New RFQ</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-2">RFQ Title / Subject</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="e.g. Q3 IT Hardware Refresh"
                  disabled={createRfqMutation.isPending}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Submission Deadline</label>
                <input 
                  type="date" 
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all [color-scheme:dark]"
                  disabled={createRfqMutation.isPending}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-2">Quotation Price Range ($)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    value={minBudget}
                    onChange={e => setMinBudget(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                    placeholder="Min Budget"
                    disabled={createRfqMutation.isPending}
                  />
                  <span className="text-slate-500 font-medium">to</span>
                  <input 
                    type="number" 
                    value={maxBudget}
                    onChange={e => setMaxBudget(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                    placeholder="Max Budget"
                    disabled={createRfqMutation.isPending}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Target Delivery Timeline (Days)</label>
                <input 
                  type="number" 
                  value={targetDeliveryDays}
                  onChange={e => setTargetDeliveryDays(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="e.g. 30"
                  disabled={createRfqMutation.isPending}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Target Vendors (Optional)</label>
                <select 
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  disabled={createRfqMutation.isPending}
                >
                  <option value="">All Approved Vendors</option>
                  <option value="IT">IT & Electronics Only</option>
                  <option value="OFFICE">Office Supplies Only</option>
                </select>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex justify-end gap-3 mt-auto">
              <button 
                type="button" 
                className="px-5 py-2.5 text-slate-400 hover:text-white transition-colors"
                disabled={createRfqMutation.isPending}
              >
                Save as Draft
              </button>
              <button 
                type="submit" 
                disabled={createRfqMutation.isPending}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                {createRfqMutation.isPending ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                Publish RFQ
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
