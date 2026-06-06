import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { mockUsers } from "../mockDb";

const router = Router();

// Create a test account for nodemailer
let transporter: nodemailer.Transporter;
nodemailer.createTestAccount().then((account) => {
  transporter = nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: {
      user: account.user,
      pass: account.pass,
    },
  });
});

import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-for-development";

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // Simulate delay for realistic loading state
  await new Promise(resolve => setTimeout(resolve, 800));

  try {
    const user = mockUsers.find(u => u.email === email);
    
    if (user && bcrypt.compareSync(password, user.passwordHash)) {
      // Create real JWT token
      const tokenPayload: any = { id: user.id, email: user.email, role: user.role };
      if ((user as any).vendorProfileId) {
        tokenPayload.vendorProfileId = (user as any).vendorProfileId;
      }
      const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "1d" });
      
      return res.status(200).json({
        message: "Login successful",
        token,
        user: tokenPayload
      });
    }

    return res.status(401).json({ message: "Invalid email or password" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  await new Promise(resolve => setTimeout(resolve, 800));

  try {
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      // Return 200 anyway to prevent email enumeration attacks
      return res.status(200).json({ message: "If an account with that email exists, we sent a password reset link." });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour from now

    const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;

    const info = await transporter.sendMail({
      from: '"VendorBridge Support" <noreply@vendorbridge.local>',
      to: user.email,
      subject: "Password Reset Request",
      text: `You requested a password reset. Click the following link to reset your password: ${resetUrl}`,
      html: `<p>You requested a password reset.</p><p>Click <a href="${resetUrl}">here</a> to reset your password.</p>`
    });

    console.log(`[Forgot Password] Ethereal email sent: ${nodemailer.getTestMessageUrl(info)}`);
    console.log(`[Forgot Password] Reset URL: ${resetUrl}`);

    return res.status(200).json({ message: "If an account with that email exists, we sent a password reset link." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;

  await new Promise(resolve => setTimeout(resolve, 800));

  try {
    const user = mockUsers.find(u => 
      u.resetPasswordToken === token && 
      u.resetPasswordExpires !== null && 
      u.resetPasswordExpires > Date.now()
    );

    if (!user) {
      return res.status(400).json({ message: "Password reset token is invalid or has expired." });
    }

    user.passwordHash = bcrypt.hashSync(newPassword, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    return res.status(200).json({ message: "Password has been successfully reset." });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
