
const db = require("../config/db");

// ==========================================
// LEAVE MODEL
// Handles all database operations for leaves
// ==========================================

// 1. Create a new leave application
const applyLeave = async (leaveData) => {
  const {
    employeeId,
    leaveType,
    fromDate,
    toDate,
    totalDays,
    reason,
  } = leaveData;

  const query = `
    INSERT INTO leaves
    (
      employee_id,
      leave_type,
      from_date,
      to_date,
      total_days,
      reason
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.promise().execute(query, [
    employeeId,
    leaveType || "General",
    fromDate,
    toDate,
    totalDays,
    reason,
  ]);

  return result;
};


// Get employee details for leave email notifications
const getLeaveEmployeeDetails = async (employeeId) => {
    const query = `
        SELECT
            e.id,
            e.name AS employee_name,
            e.email AS employee_email,
            ed.employee_code AS employee_code
        FROM employees e
        LEFT JOIN employee_details ed
            ON ed.employee_id = e.id
        WHERE e.id = ?
    `;

    const [rows] = await db.promise().execute(query, [employeeId]);

    return rows[0];
};

// 2. Get all leave applications

const getAllLeaves = async () => {
  const [rows] = await db.promise().execute(`
    SELECT
      l.*,
      e.name AS employee_name,
      e.email AS employee_email,
      ed.employee_code AS employee_code
    FROM leaves l
    JOIN employees e
      ON l.employee_id = e.id
    LEFT JOIN employee_details ed
      ON ed.employee_id = e.id
    ORDER BY l.created_at DESC
  `);

  return rows;
};


// 3. Get leaves belonging to one employee
const getLeavesByEmployee = async (employeeId) => {
  const query = `
    SELECT *
    FROM leaves
    WHERE employee_id = ?
    ORDER BY created_at DESC
  `;

  const [rows] = await db.promise().execute(query, [employeeId]);
  return rows;
};


//  Check whether employee has approved leave on a specific date
const getApprovedLeaveForDate = async (employeeId, currentDate) => {
  const query = `
    SELECT
      id,
      from_date,
      to_date,
      status
    FROM leaves
    WHERE employee_id = ?
      AND status = 'Approved'
      AND from_date <= ?
      AND to_date >= ?
    LIMIT 1
  `;

  const [rows] = await db.promise().execute(query, [
    employeeId,
    currentDate,
    currentDate,
  ]);

  return rows[0] || null;
};


// 4. Get one leave application by ID
const getLeaveById = async (leaveId) => {
  const query = `
    SELECT *
    FROM leaves
    WHERE id = ?
  `;

  const [rows] = await db.promise().execute(query, [leaveId]);
  return rows[0];
};


// ==========================================
// 5. UPDATE LEAVE STATUS (ADMIN)
// Supports Pending, Approved and Rejected
// ==========================================

const updateLeaveStatus = async (
  leaveId,
  adminId,
  status,
  remarks
) => {

  // Only these statuses are allowed
  const allowedStatuses = ["Pending", "Approved", "Rejected"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid leave status.");
  }

  // Get a promise-based database connection
  const connection = await db.promise().getConnection();

  try {
    // Start transaction
    await connection.beginTransaction();

    // 1. Find and lock the leave record
    const [leaveRows] = await connection.execute(
      `SELECT id, status
       FROM leaves
       WHERE id = ?
       FOR UPDATE`,
      [leaveId]
    );

    // Check whether leave exists
    if (leaveRows.length === 0) {
      throw new Error("Leave application not found.");
    }

    const previousStatus = leaveRows[0].status;

    // Prevent selecting the same status again
    if (previousStatus === status) {
      throw new Error(
        `This leave application is already ${status}.`
      );
    }

    // 2. Update current leave status
    await connection.execute(
      `UPDATE leaves
       SET status = ?,
           admin_remarks = ?
       WHERE id = ?`,
      [status, remarks || null, leaveId]
    );

    // 3. Record every status change in history
    await connection.execute(
      `INSERT INTO leave_status_history
       (
         leave_id,
         admin_id,
         previous_status,
         new_status,
         remarks
       )
       VALUES (?, ?, ?, ?, ?)`,
      [
        leaveId,
        adminId,
        previousStatus,
        status,
        remarks || null,
      ]
    );

    // 4. Commit both database operations
    await connection.commit();

 // 5. Return updated leave record with employee details
const [updatedRows] = await connection.execute(
  `SELECT
      l.*,
      e.name AS employee_name,
      e.email AS employee_email,
      ed.employee_code AS employee_code
   FROM leaves l
   JOIN employees e
      ON l.employee_id = e.id
   LEFT JOIN employee_details ed
      ON ed.employee_id = e.id
   WHERE l.id = ?`,
  [leaveId]
);

return updatedRows[0];

  } catch (error) {

    // Roll back if any operation fails
    await connection.rollback();
    throw error;

  } finally {

    // Release database connection
    connection.release();
  }
};



module.exports = {
  applyLeave,
  getAllLeaves,
  getLeavesByEmployee,
  getLeaveById,
  updateLeaveStatus,
  getLeaveEmployeeDetails,
  getApprovedLeaveForDate,
};
