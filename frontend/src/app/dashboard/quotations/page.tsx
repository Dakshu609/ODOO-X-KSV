"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useVendors, type Vendor } from "@/hooks/useVendors";
import api from "@/lib/api";

// ─── Types ───────────────────────────────────────────────────────────────────

interface QuotationFormData {
  vendorId: string;
  itemDescription: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  deliveryDays: number;
  notes: string;
}

const EMPTY_FORM: QuotationFormData = {
  vendorId: "",
  itemDescription: "",
  quantity: 1,
  unitPrice: 0,    // stored as number; displayed as "" when 0 — see inputs below
  currency: "INR",
  deliveryDays: 7,
  notes: "",
};

// ─── Vendor Dropdown ─────────────────────────────────────────────────────────

function VendorDropdown({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  // Consumes the shared cache — no duplicate fetch
  const { data: vendors = [], isLoading, isError } = useVendors();

  return (
    <select
      id="vendorId"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled || isLoading}
      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        // ── Race condition guard: show loading state immediately ──
        <option value="" disabled>
          Loading vendors…
        </option>
      ) : isError ? (
        <option value="" disabled>
          ⚠ Failed to load vendors
        </option>
      ) : (
        <>
          <option value="">Select a vendor…</option>
          {/* ── Dropdown mapping: vendor.id → value, vendor.vendorName → label ── */}
          {vendors.map((v: Vendor) => (
            <option key={v.id} value={v.id}>
              {v.vendorName}
            </option>
          ))}
        </>
      )}
    </select>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function QuotationsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<QuotationFormData>(EMPTY_FORM);
  const [quotations, setQuotations] = useState<any[]>([]);

  const field = <K extends keyof QuotationFormData>(
    key: K,
    value: QuotationFormData[K]
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const createQuotationMutation = useMutation({
    mutationFn: async (payload: QuotationFormData) => {
      const { data } = await api.post("/quotations", payload);
      return data;
    },
    onSuccess: (created) => {
      toast.success("Quotation submitted successfully!");
      setQuotations((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      // Invalidate RFQ / quotation list caches if other pages use them
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
    },
    onError: (err: any) => {
      console.error("[QuotationsPage] POST /quotations failed:", err);
      // toast already handled by Axios interceptor in api.ts → errorHandler.ts
    },
  });

  const totalValue = form.quantity * form.unitPrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vendorId) { toast.error("Please select a vendor."); return; }
    if (!form.itemDescription.trim()) { toast.error("Item description is required."); return; }
    if (form.quantity < 1) { toast.error("Quantity must be at least 1."); return; }
    createQuotationMutation.mutate(form);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Quotations &amp; Comparison
          </h1>
          <p className="text-slate-400 mt-1">
            Submit vendor quotations and compare pricing side-by-side.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* ── Quotation Form ── */}
        <div className="xl:col-span-2 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-lg font-bold text-white mb-5">New Quotation</h2>
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Vendor dropdown */}
            <div>
              <label htmlFor="vendorId" className="block text-sm font-medium text-slate-400 mb-1">
                Vendor <span className="text-rose-400">*</span>
              </label>
              <VendorDropdown
                value={form.vendorId}
                onChange={(id) => field("vendorId", id)}
                disabled={createQuotationMutation.isPending}
              />
            </div>

            {/* Item Description */}
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">
                Item / Service Description <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={form.itemDescription}
                onChange={(e) => field("itemDescription", e.target.value)}
                placeholder="e.g. 50× Dell Laptop XPS 15"
                disabled={createQuotationMutation.isPending}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            {/* Quantity + Unit Price */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Qty</label>
                <input
                  type="number"
                  min={1}
                  // Show empty string when value equals initial sentinel so user
                  // doesn't have to backspace over a pre-filled "1" each time.
                  value={form.quantity || ""}
                  onChange={(e) => {
                    // valueAsNumber gives a proper JS number — no string-to-number
                    // coercion that causes leading-zero artefacts like '0100'.
                    const val = e.target.valueAsNumber;
                    field("quantity", isNaN(val) ? 0 : Math.max(1, Math.floor(val)));
                  }}
                  disabled={createQuotationMutation.isPending}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Unit Price</label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  // KEY FIX: when unitPrice is 0 (initial state), show "" so the
                  // field appears empty. Without this, React keeps "0" in the DOM
                  // and typing "1" appends to it → "01", then "010", then "0100".
                  value={form.unitPrice === 0 ? "" : form.unitPrice}
                  onChange={(e) => {
                    const val = e.target.valueAsNumber;
                    field("unitPrice", isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  placeholder="0.00"
                  disabled={createQuotationMutation.isPending}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Currency + Delivery */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => field("currency", e.target.value)}
                  disabled={createQuotationMutation.isPending}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="INR">INR ₹</option>
                  <option value="USD">USD $</option>
                  <option value="EUR">EUR €</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Delivery (days)</label>
                <input
                  type="number"
                  min={1}
                  value={form.deliveryDays || ""}
                  onChange={(e) => {
                    const val = e.target.valueAsNumber;
                    field("deliveryDays", isNaN(val) ? 0 : Math.max(1, Math.floor(val)));
                  }}
                  disabled={createQuotationMutation.isPending}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Notes</label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => field("notes", e.target.value)}
                disabled={createQuotationMutation.isPending}
                placeholder="Payment terms, warranty, remarks…"
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              />
            </div>

            {/* Total preview */}
            <div className="flex justify-between items-center p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
              <span className="text-sm text-slate-400">Estimated Total</span>
              <span className="font-bold text-indigo-300 text-lg">
                {form.currency} {totalValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
            </div>

            <button
              type="submit"
              disabled={createQuotationMutation.isPending}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              {createQuotationMutation.isPending ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : null}
              Submit Quotation
            </button>
          </form>
        </div>

        {/* ── Comparison Table ── */}
        <div className="xl:col-span-3 bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-5 border-b border-white/10 bg-slate-900/80">
            <h2 className="font-bold text-white text-lg">Price Comparison</h2>
            <p className="text-xs text-slate-500 mt-0.5">Submitted quotations ranked by total value</p>
          </div>
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-white/[0.02]">
                <tr className="text-slate-400 border-b border-white/10 text-xs uppercase tracking-wider">
                  <th className="px-5 py-3 font-medium">Vendor</th>
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-5 py-3 font-medium text-right">Qty</th>
                  <th className="px-5 py-3 font-medium text-right">Unit Price</th>
                  <th className="px-5 py-3 font-medium text-right">Total</th>
                  <th className="px-5 py-3 font-medium text-right">Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {quotations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center text-slate-500">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-10 h-10 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        No quotations submitted yet
                      </div>
                    </td>
                  </tr>
                ) : (
                  [...quotations]
                    .sort((a, b) => (a.quantity * a.unitPrice) - (b.quantity * b.unitPrice))
                    .map((q, idx) => (
                      <tr key={q.id ?? idx} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3 font-medium text-white">{q.vendorId}</td>
                        <td className="px-5 py-3 text-slate-300">{q.itemDescription}</td>
                        <td className="px-5 py-3 text-right">{q.quantity}</td>
                        <td className="px-5 py-3 text-right font-mono">{q.currency} {q.unitPrice.toLocaleString()}</td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-indigo-300">
                          {q.currency} {(q.quantity * q.unitPrice).toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-right text-slate-400">{q.deliveryDays}d</td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
