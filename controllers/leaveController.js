
const leaveModel = require("../models/leaveModel");
const {
  sendNotification,
} = require("../services/notificationService");
const { sendMail } = require("../mailService");

const {
    leaveAppliedTemplate,
    leaveApprovedTemplate,
    leaveRejectedTemplate,
} = require("../templates/emailTemplates");
// ==========================================
// LEAVE CONTROLLER
// Handles HTTP requests for Leave Management
// ==========================================

// 1. Employee applies for leave
const applyLeave = async (req, res) => {
  try {
    const {
      leaveType,
      fromDate,
      toDate,
      totalDays,
      reason,
    } = req.body;

    // Validate required fields
    if (!fromDate || !toDate || !totalDays || !reason) {
      return res.status(400).json({
        message: "Please provide all required leave details",
      });
    }

    // Get employee ID from verified JWT
    const employeeId = req.user.id;

    const leaveData = {
      employeeId,
      leaveType,
      fromDate,
      toDate,
      totalDays,
      reason,
    };

    const result = await leaveModel.applyLeave(leaveData);
    // Send leave application confirmation email
try {
    const employee = await leaveModel.getLeaveEmployeeDetails(employeeId);

    if (employee?.employee_email) {
        const emailHtml = leaveAppliedTemplate({
            employeeName: employee.employee_name,
            leaveType: leaveType || "General",
            fromDate: formatLeaveDate(fromDate),
            toDate: formatLeaveDate(toDate),
            totalDays,
            reason,
        });

        const emailSubject = "NIVSEE CRM - Leave Application Submitted";

        const emailText = `
Hello ${employee.employee_name || "Employee"},

Your leave application has been submitted successfully.

Leave Type: ${leaveType || "General"}
From Date: ${formatLeaveDate(fromDate)}
To Date: ${formatLeaveDate(toDate)}
Total Days: ${totalDays}
Status: Pending

Regards,
NIVSEE CRM Team
        `;

        await sendMail(
            employee.employee_email,
            emailSubject,
            emailText,
            emailHtml
        );

        console.log("Leave application email sent successfully.");
    } else {
        console.log("Leave application email skipped: Employee email not found.");
    }
} catch (emailError) {
    console.error("Leave Application Email Error:", emailError.message);
}
    return res.status(201).json({
      message: "Leave application submitted successfully",
      leaveId: result.insertId,
    });
  } catch (error) {
    console.error("Apply Leave Error:", error);

    return res.status(500).json({
      message: "Unable to submit leave application",
    });
  }
};

// 2. Get all leave applications (Admin)
const getAllLeaves = async (req, res) => {
  try {
    const leaves = await leaveModel.getAllLeaves();

    return res.status(200).json({
      message: "Leave applications retrieved successfully",
      leaves,
    });
  } catch (error) {
    console.error("Get All Leaves Error:", error);

    return res.status(500).json({
      message: "Unable to retrieve leave applications",
    });
  }
};

// 3. Get logged-in employee's leave applications
const getEmployeeLeaves = async (req, res) => {
  try {
    const employeeId = req.user.id;

    const leaves = await leaveModel.getLeavesByEmployee(employeeId);

    return res.status(200).json({
      message: "Employee leave history retrieved successfully",
      leaves,
    });
  } catch (error) {
    console.error("Get Employee Leaves Error:", error);

    return res.status(500).json({
      message: "Unable to retrieve employee leave history",
    });
  }
};

// 4. Get one leave application by ID (Admin)
const getLeaveById = async (req, res) => {
  try {
    const { leaveId } = req.params;

    const leave = await leaveModel.getLeaveById(leaveId);

    if (!leave) {
      return res.status(404).json({
        message: "Leave application not found",
      });
    }

    return res.status(200).json({
      message: "Leave application retrieved successfully",
      leave,
    });
  } catch (error) {
    console.error("Get Leave By ID Error:", error);

    return res.status(500).json({
      message: "Unable to retrieve leave application",
    });
  }
};


const formatLeaveDate = (value) => {
  if (!value) return "";

  // Handle MySQL DATE string: YYYY-MM-DD
  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    const [year, month, day] = value.split("-");

    return `${day} ${new Date(
      Number(year),
      Number(month) - 1,
      1
    ).toLocaleString("en-IN", { month: "short" })} ${year}`;
  }

  // Handle JavaScript Date objects or other date strings
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

