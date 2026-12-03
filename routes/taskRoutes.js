
const express = require("express");
const router = express.Router();

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================
const verifyToken = require("../middleware/authMiddleware");

const {
  verifyAdmin,
  verifyEmployee
} = require("../middleware/roleMiddleware");

// ==========================================
// TASK CONTROLLER & UPLOAD MIDDLEWARE
// ==========================================
const taskController = require("../controllers/taskController");
const taskUpload = require("../middleware/taskUploadMiddleware");

// ==========================================
// EMPLOYEE ROUTES
// ==========================================

// 1. Get logged-in employee's assigned tasks
router.get(
  "/my",
  verifyToken,
  verifyEmployee,
  taskController.getEmployeeTasks
);
// Get screenshots for one of the logged-in employee's tasks
router.get(
  "/my/:taskId/attachments",
  verifyToken,
  verifyEmployee,
  taskController.getMyTaskAttachments
);
// 2. Start or resume an assigned task
router.post(
  "/:taskId/start",
  verifyToken,
  verifyEmployee,
  taskController.startTask
);

// 3. Pause the active task
router.post(
  "/:taskId/pause",
  verifyToken,
  verifyEmployee,
  taskController.pauseTask
);

// 4. Submit completed task with screenshots
router.post(
  "/:taskId/submit",
  verifyToken,
  verifyEmployee,
  taskController.verifyTaskAssignment,
  taskUpload,
  taskController.submitTask
);

// ==========================================
// ADMIN ROUTES
// ==========================================

// 5. Get all tasks
router.get(
  "/",
  verifyToken,
  verifyAdmin,
  taskController.getAllTasks
);

// 6. Get task by ID
router.get(
  "/:taskId",
  verifyToken,
  verifyAdmin,
  taskController.getTaskById
);

// 7. Get task activity history
router.get(
  "/:taskId/activity",
  verifyToken,
  verifyAdmin,
  taskController.getTaskActivityLogs
);

// 8. Get task screenshot metadata
router.get(
  "/:taskId/attachments",
  verifyToken,
  verifyAdmin,
  taskController.getTaskAttachments
);

// 9. Create and assign task
router.post(
  "/",
  verifyToken,
  verifyAdmin,
  taskController.createTask
);

// 10. Update task details
router.put(
  "/:taskId",
  verifyToken,
  verifyAdmin,
  taskController.updateTask
);

// 11. Delete task
router.delete(
  "/:taskId",
  verifyToken,
  verifyAdmin,
  taskController.deleteTask
);

// 12. Admin: View screenshots for any task
router.get(
  "/attachments/:attachmentId/view",
  verifyToken,
  verifyAdmin,
  taskController.viewTaskAttachmentAdmin
);

// 13. Employee: View screenshots for their assigned tasks
router.get(
  "/my/attachments/:attachmentId/view",
  verifyToken,
  verifyEmployee,
  taskController.viewTaskAttachmentEmployee
);
// Get all tasks assigned to a specific employee (Admin)
router.get(
  "/employee/:employeeId",
  verifyToken,
  verifyAdmin,
  taskController.getEmployeeTasksByAdmin
);
module.exports = router;
