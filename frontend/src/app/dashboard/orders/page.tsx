"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export default function OrdersPage() {
  const queryClient = useQueryClient();
  
  // Form State
  const [vendorName, setVendorName] = useState("");
  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [expectedDelivery, setExpectedDelivery] = useState("");

  const { data: pos = [], isLoading, isError, error } = useQuery({
    queryKey: ["purchaseOrders"],
    queryFn: async () => {
      try {
        const res = await fetch("http://localhost:5000/api/purchase-orders");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      } catch (err: any) {
        throw err;
      }
    }
  });

  const createPoMutation = useMutation({
    mutationFn: async (newPo: any) => {
      const res = await fetch("http://localhost:5000/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPo)
      });
      if (!res.ok) throw new Error("Failed to create PO");
      return res.json();
    },
    onMutate: async (newPo) => {
      await queryClient.cancelQueries({ queryKey: ["purchaseOrders"] });
      const previousPos = queryClient.getQueryData(["purchaseOrders"]);
      
      const optimisticPo = {
        id: "PO-TEMP",
        vendorName: newPo.vendorName,
        description: newPo.description,
        totalAmount: newPo.totalAmount,
        status: "DRAFT",
        expectedDelivery: newPo.expectedDelivery,
        createdAt: new Date().toISOString()
      };
      
      queryClient.setQueryData(["purchaseOrders"], (old: any) => [optimisticPo, ...(old || [])]);
      
      setVendorName("");
      setDescription("");
      setTotalAmount("");
      setExpectedDelivery("");
      
      return { previousPos };
    },
    onError: (err, newPo, context) => {
      queryClient.setQueryData(["purchaseOrders"], context?.previousPos);
      toast.error("Failed to create Purchase Order.");
    },
    onSuccess: () => {
      toast.success("Purchase Order created successfully!");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: string }) => {
      const res = await fetch(`http://localhost:5000/api/purchase-orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error("Failed to update PO status");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Status updated!");
      queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });
    },
    onError: () => {
      toast.error("Failed to update status.");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim() || !description.trim() || !totalAmount || !expectedDelivery) {
      toast.error("Please fill in all required fields.");
      return;
    }
    createPoMutation.mutate({ 
      vendorName, 
      description, 
      totalAmount: parseFloat(totalAmount), 
      expectedDelivery 
    });
  };

  const getStatusBadgeColor = (status: string) => {
    switch(status) {
      case 'FULFILLED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'APPROVED': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'PENDING_APPROVAL': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'SENT': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Purchase Orders & Invoices</h1>
          <p className="text-slate-400 mt-1">Convert approved quotations into official procurement documents.</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
        
        {/* Left Column: PO List */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-white/10 bg-slate-900/80 shrink-0 flex justify-between items-center">
            <h2 className="font-semibold text-white">Active Orders</h2>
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
                <p className="font-semibold mb-1">Error loading POs.</p>
                <p className="text-xs opacity-80">{error instanceof Error ? error.message : "Unknown error occurred"}</p>
              </div>
            ) : pos.length === 0 ? (
              <div className="text-center text-slate-500 text-sm mt-10">
                No Purchase Orders found. Create your first one.
              </div>
            ) : (
              pos.map((po: any) => (
                <div key={po.id} className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors flex flex-col group">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-medium text-slate-200 text-sm group-hover:text-indigo-300 transition-colors">{po.vendorName}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getStatusBadgeColor(po.status)}`}>
                      {po.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mb-3 truncate" title={po.description}>{po.description}</p>
                  
                  <div className="flex justify-between items-center mt-auto border-t border-white/5 pt-3">
                    <span className="text-sm font-semibold text-white">${po.totalAmount?.toLocaleString()}</span>
                    
                    {/* Quick Actions */}
                    <div className="flex gap-2">
                      {po.status === 'DRAFT' && (
                        <button 
                          onClick={() => updateStatusMutation.mutate({ id: po.id, status: 'PENDING_APPROVAL' })}
                          className="text-xs px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded hover:bg-indigo-500/40 transition-colors"
                          disabled={updateStatusMutation.isPending}
                        >
                          Submit
                        </button>
                      )}
                      {po.status === 'PENDING_APPROVAL' && (
                        <button 
                          onClick={() => updateStatusMutation.mutate({ id: po.id, status: 'APPROVED' })}
                          className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded hover:bg-blue-500/40 transition-colors"
                          disabled={updateStatusMutation.isPending}
                        >
                          Approve
                        </button>
                      )}
                      {po.status === 'APPROVED' && (
                        <button 
                          onClick={() => updateStatusMutation.mutate({ id: po.id, status: 'SENT' })}
                          className="text-xs px-2 py-1 bg-purple-500/20 text-purple-300 rounded hover:bg-purple-500/40 transition-colors"
                          disabled={updateStatusMutation.isPending}
                        >
                          Send
                        </button>
                      )}
                      {po.status === 'SENT' && (
                        <button 
                          onClick={() => updateStatusMutation.mutate({ id: po.id, status: 'FULFILLED' })}
                          className="text-xs px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded hover:bg-emerald-500/40 transition-colors"
                          disabled={updateStatusMutation.isPending}
                        >
                          Fulfill
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: PO Form */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col">
          <h2 className="text-xl font-bold text-white mb-6">Create Purchase Order</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6 flex-1 flex flex-col">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-2">Vendor Name</label>
                <input 
                  type="text" 
                  value={vendorName}
                  onChange={e => setVendorName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="e.g. Acme Corporation"
                  disabled={createPoMutation.isPending}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-2">Description / Items</label>
                <input 
                  type="text" 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="e.g. 5x MacBook Pro, 10x Monitors"
                  disabled={createPoMutation.isPending}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Total Amount ($)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  value={totalAmount}
                  onChange={e => setTotalAmount(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600"
                  placeholder="e.g. 15000"
                  disabled={createPoMutation.isPending}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Expected Delivery</label>
                <input 
                  type="date" 
                  value={expectedDelivery}
                  onChange={e => setExpectedDelivery(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all [color-scheme:dark]"
                  disabled={createPoMutation.isPending}
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex justify-end gap-3 mt-auto">
              <button 
                type="button" 
                onClick={() => { setVendorName(""); setDescription(""); setTotalAmount(""); setExpectedDelivery(""); }}
                className="px-5 py-2.5 text-slate-400 hover:text-white transition-colors"
                disabled={createPoMutation.isPending}
              >
                Clear
              </button>
              <button 
                type="submit" 
                disabled={createPoMutation.isPending}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                {createPoMutation.isPending ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                Generate PO
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
