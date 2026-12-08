
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
  verifyAdmin,
  verifyEmployee
} = require("../middleware/roleMiddleware");

const uploadWorkUpdate = require("../middleware/workUpdateUploadMiddleware");

const {
  createEmployeeWorkUpdate,
  getEmployeeWorkUpdates,
  getAllWorkUpdates
} = require("../controllers/workUpdateController");


// ==========================================
// EMPLOYEE ROUTES
// ==========================================

// Submit daily work updates
router.post(
  "/",
  verifyToken,
  verifyEmployee,

  (req, res, next) => {
    console.log("Before Multer:", req.body);
    next();
  },

  uploadWorkUpdate.fields(
    Array.from({ length: 9 }, (_, index) => ({
      name: `screenshot_${index}`,
      maxCount: 1
    }))
  ),

  (req, res, next) => {
    console.log("After Multer:", req.body);
    console.log("Uploaded Files:", req.files);
    next();
  },

  createEmployeeWorkUpdate
);

// Get logged-in employee's work update history
router.get(
  "/my",
  verifyToken,
  verifyEmployee,
  getEmployeeWorkUpdates
);


// ==========================================
// ADMIN ROUTES
// ==========================================

// Get all employee work updates
router.get(
  "/admin",
  verifyToken,
  verifyAdmin,
  getAllWorkUpdates
);


module.exports = router;