// ==========================================
// 5. ADMIN APPROVES OR REJECTS LEAVE
// ==========================================


const updateLeaveStatus = async (req, res) => {
  try {
    const { leaveId } = req.params;
    const { status, remarks } = req.body;

    // 1. Validate status
    const allowedStatuses = ["Approved", "Rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    // 2. Validate admin remarks
    if (
      remarks !== undefined &&
      remarks !== null &&
      typeof remarks !== "string"
    ) {
      return res.status(400).json({
        message: "Remarks must be a valid string",
      });
    }

    // 3. Get Admin ID from verified JWT
    const adminId = req.user.id;

    // 4. Update leave status in MySQL
    const updatedLeave = await leaveModel.updateLeaveStatus(
      leaveId,
      adminId,
      status,
      remarks
    );

    // 5. Create employee notification
    try {
      if (!updatedLeave.employee_code) {
        throw new Error(
          "Employee code not found for this leave application."
        );
      }

      const io = req.app.get("io");

      const isApproved = status === "Approved";
      const fromDate = formatLeaveDate(updatedLeave.from_date);
const toDate = formatLeaveDate(updatedLeave.to_date);
      await sendNotification(io, {
        employeeCode: updatedLeave.employee_code,

        title: isApproved
          ? "Leave Approved"
          : "Leave Rejected",
        message: isApproved
  ? `Your ${updatedLeave.leave_type} leave from ${fromDate} to ${toDate} has been approved.`
  : `Your ${updatedLeave.leave_type} leave from ${fromDate} to ${toDate} has been rejected.`,

        type: "leave",

        referenceId: updatedLeave.id,
      });

      console.log(
        `Leave ${status} notification sent to ${updatedLeave.employee_code}`
      );

    } catch (notificationError) {
      // Leave status is already updated.
      // Notification failure should not undo that update.
      console.error(
        "Leave Notification Error:",
        notificationError.message
      );
    }

    // ==========================================
// SEND LEAVE APPROVAL / REJECTION EMAIL
// ==========================================

try {
    if (updatedLeave.employee_email) {
        const emailData = {
            employeeName: updatedLeave.employee_name,
            leaveType: updatedLeave.leave_type,
            fromDate: formatLeaveDate(updatedLeave.from_date),
            toDate: formatLeaveDate(updatedLeave.to_date),
            totalDays: updatedLeave.total_days,
            remarks: updatedLeave.admin_remarks,
        };

        const isApproved = status === "Approved";

        const emailHtml = isApproved
            ? leaveApprovedTemplate(emailData)
            : leaveRejectedTemplate(emailData);

        const emailSubject = isApproved
            ? "NIVSEE CRM - Leave Application Approved"
            : "NIVSEE CRM - Leave Application Rejected";

        const emailText = `
Hello ${updatedLeave.employee_name || "Employee"},

Your leave application status has been updated.

Leave Type: ${updatedLeave.leave_type}
From Date: ${formatLeaveDate(updatedLeave.from_date)}
To Date: ${formatLeaveDate(updatedLeave.to_date)}
Total Days: ${updatedLeave.total_days}
Status: ${status}

Admin Remarks: ${updatedLeave.admin_remarks || "No additional remarks."}

Regards,
NIVSEE CRM Team
        `;

        await sendMail(
            updatedLeave.employee_email,
            emailSubject,
            emailText,
            emailHtml
        );

        console.log(`Leave ${status} email sent successfully.`);
    } else {
        console.log("Leave status email skipped: Employee email not found.");
    }
} catch (emailError) {
    console.error("Leave Status Email Error:", emailError.message);
}

    // 6. Send successful response
    return res.status(200).json({
      message: `Leave application ${status.toLowerCase()} successfully`,
      leave: updatedLeave,
    });

  } catch (error) {
    console.error(
      "Update Leave Status Error:",
      error.message
    );

    if (error.message === "Leave application not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.message ===
      "This leave application has already been processed."
    ) {
      return res.status(409).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Unable to update leave status",
    });
  }
};



// Export controller functions
module.exports = {
  applyLeave,
  getAllLeaves,
  getEmployeeLeaves,
  getLeaveById,
  updateLeaveStatus,
};
