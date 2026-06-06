"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = requireRole;
// ─── Mock token → user map (replaces JWT.verify while Prisma is offline) ─────
// In production swap this with: jwt.verify(token, process.env.JWT_SECRET)
const MOCK_TOKENS = {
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
function requireRole(allowedRoles) {
    return (req, res, next) => {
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
