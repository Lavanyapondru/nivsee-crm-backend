
// const db = require("../config/db");

// // ==========================================
// // 1. GET ALL TASKS (ADMIN)
// // ==========================================
// const getAllTasks = async () => {
//     const [rows] = await db.promise().execute(
//         `SELECT
//             t.*,
//             p.project_name AS projectName,
//             e.name AS employeeName,
//             ed.employee_code AS employeeCode,
//             a.name AS assignedByName
//          FROM tasks t
//          LEFT JOIN projects p ON t.project_id = p.id
//          LEFT JOIN employees e ON t.employee_id = e.id
//          LEFT JOIN employee_details ed ON e.id = ed.employee_id
//          LEFT JOIN admins a ON t.assigned_by = a.id
//          ORDER BY t.assigned_at DESC`
//     );

//     return rows;
// };


// // ==========================================
// // 2. GET TASK BY ID
// // ==========================================
// const getTaskById = async (taskId) => {
//     const [rows] = await db.promise().execute(
//         `SELECT
//             t.*,
//             p.project_name AS projectName,
//             e.name AS employeeName,
//             ed.employee_code AS employeeCode,
//             a.name AS assignedByName
//          FROM tasks t
//          LEFT JOIN projects p ON t.project_id = p.id
//          LEFT JOIN employees e ON t.employee_id = e.id
//          LEFT JOIN employee_details ed ON e.id = ed.employee_id
//          LEFT JOIN admins a ON t.assigned_by = a.id
//          WHERE t.id = ?`,
//         [taskId]
//     );

//     return rows[0];
// };


// // ==========================================
// // 3. GET TASKS BY EMPLOYEE ID
// // ==========================================
// const getEmployeeTasks = async (employeeId) => {
//     const [rows] = await db.promise().execute(
//         `SELECT
//             t.*,
//             p.project_name AS projectName,
//             e.name AS employeeName,
//             ed.employee_code AS employeeCode,
//             a.name AS assignedByName
//          FROM tasks t
//          LEFT JOIN projects p ON t.project_id = p.id
//          LEFT JOIN employees e ON t.employee_id = e.id
//          LEFT JOIN employee_details ed ON e.id = ed.employee_id
//          LEFT JOIN admins a ON t.assigned_by = a.id
//          WHERE t.employee_id = ?
//          ORDER BY t.assigned_at DESC`,
//         [employeeId]
//     );

//     return rows;
// };


// // ==========================================
// // 4. CREATE / ASSIGN TASK
// // ==========================================
// const createTask = async (taskData) => {
//     const {
//         project_id,
//         employee_id,
//         task_name,
//         description,
//         deadline,
//         status,
//         assigned_by
//     } = taskData;

//     const [result] = await db.promise().execute(
//         `INSERT INTO tasks
//         (
//             project_id,
//             employee_id,
//             task_name,
//             description,
//             deadline,
//             status,
//             assigned_by
//         )
//         VALUES (?, ?, ?, ?, ?, ?, ?)`,
//         [
//             project_id,
//             employee_id,
//             task_name,
//             description || null,
//             deadline || null,
//             status || "Pending",
//             assigned_by
//         ]
//     );

//     return getTaskById(result.insertId);
// };


// // ==========================================
// // 5. UPDATE TASK DETAILS (ADMIN)
// // ==========================================
// const updateTask = async (taskId, taskData) => {
//     const {
//         project_id,
//         employee_id,
//         task_name,
//         description,
//         deadline,
//         status
//     } = taskData;

//     const [result] = await db.promise().execute(
//         `UPDATE tasks
//          SET
//             project_id = ?,
//             employee_id = ?,
//             task_name = ?,
//             description = ?,
//             deadline = ?,
//             status = ?
//          WHERE id = ?`,
//         [
//             project_id,
//             employee_id,
//             task_name,
//             description || null,
//             deadline || null,
//             status,
//             taskId
//         ]
//     );

