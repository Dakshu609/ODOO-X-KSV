import { Router, Request, Response } from "express";
import { mockPurchaseOrders, mockRfqs, mockVendors } from "../mockDb";

const router = Router();

// GET /api/analytics
router.get("/", async (req: Request, res: Response) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  try {
    // Dynamic calculations from mock arrays
    const totalSpend = mockPurchaseOrders.reduce((sum, po) => sum + (po.totalAmount || 0), 0);
    const activeVendors = mockVendors.filter(v => v.status === "APPROVED").length;
    const openRfqs = mockRfqs.filter(r => r.status === "PUBLISHED" || r.status === "DRAFT").length;
    const pendingApprovals = mockPurchaseOrders.filter(po => po.status === "PENDING_APPROVAL").length;

    const overview = {
      totalSpend,
      activeVendors,
      openRfqs,
      pendingApprovals
    };

    // Calculate PO counts by status dynamically
    const draftCount = mockPurchaseOrders.filter(po => po.status === "DRAFT").length;
    const pendingCount = mockPurchaseOrders.filter(po => po.status === "PENDING_APPROVAL").length;
    const approvedCount = mockPurchaseOrders.filter(po => po.status === "APPROVED").length;
    const fulfilledCount = mockPurchaseOrders.filter(po => po.status === "FULFILLED").length;
    const sentCount = mockPurchaseOrders.filter(po => po.status === "SENT").length;

    const poStats = [
      { name: "Draft", value: draftCount, color: "#94a3b8" }, // slate-400
      { name: "Pending", value: pendingCount, color: "#fbbf24" }, // amber-400
      { name: "Approved", value: approvedCount, color: "#60a5fa" }, // blue-400
      { name: "Sent", value: sentCount, color: "#c084fc" }, // purple-400
      { name: "Fulfilled", value: fulfilledCount, color: "#34d399" }, // emerald-400
    ].filter(stat => stat.value > 0); // Only return stats that have >0 value for better chart view

    // We can still use hardcoded spend trends or mock it based on PO created dates
    // For simplicity, let's keep spend trends static or slightly random so it always looks good, 
    // or add the new totalSpend to the current month to make it dynamic.
    const spendTrends = [
      { month: "Jan", amount: 15000 },
      { month: "Feb", amount: 22000 },
      { month: "Mar", amount: 18000 },
      { month: "Apr", amount: 35000 },
      { month: "May", amount: 28000 },
      { month: "Current", amount: totalSpend },
    ];

    res.status(200).json({ overview, spendTrends, poStats });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

export default router;
