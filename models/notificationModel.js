
const db = require("../config/db");

// 1. Create a new notification
const createNotification = async ({
    employeeCode,
    title,
    message,
    type = "system",
    referenceId = null
}) => {
    const [result] = await db.promise().execute(
        `INSERT INTO notifications
        (
            employee_code,
            title,
            message,
            type,
            reference_id
        )
        VALUES (?, ?, ?, ?, ?)`,
        [
            employeeCode,
            title,
            message,
            type,
            referenceId
        ]
    );

    return {
        id: result.insertId,
        employeeCode,
        title,
        message,
        type,
        referenceId,
        isRead: false
    };
};


// 2. Get all notifications for one employee
const getEmployeeNotifications = async (
    employeeCode,
    limit = 50,
    offset = 0
) => {
    const safeLimit = Math.max(
        1,
        Math.min(100, Number(limit) || 50)
    );

    const safeOffset = Math.max(
        0,
        Number(offset) || 0
    );

    const [rows] = await db.promise().execute(
        `SELECT
            id,
            employee_code AS employeeCode,
            title,
            message,
            type,
            reference_id AS referenceId,
            is_read AS isRead,
            created_at AS createdAt
        FROM notifications
        WHERE employee_code = ?
        ORDER BY created_at DESC, id DESC
        LIMIT ? OFFSET ?`,
        [employeeCode, safeLimit, safeOffset]
    );

    return rows;
};


// 3. Get unread notification count
const getUnreadNotificationCount = async (employeeCode) => {
    const [rows] = await db.promise().execute(
        `SELECT COUNT(*) AS unreadCount
         FROM notifications
         WHERE employee_code = ?
         AND is_read = FALSE`,
        [employeeCode]
    );

    return Number(rows[0].unreadCount);
};


// 4. Mark one notification as read
const markNotificationAsRead = async (
    notificationId,
    employeeCode
) => {
    const [result] = await db.promise().execute(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE id = ?
         AND employee_code = ?`,
        [notificationId, employeeCode]
    );

    return result.affectedRows > 0;
};


// 5. Mark all notifications as read
const markAllNotificationsAsRead = async (employeeCode) => {
    const [result] = await db.promise().execute(
        `UPDATE notifications
         SET is_read = TRUE
         WHERE employee_code = ?
         AND is_read = FALSE`,
        [employeeCode]
    );

    return result.affectedRows;
};


// Export model functions
module.exports = {
    createNotification,
    getEmployeeNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead
};
