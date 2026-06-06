import { Router } from "express";
import { mockActivityLogs, logActivity } from "../mockDb";

const router = Router();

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
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({ message: "Failed to fetch activity logs." });
  }
});

// POST /api/activity-logs
// Create a new activity log
router.post("/", async (req, res) => {
  const { action, entity, entityId, userId } = req.body;

  try {
    logActivity(action, entity, entityId, userId);
    // return the newly created log (it's the last one)
    res.status(201).json(mockActivityLogs[mockActivityLogs.length - 1]);
  } catch (error) {
    console.error("Error creating activity log:", error);
    res.status(500).json({ message: "Failed to create activity log." });
  }
});

export default router;