//     if (result.affectedRows === 0) {
//         return null;
//     }

//     return getTaskById(taskId);
// };


// // ==========================================
// // 6. UPDATE TASK STATUS AND PROGRESS
// // ==========================================
// const updateTaskStatus = async (
//     taskId,
//     employeeId,
//     status,
//     employeeMessage
// ) => {
//     const [result] = await db.promise().execute(
//         `UPDATE tasks
//          SET
//             status = ?,
//             employee_message = ?,
//             employee_submitted_at = CURRENT_TIMESTAMP
//          WHERE id = ? AND employee_id = ?`,
//         [
//             status,
//             employeeMessage || null,
//             taskId,
//             employeeId
//         ]
//     );

//     if (result.affectedRows === 0) {
//         return null;
//     }

//     return getTaskById(taskId);
// };


// // ==========================================
// // 7. DELETE TASK
// // ==========================================
// const deleteTask = async (taskId) => {
//     const [result] = await db.promise().execute(
//         "DELETE FROM tasks WHERE id = ?",
//         [taskId]
//     );

//     return result.affectedRows > 0;
// };


// // ==========================================
// // EXPORT MODEL FUNCTIONS
// // ==========================================
// module.exports = {
//     getAllTasks,
//     getTaskById,
//     getEmployeeTasks,
//     createTask,
//     updateTask,
//     updateTaskStatus,
//     deleteTask
// };

const db = require("../config/db");

const pool = db.promise();

// ==========================================
// HELPER: RECORD TASK ACTIVITY
// ==========================================
const recordTaskActivity = async (
  connection,
  taskId,
  employeeId,
  activityType,
  description = null
) => {
  await connection.execute(
    `INSERT INTO task_activity_logs
      (task_id, employee_id, activity_type, description)
     VALUES (?, ?, ?, ?)`,
    [taskId, employeeId, activityType, description]
  );
};

// ==========================================
// HELPER: GET TASK DETAILS
// ==========================================
const getTaskById = async (taskId) => {
  const [rows] = await pool.execute(
    `SELECT
        t.*,
        p.project_name AS projectName,
        e.name AS employeeName,
        ed.employee_code AS employeeCode,
        a.name AS assignedByName
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     LEFT JOIN employees e ON t.employee_id = e.id
     LEFT JOIN employee_details ed ON e.id = ed.employee_id
     LEFT JOIN admins a ON t.assigned_by = a.id
     WHERE t.id = ?`,
    [taskId]
  );

  return rows[0] || null;
};

// ==========================================
// 1. GET ALL TASKS (ADMIN)
// ==========================================
const getAllTasks = async () => {
  const [rows] = await pool.execute(
    `SELECT
        t.*,
        p.project_name AS projectName,
        e.name AS employeeName,
        ed.employee_code AS employeeCode,
        a.name AS assignedByName
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     LEFT JOIN employees e ON t.employee_id = e.id
     LEFT JOIN employee_details ed ON e.id = ed.employee_id
     LEFT JOIN admins a ON t.assigned_by = a.id
     ORDER BY t.assigned_at DESC`
  );

  return rows;
};

// ==========================================
// 2. GET TASKS BY EMPLOYEE ID
// ==========================================
const getEmployeeTasks = async (employeeId) => {
  const [rows] = await pool.execute(
    `SELECT
        t.*,
        p.project_name AS projectName,
        e.name AS employeeName,
        ed.employee_code AS employeeCode,
        a.name AS assignedByName
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     LEFT JOIN employees e ON t.employee_id = e.id
     LEFT JOIN employee_details ed ON e.id = ed.employee_id
     LEFT JOIN admins a ON t.assigned_by = a.id
     WHERE t.employee_id = ?
     ORDER BY t.assigned_at DESC`,
    [employeeId]
  );

  return rows;
};

