
const {
    createNotification
} = require("../models/notificationModel");

// ============================================
// SUPPORTED NOTIFICATION TYPES
// ============================================

const ALLOWED_NOTIFICATION_TYPES = [
    "task",
    "leave",
    "profile",
    "employee",
    "system",
    "update"
];


// ============================================
// SEND NOTIFICATION
// 1. Validate notification data
// 2. Save notification in MySQL
// 3. Deliver through Socket.IO
// ============================================

const sendNotification = async (io, notificationData) => {
    try {
        const {
            employeeCode,
            title,
            message,
            type = "system",
            referenceId = null
        } = notificationData;

        // Validate required fields
        if (!employeeCode || !title || !message) {
            throw new Error(
                "Employee code, title and message are required."
            );
        }

        // Validate notification type
        if (!ALLOWED_NOTIFICATION_TYPES.includes(type)) {
            throw new Error("Invalid notification type.");
        }

        // Save notification in MySQL first
        const savedNotification = await createNotification({
            employeeCode,
            title,
            message,
            type,
            referenceId
        });

        // Prepare real-time notification payload
        const notification = {
            ...savedNotification,
            isRead: false,
            createdAt: new Date()
        };

        // Send notification to employee's private Socket.IO room
        if (io) {
            io.to(`employee:${employeeCode}`).emit(
                "newNotification",
                notification
            );
        }

        return {
            success: true,
            notification
        };

    } catch (error) {
        console.error(
            "Notification service error:",
            error.message
        );

        throw error;
    }
};


// ============================================
// EXPORT SERVICE
// ============================================

module.exports = {
    sendNotification
};
