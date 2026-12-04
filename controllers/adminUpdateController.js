
const {
    createAdminUpdate
} = require("../models/adminUpdateModel");

const {
    sendNotification
} = require("../services/notificationService");

// ============================================
// ADMIN UPDATE CONTROLLER
// ============================================

const ALLOWED_CATEGORIES = [
    "meeting",
    "event",
    "client_discussion"
];


// ============================================
// 1. CREATE AND SEND ADMIN UPDATE
// ============================================

const createAndSendAdminUpdate = async (req, res, next) => {
    try {
        const {
            title,
            message,
            category,
            recipientType,
            employeeCode
        } = req.body;

        // Validate title
        if (
            typeof title !== "string" ||
            !title.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Update title is required."
            });
        }

        if (title.trim().length > 255) {
            return res.status(400).json({
                success: false,
                message: "Title cannot exceed 255 characters."
            });
        }

        // Validate message
        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Update message is required."
            });
        }

        // Validate category
        if (!ALLOWED_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid update category."
            });
        }

        // Validate recipient type
        if (!["all", "individual"].includes(recipientType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid recipient type."
            });
        }

        // Validate employee code for individual updates
        if (
            recipientType === "individual" &&
            (
                typeof employeeCode !== "string" ||
                !employeeCode.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Employee code is required."
            });
        }

        // Get authenticated Admin ID from JWT
        const adminId = req.user.id;

        if (!adminId) {
            return res.status(401).json({
                success: false,
                message: "Admin information is missing."
            });
        }

        // Save update and recipient records in MySQL
        const savedUpdate = await createAdminUpdate({
            title: title.trim(),
            message: message.trim(),
            category,
            recipientType,
            employeeCode:
                recipientType === "individual"
                    ? employeeCode.trim()
                    : null,
            createdBy: adminId
        });

        // Get existing Socket.IO instance
        const io = req.app.get("io");

        // Send notifications to selected employees
        const deliveryResults = await Promise.allSettled(
            savedUpdate.recipients.map((employee) =>
                sendNotification(io, {
                    employeeCode: employee.employeeCode,
                    title: `New ${category.replace("_", " ")} update`,
                    message: savedUpdate.message,
                    type: "update",
                    referenceId: savedUpdate.id
                })
            )
        );

        // Calculate delivery results
        const successfulDeliveries = deliveryResults.filter(
            (result) => result.status === "fulfilled"
        ).length;

        const failedDeliveries = deliveryResults
            .map((result, index) => ({
                result,
                employee: savedUpdate.recipients[index]
            }))
            .filter(({ result }) => result.status === "rejected")
            .map(({ employee }) => ({
                employeeCode: employee.employeeCode,
                name: employee.name
            }));

        // Return result
        return res.status(201).json({
            success: failedDeliveries.length === 0,
            message:
                failedDeliveries.length === 0
                    ? "Admin update sent successfully."
                    : "Admin update saved, but some notifications could not be delivered.",
            update: savedUpdate,
            delivery: {
                totalRecipients: savedUpdate.recipients.length,
                successful: successfulDeliveries,
                failed: failedDeliveries.length,
                failedEmployees: failedDeliveries
            }
        });

    } catch (error) {
        console.error(
            "Admin update controller error:",
            error.message
        );

        // Handle model validation errors
        if (
            error.message === "Active employee not found." ||
            error.message.includes("No active employees")
        ) {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        next(error);
    }
};


// ============================================
// EXPORT CONTROLLER
// ============================================

module.exports = {
    createAndSendAdminUpdate
};
