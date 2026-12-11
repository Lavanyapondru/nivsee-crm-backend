
const db = require("../config/db");
const pool = db.promise();

// ==========================================
// 1. CREATE DAILY WORK UPDATE
// ==========================================

const createWorkUpdate = async (
  employeeId,
  reportDate,
  entries
) => {
  
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
// Verify employee has an active attendance record
// for the report date. Lock the row to prevent a
// simultaneous checkout and report submission.
const [attendanceRows] = await connection.execute(
`SELECT id, check_out, status
 FROM attendance
 WHERE employee_id = ?
 AND attendance_date = ?
 ORDER BY check_in DESC
 LIMIT 1
   FOR UPDATE`,
  [employeeId, reportDate]
);

if (
  attendanceRows.length === 0 ||
  attendanceRows[0].check_out !== null ||
  !["working", "on_break"].includes(attendanceRows[0].status)
) {
  const error = new Error(
    "Work Updates can only be submitted while you are checked in."
  );

  error.code = "ATTENDANCE_NOT_ACTIVE";
  throw error;
}
    // Create the daily report
    const [reportResult] = await connection.execute(
      `INSERT INTO work_updates (
        employee_id,
        report_date
      ) VALUES (?, ?)`,
      [employeeId, reportDate]
    );

    const workUpdateId = reportResult.insertId;

    // Insert all nine hourly entries
    for (const entry of entries) {
      await connection.execute(
        `INSERT INTO work_update_entries (
          work_update_id,
          start_time,
          end_time,
          description,
          screenshot
        ) VALUES (?, ?, ?, ?, ?)`,
        [
          workUpdateId,
          entry.startTime,
          entry.endTime,
          entry.description,
          entry.screenshot || null
        ]
      );
    }

    await connection.commit();

    return getWorkUpdateById(workUpdateId);

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};


// ==========================================
// 2. GET WORK UPDATE BY ID
// ==========================================

const getWorkUpdateById = async (workUpdateId) => {
  const [reports] = await pool.execute(
  `SELECT
    wu.*,
    DATE_FORMAT(wu.report_date, '%Y-%m-%d') AS reportDate,
    e.name AS employeeName,
    e.email AS employeeEmail,
    ed.employee_code AS employeeCode
     FROM work_updates wu
     INNER JOIN employees e
       ON wu.employee_id = e.id
     LEFT JOIN employee_details ed
       ON e.id = ed.employee_id
     WHERE wu.id = ?`,
    [workUpdateId]
  );

  if (!reports.length) {
    return null;
  }

  const [entries] = await pool.execute(
    `SELECT *
     FROM work_update_entries
     WHERE work_update_id = ?
     ORDER BY start_time ASC`,
    [workUpdateId]
  );

 return {
    ...reports[0],
    report_date: reports[0].reportDate,
    entries
};
};


// ==========================================
// 3. GET EMPLOYEE WORK UPDATE HISTORY
// ==========================================

const getEmployeeWorkUpdates = async (employeeId) => {
  const [reports] = await pool.execute(
 `SELECT
    wu.*,
    DATE_FORMAT(wu.report_date, '%Y-%m-%d') AS reportDate,
    e.name AS employeeName,
    e.email AS employeeEmail,
    ed.employee_code AS employeeCode
     FROM work_updates wu
     INNER JOIN employees e
       ON wu.employee_id = e.id
     LEFT JOIN employee_details ed
       ON e.id = ed.employee_id
     WHERE wu.employee_id = ?
     ORDER BY wu.report_date DESC`,
    [employeeId]
  );

  if (!reports.length) {
    return [];
  }

  const reportIds = reports.map((report) => report.id);
  const placeholders = reportIds.map(() => "?").join(",");

  const [entries] = await pool.execute(
    `SELECT *
     FROM work_update_entries
     WHERE work_update_id IN (${placeholders})
     ORDER BY start_time ASC`,
    reportIds
  );

return reports.map((report) => ({
    ...report,
    report_date: report.reportDate,
    entries: entries.filter(
        (entry) => entry.work_update_id === report.id
    )
}));
};


// ==========================================
// 4. GET ALL WORK UPDATES (ADMIN)
// ==========================================

const getAllWorkUpdates = async (filters = {}) => {
let query = `
    SELECT
        wu.*,
        DATE_FORMAT(wu.report_date, '%Y-%m-%d') AS reportDate,
        e.name AS employeeName,
        e.email AS employeeEmail,
        ed.employee_code AS employeeCode,
        e.department AS department,
        e.designation AS designation
    FROM work_updates wu
    INNER JOIN employees e
      ON wu.employee_id = e.id
    LEFT JOIN employee_details ed
      ON e.id = ed.employee_id
    WHERE 1 = 1
  `;

  const params = [];

  if (filters.employeeId) {
    query += " AND wu.employee_id = ?";
    params.push(filters.employeeId);
  }

  if (filters.fromDate) {
    query += " AND wu.report_date >= ?";
    params.push(filters.fromDate);
  }

  if (filters.toDate) {
    query += " AND wu.report_date <= ?";
    params.push(filters.toDate);
  }

  query += " ORDER BY wu.report_date DESC, wu.submitted_at DESC";

  const [reports] = await pool.execute(query, params);

  if (!reports.length) {
    return [];
  }

  const reportIds = reports.map((report) => report.id);
  const placeholders = reportIds.map(() => "?").join(",");

  const [entries] = await pool.execute(
    `SELECT *
     FROM work_update_entries
     WHERE work_update_id IN (${placeholders})
     ORDER BY start_time ASC`,
    reportIds
  );

return reports.map((report) => ({
    ...report,
    report_date: report.reportDate,
    entries: entries.filter(
        (entry) => entry.work_update_id === report.id
    )
}));
};


// ==========================================
// EXPORT MODEL FUNCTIONS
// ==========================================

module.exports = {
  createWorkUpdate,
  getWorkUpdateById,
  getEmployeeWorkUpdates,
  getAllWorkUpdates
};
