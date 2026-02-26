require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const projectRoutes = require("./routes/projectRoutes");


require("dotenv").config();

const app = express();

/* MIDDLEWARE */
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use("/api/hod", require("./routes/hodRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/projects", require("./routes/projectRoutes"));



/* ROUTES */
console.log("🔥 registering auth routes");
app.use("/api/auth", authRoutes);

console.log("🔥 registering admin routes");
app.use("/api/admin", adminRoutes);

console.log("🔥 registering project routes");
app.use("/api/projects", projectRoutes);

app.use("/api/notifications", require("./routes/notificationRoutes"));

/* DB */
mongoose
  .connect("mongodb://127.0.0.1:27017/fyp_monitor")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error(err));

/* TEST */
app.get("/", (req, res) => {
  res.send("FYP Monitor API Running");
});

/* SERVER */
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);
