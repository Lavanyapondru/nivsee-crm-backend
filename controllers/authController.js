const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");



const { sendMail } = require("../mailService");

const {
    passwordUpdatedTemplate
} = require("../templates/emailTemplates");

const { findAdminByEmail } = require("../models/adminModel");
const {
    findEmployeeForLogin,
    getEmployeeById,
    getEmployeeAuthById,
    updateEmployeePassword
} = require("../models/employeeModel");

const {
    getApprovedLeaveForDate
} = require("../models/leaveModel");

const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find admin in database
        const admin = await findAdminByEmail(email);

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password with hashed password
        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: admin.id,
                email: admin.email,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Successful login response
        return res.status(200).json({
            message: "Admin login successful",
            token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin login error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getAdminDashboard = (req, res) => {
    return res.status(200).json({
        message: "Welcome to Nivsee CRM Admin Dashboard!",
        admin: {
            id: req.user.id,
            email: req.user.email,
            role: req.user.role
        }
    });
};



 // Employee Login
const employeeLogin = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        // Validate input
        if (!identifier || !password) {
            return res.status(400).json({
                message: "Employee ID, email or phone and password are required"
            });
        }

        // Find employee using email, phone or employee code
        const employee = await findEmployeeForLogin(identifier);

        // Check whether employee exists
        if (!employee) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        // Check employee account status
        if (employee.status !== "active") {
            return res.status(403).json({
                message: "Your account is inactive. Please contact the administrator."
            });
        }

        // Compare entered password with stored bcrypt hash
        const isMatch = await bcrypt.compare(
            password,
            employee.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }
        
        // Check whether employee has approved leave today
const currentDate = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata"
});

const approvedLeave = await getApprovedLeaveForDate(
    employee.id,
    currentDate
);

if (approvedLeave) {
    return res.status(403).json({
        success: false,
        code: "EMPLOYEE_ON_LEAVE",
        message: "Invalid login. You are on approved leave today."
    });
}
        // Generate employee JWT token
        const token = jwt.sign(
    {
        id: employee.id,
        employeeCode: employee.employeeCode,
        email: employee.email,
        role: employee.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "1d"
    }
);

        // Successful employee login response
        return res.status(200).json({
            message: "Employee login successful",
            token,
            employee: {
                id: employee.id,
                name: employee.name,
                email: employee.email,
                phone: employee.phone,
                employeeCode: employee.employeeCode,
                role: employee.role
            }
        });

    } catch (error) {
        console.error("Employee login error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Employee Dashboard
const getEmployeeDashboard = (req, res) => {
    return res.status(200).json({
        message: "Welcome to Nivsee CRM Employee Dashboard!",
        employee: {
            id: req.user.id,
            email: req.user.email,
            role: req.user.role
        }
    });
};

// Get the logged-in employee's own profile
const getEmployeeProfile = async (req, res, next) => {
    try {
        // Get employee ID from verified JWT
        const employeeId = req.user.id;

        // Fetch complete profile from MySQL
        const employee = await getEmployeeById(employeeId);

        if (!employee) {
            return res.status(404).json({
                message: "Employee profile not found"
            });
        }

        // Exclude sensitive fields
        const {
            passwordHash,
            panNumber,
            aadhaarNumber,
            ...safeEmployee
        } = employee;

        return res.status(200).json({
            message: "Employee profile fetched successfully",
            employee: safeEmployee
        });

    } catch (error) {
        next(error);
    }
};





const changeEmployeePassword = async (req, res) => {
    try {
        const employeeId = req.user.id;

        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        // 1. Validate required fields
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All password fields are required."
            });
        }

        // 2. Validate new password length
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        // 3. Confirm new password
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirm password do not match."
            });
        }

        // 4. Prevent reusing current password
        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password."
            });
        }

        // 5. Get employee authentication details
        const employee = await getEmployeeAuthById(employeeId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee account not found."
            });
        }

        // 6. Verify current password
        const isMatch = await bcrypt.compare(
            currentPassword,
            employee.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        // 7. Hash new password
        const passwordHash = await bcrypt.hash(newPassword, 12);

        // 8. Update password in MySQL
        const updated = await updateEmployeePassword(
            employeeId,
            passwordHash
        );

        if (!updated) {
            return res.status(500).json({
                success: false,
                message: "Unable to update password."
            });
        }

        // 9. Prepare update timestamp
        const changedAt = new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "medium",
            timeStyle: "short"
        });

        // 10. Generate confirmation email
        const emailHtml = passwordUpdatedTemplate({
            employeeName: employee.name,
            changedAt
        });

        const emailText =
            `Hello ${employee.name}, your NIVSEE CRM account password ` +
            `was updated successfully on ${changedAt}. ` +
            `If you did not make this change, contact your system administrator.`;

        // 11. Send confirmation email
        let emailSent = true;

        try {
            await sendMail(
                employee.email,
                "NIVSEE CRM - Password Updated Successfully",
                emailText,
                emailHtml
            );
        } catch (emailError) {
            emailSent = false;

            console.error(
                "Password updated, but confirmation email failed:",
                emailError.message
            );
        }

        // 12. Return success response
        return res.status(200).json({
            success: true,
            passwordUpdated: true,
            emailSent,
            message: emailSent
                ? "Password updated successfully. Confirmation email sent."
                : "Password updated successfully, but the confirmation email could not be sent."
        });

    } catch (error) {
        console.error("Change Employee Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change password. Please try again."
        });
    }
};

module.exports = {
    adminLogin,
    getAdminDashboard,
    employeeLogin,
    getEmployeeDashboard,
    getEmployeeProfile,
    changeEmployeePassword
};