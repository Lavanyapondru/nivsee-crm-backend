
const express = require("express");
const router = express.Router();

// Import controller
const {
  fetchLeaveReport
} = require("../controllers/leaveReportController");

// Authentication middleware
const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/roleMiddleware");

// Protect all leave report endpoints
router.use(verifyToken, verifyAdmin);

// Leave report endpoint
router.get("/", fetchLeaveReport);

module.exports = router;
