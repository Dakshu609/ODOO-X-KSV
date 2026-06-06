"use client";

import { useState, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Link from "next/link";
import { useVendors } from "@/hooks/useVendors";
import api from "@/lib/api";

export default function VendorsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [vendorName, setVendorName] = useState("");
  const [category, setCategory] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // 1. API Integration: Fetch Vendors via shared hook (same cache key as Quotation module)
  const { data: vendors = [], isLoading, isError, error } = useVendors();

  const filteredVendors = useMemo(() => {
    if (!searchTerm) return vendors;
    const term = searchTerm.toLowerCase();
    return vendors.filter(v =>
      (v.vendorName && v.vendorName.toLowerCase().includes(term)) ||
      (v.gstNumber && v.gstNumber.toLowerCase().includes(term))
    );
  }, [vendors, searchTerm]);

  // 2. Post-Mutation Refresh: Add Vendor Mutation
  const addVendorMutation = useMutation({
    mutationFn: async (newVendor: { vendorName: string, category: string, gstNumber: string }) => {
      const { data } = await api.post("/vendors", newVendor);
      return data;
    },
    onMutate: async (newVendor) => {
      await queryClient.cancelQueries({ queryKey: ["vendors"] });
      const previousVendors = queryClient.getQueryData(["vendors"]);
      
      const optimisticVendor = {
        id: "VND-TEMP",
        vendorName: newVendor.vendorName,
        category: newVendor.category || "General",
        gstNumber: newVendor.gstNumber || "Pending",
        status: "PENDING",
        rating: 0,
        createdAt: new Date().toISOString()
      };
      
      queryClient.setQueryData(["vendors"], (old: any) => [optimisticVendor, ...(old || [])]);
      
      setIsModalOpen(false);
      setVendorName("");
      setCategory("");
      setGstNumber("");
      
      return { previousVendors };
    },
    onError: (err, newVendor, context) => {
      queryClient.setQueryData(["vendors"], context?.previousVendors);
      toast.error("Failed to add vendor.");
    },
    onSuccess: () => {
      toast.success("Vendor added successfully!");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      queryClient.invalidateQueries({ queryKey: ["activityLogs"] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim()) {
      toast.error("Company Name is required.");
      return;
    }
    addVendorMutation.mutate({ vendorName, category, gstNumber });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Vendor Management</h1>
          <p className="text-slate-400 mt-1">Maintain organized vendor records, categories, and GST statuses.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add New Vendor
        </button>
      </div>

      {/* 3. Data State: Vendor Table Component */}
      <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="p-5 border-b border-white/10 bg-slate-900/80 flex justify-between items-center">
          <h2 className="font-bold text-white text-lg">Vendor Directory</h2>
          
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search vendors..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none w-64 transition-all"
            />
            <svg className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/[0.02]">
              <tr className="text-slate-400 border-b border-white/10 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Vendor ID & Name</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">GST Number</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-200 divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-slate-500">
                    <div className="flex justify-center items-center">
                      <svg className="animate-spin h-6 w-6 text-indigo-500 mr-2" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Fetching vendors database...
                    </div>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12">
                    <div className="max-w-sm mx-auto p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-center">
                      <p className="font-semibold mb-1">Failed to load vendors.</p>
                      <p className="text-xs opacity-80">{error instanceof Error ? error.message : "Network error"}</p>
                    </div>
                  </td>
                </tr>
              ) : filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-slate-500">
                    <div className="flex flex-col items-center">
                      <svg className="w-12 h-12 text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                      <p>No vendors found in the database.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor: any) => (
                  <tr key={vendor.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-white">{vendor.vendorName}</span>
                        <span className="text-xs text-slate-500">{vendor.id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-300 rounded-md text-xs font-medium border border-indigo-500/20">
                        {vendor.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-sm text-slate-400">
                      {vendor.gstNumber}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        vendor.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        vendor.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-slate-500/10 text-slate-400 border-slate-500/20'
                      }`}>
                        {vendor.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/vendors/${vendor.id}`} className="text-slate-400 hover:text-indigo-400 font-medium text-sm transition-colors">
                        View Profile
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VENDOR MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">Add New Vendor</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Company Name *</label>
                <input 
                  type="text" 
                  value={vendorName}
                  onChange={e => setVendorName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Acme Corp"
                  disabled={addVendorMutation.isPending}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
                <select 
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  disabled={addVendorMutation.isPending}
                >
                  <option value="">Select Category...</option>
                  <option value="IT Hardware">IT Hardware</option>
                  <option value="Software">Software</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Office Supplies">Office Supplies</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">GST Number</label>
                <input 
                  type="text" 
                  value={gstNumber}
                  onChange={e => setGstNumber(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                  placeholder="e.g. 22AAAAA0000A1Z5"
                  disabled={addVendorMutation.isPending}
                />
              </div>
              <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white transition-colors" disabled={addVendorMutation.isPending}>Cancel</button>
                <button type="submit" disabled={!vendorName.trim() || addVendorMutation.isPending} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2 rounded-xl transition-colors flex items-center gap-2">
                  {addVendorMutation.isPending ? (
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : null}
                  Register Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
