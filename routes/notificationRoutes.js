
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    getMyNotifications,
    getMyUnreadCount,
    markAsRead,
    markAllAsRead
} = require("../controllers/notificationController");

// Allow only authenticated employees
const verifyEmployee = (req, res, next) => {
    if (req.user?.role !== "employee") {
        return res.status(403).json({
            success: false,
            message: "Employee access only"
        });
    }

    next();
};

// Apply authentication and employee authorization
router.use(verifyToken);
router.use(verifyEmployee);

// GET: Employee notification history
router.get("/my", getMyNotifications);

// GET: Employee unread notification count
router.get("/unread-count", getMyUnreadCount);

// PATCH: Mark one notification as read
router.patch("/:notificationId/read", markAsRead);

// PATCH: Mark all notifications as read
router.patch("/read-all", markAllAsRead);

module.exports = router;
