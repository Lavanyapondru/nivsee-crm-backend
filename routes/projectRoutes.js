
const express = require("express");
const router = express.Router();

// Import authentication middleware
const verifyToken = require("../middleware/authMiddleware");

// Import role middleware
const { verifyAdmin } = require("../middleware/roleMiddleware");

// Import Project Controller
const projectController = require("../controllers/projectController");

// ==========================================
// PROJECT ROUTES
// ==========================================

// GET all projects (Admin only)
router.get(
    "/",
    verifyToken,
    verifyAdmin,
    projectController.getAllProjects
);

// GET project by ID (Admin only)
router.get(
    "/:projectId",
    verifyToken,
    verifyAdmin,
    projectController.getProjectById
);

// CREATE project (Admin only)
router.post(
    "/",
    verifyToken,
    verifyAdmin,
    projectController.createProject
);

// UPDATE project (Admin only)
router.put(
    "/:projectId",
    verifyToken,
    verifyAdmin,
    projectController.updateProject
);

// DELETE project (Admin only)
router.delete(
    "/:projectId",
    verifyToken,
    verifyAdmin,
    projectController.deleteProject
);

module.exports = router;
