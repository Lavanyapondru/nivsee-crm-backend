
const express = require("express");
const router = express.Router();

// Authentication middleware
const verifyToken = require("../middleware/authMiddleware");

// Admin role middleware
const {
    verifyAdmin
} = require("../middleware/roleMiddleware");

// Admin Update controller
const {
    createAndSendAdminUpdate
} = require("../controllers/adminUpdateController");

const uploadGreetingImage = require(
    "../middleware/greetingUploadMiddleware"
);
// ============================================
// ADMIN UPDATE ROUTES
// ============================================

// Create and send an update to all employees
// or one selected employee
// Create and send an update to all employees
// or one selected employee
router.post(
    "/",
    verifyToken,
    verifyAdmin,
    uploadGreetingImage.single("greetingImage"),
    createAndSendAdminUpdate
);

module.exports = router;
