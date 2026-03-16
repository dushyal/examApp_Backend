


import crypto from "crypto";
import bcrypt from "bcryptjs";
import { User } from "../../models/user.model.js";
import transporter from "../../utils/mailTransporter.js";


export const addFaculty = async (req, res) => {
  try {
    const { name, email, role, subject } = req.body;

    // Validation
    if (!name || !email || !role) {
      return res
        .status(400)
        .json({ message: "Name, email and role are required" });
    }

    if (role === "SUBJECT" && !subject) {
      return res.status(400).json({ message: "Subject is required" });
    }

    // Check existing user
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Generate password

    const password = crypto.randomBytes(6).toString("hex");
    const password_hash = await bcrypt.hash(password, 10);

    // Create faculty

    const user = await User.create({
      name,
      email,
      role,
      subject: role === "SUBJECT" ? subject : null,
      password_hash,
    });

    // SEND EMAIL WITH CREDENTIALS

    await transporter.sendMail({
      from: `"Online Exam System (OES)" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "OES :  Account Created",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; padding: 20px; border-radius: 10px; border: 1px solid #e0e0e0; max-width: 500px; margin: auto;">
          <h2 style="text-align: center; color: #1a73e8;">Online Exam System (OES)</h2>

          <p>Hello <strong>${name}</strong>,</p>

          <p>Your account has been successfully created. Below are your login details:</p>

          <div style="background: #f5f7fa; padding: 15px; border-radius: 8px;">
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p><strong>Role:</strong> ${role}</p>
          </div>

          <p style="margin-top: 15px;">
            Please log in and <strong>change your password immediately</strong> for security reasons.
          </p>

          <p>If you did not expect this email, please contact the administrator.</p>

          <br />
          <p>Thank you,<br /><strong>Online Exam System (OES)</strong></p>

          <hr style="margin-top: 20px;">
          <footer style="text-align: center; font-size: 12px; color: #888;">
            © 2025 Online Exam System | All rights reserved
          </footer>
        </div>
      `,
    });

    // Response to frontend
    
    return res.status(201).json({
      message: "Faculty created and email sent successfully",
      credentials: {
        name: user.name,
        email: user.email,
        password,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Add Faculty Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
