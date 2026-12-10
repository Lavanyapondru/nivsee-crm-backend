
require("dotenv").config();
const identityKey = Buffer.from(
    process.env.IDENTITY_ENCRYPTION_KEY || "",
    "hex"
);

console.log(
    "Identity Encryption Key Valid:",
    identityKey.length === 32
);
const http = require("http");
const { Server } = require("socket.io");
const initializeNotificationSocket = require("./sockets/notificationSocket");
const { sendMail } = require("./mailService");
const express = require("express");
const cors = require("cors");
const path = require("path"); // Import Node.js path module

const app = express();
// General middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  },
});

initializeNotificationSocket(io);

// Make Socket.IO available inside Express controllers.
app.set("io", io);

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
const notificationRoutes = require("./routes/notificationRoutes");
const adminUpdateRoutes = require("./routes/adminUpdateRoutes");
const workUpdateRoutes = require("./routes/workUpdateRoutes");
// Database connection
require("./config/db");

// Serve uploaded employee photos
app.use(
  "/uploads/employees",
  express.static(path.join(__dirname, "uploads", "employees"))
);
// Serve Work Updates screenshots
app.use(
  "/uploads/work-updates",
  express.static(path.join(__dirname, "uploads", "work-updates"))
);
// Serve Greetings & Wishes images
app.use(
  "/uploads/greetings",
  express.static(path.join(__dirname, "uploads", "greetings"))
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
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin/updates", adminUpdateRoutes);
app.use("/api/work-updates", workUpdateRoutes);

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Nivsee CRM Backend Running Successfully!"
    });
});


app.post("/sendMail", async (req, res) => {
  try {
    const { userEmail, emailSubject, emailBody } = req.body;

    // Validate request data
    if (!userEmail || !emailSubject || !emailBody) {
      return res.status(400).json({
        success: false,
        message: "Email, subject and body are required.",
      });
    }

    // Send email
    const result = await sendMail(
      userEmail,
      emailSubject,
      emailBody
    );

    return res.status(200).json({
      success: true,
      message: "Email sent successfully!",
      messageId: result.messageId,
    });

  } catch (error) {
    console.error("Mail API Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send email.",
    });
  }
});

// Error handler must be registered AFTER all routes
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
  console.log("Socket.IO notification server initialized");
});
