import { Router, Request, Response } from "express";
import { mockNotifications } from "../mockDb";

const router = Router();

// GET /api/notifications
router.get("/", async (req: Request, res: Response) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  try {
    const sortedNotifications = [...mockNotifications].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.status(200).json(sortedNotifications);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    // If id is "all", mark all as read
    if (id === "all") {
      mockNotifications.forEach(n => n.isRead = true);
      return res.status(200).json({ message: "All notifications marked as read" });
    }

    const notifIndex = mockNotifications.findIndex(n => n.id === id);
    if (notifIndex === -1) {
      return res.status(404).json({ message: "Notification not found" });
    }

    mockNotifications[notifIndex].isRead = true;
    res.status(200).json(mockNotifications[notifIndex]);
  } catch (error) {
    res.status(500).json({ message: "Failed to update notification" });
  }
});

export default router;
