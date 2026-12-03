
const express = require("express");
const router = express.Router();

// Import implemented controller
const {
  getAttendanceReport
} = require("../controllers/reportsController");

// Authentication middleware
const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/roleMiddleware");

// Protect all report endpoints
router.use(verifyToken, verifyAdmin);

// Attendance report
router.get("/attendance", getAttendanceReport);

module.exports = router;
