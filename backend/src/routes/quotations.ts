import { Router, Request, Response } from "express";
import { mockQuotations, logActivity, createApproval, mockVendors } from "../mockDb";

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/quotations
// Returns all quotations sorted newest-first.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/", async (_req: Request, res: Response) => {
  await new Promise((r) => setTimeout(r, 400));
  try {
    const sorted = [...mockQuotations].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.status(200).json(sorted);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch quotations" });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/quotations
// Accepts the payload from QuotationsPage and returns the created object.
//
// Required body fields:
//   vendorId, itemDescription, quantity, unitPrice, currency, deliveryDays
// Optional:
//   rfqId, notes
// ─────────────────────────────────────────────────────────────────────────────
router.post("/", async (req: Request, res: Response) => {
  const {
    vendorId,
    itemDescription,
    quantity,
    unitPrice,
    currency = "INR",
    deliveryDays,
    notes = "",
    rfqId,               // optional — frontend can omit for standalone quotes
  } = req.body;

  // ── Field validation ──────────────────────────────────────────────────────
  if (!vendorId) {
    return res.status(400).json({ message: "vendorId is required" });
  }
  if (!itemDescription || typeof itemDescription !== "string") {
    return res.status(400).json({ message: "itemDescription is required" });
  }
  if (typeof quantity !== "number" || quantity < 1) {
    return res.status(400).json({ message: "quantity must be a positive number" });
  }
  if (typeof unitPrice !== "number" || unitPrice < 0) {
    return res.status(400).json({ message: "unitPrice must be >= 0" });
  }
  if (typeof deliveryDays !== "number" || deliveryDays < 1) {
    return res.status(400).json({ message: "deliveryDays must be a positive number" });
  }

  await new Promise((r) => setTimeout(r, 600));

  try {
    const newQuotation = {
      id: `QUO-${String(mockQuotations.length + 1).padStart(3, "0")}`,
      vendorId,
      rfqId: rfqId ?? null,
      itemDescription,
      quantity,
      unitPrice,
      currency,
      deliveryDays,
      notes,
      totalValue: quantity * unitPrice,
      status: "SUBMITTED",
      createdAt: new Date().toISOString(),
    };

    mockQuotations.push(newQuotation);

    console.log(`[quotations] Created ${newQuotation.id} for vendor ${vendorId}`);
    
    // Find vendor name for logging
    const vendor = mockVendors.find(v => v.id === vendorId);
    const vendorName = vendor ? vendor.vendorName : vendorId;
    
    logActivity(`Submitted Quotation for ${itemDescription}`, "Quotation", newQuotation.id);
    createApproval("Quotation", newQuotation.id, `${quantity}x ${itemDescription} from ${vendorName}`);

    return res.status(201).json(newQuotation);
  } catch (err) {
    console.error("[quotations] POST error:", err);
    return res.status(500).json({ message: "Failed to create quotation" });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/quotations/:id
// Fetch a single quotation by ID.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  await new Promise((r) => setTimeout(r, 300));
  const q = mockQuotations.find((q) => q.id === id);
  if (!q) {
    return res.status(404).json({ message: `Quotation ${id} not found` });
  }
  return res.status(200).json(q);
});

export default router;
