const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    frontend: String,
    backend: String,
    database: String,
    description: String,
    file: String,

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    status: {
      type: String,
      default: "Submitted",
    },

    progress: {
      type: Number,
      default: 0,
    },

    facultyRemark: {
      type: String,
      default: "",
    },


    facultyId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User"
},
matchedProjectId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Project",
  default: null,
},

duplicateScore: {
  type: Number,
  default: 0,
},

extractedContent: {
  type: String,
  default: ""
}

  },
  { timestamps: true }
);



module.exports = mongoose.model("Project", projectSchema);
