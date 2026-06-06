"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";

export default function RFQDetailedPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  // Fetch RFQ Details
  const { data: rfq, isLoading: isRfqLoading } = useQuery({
    queryKey: ["rfq", id],
    queryFn: async () => {
      const res = await api.get(`/rfqs/${id}`);
      return res.data;
    }
  });

  // Fetch Quotations
  const { data: quotations = [], isLoading: isQuotesLoading } = useQuery({
    queryKey: ["rfq-quotations", id],
    queryFn: async () => {
      const res = await api.get(`/rfqs/${id}/quotations`);
      return res.data;
    }
  });

  if (isRfqLoading || isQuotesLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh] text-slate-500">
        <svg className="animate-spin h-8 w-8 text-indigo-500 mr-3" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Analyzing Quotations Database...
      </div>
    );
  }

  if (!rfq) {
    return <div className="text-center text-rose-400 mt-20">RFQ not found.</div>;
  }

  // Group Quotations by Item Description
  const groupedQuotes = quotations.reduce((acc: Record<string, any[]>, curr: any) => {
    if (!acc[curr.itemDescription]) acc[curr.itemDescription] = [];
    acc[curr.itemDescription].push(curr);
    return acc;
  }, {});

  const vendorsMap: Record<string, string> = {
    "VND-101": "Acme Corp",
    "VND-102": "Global Logistics Inc",
    "VND-103": "Apex Supplies Ltd",
  };

  const getVendorName = (vid: string) => vendorsMap[vid] || vid;

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <button onClick={() => router.back()} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center gap-1 mb-2 transition-colors">
            &larr; Back to RFQs
          </button>
          <h1 className="text-3xl font-bold text-white tracking-tight">{rfq.title}</h1>
          <div className="flex gap-4 mt-2 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-indigo-500"></div> ID: {rfq.id}
            </span>
            <span className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Deadline: {new Date(rfq.deadline).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-amber-500"></div> Target Days: {rfq.targetDeliveryDays || "N/A"}
            </span>
          </div>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-xl p-3 px-5 text-right flex flex-col justify-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Budget Range</p>
          <p className="text-white font-mono font-medium">
            ${rfq.minBudget?.toLocaleString()} - ${rfq.maxBudget?.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {Object.keys(groupedQuotes).length === 0 ? (
          <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-12 text-center shadow-2xl">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Quotations Yet</h3>
            <p className="text-slate-400">Vendors have not submitted any bids for this RFQ.</p>
          </div>
        ) : (
          Object.keys(groupedQuotes).map((itemKey) => {
            const itemQuotes = groupedQuotes[itemKey];
            
            // Calculate best metrics for highlighting
            const prices = itemQuotes.map((q: any) => q.totalValue);
            const deliveryDays = itemQuotes.map((q: any) => q.deliveryDays);
            
            const bestPrice = Math.min(...prices);
            const fastestDelivery = Math.min(...deliveryDays);

            return (
              <div key={itemKey} className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                <div className="p-5 border-b border-white/10 bg-slate-900/80 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                      <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    </div>
                    <h2 className="font-bold text-white text-lg">{itemKey}</h2>
                  </div>
                  <span className="text-sm text-slate-400 font-medium bg-black/30 px-3 py-1 rounded-full border border-white/5">
                    {itemQuotes.length} Bid(s)
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-white/[0.02]">
                      <tr className="text-slate-400 border-b border-white/10 text-xs uppercase tracking-wider">
                        <th className="px-6 py-4 font-medium">Vendor</th>
                        <th className="px-6 py-4 font-medium">Unit Price</th>
                        <th className="px-6 py-4 font-medium">Quantity</th>
                        <th className="px-6 py-4 font-medium">Total Price</th>
                        <th className="px-6 py-4 font-medium">Lead Time</th>
                        <th className="px-6 py-4 font-medium">Budget Variance</th>
                        <th className="px-6 py-4 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-slate-200 divide-y divide-white/5">
                      {itemQuotes.map((q: any) => {
                        const isBestPrice = q.totalValue === bestPrice;
                        const isFastestDelivery = q.deliveryDays === fastestDelivery;
                        
                        // Grand Total Variance calculation
                        let varianceLabel = "Within Budget";
                        let varianceColor = "text-slate-400 bg-slate-500/10 border-slate-500/20";
                        
                        if (rfq.maxBudget && q.totalValue > rfq.maxBudget) {
                          const diff = q.totalValue - rfq.maxBudget;
                          varianceLabel = `+$${diff.toLocaleString()} Over`;
                          varianceColor = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                        } else if (rfq.maxBudget) {
                          const diff = rfq.maxBudget - q.totalValue;
                          varianceLabel = `-$${diff.toLocaleString()} Under`;
                          varianceColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                        }

                        return (
                          <tr key={q.id} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="px-6 py-4">
                              <span className="font-semibold text-white block">{getVendorName(q.vendorId)}</span>
                              <span className="text-xs text-slate-500 font-mono mt-0.5 block">{q.id}</span>
                            </td>
                            <td className="px-6 py-4 font-mono text-slate-300">
                              ${q.unitPrice.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-slate-400">
                              x{q.quantity}
                            </td>
                            <td className="px-6 py-4 font-mono">
                              <span className={`font-semibold ${isBestPrice ? 'text-emerald-400' : 'text-slate-200'}`}>
                                ${q.totalValue.toLocaleString()}
                              </span>
                              {isBestPrice && (
                                <span className="ml-2 text-[10px] uppercase tracking-wider font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Lowest</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`${isFastestDelivery ? 'text-indigo-400 font-medium' : 'text-slate-300'}`}>
                                {q.deliveryDays} Days
                              </span>
                              {isFastestDelivery && (
                                <span className="ml-2 text-[10px] uppercase tracking-wider font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Fastest</span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${varianceColor}`}>
                                {varianceLabel}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button className="bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-all border border-indigo-500/30">
                                Create PO
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
