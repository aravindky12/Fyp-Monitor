const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    actionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    role: String, // faculty / hod

    action: String, // Approved / Rejected

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },

    message: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
