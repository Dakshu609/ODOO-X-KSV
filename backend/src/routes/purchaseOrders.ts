import { Router, Request, Response } from "express";

const router = Router();

// In-memory array to simulate database
let mockPurchaseOrders = [
  { 
    id: "PO-001", 
    vendorName: "TechCorp Electronics", 
    description: "MacBook Pro M3 x5", 
    totalAmount: 12500, 
    status: "FULFILLED", 
    expectedDelivery: "2026-06-10", 
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString() 
  },
  { 
    id: "PO-002", 
    vendorName: "Office Depot", 
    description: "Ergonomic Chairs x20", 
    totalAmount: 4000, 
    status: "APPROVED", 
    expectedDelivery: "2026-06-12", 
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString() 
  },
  { 
    id: "PO-003", 
    vendorName: "ServerRack Inc", 
    description: "Cloud Storage Backup Servers", 
    totalAmount: 15000, 
    status: "PENDING_APPROVAL", 
    expectedDelivery: "2026-06-20", 
    createdAt: new Date().toISOString() 
  }
];

// GET /api/purchase-orders
router.get("/", async (req: Request, res: Response) => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay
  try {
    const sortedPos = [...mockPurchaseOrders].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.status(200).json(sortedPos);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch purchase orders" });
  }
});

// POST /api/purchase-orders
router.post("/", async (req: Request, res: Response) => {
  const { vendorName, description, totalAmount, expectedDelivery } = req.body;
  
  if (!vendorName || !description || typeof totalAmount !== "number" || !expectedDelivery) {
    return res.status(400).json({ message: "Missing or invalid required fields" });
  }

  await new Promise(resolve => setTimeout(resolve, 600));

  try {
    const newPO = {
      id: `PO-${String(mockPurchaseOrders.length + 1).padStart(3, '0')}`,
      vendorName,
      description,
      totalAmount,
      status: "DRAFT",
      expectedDelivery,
      createdAt: new Date().toISOString()
    };
    
    mockPurchaseOrders.push(newPO);
    res.status(201).json(newPO);
  } catch (error) {
    res.status(500).json({ message: "Failed to create purchase order" });
  }
});

// PATCH /api/purchase-orders/:id/status
router.patch("/:id/status", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  await new Promise(resolve => setTimeout(resolve, 400));

  try {
    const poIndex = mockPurchaseOrders.findIndex(po => po.id === id);
    if (poIndex === -1) {
      return res.status(404).json({ message: "Purchase order not found" });
    }

    mockPurchaseOrders[poIndex].status = status;
    res.status(200).json(mockPurchaseOrders[poIndex]);
  } catch (error) {
    res.status(500).json({ message: "Failed to update purchase order status" });
  }
});

export default router;
