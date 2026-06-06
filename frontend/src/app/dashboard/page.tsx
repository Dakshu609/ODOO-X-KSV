"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useSocket } from "@/hooks/useSocket";

export default function DashboardHome() {
  const queryClient = useQueryClient();
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [isRfqModalOpen, setIsRfqModalOpen] = useState(false);
  
  // Form states
  const [vendorName, setVendorName] = useState("");
  const [rfqTitle, setRfqTitle] = useState("");
  const [rfqMinBudget, setRfqMinBudget] = useState("");
  const [rfqMaxBudget, setRfqMaxBudget] = useState("");
  const [rfqTargetDeliveryDays, setRfqTargetDeliveryDays] = useState("");

  const [userRole, setUserRole] = useState("UNKNOWN");
  
  // Read user role from localStorage on mount
  useEffect(() => {
    setUserRole(localStorage.getItem("userRole") || "UNKNOWN");
  }, []);

  // Fetch Activity Logs
  const { data: activityLogs = [], isLoading: isLoadingLogs } = useQuery({
    queryKey: ["activityLogs"],
    queryFn: async () => {
      const res = await fetch("http://localhost:5000/api/activity-logs");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleNewActivity = (newLog: any) => {
      queryClient.setQueryData(["activityLogs"], (old: any) => {
        return [newLog, ...(old || [])];
      });
    };

    socket.on("NEW_ACTIVITY", handleNewActivity);

    return () => {
      socket.off("NEW_ACTIVITY", handleNewActivity);
    };
  }, [socket, queryClient]);

  // Add Vendor Mutation (Optimistic Update)
  const addVendorMutation = useMutation({
    mutationFn: async (name: string) => {
      // Mock API call since DB is down
      await new Promise(resolve => setTimeout(resolve, 800));
      return { id: Math.random().toString(), action: "Vendor Added", entity: name, user: "admin@enterprise.com", time: new Date().toISOString(), color: "amber" };
    },
    onMutate: async (newVendor) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["activityLogs"] });
      // Snapshot the previous value
      const previousLogs = queryClient.getQueryData(["activityLogs"]);
      // Optimistically update
      const newLog = { id: "temp-id", action: "Vendor Added", entity: newVendor, user: "You", time: new Date().toISOString(), color: "amber" };
      queryClient.setQueryData(["activityLogs"], (old: any) => [newLog, ...(old || [])]);
      
      // Close modal and reset form
      setIsVendorModalOpen(false);
      setVendorName("");
      
      return { previousLogs };
    },
    onError: (err, newVendor, context) => {
      queryClient.setQueryData(["activityLogs"], context?.previousLogs);
      toast.error("Failed to add vendor. Rolled back.");
    },
    onSuccess: () => {
      toast.success("Vendor added successfully!");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["activityLogs"] });
    }
  });

  // Create RFQ Mutation (Optimistic Update)
  const createRfqMutation = useMutation({
    mutationFn: async (newRfq: { title: string, minBudget: string, maxBudget: string, targetDeliveryDays: string }) => {
      // Mock API call since DB is down
      await new Promise(resolve => setTimeout(resolve, 800));
      return { id: Math.random().toString(), action: "RFQ Created", entity: newRfq.title, user: "admin@enterprise.com", time: new Date().toISOString(), color: "blue" };
    },
    onMutate: async (newRfq) => {
      await queryClient.cancelQueries({ queryKey: ["activityLogs"] });
      const previousLogs = queryClient.getQueryData(["activityLogs"]);
      
      const newLog = { id: "temp-id-2", action: "RFQ Created", entity: newRfq.title, user: "You", time: new Date().toISOString(), color: "blue" };
      queryClient.setQueryData(["activityLogs"], (old: any) => [newLog, ...(old || [])]);
      
      setIsRfqModalOpen(false);
      setRfqTitle("");
      setRfqMinBudget("");
      setRfqMaxBudget("");
      setRfqTargetDeliveryDays("");
      
      return { previousLogs };
    },
    onError: (err, newRfq, context) => {
      queryClient.setQueryData(["activityLogs"], context?.previousLogs);
      toast.error("Failed to create RFQ.");
    },
    onSuccess: () => {
      toast.success("RFQ created successfully!");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["activityLogs"] });
    }
  });

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim()) return;
    addVendorMutation.mutate(vendorName);
  };

  const handleCreateRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfqTitle.trim() || !rfqMinBudget || !rfqMaxBudget || !rfqTargetDeliveryDays) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (parseFloat(rfqMinBudget) > parseFloat(rfqMaxBudget)) {
      toast.error("Minimum Budget cannot be greater than Maximum Budget.");
      return;
    }
    createRfqMutation.mutate({ title: rfqTitle, minBudget: rfqMinBudget, maxBudget: rfqMaxBudget, targetDeliveryDays: rfqTargetDeliveryDays });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Procurement Overview</h1>
          <p className="text-slate-400 mt-1">Monitor real-time activities across all vendor workflows.</p>
        </div>
        <div className="flex gap-3">
          {userRole === "OFFICER" && (
            <button 
              onClick={() => setIsRfqModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Create RFQ
            </button>
          )}
          
          {userRole === "ADMIN" && (
            <button 
              onClick={() => setIsVendorModalOpen(true)}
              className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-5 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Add Vendor
            </button>
          )}
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Pending Approvals" value="12" trend="+3 this week" icon="approvals" color="indigo" />
        <StatCard title="Active RFQs" value="8" trend="2 closing soon" icon="rfq" color="emerald" />
        <StatCard title="Recent Orders" value="24" trend="$142,000 Volume" icon="po" color="amber" />
        <StatCard title="Open Invoices" value="$45,230" trend="5 pending payment" icon="invoice" color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Purchase Orders Table */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Recent Purchase Orders</h2>
            <button className="text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors">View All &rarr;</button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-white/10 text-sm">
                  <th className="pb-3 font-medium">PO Number</th>
                  <th className="pb-3 font-medium">Vendor</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="text-sm text-slate-200 divide-y divide-white/5">
                {[
                  { id: 'PO-2026-041', vendor: 'TechCorp Solutions', date: 'Jun 06, 2026', amount: '$12,450.00', status: 'Approved' },
                  { id: 'PO-2026-040', vendor: 'Global Logistics Inc', date: 'Jun 05, 2026', amount: '$8,920.00', status: 'Pending' },
                  { id: 'PO-2026-039', vendor: 'Apex Supplies Ltd', date: 'Jun 04, 2026', amount: '$45,000.00', status: 'Fulfilled' },
                  { id: 'PO-2026-038', vendor: 'CloudNet Services', date: 'Jun 02, 2026', amount: '$3,200.00', status: 'Approved' },
                ].map((po) => (
                  <tr key={po.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 font-medium text-white">{po.id}</td>
                    <td className="py-4">{po.vendor}</td>
                    <td className="py-4 text-slate-400">{po.date}</td>
                    <td className="py-4 font-medium">{po.amount}</td>
                    <td className="py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        po.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        po.status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-slate-500/10 text-slate-400 border-slate-500/20'
                      }`}>
                        {po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Feed / Notifications */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col h-full">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Activity Log</h2>
          </div>
          
          <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {isLoadingLogs ? (
              <div className="flex justify-center items-center h-full text-slate-500">
                <svg className="animate-spin h-6 w-6 text-indigo-500 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Fetching live activity...
              </div>
            ) : activityLogs.length > 0 ? (
              activityLogs.map((log: any) => (
                <ActivityItem 
                  key={log.id}
                  action={log.action} 
                  entity={log.entity} 
                  user={log.user} 
                  time={new Date(log.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} 
                  color={log.color} 
                />
              ))
            ) : (
              <div className="text-center text-slate-500 mt-10">No recent activity. Create an RFQ to see logs here.</div>
            )}
          </div>
          
          <button className="w-full mt-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium text-slate-300 transition-colors">
            View All Activity
          </button>
        </div>
      </div>

      {/* VENDOR MODAL */}
      {isVendorModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">Add New Vendor</h2>
            <form onSubmit={handleAddVendor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Company Name</label>
                <input 
                  type="text" 
                  value={vendorName}
                  onChange={e => setVendorName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Acme Corp"
                  autoFocus
                />
              </div>
              <div className="flex gap-3 justify-end mt-6">
                <button type="button" onClick={() => setIsVendorModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={!vendorName.trim()} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2 rounded-xl transition-colors">Add Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RFQ MODAL */}
      {isRfqModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">Create New RFQ</h2>
            <form onSubmit={handleCreateRfq} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">RFQ Title / Subject</label>
                <input 
                  type="text" 
                  value={rfqTitle}
                  onChange={e => setRfqTitle(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. IT Hardware Q3"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Quotation Price Range ($)</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={rfqMinBudget}
                    onChange={e => setRfqMinBudget(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    placeholder="Min"
                  />
                  <input 
                    type="number" 
                    value={rfqMaxBudget}
                    onChange={e => setRfqMaxBudget(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                    placeholder="Max"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Target Delivery Timeline (Days)</label>
                <input 
                  type="number" 
                  value={rfqTargetDeliveryDays}
                  onChange={e => setRfqTargetDeliveryDays(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. 30"
                />
              </div>

              <div className="flex gap-3 justify-end mt-6">
                <button type="button" onClick={() => setIsRfqModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white transition-colors">Cancel</button>
                <button type="submit" disabled={!rfqTitle.trim() || createRfqMutation.isPending} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2 rounded-xl transition-colors">Create RFQ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Subcomponents
function StatCard({ title, value, trend, icon, color }: any) {
  const colorMap: any = {
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 p-5 rounded-2xl relative overflow-hidden group">
      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-${color}-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-500`} />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-slate-400 font-medium text-sm">{title}</h3>
        <div className={`p-2 rounded-lg border ${colorMap[color]}`}>
          <div className="w-4 h-4 rounded-full bg-current opacity-80" />
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        <p className="text-xs text-slate-500">{trend}</p>
      </div>
    </div>
  );
}

function ActivityItem({ action, entity, user, time, color }: any) {
  const shadowColor = color === 'indigo' ? 'shadow-indigo-400/50' : color === 'emerald' ? 'shadow-emerald-400/50' : color === 'amber' ? 'shadow-amber-400/50' : 'shadow-blue-400/50';
  const bgColor = color === 'indigo' ? 'bg-indigo-400' : color === 'emerald' ? 'bg-emerald-400' : color === 'amber' ? 'bg-amber-400' : 'bg-blue-400';
  
  return (
    <div className="flex gap-4">
      <div className="relative flex flex-col items-center">
        <div className={`w-3 h-3 rounded-full mt-1.5 shadow-[0_0_10px_rgba(255,255,255,0.2)] ${bgColor} ${shadowColor}`} />
        <div className="w-px h-full bg-white/10 absolute top-5 bottom-[-1.5rem]" />
      </div>
      <div>
        <p className="text-sm font-medium text-white">{action} <span className="text-indigo-300">{entity}</span></p>
        <p className="text-xs text-slate-400 mt-0.5">by {user} &bull; {time}</p>
      </div>
    </div>
  );
}
