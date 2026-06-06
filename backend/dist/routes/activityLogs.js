"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// Mock array since DB is down
let mockActivityLogs = [];
// GET /api/activity-logs
// Fetch latest activity logs
router.get("/", async (req, res) => {
    try {
        const formattedLogs = mockActivityLogs.map(log => ({
            id: log.id,
            action: log.action,
            entity: log.entity,
            user: log.userId,
            time: log.timestamp,
            color: log.action.includes("Approved") ? "emerald" :
                log.action.includes("Quotation") ? "indigo" :
                    log.action.includes("Invoice") ? "amber" : "blue"
        }));
        res.status(200).json(formattedLogs.reverse().slice(0, 10));
    }
    catch (error) {
        console.error("Error fetching activity logs:", error);
        res.status(500).json({ message: "Failed to fetch activity logs." });
    }
});
// POST /api/activity-logs
// Create a new activity log
router.post("/", async (req, res) => {
    const { action, entity, entityId, userId } = req.body;
    try {
        const log = {
            id: Math.random().toString(),
            action,
            entity,
            entityId,
            userId: userId || "admin@enterprise.com",
            timestamp: new Date().toISOString()
        };
        mockActivityLogs.push(log);
        res.status(201).json(log);
    }
    catch (error) {
        console.error("Error creating activity log:", error);
        res.status(500).json({ message: "Failed to create activity log." });
    }
});
exports.default = router;
