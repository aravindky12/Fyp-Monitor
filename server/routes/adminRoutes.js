const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* ========== CREATE FACULTY / HOD (ADMIN ONLY) ========== */
router.post("/create-user", authMiddleware, async (req, res) => {
  try {
    // ✅ ADMIN CHECK
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { name, email, password, role } = req.body;

    if (!["faculty", "hod"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role
    });

    await user.save();

    res.json({ message: "User created successfully" });

  } catch (err) {
    console.error("ADMIN CREATE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
