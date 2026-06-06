"use client";

import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Users, FileText, Activity } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

export default function ReportsPage() {
  const { data: analytics, isLoading, isError, error } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch("http://localhost:5000/api/analytics", {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache"
        }
      });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    staleTime: 0
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-8rem)] text-slate-500">
        <svg className="animate-spin h-8 w-8 text-indigo-500 mr-3" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Loading analytics...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
        Error loading analytics: {error instanceof Error ? error.message : "Unknown error"}
      </div>
    );
  }

  const { overview, spendTrends, poStats } = analytics;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-white/10 p-3 rounded-lg shadow-xl">
          <p className="text-white font-medium mb-1">{label}</p>
          <p className="text-indigo-400 text-sm">
            Spend: ${payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-white/10 p-3 rounded-lg shadow-xl">
          <p className="text-white font-medium mb-1">{payload[0].name}</p>
          <p className="text-sm" style={{ color: payload[0].payload.color }}>
            Count: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Reports & Analytics</h1>
          <p className="text-slate-400 mt-1">Procurement insights, vendor performance, and spending trends.</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex items-center shadow-lg">
          <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl mr-4">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Total Spend (YTD)</p>
            <p className="text-2xl font-bold text-white">${overview.totalSpend.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex items-center shadow-lg">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl mr-4">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Active Vendors</p>
            <p className="text-2xl font-bold text-white">{overview.activeVendors}</p>
          </div>
        </div>
        
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex items-center shadow-lg">
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl mr-4">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Open RFQs</p>
            <p className="text-2xl font-bold text-white">{overview.openRfqs}</p>
          </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex items-center shadow-lg">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl mr-4">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Pending Approvals</p>
            <p className="text-2xl font-bold text-white">{overview.pendingApprovals}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-lg font-semibold text-white mb-6">Spending Trends (Last 6 Months)</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={spendTrends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis 
                  stroke="#94a3b8" 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `$${val / 1000}k`} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#6366f1" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col">
          <h2 className="text-lg font-semibold text-white mb-6">Purchase Orders by Status</h2>
          <div className="flex-1 flex items-center justify-center -mt-4">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={poStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {poStats.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  iconType="circle"
                  formatter={(value, entry: any) => <span className="text-slate-300 ml-1">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
