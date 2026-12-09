
const express = require("express");
const router = express.Router();

// Import Controller
const {
    fetchAllEmployees,
    fetchEmployeeById,
    addEmployee,
    editEmployee,
    changeEmployeeStatus,
    exportEmployeesCSV
} = require("../controllers/employeeController");

// Import Authentication Middleware
const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/roleMiddleware");

// Import Multer Middleware
const uploadEmployeePhoto = require("../middleware/uploadMiddleware");

// ==========================================
// EMPLOYEE MANAGEMENT ROUTES
// ==========================================

// Export all employees as CSV (Admin only)
router.get(
    "/export-csv",
    verifyToken,
    verifyAdmin,
    exportEmployeesCSV
);

// Get all employees (Admin only)
router.get("/", verifyToken, verifyAdmin, fetchAllEmployees);

// Get employee by ID
router.get("/:id", verifyToken, verifyAdmin, fetchEmployeeById);

// Add employee
router.post(
    "/",
    verifyToken,
    verifyAdmin,
    uploadEmployeePhoto.single("photo"),
    addEmployee
);

// Update employee
router.put(
    "/:id",
    verifyToken,
    verifyAdmin,
    uploadEmployeePhoto.single("photo"),
    editEmployee
);

// Activate / Deactivate employee
router.patch(
    "/:id/status",
    verifyToken,
    verifyAdmin,
    changeEmployeeStatus
);

module.exports = router;
