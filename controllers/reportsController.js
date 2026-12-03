
const reportsModel = require("../models/reportsModel");

// ============================================
// ATTENDANCE REPORT CONTROLLER
// Handles attendance report requests and filters
// ============================================


const getAttendanceReport = async (req, res, next) => {
  try {
    const {
      startDate,
      endDate,
      employeeId,
      status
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

    // Employee ID field now accepts the company employee code.
    // Example: NVS0001
    let parsedEmployeeId;

    if (employeeId !== undefined) {
      parsedEmployeeId = String(employeeId).trim();

      if (
        !parsedEmployeeId ||
        parsedEmployeeId.length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee code."
        });
      }
    }

    // Validate attendance status
    const allowedStatuses = [
      "working",
      "on_break",
      "checked_out",
      "missed_checkout"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status."
      });
    }

    // Prepare filters
    const filters = {
      startDate,
      endDate,
      employeeId: parsedEmployeeId,
      status
    };

    // Fetch report from MySQL
    const report = await reportsModel.getAttendanceReport(filters);

    return res.status(200).json({
      success: true,
      message: "Attendance report fetched successfully.",
      totalRecords: report.records.length,
      filters,
      summary: report.summary,
      statusBreakdown: report.statusBreakdown,
      dailyAttendance: report.dailyAttendance,
      data: report.records
    });

  } catch (error) {
    next(error);
  }
};


// ============================================
// EXPORT CONTROLLER FUNCTIONS
// ============================================

module.exports = {
  getAttendanceReport
};