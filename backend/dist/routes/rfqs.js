"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// In-memory array to simulate database while Docker is down
let mockRfqs = [
    { id: "RFQ-001", title: "IT Hardware Refresh Q3", status: "PUBLISHED", deadline: "2026-06-15", createdAt: new Date().toISOString() },
    { id: "RFQ-002", title: "Office Furniture Resupply", status: "DRAFT", deadline: "2026-06-20", createdAt: new Date().toISOString() },
];
router.get("/", async (req, res) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));
    try {
        // Return the list in descending order of creation
        const sortedRfqs = [...mockRfqs].reverse();
        res.status(200).json(sortedRfqs);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to fetch RFQs" });
    }
});
router.post("/", async (req, res) => {
    const { title, deadline } = req.body;
    await new Promise(resolve => setTimeout(resolve, 800));
    try {
        const newRfq = {
            id: `RFQ-00${mockRfqs.length + 1}`,
            title,
            status: "DRAFT",
            deadline: deadline || new Date().toISOString(),
            createdAt: new Date().toISOString()
        };
        mockRfqs.push(newRfq);
        res.status(201).json(newRfq);
    }
    catch (error) {
        res.status(500).json({ message: "Failed to create RFQ" });
    }
});
exports.default = router;
