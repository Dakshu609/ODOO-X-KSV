"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    // Simulate delay for realistic loading state
    await new Promise(resolve => setTimeout(resolve, 800));
    try {
        // For now, mock authentication. Later we will query Prisma DB.
        if (email === "admin@enterprise.com" && password === "password") {
            // Mock JWT token
            const token = "mock-jwt-token-for-development";
            return res.status(200).json({
                message: "Login successful",
                token,
                user: { id: "user-1", email, role: "ADMIN" }
            });
        }
        return res.status(401).json({ message: "Invalid email or password" });
    }
    catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
