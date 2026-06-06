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
  const { title, deadline, minBudget, maxBudget, targetDeliveryDays } = req.body;
  
  await new Promise(resolve => setTimeout(resolve, 800));

  try {
    const newRfq = {
      id: `RFQ-00${mockRfqs.length + 1}`,
      title,
      status: "DRAFT",
      deadline: deadline || new Date().toISOString(),
      minBudget: minBudget ? parseFloat(minBudget) : 0,
      maxBudget: maxBudget ? parseFloat(maxBudget) : 0,
      targetDeliveryDays: targetDeliveryDays ? parseInt(targetDeliveryDays, 10) : 0,
      createdAt: new Date().toISOString()
    };
    
    mockRfqs.push(newRfq);
    
    logActivity(`Created RFQ: ${title}`, "RFQ", newRfq.id);
    
    res.status(201).json(newRfq);
  } catch (error) {
    res.status(500).json({ message: "Failed to create RFQ" });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  await new Promise(resolve => setTimeout(resolve, 400));
  const rfq = mockRfqs.find(r => r.id === id);
  if (!rfq) {
    return res.status(404).json({ message: "RFQ not found" });
  }
  return res.status(200).json(rfq);
});

import { mockQuotations } from "../mockDb";

router.get("/:id/quotations", async (req, res) => {
  const { id } = req.params;
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Filter quotations by rfqId
  const rfqQuotations = mockQuotations.filter(q => q.rfqId === id);
  
  return res.status(200).json(rfqQuotations);
});

export default router;
