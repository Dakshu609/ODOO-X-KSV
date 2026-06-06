import { Request, Response, NextFunction } from "express";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole = "ADMIN" | "MANAGER" | "VIEWER";

// Extend Express Request so downstream handlers get typed user info
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: UserRole };
    }
  }
}

// ─── Mock token → user map (replaces JWT.verify while Prisma is offline) ─────
// In production swap this with: jwt.verify(token, process.env.JWT_SECRET)
const MOCK_TOKENS: Record<string, { id: string; email: string; role: UserRole }> = {
  "mock-jwt-token-for-development": {
    id: "user-1",
    email: "admin@enterprise.com",
    role: "ADMIN",
  },
};

// ─── Middleware factory ────────────────────────────────────────────────────────
/**
 * requireRole(["ADMIN", "MANAGER"])
 * → Reads Authorization: Bearer <token> header
 * → Resolves the user and checks the role is in allowedRoles
 * → Attaches req.user for downstream handlers
 */
export function requireRole(allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or malformed Authorization header" });
    }

    const token = authHeader.slice(7); // strip "Bearer "
    const user = MOCK_TOKENS[token];

    if (!user) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        message: `Access denied. Requires one of: [${allowedRoles.join(", ")}]. Your role: ${user.role}`,
      });
    }

    req.user = user;
    return next();
  };
}
