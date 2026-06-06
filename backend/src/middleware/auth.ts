import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-for-development";

// Extend Express Request to include our custom user payload
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token is missing" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

export const isSelfVendor = (req: Request, res: Response, next: NextFunction) => {
  const user = req.user;
  
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // If the user is an admin or officer, they have full access to view vendors
  if (user.role === "ADMIN" || user.role === "OFFICER") {
    return next();
  }

  // If the user is a vendor, ensure they only access their own ID
  if (user.role === "VENDOR") {
    const requestedVendorId = req.params.vendorId;
    
    if (user.vendorProfileId !== requestedVendorId) {
      return res.status(403).json({ message: "Forbidden: You do not have permission to access this vendor profile." });
    }
    return next();
  }

  // Fallback deny
  return res.status(403).json({ message: "Forbidden" });
};
