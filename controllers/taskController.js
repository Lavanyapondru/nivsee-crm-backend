
// const taskModel = require("../models/taskModelOld");

// // ==========================================
// // 1. GET ALL TASKS (ADMIN)
// // ==========================================
// const getAllTasks = async (req, res, next) => {
//     try {
//         const tasks = await taskModel.getAllTasks();

//         return res.status(200).json({
//             message: "Tasks fetched successfully",
//             tasks
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // 2. GET TASK BY ID (ADMIN)
// // ==========================================
// const getTaskById = async (req, res, next) => {
//     try {
//         const { taskId } = req.params;

//         const task = await taskModel.getTaskById(taskId);

//         if (!task) {
//             return res.status(404).json({
//                 message: "Task not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Task fetched successfully",
//             task
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // 3. GET LOGGED-IN EMPLOYEE TASKS
// // ==========================================
// const getEmployeeTasks = async (req, res, next) => {
//     try {
//         // Employee ID comes from verified JWT
//         const employeeId = req.user.id;

//         const tasks = await taskModel.getEmployeeTasks(employeeId);

//         return res.status(200).json({
//             message: "Employee tasks fetched successfully",
//             tasks
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // 4. CREATE / ASSIGN TASK (ADMIN)
// // ==========================================
// const createTask = async (req, res, next) => {
//     try {
//         const {
//             project_id,
//             employee_id,
//             task_name,
//             description,
//             deadline,
//             status
//         } = req.body;

//         // Validate required fields
//         if (!project_id || !employee_id || !task_name) {
//             return res.status(400).json({
//                 message: "Project, employee and task name are required"
//             });
//         }

//         // Admin ID comes from verified JWT
//         const assigned_by = req.user.id;

//         const task = await taskModel.createTask({
//             project_id,
//             employee_id,
//             task_name,
//             description,
//             deadline,
//             status,
//             assigned_by
//         });

//         return res.status(201).json({
//             message: "Task assigned successfully",
//             task
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // 5. UPDATE TASK DETAILS (ADMIN)
// // ==========================================
// const updateTask = async (req, res, next) => {
//     try {
//         const { taskId } = req.params;

//         const {
//             project_id,
//             employee_id,
//             task_name,
//             description,
//             deadline,
//             status
//         } = req.body;

//         if (!project_id || !employee_id || !task_name || !status) {
//             return res.status(400).json({
//                 message: "Project, employee, task name and status are required"
//             });
//         }

//         const task = await taskModel.updateTask(taskId, {
//             project_id,
//             employee_id,
//             task_name,
//             description,
//             deadline,
//             status
//         });

//         if (!task) {
//             return res.status(404).json({
//                 message: "Task not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Task updated successfully",
//             task
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // 6. UPDATE TASK STATUS AND PROGRESS
// // (EMPLOYEE)
// // ==========================================
// const updateTaskStatus = async (req, res, next) => {
//     try {
//         const { taskId } = req.params;
//         const { status, employee_message } = req.body;

//         const allowedStatuses = [
//             "Pending",
//             "In Progress",
//             "Completed",
//             "On Hold"
//         ];

//         if (!allowedStatuses.includes(status)) {
//             return res.status(400).json({
//                 message: "Invalid task status"
//             });
//         }

//         const employeeId = req.user.id;

//         const task = await taskModel.updateTaskStatus(
//             taskId,
//             employeeId,
//             status,
//             employee_message
//         );

//         if (!task) {
//             return res.status(404).json({
//                 message: "Task not found or not assigned to you"
//             });
//         }

//         return res.status(200).json({
//             message: "Task progress submitted successfully",
//             task
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // 7. DELETE TASK (ADMIN)
// // ==========================================
// const deleteTask = async (req, res, next) => {
//     try {
//         const { taskId } = req.params;

//         const isDeleted = await taskModel.deleteTask(taskId);

