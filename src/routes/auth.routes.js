


import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { OtpVerification } from "../models/otpVerification.model.js";
import { EventLog } from "../models/EventLog.js";
import transporter from "../utils/mailTransporter.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();
console.log("✅ auth.routes.js loaded");

/* 
|-------------------------------------------------------------------------- 
| 1️⃣ REGISTER INIT — SEND OTP (NAME + EMAIL ONLY) 
|-------------------------------------------------------------------------- 
*/
router.post("/register-init", async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ error: "Name & Email required" });

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email already registered" });

    // delete old OTPs
    await OtpVerification.destroy({ where: { email } });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60000);

    await OtpVerification.create({
      name,
      email,
      otp_code: otp,
      expires_at: expires,
      verified: false,
    });

 

  await transporter.sendMail({
  from: `"Online Exam System (OES)" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Reset Your Password | Online Exam System",
  html: `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background-color: #f9f9f9;">
      <h2 style="color: #1a73e8; text-align: center;">Online Exam System</h2>
      <p>Hi ,</p>
      <p>We received a request to reset your password. Use the OTP below to proceed:</p>

      <p style="text-align: center; margin: 30px 0;">
        <span style="font-size: 24px; font-weight: bold; color: #1a73e8; padding: 10px 20px; border: 1px dashed #1a73e8; border-radius: 6px;">${otp}</span>
      </p>

      <p>This OTP is valid for <strong>5 minutes</strong>. Please do not share it with anyone.</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;" />

      <p style="font-size: 12px; color: #777; text-align: center;">
        &copy; ${new Date().getFullYear()} Online Exam System. All rights reserved.<br />
        This is an automated email, please do not reply.
      </p>
    </div>
  `,
});
    res.json({ message: "OTP sent successfully", email });
  } catch (error) {
    console.error("❌ REGISTER INIT ERROR:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 2️⃣ REGISTER COMPLETE — VERIFY OTP + SET PASSWORD 
|-------------------------------------------------------------------------- 
*/
router.post("/register-complete", async (req, res) => {
  try {
    const { name, email, otp, password } = req.body;
    if (!name || !email || !otp || !password) return res.status(400).json({ error: "All fields required" });

    const record = await OtpVerification.findOne({
      where: { email, otp_code: otp },
      order: [["id", "DESC"]],
    });

    if (!record) return res.status(400).json({ error: "Invalid OTP" });
    if (record.expires_at < new Date()) return res.status(400).json({ error: "OTP expired" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password_hash: hashedPassword,
      role: "CANDIDATE",
    });

    await EventLog.create({
      user_id: user.id,
      event_type: "REGISTER",
      description: `User ${user.name} registered`,
    });

    await OtpVerification.destroy({ where: { email } });

    res.json({ message: "Registration successful" });
  } catch (error) {
    console.error("❌ REGISTER COMPLETE ERROR:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 3️⃣ LOGIN 
|-------------------------------------------------------------------------- 
*/
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email & password required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: "Invalid email or password" });
    if (user.is_blocked) return res.status(403).json({ error: "Your account is blocked by admin" });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, subject: user.subject || null },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, subject: user.subject || null },
    });
  } catch (err) {
    console.error("❌ LOGIN ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 4️⃣ RESEND OTP 
|-------------------------------------------------------------------------- 
*/
router.post("/resend", async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    await OtpVerification.destroy({ where: { email } });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60000);

    await OtpVerification.create({
      email,
      otp_code: otp,
      expires_at: expires,
      verified: false,
    });

      await transporter.sendMail({
  from: `"Online Exam System (OES)" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Reset Your Password | Online Exam System",
  html: `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background-color: #f9f9f9;">
      <h2 style="color: #1a73e8; text-align: center;">Online Exam System</h2>
      <p>Hi ,</p>
      <p>We received a request to reset your password. Use the OTP below to proceed:</p>

      <p style="text-align: center; margin: 30px 0;">
        <span style="font-size: 24px; font-weight: bold; color: #1a73e8; padding: 10px 20px; border: 1px dashed #1a73e8; border-radius: 6px;">${otp}</span>
      </p>

      <p>This OTP is valid for <strong>5 minutes</strong>. Please do not share it with anyone.</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;" />

      <p style="font-size: 12px; color: #777; text-align: center;">
        &copy; ${new Date().getFullYear()} Online Exam System. All rights reserved.<br />
        This is an automated email, please do not reply.
      </p>
    </div>
  `,
});

    res.json({ message: "OTP resent successfully" });
  } catch (err) {
    console.error("❌ RESEND OTP ERROR:", err);
    res.status(500).json({ error: "Failed to resend OTP" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 5️⃣ GET LOGGED-IN USER 
|-------------------------------------------------------------------------- 
*/
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "email", "role", "subject"],
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ user });
  } catch (err) {
    console.error("❌ ME ROUTE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 6️⃣ VERIFY OTP (Independent Endpoint) 
|-------------------------------------------------------------------------- 
*/
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: "Email & OTP required" });

    const record = await OtpVerification.findOne({
      where: { email, otp_code: otp },
      order: [["id", "DESC"]],
    });

    if (!record) return res.status(400).json({ error: "Invalid OTP" });
    if (record.expires_at < new Date()) return res.status(400).json({ error: "OTP expired" });

    record.verified = true;
    await record.save();

    res.json({ message: "OTP verified successfully" });
  } catch (err) {
    console.error("❌ VERIFY OTP ERROR:", err);
    res.status(500).json({ error: "Failed to verify OTP" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 7️⃣ FORGOT PASSWORD — SEND OTP 
|-------------------------------------------------------------------------- 
*/
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ error: "User not found" });

    await OtpVerification.destroy({ where: { email } });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60000);

    await OtpVerification.create({
      email,
      otp_code: otp,
      expires_at: expires,
      verified: false,
    });

     await transporter.sendMail({
  from: `"Online Exam System (OES)" <${process.env.EMAIL_USER}>`,
  to: email,
  subject: "Reset Your Password | Online Exam System",
  html: `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; background-color: #f9f9f9;">
      <h2 style="color: #1a73e8; text-align: center;">Online Exam System</h2>
      <p>Hi ,</p>
      <p>We received a request to reset your password. Use the OTP below to proceed:</p>

      <p style="text-align: center; margin: 30px 0;">
        <span style="font-size: 24px; font-weight: bold; color: #1a73e8; padding: 10px 20px; border: 1px dashed #1a73e8; border-radius: 6px;">${otp}</span>
      </p>

      <p>This OTP is valid for <strong>5 minutes</strong>. Please do not share it with anyone.</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #e2e8f0;" />

      <p style="font-size: 12px; color: #777; text-align: center;">
        &copy; ${new Date().getFullYear()} Online Exam System. All rights reserved.<br />
        This is an automated email, please do not reply.
      </p>
    </div>
  `,
});

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error("❌ FORGOT PASSWORD ERROR:", err);
    res.status(500).json({ error: "Failed to send OTP" });
  }
});

/* 
|-------------------------------------------------------------------------- 
| 8️⃣ RESET PASSWORD — VERIFY OTP + SET NEW PASSWORD 
|-------------------------------------------------------------------------- 
*/
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ error: "All fields required" });

    const record = await OtpVerification.findOne({
      where: { email, otp_code: otp },
      order: [["id", "DESC"]],
    });

    if (!record) return res.status(400).json({ error: "Invalid OTP" });
    if (record.expires_at < new Date()) return res.status(400).json({ error: "OTP expired" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.update({ password_hash: hashedPassword }, { where: { email } });

    await OtpVerification.destroy({ where: { email } });

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error("❌ RESET PASSWORD ERROR:", err);
    res.status(500).json({ error: "Failed to reset password" });
  }
});

export default router;
