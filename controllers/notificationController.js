
const {
    getEmployeeNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require("../models/notificationModel");


// Common employee code validation
const getEmployeeCode = (req, res) => {
    const employeeCode = req.user?.employeeCode;

    if (!employeeCode) {
        res.status(401).json({
            success: false,
            message: "Employee code missing from authentication token. Please log in again."
        });

        return null;
    }

    return employeeCode;
};


// 1. Get logged-in employee notifications
const getMyNotifications = async (req, res, next) => {
    try {
        const employeeCode = getEmployeeCode(req, res);
        if (!employeeCode) return;

        const { limit = 50, offset = 0 } = req.query;

        const notifications = await getEmployeeNotifications(
            employeeCode,
            limit,
            offset
        );

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get unread notification count
const getMyUnreadCount = async (req, res, next) => {
    try {
        const employeeCode = getEmployeeCode(req, res);
        if (!employeeCode) return;

        const unreadCount = await getUnreadNotificationCount(
            employeeCode
        );

        return res.status(200).json({
            success: true,
            unreadCount
        });

    } catch (error) {
        next(error);
    }
};


// 3. Mark one notification as read
const markAsRead = async (req, res, next) => {
    try {
        const employeeCode = getEmployeeCode(req, res);
        if (!employeeCode) return;

        const { notificationId } = req.params;

        if (!/^\d+$/.test(notificationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        const updated = await markNotificationAsRead(
            Number(notificationId),
            employeeCode
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });

    } catch (error) {
        next(error);
    }
};


// 4. Mark all notifications as read
const markAllAsRead = async (req, res, next) => {
    try {
        const employeeCode = getEmployeeCode(req, res);
        if (!employeeCode) return;

        const updatedCount = await markAllNotificationsAsRead(
            employeeCode
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            updatedCount
        });

    } catch (error) {
        next(error);
    }
};


// Export controller functions
module.exports = {
    getMyNotifications,
    getMyUnreadCount,
    markAsRead,
    markAllAsRead
};
