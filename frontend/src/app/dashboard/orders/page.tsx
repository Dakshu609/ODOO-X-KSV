export default function OrdersPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-8 relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Purchase Orders & Invoices</h1>
          <p className="text-slate-400 mt-1">Convert approved quotations into official procurement documents.</p>
        </div>
      </div>
      <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-64 flex items-center justify-center">
        <p className="text-slate-500">PO & Invoice Generation screen coming soon...</p>
      </div>
    </div>
  );
}