// ==========================================
// 3. CREATE / ASSIGN TASK (ADMIN)
// ==========================================
const createTask = async (taskData) => {
  const {
    project_id,
    employee_id,
    task_name,
    description,
    deadline,
    assigned_by
  } = taskData;

  const [result] = await pool.execute(
    `INSERT INTO tasks (
        project_id,
        employee_id,
        task_name,
        description,
        deadline,
        status,
        assigned_by
     )
     VALUES (?, ?, ?, ?, ?, 'Pending', ?)`,
    [
      project_id,
      employee_id,
      task_name,
      description || null,
      deadline || null,
      assigned_by
    ]
  );

  return getTaskById(result.insertId);
};

// ==========================================
// 4. UPDATE TASK DETAILS (ADMIN)
// ==========================================
const updateTask = async (taskId, taskData) => {
  const {
    project_id,
    employee_id,
    task_name,
    description,
    deadline
  } = taskData;

  const [result] = await pool.execute(
    `UPDATE tasks
     SET
        project_id = ?,
        employee_id = ?,
        task_name = ?,
        description = ?,
        deadline = ?
     WHERE id = ?
       AND status = 'Pending'`,
    [
      project_id,
      employee_id,
      task_name,
      description || null,
      deadline || null,
      taskId
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return getTaskById(taskId);
};

// ==========================================
// 5. START OR RESUME TASK (EMPLOYEE)
// ==========================================
const startTask = async (taskId, employeeId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Lock employee row to serialize task starts.
    const [employees] = await connection.execute(
      `SELECT id FROM employees WHERE id = ? FOR UPDATE`,
      [employeeId]
    );

    if (!employees.length) {
      throw new Error("Employee not found");
    }

    // Lock the requested task.
    const [tasks] = await connection.execute(
      `SELECT * FROM tasks
       WHERE id = ? AND employee_id = ?
       FOR UPDATE`,
      [taskId, employeeId]
    );

    const task = tasks[0];

    if (!task) {
      throw new Error("Task not found or not assigned to you");
    }

    if (task.status === "Completed") {
      throw new Error("Completed tasks cannot be started again");
    }

    if (!["Pending", "On Hold"].includes(task.status)) {
      throw new Error("This task is not available to start");
    }

    // Ensure no other task is currently active.
    const [activeTasks] = await connection.execute(
      `SELECT id FROM tasks
       WHERE employee_id = ?
         AND status = 'In Progress'
       FOR UPDATE`,
      [employeeId]
    );

    if (activeTasks.length > 0) {
      throw new Error(
        "Please pause your current task before starting another task"
      );
    }

    const activityType =
      task.status === "Pending" ? "STARTED" : "RESUMED";

    await connection.execute(
      `UPDATE tasks
       SET
          status = 'In Progress',
          started_at = CURRENT_TIMESTAMP,
          paused_at = NULL,
          switch_deadline_at = NULL,
          switch_notification_sent_at = NULL
       WHERE id = ? AND employee_id = ?`,
      [taskId, employeeId]
    );

    // Starting another task completes the previous switching action.
    await connection.execute(
      `UPDATE tasks
       SET
          switch_deadline_at = NULL,
          switch_notification_sent_at = NULL
       WHERE employee_id = ?
         AND id != ?
         AND status = 'On Hold'`,
      [employeeId, taskId]
    );

    await recordTaskActivity(
      connection,
      taskId,
      employeeId,
      activityType,
      activityType === "STARTED"
        ? "Employee started the task"
        : "Employee resumed the task"
    );

    await connection.commit();

    return getTaskById(taskId);

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// ==========================================
// 6. PAUSE TASK (EMPLOYEE)
// ==========================================
const pauseTask = async (taskId, employeeId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Serialize task operations for this employee.
    const [employees] = await connection.execute(
      `SELECT id FROM employees WHERE id = ? FOR UPDATE`,
      [employeeId]
    );

    if (!employees.length) {
      throw new Error("Employee not found");
    }

    const [tasks] = await connection.execute(
      `SELECT * FROM tasks
       WHERE id = ? AND employee_id = ?
       FOR UPDATE`,
      [taskId, employeeId]
    );

    const task = tasks[0];

    if (!task) {
      throw new Error("Task not found or not assigned to you");
    }

    if (task.status !== "In Progress" || !task.started_at) {
      throw new Error("Only an active task can be paused");
    }

    await connection.execute(
      `UPDATE tasks
       SET
          total_time_seconds =
            total_time_seconds +
            GREATEST(TIMESTAMPDIFF(SECOND, started_at, CURRENT_TIMESTAMP), 0),
          status = 'On Hold',
          paused_at = CURRENT_TIMESTAMP,
          started_at = NULL,
          switch_deadline_at =
            DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 2 MINUTE),
          switch_notification_sent_at = NULL
       WHERE id = ? AND employee_id = ?`,
      [taskId, employeeId]
    );

    await recordTaskActivity(
      connection,
      taskId,
      employeeId,
      "PAUSED",
      "Employee paused the task"
    );

    await connection.commit();

    return getTaskById(taskId);

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// ==========================================
// 7. SUBMIT / COMPLETE TASK (EMPLOYEE)
// ==========================================

const submitTask = async (
  taskId,
  employeeId,
  employeeMessage,
  attachments = []
) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Lock and verify employee
    const [employees] = await connection.execute(
      `SELECT id FROM employees WHERE id = ? FOR UPDATE`,
      [employeeId]
    );

    if (!employees.length) {
      throw new Error("Employee not found");
    }

    // 2. Lock and verify assigned task
    const [tasks] = await connection.execute(
      `SELECT * FROM tasks
       WHERE id = ? AND employee_id = ?
       FOR UPDATE`,
      [taskId, employeeId]
    );

    const task = tasks[0];

    if (!task) {
      throw new Error("Task not found or not assigned to you");
    }

    if (task.status !== "In Progress" || !task.started_at) {
      throw new Error("Resume the task before submitting it");
    }

    // 3. Calculate final active work session
    const [timeRows] = await connection.execute(
      `SELECT GREATEST(
          TIMESTAMPDIFF(SECOND, started_at, CURRENT_TIMESTAMP),
          0
       ) AS current_session_seconds
       FROM tasks
       WHERE id = ?`,
      [taskId]
    );

    const currentSessionSeconds =
      Number(timeRows[0].current_session_seconds) || 0;

    const finalSeconds =
      Number(task.total_time_seconds || 0) +
      currentSessionSeconds;

    // 4. Save screenshot metadata
    for (const file of attachments) {
      await connection.execute(
        `INSERT INTO task_attachments (
          task_id,
          employee_id,
          file_name,
          file_path,
          mime_type,
          file_size
        )
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          taskId,
          employeeId,
          file.originalname,
          file.path,
          file.mimetype,
          file.size
        ]
      );
    }

    // 5. Mark task as completed
    await connection.execute(
      `UPDATE tasks
       SET
          status = 'Completed',
          total_time_seconds = ?,
          time_spent_seconds = ?,
          employee_message = ?,
          employee_submitted_at = CURRENT_TIMESTAMP,
          started_at = NULL,
          paused_at = NULL,
          switch_deadline_at = NULL,
          switch_notification_sent_at = NULL
       WHERE id = ? AND employee_id = ?`,
      [
        finalSeconds,
        finalSeconds,
        employeeMessage || null,
        taskId,
        employeeId
      ]
    );

    // 6. Record task activity
    await recordTaskActivity(
      connection,
      taskId,
      employeeId,
      "SUBMITTED",
      "Employee submitted the completed task"
    );

    // 7. Fetch updated task BEFORE committing
    const [updatedTasks] = await connection.execute(
      `SELECT * FROM tasks WHERE id = ?`,
      [taskId]
    );

    // 8. Commit transaction
    await connection.commit();

    return updatedTasks[0];

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};

// ==========================================
// 8. GET TASK ACTIVITY HISTORY
// ==========================================
const getTaskActivityLogs = async (taskId) => {
  const [rows] = await pool.execute(
    `SELECT *
     FROM task_activity_logs
     WHERE task_id = ?
     ORDER BY activity_time ASC`,
    [taskId]
  );

  return rows;
};

// ==========================================
// 9. GET TASK SCREENSHOTS
// ==========================================
const getTaskAttachments = async (taskId) => {
  const [rows] = await pool.execute(
    `SELECT *
     FROM task_attachments
     WHERE task_id = ?
     ORDER BY uploaded_at ASC`,
    [taskId]
  );

  return rows;
};

// ==========================================
// GET SINGLE TASK ATTACHMENT
// ==========================================
const getTaskAttachmentById = async (attachmentId) => {
  const [rows] = await pool.execute(
    `SELECT
        id,
        task_id,
        employee_id,
        file_name,
        file_path,
        mime_type,
        file_size,
        uploaded_at
     FROM task_attachments
     WHERE id = ?`,
    [attachmentId]
  );

  return rows[0] || null;
};
// ==========================================
// 10. GET ACTIVE TASK FOR EMPLOYEE
// ==========================================
const getActiveEmployeeTask = async (employeeId) => {
  const [rows] = await pool.execute(
    `SELECT *
     FROM tasks
     WHERE employee_id = ?
       AND status = 'In Progress'
     LIMIT 1`,
    [employeeId]
  );

  return rows[0] || null;
};

// ==========================================
// 11. GET TASKS WITH EXPIRED SWITCH WINDOWS
// ==========================================
const getTasksRequiringSwitchNotification = async () => {
  const [rows] = await pool.execute(
    `SELECT
        t.id,
        t.employee_id,
        t.task_name,
        t.paused_at,
        t.switch_deadline_at,
        e.name AS employeeName,
        e.email AS employeeEmail
     FROM tasks t
     INNER JOIN employees e ON e.id = t.employee_id
     WHERE t.status = 'On Hold'
       AND t.switch_deadline_at <= CURRENT_TIMESTAMP
       AND t.switch_deadline_at IS NOT NULL
       AND t.switch_notification_sent_at IS NULL`
  );

  return rows;
};

// ==========================================
// 12. MARK SWITCH NOTIFICATION AS SENT
// ==========================================
const markSwitchNotificationSent = async (taskId) => {
  const [result] = await pool.execute(
    `UPDATE tasks
     SET switch_notification_sent_at = CURRENT_TIMESTAMP
     WHERE id = ?
       AND status = 'On Hold'
       AND switch_deadline_at <= CURRENT_TIMESTAMP
       AND switch_notification_sent_at IS NULL`,
    [taskId]
  );

  return result.affectedRows > 0;
};

// ==========================================
// 13. LEGACY EMPLOYEE STATUS UPDATE
// ==========================================
const updateTaskStatus = async () => {
  throw new Error(
    "Direct status updates are disabled. Use startTask, pauseTask or submitTask."
  );
};

// ==========================================
// 14. DELETE TASK (ADMIN)
// ==========================================
const deleteTask = async (taskId) => {
  const [result] = await pool.execute(
    `DELETE FROM tasks
     WHERE id = ?
       AND status = 'Pending'`,
    [taskId]
  );

  return result.affectedRows > 0;
};

// ==========================================
// EXPORT MODEL FUNCTIONS
// ==========================================
module.exports = {
  getAllTasks,
  getTaskById,
  getEmployeeTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,

  // New task workflow functions
  startTask,
  pauseTask,
  submitTask,
  getTaskActivityLogs,
  getTaskAttachments,
  getTaskAttachmentById,
  getActiveEmployeeTask,
  getTasksRequiringSwitchNotification,
  markSwitchNotificationSent
};
