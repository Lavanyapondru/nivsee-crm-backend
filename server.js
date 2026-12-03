
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path"); // Import Node.js path module

const app = express();
// General middleware
app.use(cors());
app.use(express.json());

// Import error handling middleware
const errorHandler = require("./middleware/errorMiddleware");

// Import routes
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const adminAttendanceRoutes = require("./routes/adminAttendanceRoutes");
const leaveRoutes = require("./routes/leaveRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const reportsRoutes = require("./routes/reportsRoutes");
const leaveReportRoutes = require("./routes/leaveReportRoutes");



// Database connection
require("./config/db");

// Serve uploaded employee photos
app.use(
  "/uploads/employees",
  express.static(path.join(__dirname, "uploads", "employees"))
);

// Register API routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/admin/attendance", adminAttendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/reports/leaves", leaveReportRoutes);

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Nivsee CRM Backend Running Successfully!"
    });
});

// Error handler must be registered AFTER all routes
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}`);
});
