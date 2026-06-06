// src/app/vendors/[vendorId]/page.tsx
"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { type Vendor } from "@/hooks/useVendors";

export default function VendorProfileDetail() {
  const { vendorId } = useParams() as { vendorId: string };

  const { data: vendor, isLoading, isError, error } = useQuery<Vendor, Error>({
    queryKey: ["vendor", vendorId],
    queryFn: async () => {
      const { data } = await api.get<Vendor>(`/vendors/${vendorId}`);
      return data;
    },
    enabled: !!vendorId,
    // onError removed in TanStack Query v5 — use useEffect instead
  });

  // v5-compatible error side-effect
  useEffect(() => {
    if (isError && error) {
      console.error("[VendorProfileDetail]", error);
      toast.error(`Failed to load vendor: ${error.message}`);
    }
  }, [isError, error]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-16">
        <svg className="animate-spin h-7 w-7 text-indigo-500 mr-3" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-slate-400">Loading vendor profile…</span>
      </div>
    );
  }

  if (isError || !vendor) {
    return (
      <div className="max-w-md mx-auto mt-16 p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-center">
        <p className="font-semibold text-lg mb-1">Failed to load vendor</p>
        <p className="text-sm opacity-80">{error?.message ?? "Unknown error"}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">{vendor.vendorName}</h1>
            <p className="text-slate-400 mt-1 font-mono text-sm">{vendor.id}</p>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
            vendor.status === "APPROVED"
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              : vendor.status === "PENDING"
              ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
              : "bg-slate-500/10 text-slate-400 border-slate-500/20"
          }`}>
            {vendor.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: "Category", value: vendor.category },
            { label: "GST Number", value: vendor.gstNumber },
            { label: "Rating", value: vendor.rating != null ? `${vendor.rating} / 5` : "Not rated" },
            { label: "Registered", value: vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : "—" },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
              <p className="text-white font-medium">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
