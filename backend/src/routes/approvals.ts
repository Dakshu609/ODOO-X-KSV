import { Router, Request, Response } from "express";
import { requireRole } from "../middleware/requireRole";
import { mockApprovals, mockVendors, mockQuotations, mockPurchaseOrders, logActivity } from "../mockDb";

const router = Router();

// GET /api/approvals
router.get("/", requireRole(["ADMIN", "MANAGER"]), async (req: Request, res: Response) => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  try {
    const pendingApprovals = mockApprovals.filter(a => a.status === "PENDING").reverse();
    res.status(200).json(pendingApprovals);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch approvals" });
  }
});

// POST /api/approvals/:id/status
router.post("/:id/status", requireRole(["ADMIN", "MANAGER"]), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !["APPROVED", "REJECTED"].includes(status)) {
    return res.status(400).json({ message: "Invalid status provided. Must be APPROVED or REJECTED." });
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  try {
    const approvalIndex = mockApprovals.findIndex((a) => a.id === id);

    if (approvalIndex === -1) {
      return res.status(404).json({ message: `Approval item ${id} not found.` });
    }

    mockApprovals[approvalIndex].status = status;
    const approval = mockApprovals[approvalIndex];
    
    // Dynamically update the reference entity based on approval type
    if (status === "APPROVED") {
      if (approval.type === "Vendor Registration") {
        const vendor = mockVendors.find(v => v.id === approval.referenceId);
        if (vendor) vendor.status = "APPROVED";
      } else if (approval.type === "Quotation") {
        const quotation = mockQuotations.find(q => q.id === approval.referenceId);
        if (quotation) quotation.status = "ACCEPTED";
      } else if (approval.type === "Purchase Order") {
        const po = mockPurchaseOrders.find(p => p.id === approval.referenceId);
        if (po) po.status = "APPROVED";
      }
    } else if (status === "REJECTED") {
       if (approval.type === "Vendor Registration") {
        const vendor = mockVendors.find(v => v.id === approval.referenceId);
        if (vendor) vendor.status = "REJECTED";
      } else if (approval.type === "Quotation") {
        const quotation = mockQuotations.find(q => q.id === approval.referenceId);
        if (quotation) quotation.status = "REJECTED";
      } else if (approval.type === "Purchase Order") {
        const po = mockPurchaseOrders.find(p => p.id === approval.referenceId);
        if (po) po.status = "DRAFT"; // Send back to draft
      }
    }

    logActivity(`Approval ${status} for ${approval.title}`, approval.type, approval.referenceId, "admin@enterprise.com");
    
    res.status(200).json(mockApprovals[approvalIndex]);
  } catch (error) {
    res.status(500).json({ message: "Failed to update approval status" });
  }
});

export default router;
