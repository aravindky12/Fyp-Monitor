const express = require("express");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const similarity = require("string-similarity");
const AdmZip = require("adm-zip");
const xml2js = require("xml2js");

const Project = require("../models/Project");
const Notification = require("../models/Notification");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const ActivityLog = require("../models/ActivityLog");

const router = express.Router();

/* ================= MULTER ================= */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

/* =========================================================
   STUDENT SUBMIT PROJECT + PPT DUPLICATE CHECK
========================================================= */
router.post("/submit", upload.single("file"), async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token)
      return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const title = (req.body.title || "").trim();
    const description = (req.body.description || "").trim();

    if (!title)
      return res.status(400).json({ message: "Title required" });

    if (!req.file)
      return res.status(400).json({ message: "PPT required" });

    /* ===== EXTRACT TEXT FROM PPT ===== */
    let extractedText = "";
    const zip = new AdmZip(`uploads/${req.file.filename}`);
    const zipEntries = zip.getEntries();

    for (let entry of zipEntries) {
      if (entry.entryName.includes("ppt/slides/slide")) {
        const content = entry.getData().toString("utf8");
        const result = await xml2js.parseStringPromise(content);
        extractedText += JSON.stringify(result) + " ";
      }
    }

    extractedText = extractedText.replace(/[^a-zA-Z0-9 ]/g, " ");

    /* ===== DUPLICATE CHECK ===== */
    const oldProjects = await Project.find({
      extractedContent: { $ne: "" },
    });
let maxSimilarity = 0;
let matchedProject = null;

for (let old of oldProjects) {
  if (!old.extractedContent) continue;

  const score = similarity.compareTwoStrings(
    extractedText.toLowerCase(),
    old.extractedContent.toLowerCase()
  );

  if (score > maxSimilarity) {
    maxSimilarity = score;
    matchedProject = old;
  }
}

const duplicatePercent = Math.round(maxSimilarity * 100);

const project = new Project({
  title,
  frontend: req.body.frontend,
  backend: req.body.backend,
  database: req.body.database,
  description,
  file: req.file.filename,
  studentId: decoded.id,
  status: "Submitted",
  progress: 0,
  duplicateScore: duplicatePercent,
  extractedContent: extractedText,
  matchedProjectId: matchedProject ? matchedProject._id : null,
});
    await project.save();

    res.json({
      message: "Project submitted successfully",
      duplicateScore: duplicatePercent,
    });
  } catch (err) {
    console.error("SUBMIT ERROR:", err);
    res.status(500).json({ message: "Submit failed" });
  }
});

/* =========================================================
   GET ALL PROJECTS
========================================================= */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("studentId", "name email")
      .populate({
        path: "matchedProjectId",
        populate: {
          path: "studentId",
          select: "name"
        }
      })
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    console.error("FETCH PROJECTS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
});
/* =========================================================
   APPROVE / REJECT
========================================================= */
router.put("/:id/status", authMiddleware, async (req, res) => {
  try {
    const role = req.user.role.toLowerCase();
    if (!["faculty", "hod"].includes(role))
      return res.status(403).json({ message: "Access denied" });

    const { status, remark } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project)
      return res.status(404).json({ message: "Project not found" });

    project.status = status;
    project.facultyRemark = remark || "";
    await project.save();

    await ActivityLog.create({
      actionBy: req.user.id,
      role: req.user.role,
      action: status,
      projectId: project._id,
      message: `Project ${status}`,
    });

// get faculty name
const facultyUser = await User.findById(req.user.id);

await Notification.create({
  userId: project.studentId,
  message:
    status === "Approved"
      ? ` ${facultyUser.name} approved your project "${project.title}".`
      : ` ${facultyUser.name} rejected your project "${project.title}". Reason: ${remark}`,
  isRead: false,
});
    res.json({ message: "Status updated successfully" });
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
});

/* =========================================================
   STUDENT PROJECTS
========================================================= */
router.get("/student", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({
      studentId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(projects);
  } catch {
    res.status(500).json({ message: "Failed to fetch student projects" });
  }
});

/* =========================================================
   GET NOTIFICATIONS
========================================================= */
router.get("/notifications", authMiddleware, async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(notifications);
  } catch {
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
});

/* =========================================================
   MARK ALL AS READ
========================================================= */
router.put("/notifications/read", authMiddleware, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({ message: "Marked as read" });
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
});

/* =========================================================
   HOD DASHBOARD
========================================================= */
router.get("/hod-dashboard", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "hod")
      return res.status(403).json({ message: "Access denied" });

    const projects = await Project.find()
      .populate("studentId", "name email")
      .populate({
        path: "matchedProjectId",
        populate: {
          path: "studentId",
          select: "name"
        }
      });

    const logs = await ActivityLog.find()
      .populate("actionBy", "name role")
      .populate("projectId");

    const users = await User.find();

    res.json({ projects, logs, users });
  } catch {
    res.status(500).json({ message: "Failed to fetch HOD data" });
  }
});
/* =========================================================
   EXPORT LOGS
========================================================= */
router.get("/export-logs", authMiddleware, async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate("actionBy", "name")
      .populate("projectId");

    const csv = logs
      .map(
        (log) =>
          `${log.actionBy?.name},${log.role},${log.message},${log.createdAt}`
      )
      .join("\n");

    res.header("Content-Type", "text/csv");
    res.attachment("activity_logs.csv");
    res.send(csv);
  } catch {
    res.status(500).json({ message: "Export failed" });
  }
});

module.exports = router;