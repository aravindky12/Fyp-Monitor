require("dotenv").config();
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const nodemailer = require("nodemailer");

const router = express.Router();


/* ================= MAIL TRANSPORTER ================= */
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/* ================= REGISTER ================= */
router.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const existingUser = await User.findOne({ email });

    // 🔹 If user exists
    if (existingUser) {

      // Already verified
      if (existingUser.isVerified) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Not verified → resend OTP
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiryTime = new Date(Date.now() + 5 * 60 * 1000);

      existingUser.otp = newOtp;
      existingUser.otpExpires = otpExpiryTime;
      await existingUser.save();

      // Send response immediately
      res.json({ message: "User exists but not verified. OTP resent." });

      // Send mail in background
      transporter.sendMail({
        from: "pubgrex143@gmail.com",
        to: email,
        subject: "OTP Verification",
        text: `Your OTP is ${newOtp}. It expires in 5 minutes.`
      }).catch(err => console.log("Mail error:", err));

      return;
    }

    // 🔹 New user creation
    const hashedPassword = await bcrypt.hash(password, 10);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiryTime = new Date(Date.now() + 5 * 60 * 1000);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: "student",
      otp,
      otpExpires: otpExpiryTime,
      isVerified: false
    });

    await newUser.save();

    // Send response immediately
    res.json({ message: "OTP sent successfully" });

    // Send mail in background
    transporter.sendMail({
      from: "pubgrex143@gmail.com",
      to: email,
      subject: "OTP Verification",
      text: `Your OTP is ${otp}. It expires in 5 minutes.`
    }).catch(err => console.log("Mail error:", err));

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ================= VERIFY OTP ================= */
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email, role: "student" });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpires < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpires = null;

    await user.save();

    res.json({ message: "Account verified successfully" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ================= RESEND OTP ================= */
router.post("/resend-otp", async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email, role: "student" });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "User already verified" });
    }

    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiryTime = new Date(Date.now() + 5 * 60 * 1000);

    user.otp = newOtp;
    user.otpExpires = otpExpiryTime;

    await user.save();

    // Send response immediately
    res.json({ message: "New OTP sent successfully" });

    // Send mail in background
    transporter.sendMail({
      from: "pubgrex143@gmail.com",
      to: email,
      subject: "Resent OTP",
      text: `Your new OTP is ${newOtp}. It expires in 5 minutes.`
    }).catch(err => console.log("Mail error:", err));

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const resetOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    user.resetOtp = resetOtp;
    user.resetOtpExpires = expiry;

    await user.save();

    // 🔥 Send mail in background safely
    transporter.sendMail({
      from: "pubgrex143@gmail.com",
      to: email,
      subject: "Password Reset OTP",
      text: `Your password reset OTP is ${resetOtp}. It expires in 5 minutes.`
    }).catch(err => console.log("Mail error:", err));

    return res.json({ message: "Reset OTP sent successfully" });

  } catch (err) {
    console.log("FORGOT ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
});

router.post("/verify-reset-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.resetOtp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.resetOtpExpires < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    res.json({ message: "OTP verified successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.resetOtp = null;
    user.resetOtpExpires = null;

    await user.save();

    res.json({ message: "Password reset successful" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (user.role === "student" && !user.isVerified) {
      return res.status(401).json({ message: "Please verify your email first" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token =  jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);
    res.json({
      token,
      role: user.role,
      name: user.name
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;