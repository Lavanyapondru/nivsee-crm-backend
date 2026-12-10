
const fs = require("fs");
const path = require("path");

const {
    createAdminUpdate
} = require("../models/adminUpdateModel");

const {
    sendNotification
} = require("../services/notificationService");
const { sendMail } = require("../mailService");

const {
    greetingEmailTemplate
} = require("../templates/emailTemplates");

// ============================================
// ADMIN UPDATE CONTROLLER
// ============================================

const ALLOWED_CATEGORIES = [
    "meeting",
    "event",
    "client_discussion",
    "greetings_wishes"
];

// Remove uploaded image if request validation or saving fails
const removeUploadedImage = (file) => {
    if (file?.path) {
        fs.unlink(file.path, (error) => {
            if (error) {
                console.error(
                    "Unable to remove uploaded image:",
                    error.message
                );
            }
        });
    }
};

// ============================================
// 1. CREATE AND SEND ADMIN UPDATE
// ============================================
const createAndSendAdminUpdate = async (req, res, next) => {
    let updateSaved = false;

    try {
        const {
            title,
            message,
            category,
            occasion,
            recipientType,
            employeeCode
        } = req.body;

        const isGreeting = category === "greetings_wishes";

        // Validate title
        if (
            typeof title !== "string" ||
            !title.trim()
        ) {
            removeUploadedImage(req.file);

            return res.status(400).json({
                success: false,
                message: "Update title is required."
            });
        }

        if (title.trim().length > 255) {
            removeUploadedImage(req.file);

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
            removeUploadedImage(req.file);

            return res.status(400).json({
                success: false,
                message: "Update message is required."
            });
        }

        // Validate category
        if (!ALLOWED_CATEGORIES.includes(category)) {
            removeUploadedImage(req.file);

            return res.status(400).json({
                success: false,
                message: "Invalid update category."
            });
        }

        // Greeting-specific validation
        if (isGreeting) {

            if (
                typeof occasion !== "string" ||
                !occasion.trim()
            ) {
                removeUploadedImage(req.file);

                return res.status(400).json({
                    success: false,
                    message: "Please select a greeting occasion."
                });
            }

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please upload a greeting card image."
                });
            }

        } else if (req.file) {

            // Images are only allowed for Greetings & Wishes
            removeUploadedImage(req.file);

            return res.status(400).json({
                success: false,
                message: "Images are only allowed for Greetings & Wishes."
            });
        }

        // Validate recipient type
        if (!["all", "individual"].includes(recipientType)) {
            removeUploadedImage(req.file);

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
            removeUploadedImage(req.file);

            return res.status(400).json({
                success: false,
                message: "Employee code is required."
            });
        }

        // Get authenticated Admin ID from JWT
        const adminId = req.user.id;

        if (!adminId) {
            removeUploadedImage(req.file);

            return res.status(401).json({
                success: false,
                message: "Admin information is missing."
            });
        }

        // Generate image URL path
        const imagePath = isGreeting && req.file
            ? `/uploads/greetings/${req.file.filename}`
            : null;

        // Save update and recipient records in MySQL
        const savedUpdate = await createAdminUpdate({
            title: title.trim(),
            message: message.trim(),
            category,

            occasion: isGreeting
                ? occasion.trim()
                : null,

            imagePath,

            recipientType,

            employeeCode:
                recipientType === "individual"
                    ? employeeCode.trim()
                    : null,

            createdBy: adminId
        });

        updateSaved = true;
        // Get existing Socket.IO instance
        const io = req.app.get("io");

        // Notification title
        const notificationTitle = isGreeting
            ? `New Greetings & Wishes: ${savedUpdate.occasion}`
            : `New ${category.replace("_", " ")} update`;

        // Send notifications to selected employees
        const deliveryResults = await Promise.allSettled(
            savedUpdate.recipients.map((employee) =>
                sendNotification(io, {
                    employeeCode: employee.employeeCode,
                    title: notificationTitle,
                    message: savedUpdate.message,
                    type: "update",
                    referenceId: savedUpdate.id
                })
            )
        );

// ============================================
// SEND GREETING EMAILS
// ============================================

let emailResults = [];

if (isGreeting) {
    const imageAbsolutePath = path.resolve(req.file.path);

    emailResults = await Promise.allSettled(
        savedUpdate.recipients.map(async(employee)=>{
            
            if (!employee.email) {
                throw new Error(
                    `Email address missing for ${employee.employeeCode}`
                );
            }

            const emailHtml = greetingEmailTemplate({
                employeeName: employee.name,
                occasion: savedUpdate.occasion,
                message: savedUpdate.message
            });

            const attachments = [
                {
                    filename: path.basename(req.file.originalname),
                    path: imageAbsolutePath,
                    cid: "greetingCard"
                }
            ];

            return sendMail(
                employee.email,
                `NIVSEE Greetings & Wishes - ${savedUpdate.occasion}`,
                savedUpdate.message,
                emailHtml,
                attachments
            );
        })
    );
}

// Calculate email delivery results
const successfulEmails = emailResults.filter(
    (result) => result.status === "fulfilled"
).length;

const failedEmails = emailResults
    .map((result, index) => ({
        result,
        employee: savedUpdate.recipients[index]
    }))
    .filter(({ result }) => result.status === "rejected")
    .map(({ employee }) => ({
        employeeCode: employee.employeeCode,
        name: employee.name,
        email: employee.email || null
    }));

console.log("Greeting email delivery:", {
    total: emailResults.length,
    successful: successfulEmails,
    failed: failedEmails.length
});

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
    success:
        failedDeliveries.length === 0 &&
        failedEmails.length === 0,

    message:
        failedDeliveries.length === 0 &&
        failedEmails.length === 0
            ? "Admin update and greeting emails sent successfully."
            : "Admin update saved. Some notifications or emails could not be delivered.",

    update: savedUpdate,

    delivery: {
        totalRecipients: savedUpdate.recipients.length,
        successful: successfulDeliveries,
        failed: failedDeliveries.length,
        failedEmployees: failedDeliveries
    },

    emailDelivery: {
        totalRecipients: emailResults.length,
        successful: successfulEmails,
        failed: failedEmails.length,
        failedEmployees: failedEmails
    }
});
    } catch (error) {
        console.error(
            "Admin update controller error:",
            error.message
        );

        // Remove uploaded image if saving fails
if (!updateSaved) {
    removeUploadedImage(req.file);
}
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
