const express = require("express");
const router = express.Router();
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

router.put("/:id/role", authMiddleware, async (req, res) => {
  const { role } = req.body;

  await User.findByIdAndUpdate(req.params.id, { role });

  res.json({ message: "Role updated" });
});

router.delete("/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "hod") {
    return res.status(403).json({ message: "Access denied" });
  }

  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted successfully" });
});


module.exports = router;
