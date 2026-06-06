"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const requireRole_1 = require("../middleware/requireRole");
const router = (0, express_1.Router)();
// Mock data for approvals
let mockApprovals = [
    {
        id: "APP-001",
        type: "Vendor Registration",
        referenceId: "VND-104",
        title: "Global Logistics Inc",
        submittedBy: "user-2@enterprise.com",
        status: "PENDING",
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    },
    {
        id: "APP-002",
        type: "Quotation",
        referenceId: "QUO-001",
        title: "50x Dell Laptop XPS 15 from Acme Corp",
        submittedBy: "purchasing@enterprise.com",
        status: "PENDING",
        createdAt: new Date(Date.now() - 43200000).toISOString(), // 12 hours ago
    },
    {
        id: "APP-003",
        type: "Purchase Order",
        referenceId: "PO-005",
        title: "PO for Office Furniture Resupply",
        submittedBy: "ops@enterprise.com",
        status: "PENDING",
        createdAt: new Date().toISOString(),
    },
];
// GET /api/approvals
router.get("/", (0, requireRole_1.requireRole)(["ADMIN", "MANAGER"]), async (req, res) => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    try {
        const pendingApprovals = mockApprovals.filter(a => a.status === "PENDING").reverse();
        res.status(200).json(pendingApprovals);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to fetch approvals" });
    }
});
// POST /api/approvals/:id/status
router.post("/:id/status", (0, requireRole_1.requireRole)(["ADMIN", "MANAGER"]), async (req, res) => {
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
        // In a real app, updating this would also update the reference entity (e.g., mark the Vendor as APPROVED).
        res.status(200).json(mockApprovals[approvalIndex]);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to update approval status" });
    }
});
exports.default = router;
