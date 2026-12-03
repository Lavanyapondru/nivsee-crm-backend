
const db = require("../config/db");

// ============================================
// ATTENDANCE REPORT MODEL
// Fetch attendance reports from MySQL
// ============================================

const getAttendanceReport = async (filters = {}) => {
  const {
    startDate,
    endDate,
    employeeId,
    status
  } = filters;

  // Dynamic WHERE conditions
  let conditions = [];
  let values = [];

  // Filter by starting date
  if (startDate) {
    conditions.push("a.attendance_date >= ?");
    values.push(startDate);
  }

  // Filter by ending date
  if (endDate) {
    conditions.push("a.attendance_date <= ?");
    values.push(endDate);
  }

  // Filter by employee
// Filter by company employee code (example: NVS0001)
if (employeeId) {
  conditions.push(
    "LOWER(ed.employee_code) = LOWER(?)"
  );

  values.push(employeeId);
}

  // Filter by attendance status
  if (status) {
    conditions.push("a.status = ?");
    values.push(status);
  }

  // Build WHERE clause
  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";


// Main attendance report query
const query = `
  SELECT
    a.id AS attendanceId,
    a.employee_id AS employeeId,
    e.name AS employeeName,
    e.email AS employeeEmail,
    ed.employee_code AS employeeCode,

    a.attendance_date AS attendanceDate,

    a.check_in AS checkIn,
    a.check_out AS checkOut,
    a.status AS attendanceStatus,
    a.report_submitted AS reportSubmitted,

    COALESCE(b.totalBreakSeconds, 0) AS totalBreakSeconds,
    COALESCE(b.breakCount, 0) AS breakCount

  FROM attendance a

  LEFT JOIN employees e
    ON e.id = a.employee_id

  LEFT JOIN employee_details ed
    ON ed.employee_id = e.id

  LEFT JOIN (
    SELECT
      attendance_id,
      SUM(
        CASE
          WHEN break_end IS NOT NULL
          THEN GREATEST(0, (break_end - break_start) / 1000)
          ELSE 0
        END
      ) AS totalBreakSeconds,
      COUNT(*) AS breakCount

    FROM attendance_breaks
    GROUP BY attendance_id
  ) b
    ON b.attendance_id = a.id

  ${whereClause}

  ORDER BY a.attendance_date DESC
`;

const [rows] = await db.promise().execute(query, values);


  // ============================================
  // ATTENDANCE SUMMARY CALCULATIONS
  // ============================================

  const summary = {
    totalRecords: rows.length,
    checkedOut: 0,
    currentlyWorking: 0,
    onBreak: 0,
    missedCheckout: 0,
    totalBreakSeconds: 0
  };

  // Status breakdown for charts
  const statusBreakdown = {
    checked_out: 0,
    working: 0,
    on_break: 0,
    missed_checkout: 0
  };

  // Daily attendance trend
  const dailyAttendance = {};

  rows.forEach((record) => {
    const status = record.attendanceStatus;

    // Count attendance statuses
    if (status === "checked_out") {
      summary.checkedOut++;
      statusBreakdown.checked_out++;
    } else if (status === "working") {
      summary.currentlyWorking++;
      statusBreakdown.working++;
    } else if (status === "on_break") {
      summary.onBreak++;
      statusBreakdown.on_break++;
    } else if (status === "missed_checkout") {
      summary.missedCheckout++;
      statusBreakdown.missed_checkout++;
    }

    // Calculate total break duration
    summary.totalBreakSeconds +=
      Number(record.totalBreakSeconds) || 0;

    // Group attendance by date
const date = record.attendanceDate instanceof Date
  ? record.attendanceDate.toISOString().slice(0, 10)
  : String(record.attendanceDate).slice(0, 10);
    if (!dailyAttendance[date]) {
      dailyAttendance[date] = {
        date,
        total: 0,
        checkedOut: 0,
        working: 0,
        onBreak: 0,
        missedCheckout: 0
      };
    }

    dailyAttendance[date].total++;

    if (status === "checked_out") {
      dailyAttendance[date].checkedOut++;
    } else if (status === "working") {
      dailyAttendance[date].working++;
    } else if (status === "on_break") {
      dailyAttendance[date].onBreak++;
    } else if (status === "missed_checkout") {
      dailyAttendance[date].missedCheckout++;
    }
  });

  // Convert seconds into readable hours and minutes
  summary.totalBreakHours = Math.floor(
    summary.totalBreakSeconds / 3600
  );

  summary.totalBreakMinutes = Math.floor(
    (summary.totalBreakSeconds % 3600) / 60
  );

  // Return records and summary together
  return {
    records: rows,
    summary,
    statusBreakdown,
   dailyAttendance: Object.values(dailyAttendance).sort(
  (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
)
  };
};

// ============================================
// EXPORT MODEL FUNCTIONS
// ============================================

module.exports = {
  getAttendanceReport
};