//         if (!isDeleted) {
//             return res.status(404).json({
//                 message: "Task not found"
//             });
//         }

//         return res.status(200).json({
//             message: "Task deleted successfully"
//         });
//     } catch (error) {
//         next(error);
//     }
// };


// // ==========================================
// // EXPORT CONTROLLER FUNCTIONS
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
const path = require("path");
const fs = require("fs");
const taskModel = require("../models/taskModel");

// ==========================================
// 1. GET ALL TASKS (ADMIN)
// ==========================================
const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await taskModel.getAllTasks();

    return res.status(200).json({
      message: "Tasks fetched successfully",
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. GET TASK BY ID (ADMIN)
// ==========================================
const getTaskById = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await taskModel.getTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    return res.status(200).json({
      message: "Task fetched successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. GET LOGGED-IN EMPLOYEE TASKS
// ==========================================
const getEmployeeTasks = async (req, res, next) => {
  try {
    const employeeId = req.user.id;

    const tasks = await taskModel.getEmployeeTasks(employeeId);

    return res.status(200).json({
      message: "Employee tasks fetched successfully",
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. CREATE / ASSIGN TASK (ADMIN)
// ==========================================
const createTask = async (req, res, next) => {
  try {
    const {
      project_id,
      employee_id,
      task_name,
      description,
      deadline
    } = req.body;

    if (!project_id || !employee_id || !task_name?.trim()) {
      return res.status(400).json({
        message: "Project, employee and task name are required"
      });
    }

    const assigned_by = req.user.id;

    const task = await taskModel.createTask({
      project_id,
      employee_id,
      task_name: task_name.trim(),
      description,
      deadline,
      assigned_by
    });

    return res.status(201).json({
      message: "Task assigned successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. UPDATE TASK DETAILS (ADMIN)
// ==========================================
const updateTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const {
      project_id,
      employee_id,
      task_name,
      description,
      deadline
    } = req.body;

    if (!project_id || !employee_id || !task_name?.trim()) {
      return res.status(400).json({
        message: "Project, employee and task name are required"
      });
    }

    const task = await taskModel.updateTask(taskId, {
      project_id,
      employee_id,
      task_name: task_name.trim(),
      description,
      deadline
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found or cannot be edited after work has started"
      });
    }

    return res.status(200).json({
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. START TASK (EMPLOYEE)
// ==========================================
const startTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const employeeId = req.user.id;

    const task = await taskModel.startTask(
      taskId,
      employeeId
    );

    return res.status(200).json({
      message: "Task started successfully",
      task
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 7. PAUSE TASK (EMPLOYEE)
// ==========================================
const pauseTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const employeeId = req.user.id;

    const task = await taskModel.pauseTask(
      taskId,
      employeeId
    );

    return res.status(200).json({
      message: "Task paused successfully. You can start another assigned task.",
      task,
      switchDeadlineAt: task.switch_deadline_at
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// VERIFY TASK OWNERSHIP BEFORE FILE UPLOAD
// ==========================================
const verifyTaskAssignment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const employeeId = req.user.id;

    const task = await taskModel.getTaskById(taskId);

    if (!task || String(task.employee_id) !== String(employeeId)) {
      return res.status(404).json({
        message: "Task not found or not assigned to you"
      });
    }

    if (task.status === "Completed") {
      return res.status(400).json({
        message: "Completed tasks cannot accept additional screenshots"
      });
    }

    req.assignedTask = task;
    next();
  } catch (error) {
    next(error);
  }
};
// ==========================================
// 8. SUBMIT COMPLETED TASK (EMPLOYEE)
// ==========================================
const submitTask = async (req, res, next) => {
  const uploadedFiles = req.files || [];

  try {
    const { taskId } = req.params;
    const employeeId = req.user.id;

    const employeeMessage = req.body?.employeeMessage;

    if (!employeeMessage || !employeeMessage.trim()) {
      return res.status(400).json({
        message: "Employee completion message is required."
      });
    }

    const result = await taskModel.submitTask(
      taskId,
      employeeId,
      employeeMessage,
      uploadedFiles
    );

    return res.status(200).json({
      message: "Task submitted successfully",
      data: result
    });

  } catch (error) {
    await Promise.all(
      uploadedFiles.map(async (file) => {
        try {
          await fs.promises.unlink(file.path);
        } catch (cleanupError) {
          if (cleanupError.code !== "ENOENT") {
            console.error(
              "Failed to remove uploaded file:",
              cleanupError.message
            );
          }
        }
      })
    );

    next(error);
  }
};
// ==========================================
// 9. GET TASK ACTIVITY HISTORY (ADMIN)
// ==========================================
const getTaskActivityLogs = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await taskModel.getTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const activities = await taskModel.getTaskActivityLogs(taskId);

    return res.status(200).json({
      message: "Task activity history fetched successfully",
      activities
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 10. GET TASK SCREENSHOTS (ADMIN)
// ==========================================
const getTaskAttachments = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await taskModel.getTaskById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const attachments = await taskModel.getTaskAttachments(taskId);

    return res.status(200).json({
      message: "Task screenshots fetched successfully",
      attachments
    });
  } catch (error) {
    next(error);
  }
};


const sendTaskAttachment = async (req, res, next, isAdmin) => {
  try {
    const { attachmentId } = req.params;

    // 1. Find attachment metadata
    const attachment =
      await taskModel.getTaskAttachmentById(attachmentId);

    if (!attachment) {
      return res.status(404).json({
        message: "Screenshot not found"
      });
    }

    // 2. Find the task associated with this screenshot
    const task = await taskModel.getTaskById(attachment.task_id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    // 3. Employees can access only their own assigned task
    if (
      !isAdmin &&
      String(task.employee_id) !== String(req.user.id)
    ) {
      return res.status(403).json({
        message: "You are not authorized to view this screenshot"
      });
    }

    // 4. Allow only supported image formats
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedMimeTypes.includes(attachment.mime_type)) {
      return res.status(400).json({
        message: "Unsupported screenshot format"
      });
    }

    // 5. Restrict file access to task-screenshots directory
    const screenshotDirectory = path.resolve(
      __dirname,
      "../uploads/task-screenshots"
    );

    const filePath = path.resolve(attachment.file_path);

    if (
      !filePath.startsWith(screenshotDirectory + path.sep)
    ) {
      return res.status(403).json({
        message: "Invalid screenshot file location"
      });
    }

    // 6. Check that the file exists
    await fs.promises.access(filePath, fs.constants.R_OK);

    // 7. Send image securely
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Type", attachment.mime_type);
    res.setHeader("Content-Disposition", "inline");

    return res.sendFile(filePath, (error) => {
      if (error && !res.headersSent) {
        next(error);
      }
    });

  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        message: "Screenshot file not found"
      });
    }

    next(error);
  }
};

// Admin screenshot viewing
const viewTaskAttachmentAdmin = (req, res, next) => {
  return sendTaskAttachment(req, res, next, true);
};

// Assigned employee screenshot viewing
const viewTaskAttachmentEmployee = (req, res, next) => {
  return sendTaskAttachment(req, res, next, false);
};


// ==========================================
// 11. DELETE TASK (ADMIN)
// ==========================================
const deleteTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const isDeleted = await taskModel.deleteTask(taskId);

    if (!isDeleted) {
      return res.status(404).json({
        message: "Task not found or cannot be deleted after work has started"
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
  getAllTasks,
  getTaskById,
  getEmployeeTasks,
  createTask,
  updateTask,
  startTask,
  pauseTask,
  submitTask,
  verifyTaskAssignment,
  getTaskActivityLogs,
  getTaskAttachments,
  deleteTask,
  viewTaskAttachmentAdmin,
  viewTaskAttachmentEmployee
};