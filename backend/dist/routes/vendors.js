"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// In-memory mock array since DB is down
let mockVendors = [
    { id: "VND-101", vendorName: "Acme Corp", category: "IT Hardware", gstNumber: "22AAAAA0000A1Z5", status: "APPROVED", rating: 4.8, createdAt: new Date().toISOString() },
    { id: "VND-102", vendorName: "Global Logistics Inc", category: "Logistics", gstNumber: "33BBBBB1111B2Z6", status: "PENDING", rating: 0, createdAt: new Date().toISOString() },
    { id: "VND-103", vendorName: "Apex Supplies Ltd", category: "Office Supplies", gstNumber: "44CCCCC2222C3Z7", status: "APPROVED", rating: 4.2, createdAt: new Date().toISOString() },
];
// GET /api/vendors
router.get("/", async (req, res) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));
    try {
        const sortedVendors = [...mockVendors].reverse();
        res.status(200).json(sortedVendors);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to fetch vendors" });
    }
});
// GET /api/vendors/:vendorId - fetch single vendor by ID
router.get("/:vendorId", async (req, res) => {
    const { vendorId } = req.params;
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const vendor = mockVendors.find(v => v.id === vendorId);
    if (!vendor) {
        return res.status(404).json({ message: `Vendor with id ${vendorId} not found` });
    }
    return res.status(200).json(vendor);
});
// POST /api/vendors
router.post("/", async (req, res) => {
    const { vendorName, category, gstNumber } = req.body;
    await new Promise(resolve => setTimeout(resolve, 800));
    try {
        const newVendor = {
            id: `VND-10${mockVendors.length + 4}`,
            vendorName,
            category: category || "General",
            gstNumber: gstNumber || "Pending",
            status: "PENDING",
            rating: 0,
            createdAt: new Date().toISOString()
        };
        mockVendors.push(newVendor);
        res.status(201).json(newVendor);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to create vendor" });
    }
});
exports.default = router;
