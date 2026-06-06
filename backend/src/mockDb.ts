import bcrypt from "bcryptjs";

export const mockUsers = [
  {
    id: "user-1",
    email: "admin@test.com",
    passwordHash: bcrypt.hashSync("password123", 10),
    role: "ADMIN",
    resetPasswordToken: null as string | null,
    resetPasswordExpires: null as number | null,
  },
  {
    id: "user-2",
    email: "vendor@test.com",
    passwordHash: bcrypt.hashSync("password123", 10),
    role: "VENDOR",
    vendorProfileId: "VND-101",
    resetPasswordToken: null as string | null,
    resetPasswordExpires: null as number | null,
  },
  {
    id: "user-3",
    email: "officer@test.com",
    passwordHash: bcrypt.hashSync("password123", 10),
    role: "OFFICER",
    resetPasswordToken: null as string | null,
    resetPasswordExpires: null as number | null,
  },
  {
    id: "user-4",
    email: "manager@test.com",
    passwordHash: bcrypt.hashSync("password123", 10),
    role: "MANAGER",
    resetPasswordToken: null as string | null,
    resetPasswordExpires: null as number | null,
  }
];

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

export const mockQuotations: any[] = [
  {
    id: "QUO-001",
    vendorId: "VND-101",
    rfqId: "RFQ-001",
    itemDescription: "MacBook Pro M3",
    quantity: 5,
    unitPrice: 2000,
    currency: "USD",
    deliveryDays: 14,
    notes: "Includes 3-year AppleCare",
    totalValue: 10000,
    status: "SUBMITTED",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "QUO-002",
    vendorId: "VND-102",
    rfqId: "RFQ-001",
    itemDescription: "MacBook Pro M3",
    quantity: 5,
    unitPrice: 1950,
    currency: "USD",
    deliveryDays: 21,
    notes: "Standard warranty only",
    totalValue: 9750,
    status: "SUBMITTED",
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "QUO-003",
    vendorId: "VND-103",
    rfqId: "RFQ-001",
    itemDescription: "MacBook Pro M3",
    quantity: 5,
    unitPrice: 2100,
    currency: "USD",
    deliveryDays: 7,
    notes: "Expedited shipping from local warehouse",
    totalValue: 10500,
    status: "SUBMITTED",
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: "QUO-004",
    vendorId: "VND-101",
    rfqId: "RFQ-001",
    itemDescription: "Dell UltraSharp 27 Monitor",
    quantity: 10,
    unitPrice: 400,
    currency: "USD",
    deliveryDays: 14,
    notes: "Requires bulk shipping",
    totalValue: 4000,
    status: "SUBMITTED",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "QUO-005",
    vendorId: "VND-102",
    rfqId: "RFQ-001",
    itemDescription: "Dell UltraSharp 27 Monitor",
    quantity: 10,
    unitPrice: 380,
    currency: "USD",
    deliveryDays: 30,
    notes: "Backordered. Expect delays.",
    totalValue: 3800,
    status: "SUBMITTED",
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  }
];

export const mockRfqs = [
  { id: "RFQ-001", title: "IT Hardware Refresh Q3", status: "PUBLISHED", deadline: "2026-06-15", minBudget: 15000, maxBudget: 25000, targetDeliveryDays: 30, createdAt: new Date().toISOString() },
  { id: "RFQ-002", title: "Office Furniture Resupply", status: "DRAFT", deadline: "2026-06-20", minBudget: 5000, maxBudget: 8000, targetDeliveryDays: 14, createdAt: new Date().toISOString() },
];

export const mockVendors = [
  { id: "VND-101", vendorName: "Acme Corp", category: "IT Hardware", gstNumber: "22AAAAA0000A1Z5", status: "APPROVED", rating: 4.8, createdAt: new Date().toISOString() },
  { id: "VND-102", vendorName: "Global Logistics Inc", category: "Logistics", gstNumber: "33BBBBB1111B2Z6", status: "PENDING", rating: 0, createdAt: new Date().toISOString() },
  { id: "VND-103", vendorName: "Apex Supplies Ltd", category: "Office Supplies", gstNumber: "44CCCCC2222C3Z7", status: "APPROVED", rating: 4.2, createdAt: new Date().toISOString() },
];

import { getIo } from "./socket";

// Helper to add activity log globally
export const logActivity = (action: string, entity: string, entityId: string, userId: string = "admin@enterprise.com") => {
  const newLog = {
    id: Math.random().toString(),
    action,
    entity,
    entityId,
    userId,
    timestamp: new Date().toISOString()
  };
  mockActivityLogs.push(newLog);
  
  // Emit real-time event
  const io = getIo();
  if (io) {
    io.emit("NEW_ACTIVITY", newLog);
  }
  
  // Trigger notification for this activity
  createNotification("New Activity", `${action} ${entity}`, "info");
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

  // Trigger notification for new approval
  createNotification("Approval Required", `New pending approval for ${title} (${type})`, "warning");
};

export const mockNotifications: any[] = [
  { id: "NOTIF-1", title: "Welcome to VendorBridge", message: "Your dashboard is ready.", isRead: false, type: "system", createdAt: new Date(Date.now() - 3600000).toISOString() }
];

// Helper to create notification globally
export const createNotification = (title: string, message: string, type: string = "info") => {
  const newNotif = {
    id: `NOTIF-${Date.now()}`,
    title,
    message,
    isRead: false,
    type,
    createdAt: new Date().toISOString()
  };
  mockNotifications.push(newNotif);

  // Emit real-time event
  const io = getIo();
  if (io) {
    io.emit("NEW_NOTIFICATION", newNotif);
  }
};
