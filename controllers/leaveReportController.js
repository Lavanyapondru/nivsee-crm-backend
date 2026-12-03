
const {
  getLeaveReport
} = require("../models/leaveReportModel");

// ============================================
// GET LEAVE REPORT
// Admin: Fetch leave reports with filters
// ============================================

const fetchLeaveReport = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      employeeCode,
      status,
      leaveType
    } = req.query;

    // Validate date format
    const isValidDate = (date) => {
      if (!date) return true;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
      }

      const parsedDate = new Date(`${date}T00:00:00Z`);

      return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
      );
    };

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD."
      });
    }

    // Validate date range
    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date."
      });
    }

    // Validate employee code
    if (
      employeeCode &&
      (employeeCode.trim().length === 0 ||
        employeeCode.trim().length > 50)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee code."
      });
    }

    // Validate leave status
    const allowedStatuses = [
      "Pending",
      "Approved",
      "Rejected",
      "Cancelled"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave status."
      });
    }

    // Validate leave type
    if (leaveType && leaveType.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave type."
      });
    }

    // Prepare filters
    const filters = {
      startDate,
      endDate,
      employeeCode: employeeCode?.trim(),
      status,
      leaveType: leaveType?.trim()
    };

    // Fetch report from Model
    const report = await getLeaveReport(filters);

    // Send response
    return res.status(200).json({
      success: true,
      message: "Leave report fetched successfully.",
      totalRecords: report.records.length,
      filters,
      summary: report.summary,
      statusBreakdown: report.statusBreakdown,
      leaveTypeBreakdown: report.leaveTypeBreakdown,
      monthlyLeaves: report.monthlyLeaves,
      data: report.records
    });

  } catch (error) {
    console.error("Leave Report Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leave report.",
      error: error.message
    });
  }
};

module.exports = {
  fetchLeaveReport
};
