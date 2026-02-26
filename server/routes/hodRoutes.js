const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const Project = require("../models/Project");
const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");

const router = express.Router();

/* ================= HOD DASHBOARD DATA ================= */
router.get("/overview", authMiddleware, async (req, res) => {
  if (req.user.role !== "hod") {
    return res.status(403).json({ message: "Access denied" });
  }

  const totalProjects = await Project.countDocuments();
  const approved = await Project.countDocuments({ status: "Approved" });
  const rejected = await Project.countDocuments({ status: "Rejected" });
  const submitted = await Project.countDocuments({ status: "Submitted" });

  res.json({
    totalProjects,
    approved,
    rejected,
    submitted
  });
});

/* ================= GET ALL ACTIVITY LOGS ================= */
router.get("/logs", authMiddleware, async (req, res) => {
  if (req.user.role !== "hod") {
    return res.status(403).json({ message: "Access denied" });
  }

  const logs = await ActivityLog.find()
    .populate("actionBy", "name role")
    .populate("projectId", "title")
    .sort({ createdAt: -1 });

  res.json(logs);
});

/* ================= FORCE OVERRIDE ================= */
router.put("/override/:id", authMiddleware, async (req, res) => {
  if (req.user.role !== "hod") {
    return res.status(403).json({ message: "Access denied" });
  }

  const { status, remark } = req.body;

  const project = await Project.findById(req.params.id);
  project.status = status;
  project.facultyRemark = remark;
  await project.save();

  await ActivityLog.create({
    actionBy: req.user.id,
    role: "hod",
    action: "Override",
    projectId: project._id,
    message: `HOD override → ${status}`
  });

  res.json({ message: "Override successful" });
});

module.exports = router;
