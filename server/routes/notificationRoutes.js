const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");

/* GET MY NOTIFICATIONS */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notes = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch {
    res.status(500).json({ message: "Error loading notifications" });
  }
});

module.exports = router;
