export const mockActivityLogs: any[] = [];

export const mockApprovals = [
  {
    id: "APP-001",
    type: "Vendor Registration",
    referenceId: "VND-104",
    title: "Global Logistics Inc",
    submittedBy: "user-2@enterprise.com",
    status: "PENDING",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "APP-002",
    type: "Quotation",
    referenceId: "QUO-001",
    title: "50x Dell Laptop XPS 15 from Acme Corp",
    submittedBy: "purchasing@enterprise.com",
    status: "PENDING",
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: "APP-003",
    type: "Purchase Order",
    referenceId: "PO-005",
    title: "PO for Office Furniture Resupply",
    submittedBy: "ops@enterprise.com",
    status: "PENDING",
    createdAt: new Date().toISOString(),
  },
];

export const mockPurchaseOrders = [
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

export const mockQuotations: any[] = [];

export const mockRfqs = [
  { id: "RFQ-001", title: "IT Hardware Refresh Q3", status: "PUBLISHED", deadline: "2026-06-15", createdAt: new Date().toISOString() },
  { id: "RFQ-002", title: "Office Furniture Resupply", status: "DRAFT", deadline: "2026-06-20", createdAt: new Date().toISOString() },
];

export const mockVendors = [
  { id: "VND-101", vendorName: "Acme Corp", category: "IT Hardware", gstNumber: "22AAAAA0000A1Z5", status: "APPROVED", rating: 4.8, createdAt: new Date().toISOString() },
  { id: "VND-102", vendorName: "Global Logistics Inc", category: "Logistics", gstNumber: "33BBBBB1111B2Z6", status: "PENDING", rating: 0, createdAt: new Date().toISOString() },
  { id: "VND-103", vendorName: "Apex Supplies Ltd", category: "Office Supplies", gstNumber: "44CCCCC2222C3Z7", status: "APPROVED", rating: 4.2, createdAt: new Date().toISOString() },
];

// Helper to add activity log globally
export const logActivity = (action: string, entity: string, entityId: string, userId: string = "admin@enterprise.com") => {
  mockActivityLogs.push({
    id: Math.random().toString(),
    action,
    entity,
    entityId,
    userId,
    timestamp: new Date().toISOString()
  });
};

// Helper to create approval request globally
export const createApproval = (type: string, referenceId: string, title: string, submittedBy: string = "admin@enterprise.com") => {
  mockApprovals.push({
    id: `APP-${String(mockApprovals.length + 1).padStart(3, '0')}`,
    type,
    referenceId,
    title,
    submittedBy,
    status: "PENDING",
    createdAt: new Date().toISOString()
  });
};
