import { Router } from "express";
import { mockRfqs, logActivity } from "../mockDb";

const router = Router();

router.get("/", async (req, res) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  try {
    // Return the list in descending order of creation
    const sortedRfqs = [...mockRfqs].reverse();
    res.status(200).json(sortedRfqs);
  } catch (error) {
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
    
    logActivity(`Created RFQ: ${title}`, "RFQ", newRfq.id);
    
    res.status(201).json(newRfq);
  } catch (error) {
    res.status(500).json({ message: "Failed to create RFQ" });
  }
});

export default router;
