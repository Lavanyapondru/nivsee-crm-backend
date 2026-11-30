
const express = require("express");

const router = express.Router();

// Import Leave Controller
const leaveController = require("../controllers/leaveController");

// Import JWT Authentication Middleware
// authMiddleware.js exports verifyToken directly
const verifyToken = require("../middleware/authMiddleware");

// Import Role Middleware
// roleMiddleware.js exports an object
const {
  verifyAdmin,
  verifyEmployee,
} = require("../middleware/roleMiddleware");

// ==========================================
// EMPLOYEE LEAVE ROUTES
// ==========================================

// Employee applies for leave
router.post(
  "/",
  verifyToken,
  verifyEmployee,
  leaveController.applyLeave
);

// Employee views their own leave history
router.get(
  "/my",
  verifyToken,
  verifyEmployee,
  leaveController.getEmployeeLeaves
);

// ==========================================
// ADMIN LEAVE ROUTES
// ==========================================

// Admin views all leave applications
router.get(
  "/",
  verifyToken,
  verifyAdmin,
  leaveController.getAllLeaves
);

// Admin views a particular leave application
router.get(
  "/:leaveId",
  verifyToken,
  verifyAdmin,
  leaveController.getLeaveById
);

// Admin approves or rejects leave
router.patch(
  "/:leaveId/status",
  verifyToken,
  verifyAdmin,
  leaveController.updateLeaveStatus
);

module.exports = router;
