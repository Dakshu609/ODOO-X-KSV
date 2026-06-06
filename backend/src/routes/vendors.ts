import { Router } from "express";
import { mockVendors, logActivity, createApproval } from "../mockDb";
import { authenticateToken, isSelfVendor } from "../middleware/auth";

const router = Router();

// GET /api/vendors
router.get("/", authenticateToken, async (req, res) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 600));

  try {
    const user = (req as any).user;
    
    // If the user is a vendor, only return their specific record
    if (user.role === "VENDOR") {
      const vendorRecord = mockVendors.find(v => v.id === user.vendorProfileId);
      return res.status(200).json(vendorRecord ? [vendorRecord] : []);
    }

    const sortedVendors = [...mockVendors].reverse();
    res.status(200).json(sortedVendors);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch vendors" });
  }
});

// GET /api/vendors/:vendorId - fetch single vendor by ID
router.get("/:vendorId", authenticateToken, isSelfVendor, async (req, res) => {
  const { vendorId } = req.params;
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  const vendor = mockVendors.find(v => v.id === vendorId);
  if (!vendor) {
    return res.status(404).json({ message: `Vendor with id ${vendorId} not found` });
  }
  return res.status(200).json(vendor);
});

// PUT /api/vendors/:vendorId - Update a vendor
router.put("/:vendorId", authenticateToken, isSelfVendor, async (req, res) => {
  const { vendorId } = req.params;
  const updates = req.body;
  
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const vendorIndex = mockVendors.findIndex(v => v.id === vendorId);
  if (vendorIndex === -1) {
    return res.status(404).json({ message: `Vendor with id ${vendorId} not found` });
  }

  mockVendors[vendorIndex] = { ...mockVendors[vendorIndex], ...updates };
  
  logActivity(`Updated Vendor Profile`, "Vendor", vendorId, (req as any).user.email);
  
  return res.status(200).json(mockVendors[vendorIndex]);
});

// POST /api/vendors
router.post("/", authenticateToken, async (req, res) => {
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
    
    logActivity(`Registered Vendor: ${vendorName}`, "Vendor", newVendor.id, (req as any).user.email);
    createApproval("Vendor Registration", newVendor.id, vendorName, (req as any).user.email);
    
    res.status(201).json(newVendor);
  } catch (error) {
    res.status(500).json({ message: "Failed to create vendor" });
  }
});

export default router;
