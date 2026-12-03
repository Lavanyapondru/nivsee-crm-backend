
const db = require("../config/db");

// ============================================
// LEAVES REPORT MODEL
// Fetch leave reports from MySQL
// ============================================

const getLeaveReport = async (filters = {}) => {
  const {
    startDate,
    endDate,
    employeeCode,
    status,
    leaveType
  } = filters;

  // Dynamic WHERE conditions
  const conditions = [];
  const values = [];

  // Date range: include leaves that overlap
  // with the selected reporting period
  if (startDate) {
    conditions.push("l.to_date >= ?");
    values.push(startDate);
  }

  if (endDate) {
    conditions.push("l.from_date <= ?");
    values.push(endDate);
  }

  // Filter by company employee code
  if (employeeCode) {
    conditions.push(
      "LOWER(ed.employee_code) = LOWER(?)"
    );
    values.push(employeeCode.trim());
  }

  // Filter by leave status
  if (status) {
    conditions.push("l.status = ?");
    values.push(status);
  }

  // Filter by leave type
  if (leaveType) {
    conditions.push("LOWER(l.leave_type) = LOWER(?)");
    values.push(leaveType.trim());
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  // Main leaves report query
  const query = `
    SELECT
      l.id AS leaveId,
      l.employee_id AS employeeId,
      e.name AS employeeName,
      e.email AS employeeEmail,
      ed.employee_code AS employeeCode,

      l.leave_type AS leaveType,
      DATE_FORMAT(l.from_date, '%Y-%m-%d') AS fromDate,
      DATE_FORMAT(l.to_date, '%Y-%m-%d') AS toDate,
      l.total_days AS totalDays,
      l.reason AS reason,
      l.status AS leaveStatus,
      l.admin_remarks AS adminRemarks,
      l.created_at AS createdAt,
      l.updated_at AS updatedAt

    FROM leaves l

    LEFT JOIN employees e
      ON e.id = l.employee_id

    LEFT JOIN employee_details ed
      ON ed.employee_id = e.id

    ${whereClause}

    ORDER BY l.created_at DESC
  `;

  const [rows] = await db.promise().execute(query, values);

  // ============================================
  // LEAVE SUMMARY CALCULATIONS
  // ============================================

  const summary = {
    totalRecords: rows.length,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    totalLeaveDays: 0,
    approvedLeaveDays: 0
  };

  const statusBreakdown = {
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Cancelled: 0
  };

  const leaveTypeBreakdown = {};

  const monthlyLeaves = {};

  rows.forEach((record) => {
    const currentStatus = record.leaveStatus;
    const days = Number(record.totalDays) || 0;

    // Status summary
    if (currentStatus === "Pending") {
      summary.pending++;
    } else if (currentStatus === "Approved") {
      summary.approved++;
      summary.approvedLeaveDays += days;
    } else if (currentStatus === "Rejected") {
      summary.rejected++;
    } else if (currentStatus === "Cancelled") {
      summary.cancelled++;
    }

    statusBreakdown[currentStatus] =
      (statusBreakdown[currentStatus] || 0) + 1;

    summary.totalLeaveDays += days;

    // Leave type breakdown
    const type = record.leaveType || "Unknown";

    leaveTypeBreakdown[type] =
      (leaveTypeBreakdown[type] || 0) + 1;

    // Monthly leave trend
    const month = String(record.fromDate).slice(0, 7);

    if (!monthlyLeaves[month]) {
      monthlyLeaves[month] = {
        month,
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        cancelled: 0
      };
    }

    monthlyLeaves[month].total++;

    if (currentStatus === "Pending") {
      monthlyLeaves[month].pending++;
    } else if (currentStatus === "Approved") {
      monthlyLeaves[month].approved++;
    } else if (currentStatus === "Rejected") {
      monthlyLeaves[month].rejected++;
    } else if (currentStatus === "Cancelled") {
      monthlyLeaves[month].cancelled++;
    }
  });

  // Return report data
  return {
    records: rows,
    summary,
    statusBreakdown,
    leaveTypeBreakdown,
    monthlyLeaves: Object.values(monthlyLeaves).sort(
      (a, b) => a.month.localeCompare(b.month)
    )
  };
};

module.exports = {
  getLeaveReport
};
