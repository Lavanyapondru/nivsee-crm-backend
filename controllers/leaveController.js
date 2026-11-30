
const leaveModel = require("../models/leaveModel");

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

    // 2. Validate Admin remarks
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

    // 4. Call Model function
    const updatedLeave = await leaveModel.updateLeaveStatus(
      leaveId,
      adminId,
      status,
      remarks
    );

    // 5. Send successful response
    return res.status(200).json({
      message: `Leave application ${status.toLowerCase()} successfully`,
      leave: updatedLeave,
    });

  } catch (error) {
    console.error("Update Leave Status Error:", error.message);

    // Handle missing leave
    if (error.message === "Leave application not found.") {
      return res.status(404).json({
        message: error.message,
      });
    }

    // Handle already processed leave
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
